-- =====================================================================
-- 2FA OBRIGATÓRIO PARA A EQUIPE (admin e editora)
--
-- Se a senha de uma conta de equipe vazar, o 2FA impede o acesso ao
-- conteúdo e às pessoas. A regra fica NO BANCO (não só na tela):
-- has_role()/is_staff() só retornam true para admin/editor quando a
-- sessão atual passou pelo segundo fator (JWT com aal = 'aal2').
--
-- Papel "estudante" não é afetado. A própria linha em user_roles continua
-- legível pelo dono (policy auth.uid() = user_id), o que permite à tela
-- saber que a pessoa é da equipe e pedir o 2FA.
-- =====================================================================

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
  AND (
    -- papéis de equipe exigem 2FA concluído quando a checagem é sobre a própria sessão
    _role::text NOT IN ('admin', 'editor')
    OR auth.uid() IS NULL                 -- contexto interno (migração, trigger, service_role)
    OR _user_id IS DISTINCT FROM auth.uid()
    OR COALESCE(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role IN ('admin', 'editor')
  )
  AND (
    auth.uid() IS NULL
    OR _user_id IS DISTINCT FROM auth.uid()
    OR COALESCE(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.is_staff(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO authenticated;
