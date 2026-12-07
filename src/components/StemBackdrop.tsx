import { cn } from "@/lib/utils";

/** Paletas por área STEM: fundo, manchas de cor e rabiscos mudam quando a aluna troca de área. */
const THEMES: Record<string, { base: string; dark: string; a: string; b: string; c: string }> = {
  default: { base: "from-pink-50 dark:from-pink-950/40 via-rose-50/60 dark:via-rose-950/40 to-violet-50 dark:to-violet-950/40", dark: "dark:from-[#1a0b1f] dark:via-[#140a1a] dark:to-[#120d24]", a: "bg-pink-300/45", b: "bg-violet-300/25", c: "bg-fuchsia-200/45 dark:bg-fuchsia-500/20" },
  science: { base: "from-emerald-100 dark:from-emerald-950/40 via-teal-50 dark:via-teal-950/40 to-cyan-100 dark:to-cyan-950/40", dark: "dark:from-[#07170f] dark:via-[#0a1a16] dark:to-[#08171c]", a: "bg-emerald-300/50", b: "bg-teal-300/45", c: "bg-lime-200/50 dark:bg-lime-500/20" },
  technology: { base: "from-sky-100 dark:from-sky-950/40 via-blue-50 dark:via-blue-950/40 to-indigo-100 dark:to-indigo-950/40", dark: "dark:from-[#08111f] dark:via-[#0a1226] dark:to-[#0d0f26]", a: "bg-sky-300/50", b: "bg-indigo-300/45", c: "bg-cyan-200/50 dark:bg-cyan-500/20" },
  engineering: { base: "from-orange-100 dark:from-orange-950/40 via-amber-50 dark:via-amber-950/40 to-rose-100 dark:to-rose-950/40", dark: "dark:from-[#1c0f06] dark:via-[#1a1008] dark:to-[#1c0a0e]", a: "bg-orange-300/50", b: "bg-amber-300/45", c: "bg-rose-200/50 dark:bg-rose-500/20" },
  math: { base: "from-violet-100 dark:from-violet-950/40 via-purple-50 dark:via-purple-950/40 to-fuchsia-100 dark:to-fuchsia-950/40", dark: "dark:from-[#150b24] dark:via-[#160a22] dark:to-[#1a0a20]", a: "bg-violet-300/50", b: "bg-fuchsia-300/45", c: "bg-purple-200/50 dark:bg-purple-500/20" },
};

/** Fundo com rabiscos de STEM. Colocar como primeiro filho de um container `relative`. */
export const StemBackdrop = ({ className, fixed = true, area }: { className?: string; fixed?: boolean; area?: string | null }) => {
  const t = THEMES[area || "default"] || THEMES.default;
  return (
    <div aria-hidden className={cn("pointer-events-none inset-0 -z-10 overflow-hidden transition-colors duration-700", fixed ? "fixed" : "absolute", className)}>
      <div className={cn("absolute inset-0 bg-gradient-to-br transition-opacity duration-700", t.base, t.dark)} />
      <div className={cn("absolute -top-32 -left-24 h-96 w-96 rounded-full blur-3xl dark:opacity-40", t.a)} />
      <div className={cn("absolute top-1/3 -right-24 h-96 w-96 rounded-full blur-3xl dark:opacity-40", t.b)} />
      <div className={cn("absolute bottom-0 left-1/3 h-72 w-72 rounded-full blur-3xl dark:opacity-40", t.c)} />
      <div className="absolute inset-0 stem-doodles opacity-[0.07] dark:opacity-[0.08]" />
    </div>
  );
};
