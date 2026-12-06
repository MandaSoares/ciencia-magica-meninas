import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Renderiza texto simples com marcação leve, sem HTML bruto (seguro contra XSS):
 *  - parágrafos separados por linha em branco
 *  - **negrito**
 *  - linha só com **Título** vira subtítulo
 *  - "# Título" / "## Título" viram títulos
 *  - listas com "- " ou "• " e numeradas "1. "
 *  - "> citação" vira destaque
 *  - "!dica: ", "!atenção: ", "!curiosidade: " viram caixas coloridas
 *  - links http(s) viram links clicáveis
 */
const inline = (text: string): ReactNode[] => {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|(https?:\/\/[^\s)]+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={i++} className="font-bold text-foreground">{m[1]}</strong>);
    else if (m[2]) {
      out.push(
        <a key={i++} href={m[2]} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-2 break-words">
          {m[2].replace(/^https?:\/\//, "")}
        </a>
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
};

const CALLOUTS: Record<string, { label: string; emoji: string; cls: string }> = {
  dica: { label: "Dica", emoji: "💡", cls: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100" },
  atenção: { label: "Atenção", emoji: "⚠️", cls: "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-100" },
  curiosidade: { label: "Curiosidade", emoji: "✨", cls: "border-violet-200 bg-violet-50 text-violet-900 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-100" },
  exemplo: { label: "Exemplo", emoji: "🧩", cls: "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-100" },
  desafio: { label: "Desafio", emoji: "🎯", cls: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100" },
};

export const RichText = ({ text, className }: { text: string; className?: string }) => {
  const blocks = (text || "").replace(/\r\n/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  return (
    <div className={cn("space-y-4 text-[15px] leading-7 text-gray-700 dark:text-gray-300 sm:text-base sm:leading-8", className)}>
      {blocks.map((block, bi) => {
        const lines = block.split("\n");

        if (/^```/.test(block) && /```$/.test(block)) {
          const code = block.replace(/^```[a-z]*\n?/, "").replace(/\n?```$/, "");
          return (
            <pre key={bi} className="overflow-x-auto rounded-2xl bg-gray-900 p-4 text-[13px] leading-6 text-pink-100 sm:text-sm">
              <code>{code}</code>
            </pre>
          );
        }

        const callout = /^!(dica|atenção|atencao|curiosidade|exemplo|desafio):\s*([\s\S]*)$/i.exec(block);
        if (callout) {
          const key = callout[1].toLowerCase().replace("atencao", "atenção");
          const c = CALLOUTS[key];
          return (
            <div key={bi} className={cn("rounded-2xl border p-4", c.cls)}>
              <p className="mb-1 text-xs font-extrabold uppercase tracking-wide opacity-80">{c.emoji} {c.label}</p>
              <p className="leading-7">{inline(callout[2].replace(/\n/g, " "))}</p>
            </div>
          );
        }

        if (lines.length >= 2 && lines.every((l) => l.trim().startsWith("|"))) {
          const rows = lines
            .filter((l) => !/^\s*\|?\s*[-:| ]+\|?\s*$/.test(l))
            .map((l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
          const [head, ...body] = rows;
          return (
            <div key={bi} className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-white/10">
              <table className="w-full min-w-[16rem] text-center text-sm">
                <thead className="bg-primary/10">
                  <tr>{head.map((c, ci) => <th key={ci} className="px-3 py-2 font-extrabold">{inline(c)}</th>)}</tr>
                </thead>
                <tbody>
                  {body.map((r, ri) => (
                    <tr key={ri} className="border-t border-gray-100 dark:border-white/10">
                      {r.map((c, ci) => <td key={ci} className={cn("px-3 py-2", ci === 0 && "font-bold")}>{inline(c)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        const h = /^(#{1,3})\s+(.+)$/.exec(lines[0]);
        if (h && lines.length === 1) {
          return <h3 key={bi} className="pt-2 text-lg font-extrabold text-foreground sm:text-xl">{inline(h[2])}</h3>;
        }
        if (lines.length === 1 && /^\*\*[^*]+\*\*:?$/.test(lines[0])) {
          return <h3 key={bi} className="pt-2 text-lg font-extrabold text-foreground sm:text-xl">{lines[0].replace(/\*\*/g, "").replace(/:$/, "")}</h3>;
        }

        if (lines.every((l) => /^>\s?/.test(l))) {
          return (
            <blockquote key={bi} className="rounded-r-2xl border-l-4 border-primary/60 bg-primary/5 px-4 py-3 italic">
              {inline(lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}
            </blockquote>
          );
        }

        if (lines.every((l) => /^\s*\d+[.)]\s+/.test(l))) {
          return (
            <ol key={bi} className="space-y-2">
              {lines.map((l, li) => (
                <li key={li} className="flex gap-3">
                  <span className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full bg-primary/10 text-sm font-extrabold text-primary">{li + 1}</span>
                  <span>{inline(l.replace(/^\s*\d+[.)]\s+/, ""))}</span>
                </li>
              ))}
            </ol>
          );
        }

        if (lines.every((l) => /^\s*[-•*]\s+/.test(l))) {
          return (
            <ul key={bi} className="space-y-2">
              {lines.map((l, li) => (
                <li key={li} className="flex gap-3">
                  <span className="mt-2.5 h-2 w-2 flex-none rounded-full bg-primary" />
                  <span>{inline(l.replace(/^\s*[-•*]\s+/, ""))}</span>
                </li>
              ))}
            </ul>
          );
        }

        // título seguido de itens no mesmo bloco
        const rest = lines.slice(1);
        if (lines.length > 1 && /^\*\*[^*]+\*\*:?$/.test(lines[0]) && rest.every((l) => /^\s*([-•*]|\d+[.)])\s+/.test(l))) {
          return (
            <Fragment key={bi}>
              <h3 className="pt-2 text-lg font-extrabold text-foreground sm:text-xl">{lines[0].replace(/\*\*/g, "").replace(/:$/, "")}</h3>
              <ul className="space-y-2">
                {rest.map((l, li) => (
                  <li key={li} className="flex gap-3">
                    <span className="mt-2.5 h-2 w-2 flex-none rounded-full bg-primary" />
                    <span>{inline(l.replace(/^\s*([-•*]|\d+[.)])\s+/, ""))}</span>
                  </li>
                ))}
              </ul>
            </Fragment>
          );
        }

        return <p key={bi}>{inline(lines.join(" "))}</p>;
      })}
    </div>
  );
};
