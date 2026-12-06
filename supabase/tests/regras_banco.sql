-- =====================================================================
-- TESTES DE SEGURANÇA DO BANCO (RLS, 2FA da equipe, papéis, storage)
-- Roda em Postgres local/CI depois de boot_supabase_stub.sql + migrações.
-- NUNCA rodar em projeto real. Falha (exit != 0) se qualquer teste falhar.
-- =====================================================================
\set ON_ERROR_STOP on
\pset format unaligned
\pset tuples_only on

create table public.__t(name text, ok boolean);
grant all on public.__t to anon, authenticated;

-- executa o comando como quem chamou e devolve linhas afetadas; -1 se deu erro (RLS/permissão)
create function public.__rows(q text) returns int language plpgsql as $$
declare n int; begin execute q; get diagnostics n = row_count; return n;
exception when others then return -1; end $$;
-- ok(nome, condição)
create function public.__ok(n text, c boolean) returns void language sql as $$ insert into public.__t values (n, coalesce(c,false)) $$;
-- define a sessão simulada (equivale ao JWT do Supabase)
create function public.__as(uid uuid, aal text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated', 'aal', aal)::text, false) $$;
-- (só os auxiliares do teste; as funções reais mantêm as permissões das migrações)
grant execute on function public.__rows(text), public.__ok(text,boolean), public.__as(uuid,text) to anon, authenticated;

-- ---- permissões de execução vindas das migrações (checadas antes de qualquer grant do teste) ----
select public.__ok('Funções: anônimo NÃO executa has_role', not has_function_privilege('anon','public.has_role(uuid,public.app_role)','execute'));
select public.__ok('Funções: anônimo NÃO executa is_staff',  not has_function_privilege('anon','public.is_staff(uuid)','execute'));
select public.__ok('Funções: anônimo NÃO executa RPCs de equipe',
  not has_function_privilege('anon','public.set_user_role(uuid,text)','execute')
  and not has_function_privilege('anon','public.invite_staff(text,text)','execute')
  and not has_function_privilege('anon','public.admin_remove_user(uuid)','execute')
  and not has_function_privilege('anon','public.moderate_comment(uuid,text)','execute'));
select public.__ok('Funções: logada executa has_role',       has_function_privilege('authenticated','public.has_role(uuid,public.app_role)','execute'));

-- ---- pessoas ----
-- A = admin, E = editora, S1/S2 = estudantes
\set A '''00000000-0000-0000-0000-00000000000a'''
\set E '''00000000-0000-0000-0000-00000000000e'''
\set S1 '''00000000-0000-0000-0000-0000000000a1'''
\set S2 '''00000000-0000-0000-0000-0000000000a2'''
insert into auth.users(id, email) values
 (:A,'admin@teste.local'),(:E,'editora@teste.local'),(:S1,'s1@teste.local'),(:S2,'s2@teste.local');
delete from public.user_roles;
insert into public.user_roles(user_id, role) values (:A,'admin'),(:E,'editor');
insert into public.profiles(id,name,email,age) select id, email, email, 15 from auth.users on conflict (id) do nothing;
insert into public.blog_posts(id,title,excerpt,content,category,author_name,published) values
 ('11111111-1111-1111-1111-111111111111','pub','e','c','x','a',true),
 ('22222222-2222-2222-2222-222222222222','rascunho','e','c','x','a',false);
insert into public.experiment_comments(id,user_id,experiment_id,content) values
 ('33333333-3333-3333-3333-333333333333',:S1,'exp1','comentario da s1');

-- ================= 2FA DA EQUIPE =================
set role authenticated;
select public.__as(:A,'aal1');
select public.__ok('2FA: admin sem 2FA NÃO é admin',            not public.has_role(:A,'admin'));
select public.__ok('2FA: admin sem 2FA não cria conteúdo',      public.__rows($q$insert into public.learning_path_content(stem_area,level_number,title,description) values ('Ciência',99,'x','x')$q$) = -1);
select public.__ok('2FA: admin sem 2FA não muda papéis (RPC)',  public.__rows($q$select public.set_user_role('00000000-0000-0000-0000-0000000000a2','editor')$q$) = -1);
select public.__ok('2FA: admin sem 2FA não convida (RPC)',      public.__rows($q$select public.invite_staff('x@y.com','editor')$q$) = -1);
select public.__ok('2FA: admin sem 2FA não vê rascunhos',       (select count(*) from public.blog_posts where not published) = 0);
select public.__ok('2FA: admin sem 2FA ainda lê o PRÓPRIO papel (tela pede o 2FA)', (select count(*) from public.user_roles where user_id = :A) = 1);
select public.__ok('2FA: admin sem 2FA não lê papéis de outros', (select count(*) from public.user_roles where user_id <> :A) = 0);

select public.__as(:A,'aal2');
select public.__ok('2FA: admin com 2FA é admin',                public.has_role(:A,'admin'));
select public.__ok('2FA: admin com 2FA cria conteúdo',          public.__rows($q$insert into public.learning_path_content(stem_area,level_number,title,description) values ('Ciência',99,'x','x')$q$) = 1);
select public.__ok('2FA: admin com 2FA muda papel (RPC)',       public.__rows($q$select public.set_user_role('00000000-0000-0000-0000-0000000000a2','editor')$q$) = 1);
select public.__ok('2FA: admin com 2FA rebaixa S2 a estudante',   public.__rows($q$select public.set_user_role('00000000-0000-0000-0000-0000000000a2','user')$q$) = 1);
select public.__ok('2FA: admin com 2FA vê rascunhos',           (select count(*) from public.blog_posts where not published) = 1);

select public.__as(:E,'aal1');
select public.__ok('2FA: editora sem 2FA não cria conteúdo',    public.__rows($q$insert into public.learning_path_content(stem_area,level_number,title,description) values ('Ciência',98,'x','x')$q$) = -1);
select public.__ok('2FA: editora sem 2FA não edita',            public.__rows($q$update public.learning_path_content set title='hack' where level_number=99$q$) = 0);
select public.__ok('2FA: editora sem 2FA não apaga',            public.__rows($q$delete from public.learning_path_content where level_number=99$q$) = 0);
select public.__ok('2FA: editora sem 2FA não modera',           public.__rows($q$select public.moderate_comment('33333333-3333-3333-3333-333333333333','hide')$q$) = -1);
select public.__as(:E,'aal2');
select public.__ok('2FA: editora com 2FA cria conteúdo',        public.__rows($q$insert into public.learning_path_content(stem_area,level_number,title,description) values ('Ciência',98,'x','x')$q$) = 1);
select public.__ok('2FA: editora com 2FA edita',                public.__rows($q$update public.learning_path_content set title='ok' where level_number=98$q$) = 1);
select public.__ok('2FA: editora com 2FA apaga',                public.__rows($q$delete from public.learning_path_content where level_number=98$q$) = 1);
select public.__ok('2FA: editora com 2FA modera',               public.__rows($q$select public.moderate_comment('33333333-3333-3333-3333-333333333333','hide')$q$) >= 0);
select public.__ok('Papéis: editora NÃO muda papéis (RPC)',     public.__rows($q$select public.set_user_role('00000000-0000-0000-0000-0000000000a2','admin')$q$) = -1);
select public.__ok('Papéis: editora NÃO convida',               public.__rows($q$select public.invite_staff('x@y.com','editor')$q$) = -1);
select public.__ok('Papéis: editora NÃO remove pessoas',        public.__rows($q$select public.admin_remove_user('00000000-0000-0000-0000-0000000000a1')$q$) = -1);
select public.__ok('Papéis: editora NÃO escreve em user_roles', public.__rows($q$insert into public.user_roles(user_id,role) values ('00000000-0000-0000-0000-00000000000e','admin')$q$) = -1);

-- ================= ESTUDANTE =================
select public.__as(:S1,'aal1');
select public.__ok('Aluna: não cria conteúdo',                  public.__rows($q$insert into public.learning_path_content(stem_area,level_number,title,description) values ('Ciência',97,'x','x')$q$) = -1);
select public.__ok('Aluna: não se promove (insert user_roles)', public.__rows($q$insert into public.user_roles(user_id,role) values ('00000000-0000-0000-0000-0000000000a1','admin')$q$) = -1);
select public.__ok('Aluna: não vira admin via RPC',             public.__rows($q$select public.set_user_role('00000000-0000-0000-0000-0000000000a1','admin')$q$) = -1);
select public.__ok('Aluna: não convida',                        public.__rows($q$select public.invite_staff('x@y.com','admin')$q$) = -1);
select public.__ok('Aluna: não vê rascunhos do blog',           (select count(*) from public.blog_posts where not published) = 0);
select public.__ok('Aluna: vê post publicado',                  (select count(*) from public.blog_posts where id='11111111-1111-1111-1111-111111111111') = 1 and (select count(*) from public.blog_posts where not published) = 0);
select public.__ok('Aluna: não vê perfil de outra',             (select count(*) from public.profiles where id = :S2) = 0);
select public.__ok('Aluna: vê o próprio perfil',                (select count(*) from public.profiles where id = :S1) = 1);
select public.__ok('Aluna: não grava progresso de outra',       public.__rows($q$insert into public.completed_lessons(user_id,stem_area,lesson_id) values ('00000000-0000-0000-0000-0000000000a2','science',1)$q$) = -1);
select public.__ok('Aluna: não escreve XP direto',              public.__rows($q$insert into public.xp_events(user_id,kind,xp) values ('00000000-0000-0000-0000-0000000000a1','x',9999)$q$) = -1);
select public.__ok('Aluna: não edita likes de comentário',      public.__rows($q$update public.experiment_comments set likes = 999 where id='33333333-3333-3333-3333-333333333333'$q$) = -1);
select public.__ok('Aluna: não "desoculta" o próprio comentário', public.__rows($q$update public.experiment_comments set hidden = false where id='33333333-3333-3333-3333-333333333333'$q$) = -1);
select public.__ok('Aluna: comentário >1000 caracteres é recusado', public.__rows(format($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a1','e',%L)$q$, repeat('a',1001))) = -1);
select public.__ok('Aluna: não comenta como outra pessoa',      public.__rows($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a2','e','oi')$q$) = -1);

-- ---- filtro de comentários (ofensas, ódio, ameaças, letras separadas) ----
select public.__ok('Filtro: bloqueia palavrão',            public.__rows($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a1','e','que merda de experimento')$q$) = -1);
select public.__ok('Filtro: bloqueia letras separadas',    public.__rows($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a1','e','sua p u t a')$q$) = -1);
select public.__ok('Filtro: bloqueia racismo',             public.__rows($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a1','e','volta pra senzala')$q$) = -1);
select public.__ok('Filtro: bloqueia homofobia',           public.__rows($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a1','e','você é um v1ado')$q$) = -1);
select public.__ok('Filtro: bloqueia machismo',            public.__rows($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a1','e','lugar de mulher é na cozinha')$q$) = -1);
select public.__ok('Filtro: bloqueia ameaça',              public.__rows($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a1','e','vou te matar')$q$) = -1);
select public.__ok('Filtro: bloqueia inglês',              public.__rows($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a1','e','what the fuck')$q$) = -1);
select public.__ok('Filtro: libera ciência normal',        public.__rows($q$insert into public.experiment_comments(user_id,experiment_id,content) values ('00000000-0000-0000-0000-0000000000a1','e','Adorei! O circuito do computador enviado pela professora funcionou, que curiosidade e cálculo legal')$q$) = 1);
select public.__ok('Aluna: não modera',                         public.__rows($q$select public.moderate_comment('33333333-3333-3333-3333-333333333333','hide')$q$) = -1);
select public.__ok('Aluna: não remove pessoas',                 public.__rows($q$select public.admin_remove_user('00000000-0000-0000-0000-0000000000a2')$q$) = -1);
select public.__ok('Storage: aluna não sobe em content-images', public.__rows($q$insert into storage.objects(bucket_id,name) values ('content-images','x.png')$q$) = -1);
select public.__ok('Storage: aluna sobe na PRÓPRIA pasta',      public.__rows($q$insert into storage.objects(bucket_id,name) values ('profile-images','00000000-0000-0000-0000-0000000000a1/a.png')$q$) = 1);
select public.__ok('Storage: aluna não sobe na pasta de outra', public.__rows($q$insert into storage.objects(bucket_id,name) values ('profile-images','00000000-0000-0000-0000-0000000000a2/a.png')$q$) = -1);
select public.__as(:S1,'aal2');  -- ter 2FA não dá poder de equipe a quem não é equipe
select public.__ok('Aluna com aal2 continua sem poder de equipe', public.__rows($q$insert into public.learning_path_content(stem_area,level_number,title,description) values ('Ciência',96,'x','x')$q$) = -1);

-- ================= SEM LOGIN =================
-- (erro de permissão = bloqueado = correto; só é falha se devolver linhas)
reset role; select set_config('request.jwt.claims','',false); set role anon;
select public.__ok('Anônimo: não vê perfis',                    public.__rows($q$select * from public.profiles$q$) <= 0);
select public.__ok('Anônimo: não chama has_role',               public.__rows($q$select public.has_role('00000000-0000-0000-0000-00000000000a','admin')$q$) = -1);
select public.__ok('Anônimo: não lê papéis',                    public.__rows($q$select * from public.user_roles$q$) <= 0);
select public.__ok('Anônimo: não vê rascunhos',                 public.__rows($q$select * from public.blog_posts where not published$q$) <= 0);
select public.__ok('Anônimo: não vê progresso/XP',              public.__rows($q$select * from public.xp_events$q$) <= 0);
select public.__ok('Anônimo: não vê comentários',               public.__rows($q$select * from public.experiment_comments$q$) <= 0);
select public.__ok('Anônimo: não cria conteúdo',                public.__rows($q$insert into public.learning_path_content(stem_area,level_number,title,description) values ('Ciência',95,'x','x')$q$) = -1);

-- ================= RESULTADO =================
reset role;
\echo
select case when ok then 'PASSOU  ' else 'FALHOU  ' end || name from public.__t order by ok, name;
\echo
select format('%s testes, %s falhas', count(*), count(*) filter (where not ok)) from public.__t;
do $$ begin if exists (select 1 from public.__t where not ok) then raise exception 'TESTES FALHARAM'; end if; end $$;
