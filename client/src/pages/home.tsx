import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function Home() {
  return (
    <main className="dark min-h-screen bg-[#0b0d12] px-4 py-6 text-white sm:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#11141b] shadow-2xl shadow-black/20">
        <header className="flex items-center justify-between border-b border-white/10 px-5 py-4 sm:px-7">
          <a href="/" className="flex items-center gap-2 text-sm font-semibold tracking-wide">
            <span className="grid size-9 place-items-center rounded-xl bg-violet-400 font-black text-[#11121a]">D</span>
            <span>DEBATE<span className="text-violet-300">AI</span></span>
          </a>
        </header>

        <section aria-label="Chat conversation" className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-8 sm:px-10">
          <div className="mx-auto mb-2 max-w-xl text-center">
            <div className="mx-auto mb-4 grid size-12 place-items-center rounded-2xl border border-violet-300/20 bg-violet-400/10 text-xl text-violet-200">D</div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Let&apos;s talk it through.</h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">Share a topic and explore both sides of the argument.</p>
          </div>

        </section>

        <form className="border-t border-white/10 bg-[#0e1117] p-4 sm:p-6">
          <div className="mx-auto max-w-4xl rounded-xl border border-white/10 bg-[#141821] p-2 transition-colors focus-within:border-violet-400/50">
            <Textarea
              aria-label="Your message"
              placeholder="Write your message..."
              rows={2}
              className="min-h-16 resize-none border-0 bg-transparent px-3 py-2 text-sm text-white shadow-none placeholder:text-slate-500 focus-visible:border-0 focus-visible:ring-0"
            />
            <div className="flex items-center justify-end px-2 pb-1 pt-2">
              <Button type="button" className="h-9 gap-2 bg-violet-400 px-4 font-semibold text-[#11121a] hover:bg-violet-300">
                Send message
              </Button>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-slate-600">Just fun don't take it seriously!</p>
        </form>
      </div>
    </main>
  );
}
