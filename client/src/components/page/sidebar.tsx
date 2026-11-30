import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";

type SidebarProps = {
  onLogout: () => void;
};

export default function Sidebar({ onLogout }: SidebarProps) {
  return (
    <aside className="sticky top-0 flex h-dvh w-64 shrink-0 flex-col border-r border-white/10 bg-[#11141b] p-4">
      <a href="/" className="flex items-center gap-2 text-sm font-semibold tracking-wide">
        <span className="grid size-9 place-items-center rounded-xl bg-violet-400 font-black text-[#11121a]">D</span>
        <span>DEBATE<span className="text-violet-300">AI</span></span>
      </a>

      <div className="mt-auto border-t border-white/10 pt-4">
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
