import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Sidebar from "@/components/page/sidebar";
import { logout } from "@/api/auth-api";
import useAuth from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Home() {
  const [msg, setMsg] = useState("");
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const { user, setUser, token, setToken } = useAuth();
  const redirect = useNavigate();

  async function handleLogout() {
    await logout();
    setUser(null);
    setToken(null);
    redirect("/login", { replace: true });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(!msg || !user || !token) return;

    const data = JSON.stringify({type: "MESSAGE", data: msg, userId: user.id});
    socket?.send(data);
    setMsg("");
  }

  useEffect(() => {
    const newSocket = new WebSocket("http://localhost:3001");

    newSocket.onopen = () => {
      if (!token) return;
      // send the token to validate the user when the connection is established
      newSocket.send(JSON.stringify({ type: "AUTH", token }));
    }
    
    newSocket.onmessage = (data) => {
      
    }
    
    setSocket(newSocket);
  }, []);

  return (
    <main className="dark flex min-h-dvh bg-[#0b0d12] text-white">
      <Sidebar onLogout={handleLogout} />
      <div className="flex min-w-0 flex-1 justify-center px-4 py-6 sm:px-8">
      <div className="flex min-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#11141b] shadow-2xl shadow-black/20">
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
          <h1 className="text-sm font-semibold tracking-wide text-slate-300">Debate room</h1>
        </header>

        <section aria-label="Chat conversation" className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-8 sm:px-10">
          <div className="mx-auto mb-2 max-w-xl text-center">
            <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-xl text-violet-200">D</div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Let&apos;s talk it through.</h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">Share a topic and explore both sides of the argument.</p>
          </div>

        </section>

        <form className="border-t border-white/10 bg-[#0e1117] p-4 sm:p-6" onSubmit={handleSubmit}>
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
              <Button type="submit" className="h-9 gap-2 bg-violet-400 px-4 font-semibold text-[#11121a] hover:bg-violet-300">
                Send message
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
