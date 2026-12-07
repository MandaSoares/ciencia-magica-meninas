import { useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import type { MfaState } from "@/hooks/useStaffMfa";
import { AuthShell, AuthTitle, FormError, inputClass, primaryButtonClass } from "./AuthShell";

/** O Supabase devolve `data:image/svg+xml;utf-8,<svg…>` sem codificar, formato que o navegador
 *  não carrega em <img>. Recodifica o SVG; vai só em <img>, então nenhum script executa. */
const qrParaImagem = (qr: string): string => {
  const m = /^data:image\/svg\+xml(?:;[^,]*)?,([\s\S]*)$/.exec(qr);
  if (!m) return "";
  const svg = m[1].trimStart().startsWith("<") ? m[1] : decodeURIComponent(m[1]);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const mfaErrorMessage = (error: { message?: string; code?: string; status?: number }) => {
  const msg = (error.message || "").toLowerCase();
  if (error.status === 429 || error.code === "over_request_rate_limit" || msg.includes("rate limit")) {
    return "Muitas tentativas. Espere um minuto e tente de novo.";
  }
  if (msg.includes("invalid") || error.code === "mfa_verification_failed") {
    return "Código incorreto. Confira o número no aplicativo (ele muda a cada 30 segundos).";
  }
  return "Não foi possível verificar o código. Tente novamente.";
};

const CodeField = ({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) => {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="space-y-2">
      <Label htmlFor="mfa-code" className="font-semibold">Código de 6 dígitos</Label>
      <Input
        ref={ref}
        id="mfa-code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={6}
        placeholder="––––––"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        className={cn(inputClass, "text-center text-2xl font-bold tracking-[0.5em] placeholder:tracking-[0.5em]")}
        disabled={disabled}
      />
    </div>
  );
};

/** Já tem 2FA configurado: pede o código do aplicativo. */
const Challenge = ({ factorId, onVerified, onLogout }: { factorId: string; onVerified: () => void; onLogout: () => void }) => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6 || loading) return;
    setLoading(true);
    setError(null);
    const { error: err } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
    if (err) {
      setLoading(false);
      setError(mfaErrorMessage(err));
      setCode("");
      return;
    }
    await onVerified();
    setLoading(false);
  };

  return (
    <AuthShell
      footer={
        <button type="button" onClick={onLogout} className="w-full text-center text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-pink-600">
          Sair da conta
        </button>
      }
    >
      <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-pink-400 to-violet-500 flex items-center justify-center mb-5 shadow-lg shadow-pink-200 dark:shadow-none">
        <ShieldCheck className="w-8 h-8 text-white" />
      </div>
      <AuthTitle title="Verificação em duas etapas" subtitle="Abra o aplicativo autenticador no celular e digite o código do Conscientistas." />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <CodeField value={code} onChange={(v) => { setError(null); setCode(v); }} disabled={loading} />
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={code.length !== 6 || loading} className={primaryButtonClass}>
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Entrar"}
        </Button>
      </form>
    </AuthShell>
  );
};

/** Primeira vez: gera o QR code e confirma com um código antes de ativar. */
const Enroll = ({ onVerified, onLogout }: { onVerified: () => void; onLogout: () => void }) => {
  const [factor, setFactor] = useState<{ id: string; qr: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      // Tentativas abandonadas deixam fatores não verificados: remove para não dar conflito de nome.
      const { data: all } = await supabase.auth.mfa.listFactors();
      const stale = (all?.all || []).filter((f) => f.factor_type === "totp" && f.status === "unverified");
      await Promise.all(stale.map((f) => supabase.auth.mfa.unenroll({ factorId: f.id })));

      const { data, error: err } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `Conscientistas ${new Date().toISOString().slice(0, 10)}`,
      });
      if (err || !data) {
        setError("Não foi possível iniciar a configuração. Recarregue a página e tente de novo.");
        return;
      }
      setFactor({ id: data.id, qr: qrParaImagem(data.totp.qr_code), secret: data.totp.secret });
    })();
  }, []);

  const copySecret = async () => {
    if (!factor) return;
    try {
      await navigator.clipboard.writeText(factor.secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* o usuário pode copiar manualmente */
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!factor || code.length !== 6 || loading) return;
    setLoading(true);
    setError(null);
    const { error: err } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
    if (err) {
      setLoading(false);
      setError(mfaErrorMessage(err));
      setCode("");
      return;
    }
    await onVerified();
    setLoading(false);
  };

  return (
    <AuthShell
      footer={
        <button type="button" onClick={onLogout} className="w-full text-center text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-pink-600">
          Sair da conta
        </button>
      }
    >
      <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-pink-400 to-violet-500 flex items-center justify-center mb-5 shadow-lg shadow-pink-200 dark:shadow-none">
        <ShieldCheck className="w-8 h-8 text-white" />
      </div>
      <AuthTitle
        title="Proteja sua conta da equipe"
        subtitle="Contas de administradora e editora precisam de verificação em duas etapas. Leva 2 minutos e só é feita uma vez por aparelho."
      />

      <ol className="space-y-5 text-sm text-gray-700 dark:text-gray-200">
        <li>
          <strong>1.</strong> Instale um aplicativo autenticador no celular: Google Authenticator, Microsoft Authenticator ou Authy.
        </li>
        <li>
          <strong>2.</strong> No aplicativo, toque em adicionar conta e escaneie este QR code:
          <div className="mt-3 flex justify-center">
            {factor ? (
              <img src={factor.qr} alt="QR code para o aplicativo autenticador" className="h-44 w-44 rounded-2xl border-2 border-pink-100 dark:border-pink-400/25 bg-white dark:bg-white/[0.05] p-2" />
            ) : (
              <div className="grid h-44 w-44 place-items-center rounded-2xl border-2 border-pink-100 dark:border-pink-400/25">
                {error ? null : <Loader2 className="w-6 h-6 animate-spin text-pink-500" />}
              </div>
            )}
          </div>
          {factor && (
            <div className="mt-3 rounded-2xl bg-pink-50 p-3 dark:bg-white/5">
              <p className="text-xs text-gray-600 dark:text-gray-300">
                Sem câmera? Digite esta chave no aplicativo. <strong>Guarde-a em lugar seguro</strong>: se perder o celular, é ela que recupera o acesso.
              </p>
              <div className="mt-2 flex items-center gap-2">
                <code className="min-w-0 flex-1 break-all rounded-lg bg-white px-2 py-1.5 font-mono text-xs dark:bg-black/30">{factor.secret}</code>
                <button
                  type="button"
                  onClick={copySecret}
                  className="shrink-0 rounded-lg border-2 border-pink-200 dark:border-pink-400/25 p-2 text-pink-600 dark:text-pink-300 hover:bg-white dark:hover:bg-white/10"
                  aria-label="Copiar chave"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}
        </li>
        <li>
          <strong>3.</strong> Digite o código de 6 dígitos que o aplicativo mostrar:
          <form onSubmit={submit} className="mt-3 space-y-4" noValidate>
            <CodeField value={code} onChange={(v) => { setError(null); setCode(v); }} disabled={!factor || loading} />
            {error && <FormError>{error}</FormError>}
            <Button type="submit" disabled={!factor || code.length !== 6 || loading} className={primaryButtonClass}>
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Ativar e entrar"}
            </Button>
          </form>
        </li>
      </ol>
    </AuthShell>
  );
};

export const StaffMfaGate = ({
  state,
  onVerified,
  onRetry,
  onLogout,
}: {
  state: MfaState;
  onVerified: () => void;
  onRetry: () => void;
  onLogout: () => void;
}) => {
  if (state.status === "challenge") return <Challenge factorId={state.factorId} onVerified={onVerified} onLogout={onLogout} />;
  if (state.status === "enroll") return <Enroll onVerified={onVerified} onLogout={onLogout} />;
  if (state.status === "error") {
    return (
      <AuthShell>
        <AuthTitle title="Algo deu errado" subtitle={state.message} />
        <Button onClick={onRetry} className={primaryButtonClass}>Tentar novamente</Button>
        <button type="button" onClick={onLogout} className="mt-4 text-center text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-pink-600">
          Sair da conta
        </button>
      </AuthShell>
    );
  }
  return (
    <div className="grid min-h-[100dvh] place-items-center">
      <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
    </div>
  );
};
