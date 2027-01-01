import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Sidebar from "@/components/page/sidebar";
import { logout } from "@/api/auth-api";
import { LoaderCircle, MessageCircleWarning } from "lucide-react";
import useAuth from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import type { Debate, StoredMessage, ApiResponse } from "@/types/app-types";
import { getConversation, getDebates } from "@/api/app-api";
import useDebateSocket from "@/hooks/useDebateSocket";
import { MessageBlock, ResponseLoading } from "@/components/page/conversation-block";

export default function Home() {
  const [msg, setMsg] = useState("");
  const { user, setUser, token, setToken } = useAuth();
  const [debates, setDebates] = useState<Debate[]>([]); // store debates
  const [currentDebate, setCurrentDebate] = useState<Debate | null>(null); // store current debate
  const [conversation, setConversation] = useState<StoredMessage[]>([]); // store chat history
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false); // track if waiting for a response from the server
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const redirect = useNavigate();
  const chatRef = useRef<HTMLDivElement | null>(null);

  async function handleLogout() {
    await logout();
    setUser(null);
    setToken(null);
    redirect("/login", { replace: true });
  }

  const { socketRef, isConnected: isSocketConnected } = useDebateSocket({
    socketUrl: import.meta.env.VITE_SOCKET_URL,
    setConversation,
    setResponse,
    setIsWaitingForResponse,
    setDebates,
    setCurrentDebate,
  }); // custom hook for web socket connection

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!msg.trim() || isWaitingForResponse || !user || !token || !socketRef.current || socketRef.current.readyState !== WebSocket.OPEN || currentDebate?.is_over || !isSocketConnected) return;

    const data = JSON.stringify({type: "MESSAGE", data: msg, userId: user.id, debateId: currentDebate?.id, action: currentDebate ? 'CONTINUE_DEBATE' : 'NEW_DEBATE'});

    try{
      socketRef.current.send(data);
      setMsg("");
    }catch{
      setResponse({ success: false, msg: "Could not send message !" });
    }
  }

  useEffect(() => {
    async function fetchDebates() {
      const res = await getDebates();
      if (res.success && res.data){
        setDebates(res.data);
      }else {
        setResponse(res);
      }
    }

    fetchDebates();
  }, []);

  async function fetchConversation(debateId: string){
    const res = await getConversation(debateId);
    if(res.success && res.data){
      // only set conversation if the fetched debateId matches the currentDebate id to avoid race conditions
      if(debateId === currentDebate?.id) setConversation(res.data);
    }else{
      setResponse(res);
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
              <MessageBlock key={message.id} data = {message} />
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
              {response.msg}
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
