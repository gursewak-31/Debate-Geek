import { Button } from "@/components/ui/button";
import { LogOut, Edit } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Debate } from "@/types/app-types";

type SidebarProps = {
  onLogout: () => void;
  debates: Debate[];
  selectedDebate: Debate | null;
  setSelectedDebate: React.Dispatch<React.SetStateAction<Debate | null>>
};

export default function Sidebar({ onLogout, debates, selectedDebate, setSelectedDebate }: SidebarProps) {
  return (
    <aside className="sticky top-0 flex h-dvh w-64 shrink-0 flex-col border-r border-white/10 bg-[#11141b] p-4">
      <a href="/" className="flex items-center gap-2 text-sm font-semibold tracking-wide">
        <span className="grid size-9 place-items-center rounded-xl bg-violet-400 font-black text-[#11121a]">D</span>
        <span>DEBATE<span className="text-violet-300">GEEK</span></span>
      </a>

      <div className="flex min-h-0 flex-1 flex-col py-4" id="middle">
        <div className="flex h-full min-h-0 flex-col rounded-2xl border border-white/[0.08] bg-[#11141b] px-1 shadow-sm shadow-black/10">
          <div className="py-2">
            <Button type="button" variant="ghost" className="w-full rounded-lg border border-violet-300/10 bg-violet-300/[0.07] text-violet-100 hover:border-violet-300/20 hover:bg-violet-300/[0.12] hover:text-white focus-visible:ring-violet-300/30" onClick={() => setSelectedDebate(null)}>
              <Edit aria-hidden="true" className="size-4 text-violet-300"></Edit>
              New Debate
            </Button>
          </div>

          <hr className="border-white/[0.08] py-2" />

          <div className="sidebar-scrollbar min-h-0 flex-1 overflow-y-auto rounded-xl border border-white/[0.08] bg-[#0e1117]/40 py-2 mb-2">
            <Tabs orientation="vertical" value={selectedDebate?.id || ""}>
              <TabsList className="w-full gap-2 bg-transparent">
                {debates.map((debate) => (
                  <TabsTrigger key={debate.id} value={debate.id} title={debate.topic ?? 'new debate'} onClick={() => setSelectedDebate(debate)} className="min-w-0 rounded-md text-slate-400 truncate hover:bg-white/[0.04] hover:text-slate-100 data-active:bg-violet-300/10 data-active:text-violet-100 dark:data-active:border-violet-300/15 dark:data-active:bg-violet-300/10">
                    {debate.topic ?? 'new debate'}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 pt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={onLogout}
          className="h-10 w-full justify-start gap-3 text-slate-300 hover:bg-white/5 hover:text-white"
        >
          <LogOut aria-hidden="true" className="size-4" />
          Log out
        </Button>
      </div>
    </aside>
  );
}
