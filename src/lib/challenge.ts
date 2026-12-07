/**
 * Correção leve do "desafio final" das trilhas (resposta digitada).
 * A trilha é para começar na área, então a correção é tolerante: ignora acentos, maiúsculas
 * e pontuação, e aceita sinônimos. Cada pergunta do desafio tem a sua caixa ("campo"); cada "grupo" é uma ideia que a resposta do campo deve conter.
 */
export interface ChallengeGroup {
  /** Palavras/expressões aceitas para esta ideia. "palavra*" aceita qualquer final (prefixo). */
  any: string[];
  /** Dica mostrada quando a ideia não aparece na resposta. */
  hint: string;
}

export interface ChallengeField {
  /** A pergunta que aparece acima da caixa. */
  label: string;
  groups: ChallengeGroup[];
  /** Quantos grupos precisam aparecer na resposta (padrão 1). */
  min?: number;
  /** Resposta de exemplo desta pergunta. */
  example: string;
}

export interface ChallengeSpec {
  fields: ChallengeField[];
  /** Resposta de exemplo completa, mostrada ao concluir. */
  example: string;
}

export interface FieldResult {
  passed: boolean;
  empty: boolean;
  hint: string;
}

export interface ChallengeResult {
  passed: boolean;
  fields: FieldResult[];
}

export const normalizeAnswer = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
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

/** Corrige cada caixa separadamente; a dica rotaciona entre as ideias que faltam, a cada tentativa. */
export const evaluateChallenge = (answers: string[], spec: ChallengeSpec, attempt = 1): ChallengeResult => {
  const fields = spec.fields.map((f, i): FieldResult => {
    const text = normalizeAnswer(answers[i] ?? "");
    if (text.length < 2) return { passed: false, empty: true, hint: "Escreva a sua resposta aqui." };
    const missing = f.groups.filter((g) => !g.any.some((e) => entryMatches(text, e)));
    const matched = f.groups.length - missing.length;
    const passed = matched >= (f.min ?? 1);
    return {
      passed,
      empty: false,
      hint: passed || missing.length === 0 ? "" : missing[(attempt - 1) % missing.length].hint,
    };
  });
  return { passed: fields.every((f) => f.passed), fields };
};
