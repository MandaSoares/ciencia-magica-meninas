-- Filtro de comentários mais forte: ofensas, racismo, homofobia, machismo, ameaças,
-- letras separadas ("p u t a") e inglês básico. Vale no banco, não só na tela.
-- Correspondência por palavra/frase inteira (não bloqueia "circuito", "cálculo", "computador").

CREATE OR REPLACE FUNCTION public.squash_spaced_letters(input text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  -- junta sequências de letras soltas: "p u t a" -> "puta"
  SELECT coalesce(string_agg(piece, ' ' ORDER BY first_ord), '')
  FROM (
    SELECT min(ord) AS first_ord,
           CASE WHEN bool_and(is_single) THEN string_agg(tok, '' ORDER BY ord) ELSE string_agg(tok, ' ' ORDER BY ord) END AS piece
    FROM (
      SELECT tok, ord, length(tok) = 1 AS is_single,
             ord - row_number() OVER (PARTITION BY (length(tok) = 1) ORDER BY ord) AS grp
      FROM unnest(string_to_array(btrim(input), ' ')) WITH ORDINALITY AS t(tok, ord)
      WHERE tok <> ''
    ) x
    GROUP BY is_single, grp
  ) y
$$;

CREATE OR REPLACE FUNCTION public.validate_comment_content()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  blocked_words text[] := ARRAY['merda','bosta','caralho','krl','porra','foder','foda','fodase','fodasse','fdp','pqp','vsf','vtnc','tnc','cacete','buceta','bucetinha','piroca','cu','cuzao','arrombado','arrombada','vadia','vagabunda','vagabundo','puta','putinha','prostituta','retardado','retardada','imbecil','idiota','nojento','nojenta','otario','otaria','desgracado','desgracada','transar','punheta','masturbacao','porno','pornografia','piriquita','xoxota','tesao','babaca','cretino','cretina','burra','burrinha','feia','gorda','gordo','baleia','fuder','fudido','fudida','pau','rola','pinto','pirocudo','cuceta','cuzinho','safada','safado','piranha','cadela','corno','corna','escroto','escrota','lazarento','merdinha','trouxa','mongol','fuck','fucking','shit','bitch','nigger','nigga','faggot','retard','cunt','whore','slut','dick','pussy','asshole'];
  hate_phrases text[] := ARRAY['crioulo','crioula','macaco preto','macaca preta','preto sujo','preta suja','negro sujo','negra suja','negro fedido','negra fedida','cabelo de bombril','volta pra senzala','volte pra senzala','senzala','neguinho safado','sapatao','sapatona','viado','viadinho','bicha','bichinha','boiola','traveco','baitola','gay nojento','lesbica nojenta','nojo de gay','nazista','hitler tinha razao','lugar de mulher e na cozinha','mulher no volante','mulher nao sabe','menina nao sabe','menina nao serve','mulher nao serve','mongol','mongoloide','aleijado','retardado','retardada','nordestino burro','paraiba','japa burro','china burro','judeu sujo','gringo lixo','macumbeiro','lixo humano'];
  threat_phrases text[] := ARRAY['se mata','vai se matar','vou te matar','vou matar voce','vou te pegar','vou te bater','vou te estuprar','morra','morre logo','ninguem gosta de voce','ninguem te ama','suma daqui','some daqui'];
  contact_words text[] := ARRAY[
    'whatsapp','whats','wpp','zap','zapzap','telegram','discord','instagram','insta','tiktok',
    'snapchat','facebook','kwai','twitter'
  ];
  normalized text;
  squashed text;
  raw_lower text;
BEGIN
  IF NEW.content IS NULL OR char_length(btrim(NEW.content)) = 0 THEN
    RAISE EXCEPTION 'comentario_vazio' USING ERRCODE = 'check_violation';
  END IF;
  IF char_length(NEW.content) > 1000 THEN
    RAISE EXCEPTION 'comentario_longo' USING ERRCODE = 'check_violation';
  END IF;

  raw_lower := lower(NEW.content);
  normalized := ' ' || public.normalize_for_filter(NEW.content) || ' ';
  squashed := ' ' || public.squash_spaced_letters(btrim(normalized)) || ' ';

  IF squashed ~ ('\m(' || array_to_string(
       ARRAY(SELECT public.normalize_for_filter(w) FROM unnest(hate_phrases) w), '|') || ')\M')
     OR normalized ~ ('\m(' || array_to_string(
       ARRAY(SELECT public.normalize_for_filter(w) FROM unnest(hate_phrases) w), '|') || ')\M') THEN
    RAISE EXCEPTION 'discurso_de_odio' USING ERRCODE = 'check_violation';
  END IF;

  IF squashed ~ ('\m(' || array_to_string(
       ARRAY(SELECT public.normalize_for_filter(w) FROM unnest(threat_phrases) w), '|') || ')\M') THEN
    RAISE EXCEPTION 'ameaca' USING ERRCODE = 'check_violation';
  END IF;

  IF squashed ~ ('\m(' || array_to_string(
       ARRAY(SELECT public.normalize_for_filter(w) FROM unnest(blocked_words) w), '|') || ')\M')
     OR normalized ~ ('\m(' || array_to_string(
       ARRAY(SELECT public.normalize_for_filter(w) FROM unnest(blocked_words) w), '|') || ')\M') THEN
    RAISE EXCEPTION 'conteudo_inapropriado' USING ERRCODE = 'check_violation';
  END IF;

  IF raw_lower ~ '(https?://|www\.|[a-z0-9-]+\.(com|net|org|br|io|gg|me|ly)(\M|/))'
     OR raw_lower ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}'
     OR raw_lower ~ '(^|\s)@[a-z0-9._]{3,}'
     OR raw_lower ~ '\m9[0-9]{4}[\s.-][0-9]{4}\M'
     OR raw_lower ~ '\m[0-9]{10,13}\M'
     OR raw_lower ~ '\([0-9]{2}\)\s*[0-9]{4,5}[\s.-]?[0-9]{4}\M'
     OR raw_lower ~ '\m[0-9]{2}\s[0-9]{4,5}[\s.-]?[0-9]{4}\M'
     OR normalized ~ ('\m(' || array_to_string(contact_words, '|') || ')\M') THEN
    RAISE EXCEPTION 'dados_de_contato' USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.validate_comment_content() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.squash_spaced_letters(text) FROM PUBLIC, anon;
