/**
 * Correção leve do "desafio final" das trilhas (resposta digitada).
 * A trilha é para começar na área, então a correção é tolerante: ignora acentos, maiúsculas
 * e pontuação, e aceita sinônimos. Cada "grupo" é uma ideia que a resposta deve conter.
 */
export interface ChallengeGroup {
  /** Palavras/expressões aceitas para esta ideia. "palavra*" aceita qualquer final (prefixo). */
  any: string[];
  /** Dica mostrada quando a ideia não aparece na resposta. */
  hint: string;
  /** Se verdadeiro, o grupo precisa aparecer para passar. */
  required?: boolean;
}

export interface ChallengeSpec {
  groups: ChallengeGroup[];
  /** Quantos grupos precisam aparecer (padrão: todos os obrigatórios, ou metade dos grupos). */
  minGroups?: number;
  /** Tamanho mínimo da resposta, em caracteres. */
  minLength?: number;
  /** Resposta de exemplo mostrada depois de várias tentativas. */
  example: string;
}

export interface ChallengeResult {
  passed: boolean;
  tooShort: boolean;
  matched: number;
  total: number;
  missing: ChallengeGroup[];
}

export const normalizeAnswer = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/×/g, "x")
    .replace(/\s+/g, " ")
    .trim();

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isAlnum = (c: string | undefined) => !!c && /[a-z0-9]/.test(c);

export const entryMatches = (normalizedText: string, rawEntry: string): boolean => {
  const prefix = rawEntry.endsWith("*");
  const entry = normalizeAnswer(prefix ? rawEntry.slice(0, -1) : rawEntry);
  if (!entry) return false;
  const left = isAlnum(entry[0]) ? "(?<![a-z0-9])" : "";
  const right = !prefix && isAlnum(entry[entry.length - 1]) ? "(?![a-z0-9])" : "";
  return new RegExp(left + escapeRe(entry) + right).test(normalizedText);
};

export const evaluateChallenge = (answer: string, spec: ChallengeSpec): ChallengeResult => {
  const text = normalizeAnswer(answer);
  const total = spec.groups.length;
  const tooShort = text.length < (spec.minLength ?? 0);
  const missing = spec.groups.filter((g) => !g.any.some((e) => entryMatches(text, e)));
  const matched = total - missing.length;
  const requiredMissing = missing.some((g) => g.required);
  const minGroups = spec.minGroups ?? Math.max(1, Math.ceil(total / 2));
  return {
    passed: !tooShort && !requiredMissing && matched >= minGroups,
    tooShort,
    matched,
    total,
    missing,
  };
};

/** Escolhe a dica da vez: obrigatórias primeiro, depois as demais, avançando a cada tentativa. */
export const pickHint = (result: ChallengeResult, attempt: number): string => {
  if (result.tooShort) return "Escreva um pouco mais: conte com suas palavras o que você pensou.";
  const ordered = [...result.missing].sort((a, b) => Number(!!b.required) - Number(!!a.required));
  if (ordered.length === 0) return "Revise sua resposta e tente de novo.";
  return ordered[(attempt - 1) % ordered.length].hint;
};
