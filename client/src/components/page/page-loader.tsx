import { LoaderCircle } from "lucide-react";

export default function PageLoader() {
  return (
    <main
      className="flex min-h-screen w-full items-center justify-center bg-[#0b0d12] text-slate-700"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <LoaderCircle className="size-8 animate-spin" aria-hidden="true" />
      <span className="sr-only">Loading…</span>
    </main>
  );
}
