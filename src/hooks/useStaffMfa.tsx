import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type MfaState =
  | { status: "loading" }
  | { status: "ok" }
  | { status: "challenge"; factorId: string }
  | { status: "enroll" }
  | { status: "error"; message: string };

/**
 * 2FA (TOTP) da equipe. A tela só libera o painel com sessão AAL2; o banco
 * também exige AAL2 (migração 20261205120000), então burlar a tela não adianta.
 */
export const useStaffMfa = (enabled: boolean) => {
  const queryClient = useQueryClient();
  const [state, setState] = useState<MfaState>({ status: "loading" });

  const refresh = useCallback(async () => {
    const { data: aal, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error || !aal) {
      setState({ status: "error", message: "Não foi possível verificar a segurança da conta. Tente novamente." });
      return;
    }
    if (aal.currentLevel === "aal2") {
      setState({ status: "ok" });
      return;
    }
    const { data: factors, error: fErr } = await supabase.auth.mfa.listFactors();
    if (fErr) {
      setState({ status: "error", message: "Não foi possível verificar a segurança da conta. Tente novamente." });
      return;
    }
    const verified = factors?.totp?.[0]; // listFactors().totp só traz fatores verificados
    setState(verified ? { status: "challenge", factorId: verified.id } : { status: "enroll" });
  }, []);

  useEffect(() => {
    if (!enabled) return;
    setState({ status: "loading" });
    refresh();
  }, [enabled, refresh]);

  /** Chamar depois de confirmar o código: refaz as consultas que falharam em AAL1. */
  const onVerified = useCallback(async () => {
    await queryClient.invalidateQueries();
    await refresh();
  }, [queryClient, refresh]);

  return { state, refresh, onVerified };
};
