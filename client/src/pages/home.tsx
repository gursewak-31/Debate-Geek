import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Sidebar from "@/components/page/sidebar";
import { logout, refresh } from "@/api/auth-api";
import { CircleCheck, LoaderCircle, MessageCircleWarning } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Message, MessageContent } from "@/components/ui/message";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import type { Debate, StoredMessage } from "@/types/app-types";
import { getConversation, getDebates } from "@/api/app-api";

export default function Home() {
  const [msg, setMsg] = useState("");
  const socketRef = useRef<WebSocket | null>(null);
  const { user, setUser, token, setToken } = useAuth();
  const [debates, setDebates] = useState<Debate[]>([]); // store debates
  const [currentDebate, setCurrentDebate] = useState<Debate | null>(null); // store current debate
  const [conversation, setConversation] = useState<StoredMessage[]>([]); // store chat history
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false); // track if waiting for a response from the server
  const [isSocketConnected, setIsSocketConnected] = useState(false); // track if connection reconnecting after close
  const [response, setResponse] = useState<{ success: boolean; message: string } | null>(null);
  const redirect = useNavigate();
  const chatRef = useRef<HTMLDivElement | null>(null);

  async function handleLogout() {
    await logout();
    setUser(null);
    setToken(null);
    redirect("/login", { replace: true });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!msg.trim() || isWaitingForResponse || !user || !token || !socketRef.current || socketRef.current.readyState !== WebSocket.OPEN || currentDebate?.is_over || isSocketConnected) return;

    const data = JSON.stringify({type: "MESSAGE", data: msg, userId: user.id, debateId: currentDebate?.id, action: currentDebate ? 'CONTINUE_DEBATE' : 'NEW_DEBATE'});

    socketRef.current.send(data);
    setIsWaitingForResponse(true);
    setMsg("");
  }

  useEffect(() => {
    let isActive = true; // flag to track if the component is still mounted
    let isRefreshing = false; // flag to track if a token refresh is in progress
    let reconnectTimer: number | undefined = undefined;

    function initSocket(accessToken: string | null){
      if (!isActive || !accessToken) return;

      const apiUrl = new URL(import.meta.env.VITE_SOCKET_URL);
      const newSocket = new WebSocket(apiUrl);

      newSocket.onopen = () => {
        if (!isActive) { // if the component has unmounted, close the socket immediately
          newSocket.close(1000, "Page unmounted");
          return;
        }
        newSocket.send(JSON.stringify({ type: "AUTH", token: accessToken }));
      }
    
      newSocket.onmessage = (message) => {
        const msgDetail = JSON.parse(message.data);
        const msgType = msgDetail.type;

        if(msgType === "MESSAGE_RESPONSE"){
          setConversation((prev) => prev.map((msg, idx) => idx === prev.length - 1 && msg.status === "pending" ? {...msg, status: "success"} : msg)); // update the last message status to success
          if(msgDetail.data.newDebate){ // if new debate created
            setDebates(prev => [msgDetail.data.newDebate, ...prev]);
            setCurrentDebate(msgDetail.data.newDebate); // set new created debate to current debate
          }
          if(msgDetail.data.isDebateOver){
            setCurrentDebate(prev => prev ? {...prev, is_over: true} :  null);
          }
          setConversation((prev) => [...prev, msgDetail.data.newMessage]);
          setIsWaitingForResponse(false);
          setResponse({ success: true, message: 'Receive response successfully !' });
        }else if(msgType === "MESSAGE_ADDED"){
          setConversation((prev) => [...prev, msgDetail.data.newMessage]);
          setResponse({ success: true, message: 'Message sent successfully !' });
        } else if (msgType === "MESSAGE_ERROR") {
          setResponse({ success: false, message: msgDetail.data.message });
          setIsWaitingForResponse(false);
        }else if (msgType === "RESPONSE_ERROR") {
          setConversation((prev) => prev.map((msg, idx) => idx === prev.length - 1 && msg.status === "pending" ? {...msg, status: "failed"} : msg)); // update the last message status to failed
          setResponse({ success: false, message: msgDetail.data.message });
          setIsWaitingForResponse(false);
        }else if(msgType === "AUTH_ERROR"){
          setResponse({ success: false, message: "Something went wrong !" });
          setIsWaitingForResponse(false);
        }else if(msgType === "AUTH_SUCCESS"){
          setIsSocketConnected(true);
        }
      }

      newSocket.onclose = async (event) => {
        if (socketRef.current === newSocket) socketRef.current = null;
        setIsSocketConnected(false);

        if(isActive && event.code === 4001 && !isRefreshing){
          isRefreshing = true;
          try{
            const newAccessToken = await refresh();
            if (!isActive) return;
            setToken(newAccessToken);
            initSocket(newAccessToken);
          }catch{
            if (isActive) {
              setUser(null);
              setToken(null);
              redirect("/login", { replace: true });
            }
          } finally {
            isRefreshing = false;
          }
        } else if (isActive && event.code === 4003) {
          setUser(null);
          setToken(null);
          redirect("/login", { replace: true });
        }else if(isActive) {
          // reconnect socket after 5 second of unexpected close
          reconnectTimer = setTimeout(() => {
            initSocket(token);
          }, 5000);
        }
      };

      socketRef.current = newSocket;
    }

    async function fetchDebates(){
      const res = await getDebates();

      if(res.success){
        setDebates(res.data);
      }
    }

    initSocket(token);
    fetchDebates();

    return () => {
      isActive = false;
      const currentSocket = socketRef.current;
      socketRef.current = null;
      // close the socket if it's still open when the component unmounts
      if (currentSocket && (currentSocket.readyState === WebSocket.CONNECTING || currentSocket.readyState === WebSocket.OPEN)) {
        currentSocket.close(1000, "Page unmounted");
      }
      // clear reconnection timer
      if(reconnectTimer !== undefined) clearTimeout(reconnectTimer);
    };
  }, []);

  async function fetchConversation(debateId: string){
    const res = await getConversation(debateId);
    if(res.success){
      setConversation(res.data);
    }
  }

  useEffect(() => {
    if(!chatRef.current) return;
    const element = chatRef.current;
    element.scrollTop = element.scrollHeight; // always scroll div to end by default
  }, [conversation, isWaitingForResponse]);

  useEffect(() => {
    if(!currentDebate){
      if(conversation.length > 0) setConversation([]);
      return;
    }
    fetchConversation(currentDebate.id);
  }, [currentDebate]);

  useEffect(() => {
    if(!response) return;

    const timer = setTimeout(() => setResponse(null), 3000);
    return () => window.clearTimeout(timer);
  }, [response]);

  return (
    <main className="dark flex min-h-dvh bg-[#0b0d12] text-white">
      <Sidebar onLogout={handleLogout} debates={debates} selectedDebate={currentDebate} setSelectedDebate={setCurrentDebate} />
      <div className="flex min-w-0 flex-1 justify-center px-4 py-6 sm:px-8">
      <div className="flex h-[calc(100dvh-3rem)] min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#11141b] shadow-2xl shadow-black/20">
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
          <h1 className="text-sm font-semibold tracking-wide text-slate-300">Debate room</h1>
        </header>

        <section aria-label="Chat conversation" className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-5 py-8 sm:px-10" ref={chatRef}>

          {conversation.length > 0 ? (
            conversation.map((message) => (
              <ConversationMsg key={message.id} data = {message}></ConversationMsg>
            ))
          ) : (
            <div className="mx-auto mb-2 max-w-xl text-center">
              <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-xl text-violet-200">D</div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Let&apos;s talk it through.</h1>
              <p className="mt-2 text-sm leading-6 text-slate-400">Share a topic and explore both sides of the argument.</p>
            </div>
          )}

          {isWaitingForResponse && <ResponseLoading />}
          {response && !response.success && (
            <div className="text-center text-red-500 bg-red-500/10 p-2 rounded-md text-sm font-light">
              <MessageCircleWarning className="inline mr-2" size={15} />
              {response.message}
            </div>
          )}
        </section>

        <form className="border-t border-white/10 bg-[#0e1117] p-2 sm:p-2" onSubmit={handleSubmit}>
          <div className="mx-auto max-w-4xl rounded-xl border border-white/10 bg-[#141821] p-2 transition-colors focus-within:border-violet-400/50">
            <Textarea
              aria-label="Your message"
              placeholder="Write your message..."
              rows={2}
              className="min-h-16 resize-none border-0 bg-transparent px-3 py-2 text-sm text-white shadow-none placeholder:text-slate-500 focus-visible:border-0 focus-visible:ring-0"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
            />
            <div className="flex items-center justify-end px-2 pb-1 pt-2">
              <Button type="submit" disabled={isWaitingForResponse || currentDebate?.is_over || !isSocketConnected} className="h-9 gap-2 bg-violet-400 px-4 font-semibold text-[#11121a] hover:bg-violet-300 disabled:cursor-not-allowed disabled:opacity-60">
                {isWaitingForResponse && <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />}
                {isWaitingForResponse ? "Waiting..." : currentDebate?.is_over ? "Debate over" : !isSocketConnected ? "connecting..." : "Send message"}
              </Button>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-slate-600">Just fun don't take it seriously!</p>
        </form>
      </div>
      </div>
    </main>
  );
}

function ResponseLoading() {
  return (
    <Message aria-live="polite" aria-label="Debate Geek is preparing a response" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
      <MessageContent>
        <div className="flex w-full items-center justify-start gap-2">
          <Bubble>
            <BubbleContent className="flex items-center gap-2 text-slate-300">
              <LoaderCircle size={15} className="animate-spin text-violet-300" aria-hidden="true" />
              <span>Thinking...</span>
            </BubbleContent>
          </Bubble>
        </div>
      </MessageContent>
    </Message>
  );
}

function ConversationMsg({ data }: {data: StoredMessage}){
  const isSendByUser = data.sender === "user";
  const time = new Date(data.created_at).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Message>
      <MessageContent>
        <div className={`flex w-full items-center gap-2 ${isSendByUser ? "justify-end" : "justify-start"}`}>
          {isSendByUser && (
            <span className="shrink-0 text-xs text-slate-500 opacity-0 transition-opacity group-hover/message:opacity-100">
              {time}
            </span>
          )}

          <Bubble>
            <BubbleContent className="max-w-2xl">
              {data.message}
            </BubbleContent>
          </Bubble>

          {data.status == "pending" ? (
            <LoaderCircle size={14} className="animate-spin text-slate-500" aria-hidden="true" />
          ) : data.status == "failed" ? (
            <MessageCircleWarning size={14} color="#ff4d6d" strokeWidth={1.25} />
          ) : (
            <CircleCheck size={14} color="#62748e" strokeWidth={1.25} />
          )}

          {!isSendByUser && (
            <span className="shrink-0 text-xs text-slate-500 opacity-0 transition-opacity group-hover/message:opacity-100">
              {time}
            </span>
          )}
        </div>
      </MessageContent>
    </Message>
  )
}
