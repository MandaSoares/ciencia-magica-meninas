import { useEffect } from "react";

/** Leva a página ao topo sempre que `deps` mudam (novo passo, nova tela). Respeita "reduzir movimento". */
export function scrollToTop() {
  if (typeof window === "undefined") return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, left: 0, behavior: reduce ? "auto" : "smooth" });
}

export function useScrollToTop(...deps: unknown[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { scrollToTop(); }, deps);
}
