/**
 * Filtro de comentários (feedback imediato na interface).
 * A regra que VALE é a do banco (trigger validate_comment_content). Esta
 * cópia só evita a viagem ao servidor e deve ficar em sincronia com ela.
 *
 * Correspondência por PALAVRA INTEIRA: a versão anterior usava includes()
 * e bloqueava "circuito", "cálculo", "curiosidade", "Paulo", "computador".
 */

const BLOCKED_WORDS = ["merda", "bosta", "caralho", "krl", "porra", "foder", "foda", "fodase", "fodasse", "fdp", "pqp", "vsf", "vtnc", "tnc", "cacete", "buceta", "bucetinha", "piroca", "cu", "cuzao", "arrombado", "arrombada", "vadia", "vagabunda", "vagabundo", "puta", "putinha", "prostituta", "retardado", "retardada", "imbecil", "idiota", "nojento", "nojenta", "otario", "otaria", "desgracado", "desgracada", "transar", "punheta", "masturbacao", "porno", "pornografia", "piriquita", "xoxota", "tesao", "babaca", "cretino", "cretina", "burra", "burrinha", "feia", "gorda", "gordo", "baleia", "fuder", "fudido", "fudida", "pau", "rola", "pinto", "pirocudo", "cuceta", "cuzinho", "safada", "safado", "piranha", "cadela", "corno", "corna", "escroto", "escrota", "lazarento", "merdinha", "trouxa", "mongol", "fuck", "fucking", "shit", "bitch", "nigger", "nigga", "faggot", "retard", "cunt", "whore", "slut", "dick", "pussy", "asshole"];

const HATE_PHRASES = ["crioulo", "crioula", "macaco preto", "macaca preta", "preto sujo", "preta suja", "negro sujo", "negra suja", "negro fedido", "negra fedida", "cabelo de bombril", "volta pra senzala", "volte pra senzala", "senzala", "neguinho safado", "sapatao", "sapatona", "viado", "viadinho", "bicha", "bichinha", "boiola", "traveco", "baitola", "gay nojento", "lesbica nojenta", "nojo de gay", "nazista", "hitler tinha razao", "lugar de mulher e na cozinha", "mulher no volante", "mulher nao sabe", "menina nao sabe", "menina nao serve", "mulher nao serve", "mongol", "mongoloide", "aleijado", "retardado", "retardada", "nordestino burro", "paraiba", "japa burro", "china burro", "judeu sujo", "gringo lixo", "macumbeiro", "lixo humano"];

const THREAT_PHRASES = ["se mata", "vai se matar", "vou te matar", "vou matar voce", "vou te pegar", "vou te bater", "vou te estuprar", "morra", "morre logo", "ninguem gosta de voce", "ninguem te ama", "suma daqui", "some daqui"];

const CONTACT_WORDS = [
  "whatsapp", "whats", "wpp", "zap", "zapzap", "telegram", "discord", "instagram", "insta", "tiktok",
  "snapchat", "facebook", "kwai", "twitter",
];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "9": "g", "@": "a", $: "s" };

export const normalizeForFilter = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[0134579@$]/g, (c) => LEET[c] ?? c)
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/([a-z])\1+/g, "$1");

const wordsRegex = (words: string[]) =>
  new RegExp(`(^|\\s)(${words.map(normalizeForFilter).join("|")})(?=\\s|$)`);

const BLOCKED_RE = wordsRegex(BLOCKED_WORDS);
const HATE_RE = wordsRegex(HATE_PHRASES);
const THREAT_RE = wordsRegex(THREAT_PHRASES);

/** "p u t a" -> "puta" */
const squash = (t: string) => {
  const out: string[] = [];
  let run = "";
  for (const tok of t.split(" ").filter(Boolean)) {
    if (tok.length === 1) run += tok;
    else {
      if (run) out.push(run), (run = "");
      out.push(tok);
    }
  }
  if (run) out.push(run);
  return out.join(" ");
};
const CONTACT_RE = wordsRegex(CONTACT_WORDS);

const CONTACT_PATTERNS = [
  /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|br|io|gg|me|ly)\b)/i,
  /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
  /(^|\s)@[a-z0-9._]{3,}/i,
  /\b9\d{4}[\s.-]\d{4}\b/,
  /\b\d{10,13}\b/,
  /\(\d{2}\)\s*\d{4,5}[\s.-]?\d{4}\b/,
  /\b\d{2}\s\d{4,5}[\s.-]?\d{4}\b/,
];

export const MAX_COMMENT_LENGTH = 1000;

export type CommentCheck = { ok: boolean; message?: string };

export const MESSAGES = {
  hate: "Aqui é um espaço de respeito. Não aceitamos racismo, homofobia, machismo ou ofensas a ninguém 💜",
  threat: "Mensagens com ameaças ou que desejam mal a alguém não são permitidas. Se alguém te machucou, converse com uma pessoa de confiança 💜",
  inappropriate: "Seu comentário tem palavras que não são permitidas aqui. Revise e tente de novo 💜",
  contact:
    "Por segurança, não é permitido compartilhar links, email, telefone ou redes sociais nos comentários.",
  tooLong: `O comentário pode ter no máximo ${MAX_COMMENT_LENGTH} caracteres.`,
  empty: "Escreva algo antes de enviar.",
  generic: "Não foi possível publicar o comentário. Tente novamente.",
};

export const checkComment = (text: string): CommentCheck => {
  if (!text.trim()) return { ok: false, message: MESSAGES.empty };
  if (text.length > MAX_COMMENT_LENGTH) return { ok: false, message: MESSAGES.tooLong };
  const normalized = normalizeForFilter(text);
  const squashed = squash(normalized);
  if (HATE_RE.test(normalized) || HATE_RE.test(squashed)) return { ok: false, message: MESSAGES.hate };
  if (THREAT_RE.test(squashed)) return { ok: false, message: MESSAGES.threat };
  if (BLOCKED_RE.test(normalized) || BLOCKED_RE.test(squashed)) return { ok: false, message: MESSAGES.inappropriate };
  if (CONTACT_RE.test(normalized) || CONTACT_PATTERNS.some((re) => re.test(text))) {
    return { ok: false, message: MESSAGES.contact };
  }
  return { ok: true };
};

/** Traduz o erro do banco (trigger) para uma mensagem amigável. */
export const commentErrorMessage = (error: { message?: string } | null | undefined): string => {
  const msg = error?.message ?? "";
  if (msg.includes("discurso_de_odio")) return MESSAGES.hate;
  if (msg.includes("ameaca")) return MESSAGES.threat;
  if (msg.includes("conteudo_inapropriado")) return MESSAGES.inappropriate;
  if (msg.includes("dados_de_contato")) return MESSAGES.contact;
  if (msg.includes("comentario_longo") || msg.includes("comment_content_length")) return MESSAGES.tooLong;
  if (msg.includes("comentario_vazio")) return MESSAGES.empty;
  return MESSAGES.generic;
};
