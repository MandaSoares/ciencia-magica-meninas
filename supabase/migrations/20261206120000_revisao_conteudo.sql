-- Revisão de conteúdo: vídeos válidos em português, mulheres verificadas e posts do blog.
-- Idempotente: pode rodar mais de uma vez.

UPDATE public.learning_path_content x
SET lessons = regexp_replace(x.lessons::text, 'embed/[A-Za-z0-9_-]{11}', 'embed/' || v.vid, 'g')::jsonb
FROM (VALUES
  ('Ciência',1,'CU42FzU-8x0'),
  ('Ciência',2,'oVh9vlnotbc'),
  ('Ciência',3,'VrUvy1N66U0'),
  ('Ciência',4,'W9fnE9NdFzo'),
  ('Ciência',5,'JBDXF_fsXTw'),
  ('Ciência',6,'X4Xj2wFHtVs'),
  ('Engenharia',1,'kJyQw1k78yg'),
  ('Engenharia',2,'tvIk729n_rI'),
  ('Engenharia',3,'fYtaunbpRjU'),
  ('Engenharia',4,'Gg0TXNXgz-w'),
  ('Engenharia',5,'29zvPVPKFtI'),
  ('Engenharia',6,'pePwanVxtog'),
  ('Matemática',1,'3KpcDTWvnhM'),
  ('Matemática',2,'cHZWZhHQq4g'),
  ('Matemática',3,'AYZFgGofR30'),
  ('Matemática',4,'oQtjuoApc7c'),
  ('Matemática',5,'azedx0uou64'),
  ('Matemática',6,'QnxpGenkkUE'),
  ('Tecnologia',1,'WULwZ6v_Ai8'),
  ('Tecnologia',2,'A-hNZjcaS-Q'),
  ('Tecnologia',3,'JaTf3dhx464'),
  ('Tecnologia',4,'yVq0YbBWKfE'),
  ('Tecnologia',5,'HNBtdyMjxKU'),
  ('Tecnologia',6,'MAIOpKlS7vM')
) AS v(area, nivel, vid)
WHERE x.stem_area = v.area AND x.level_number = v.nivel;

UPDATE public.modules_content x
SET lessons = regexp_replace(x.lessons::text, 'embed/[A-Za-z0-9_-]{11}', 'embed/' || v.vid, 'g')::jsonb
FROM (VALUES
  ('Ciência','Ciências da Natureza Aplicada','-Wspyt1skek'),
  ('Ciência','Física Divertida','3ESkxyY9qio'),
  ('Ciência','Laboratório Científico em Casa','MQVyvzQQL3Y'),
  ('Engenharia','Engenharia Aeroespacial Básica','djkCnGD70bA'),
  ('Engenharia','Engenharia Mecânica para Iniciantes','1cLd3zoe5WQ'),
  ('Matemática','Matemática Criativa','XjOUoLfoLo8'),
  ('Tecnologia','Desenvolvimento Web','PaOOO2VdBoc'),
  ('Tecnologia','Inteligência Artificial','p33lQqS1PnY'),
  ('Tecnologia','Programação Poderosa','gMxQ8vxH9Vk'),
  ('Tecnologia','Segurança Digital','IRYbq9EMyNM')
) AS v(area, titulo, vid)
WHERE x.stem_area = v.area AND x.title = v.titulo;

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('Cláudia Bauzer Medeiros') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Jean Sammet", "achievement": "Participou do desenho da linguagem COBOL e criou a FORMAC; presidiu a ACM entre 1974 e 1976.", "story": "Jean Sammet foi matemática e cientista da computação nos Estados Unidos. Nos anos 1950 e 1960 trabalhou com linguagens de programação em empresas como a IBM, participou do comitê que definiu o COBOL e liderou o desenvolvimento da FORMAC, uma linguagem para manipular fórmulas matemáticas. Escreveu um livro de referência sobre a história das linguagens de programação e foi presidente da ACM, a maior associação profissional de computação do mundo.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Jean Sammet", "achievement": "Participou do desenho da linguagem COBOL e criou a FORMAC; presidiu a ACM entre 1974 e 1976.", "story": "Jean Sammet foi matemática e cientista da computação nos Estados Unidos. Nos anos 1950 e 1960 trabalhou com linguagens de programação em empresas como a IBM, participou do comitê que definiu o COBOL e liderou o desenvolvimento da FORMAC, uma linguagem para manipular fórmulas matemáticas. Escreveu um livro de referência sobre a história das linguagens de programação e foi presidente da ACM, a maior associação profissional de computação do mundo.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}]'::jsonb
WHERE career_id = 'software-engineering';

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Cláudia Bauzer Medeiros", "achievement": "Professora titular da Unicamp, referência em bancos de dados e dados geoespaciais; já presidiu a Sociedade Brasileira de Computação.", "story": "Cláudia Bauzer Medeiros é professora do Instituto de Computação da Unicamp e pesquisa bancos de dados, sistemas de informação geográfica e ciência computacionalmente intensiva, com aplicações como agricultura e meio ambiente. Presidiu a Sociedade Brasileira de Computação e é uma voz ativa pela participação de mulheres na computação.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Cláudia Bauzer Medeiros", "achievement": "Professora titular da Unicamp, referência em bancos de dados e dados geoespaciais; já presidiu a Sociedade Brasileira de Computação.", "story": "Cláudia Bauzer Medeiros é professora do Instituto de Computação da Unicamp e pesquisa bancos de dados, sistemas de informação geográfica e ciência computacionalmente intensiva, com aplicações como agricultura e meio ambiente. Presidiu a Sociedade Brasileira de Computação e é uma voz ativa pela participação de mulheres na computação.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}]'::jsonb
WHERE career_id = 'data-science';

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('Virgínia Fernandes Mota') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Nina da Hora", "achievement": "Cientista da computação brasileira que pesquisa ética em inteligência artificial e racismo algorítmico.", "story": "Nina da Hora é cientista da computação e pesquisadora brasileira. Estuda como sistemas de IA, como o reconhecimento facial, podem reproduzir discriminações e defende tecnologia mais justa e transparente. Também atua na divulgação de ciência e tecnologia para jovens.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Nina da Hora", "achievement": "Cientista da computação brasileira que pesquisa ética em inteligência artificial e racismo algorítmico.", "story": "Nina da Hora é cientista da computação e pesquisadora brasileira. Estuda como sistemas de IA, como o reconhecimento facial, podem reproduzir discriminações e defende tecnologia mais justa e transparente. Também atua na divulgação de ciência e tecnologia para jovens.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}]'::jsonb
WHERE career_id = 'ai-ml';

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('Aura Munoz') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Brenda Romero", "achievement": "Designer de jogos e professora; trabalhou na série Wizardry e criou o jogo de tabuleiro Train.", "story": "Brenda Romero começou a trabalhar com jogos nos anos 1980 e participou de títulos clássicos de RPG. Como designer, criou o jogo de tabuleiro Train, que usa a mecânica de um jogo para provocar reflexão sobre responsabilidade e história. Também é professora de design de jogos e defende o uso de jogos como forma de expressão e de ensino.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Brenda Romero", "achievement": "Designer de jogos e professora; trabalhou na série Wizardry e criou o jogo de tabuleiro Train.", "story": "Brenda Romero começou a trabalhar com jogos nos anos 1980 e participou de títulos clássicos de RPG. Como designer, criou o jogo de tabuleiro Train, que usa a mecânica de um jogo para provocar reflexão sobre responsabilidade e história. Também é professora de design de jogos e defende o uso de jogos como forma de expressão e de ensino.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}]'::jsonb
WHERE career_id = 'game-development';

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('Wanda Sigaud') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Sônia Guimarães", "achievement": "Física brasileira, professora do ITA e a primeira mulher negra doutora em Física no Brasil.", "story": "Sônia Guimarães é doutora em Física pela Universidade de Manchester, no Reino Unido, e professora do Instituto Tecnológico de Aeronáutica (ITA), em São José dos Campos. Pesquisa materiais semicondutores e sensores e é conhecida por incentivar meninas e jovens negros a seguirem carreiras em ciência e engenharia.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}, {"name": "Mae Jemison", "achievement": "Engenheira e médica, primeira mulher negra a viajar ao espaço (missão Endeavour, 1992).", "story": "Mae Jemison é engenheira química, médica e ex-astronauta da NASA. Em 1992 voou a bordo do ônibus espacial Endeavour e se tornou a primeira mulher negra no espaço. Depois da NASA, passou a trabalhar com educação científica e tecnologia, incentivando jovens a seguir carreiras em ciência.", "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Sônia Guimarães", "achievement": "Física brasileira, professora do ITA e a primeira mulher negra doutora em Física no Brasil.", "story": "Sônia Guimarães é doutora em Física pela Universidade de Manchester, no Reino Unido, e professora do Instituto Tecnológico de Aeronáutica (ITA), em São José dos Campos. Pesquisa materiais semicondutores e sensores e é conhecida por incentivar meninas e jovens negros a seguirem carreiras em ciência e engenharia.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}, {"name": "Mae Jemison", "achievement": "Engenheira e médica, primeira mulher negra a viajar ao espaço (missão Endeavour, 1992).", "story": "Mae Jemison é engenheira química, médica e ex-astronauta da NASA. Em 1992 voou a bordo do ônibus espacial Endeavour e se tornou a primeira mulher negra no espaço. Depois da NASA, passou a trabalhar com educação científica e tecnologia, incentivando jovens a seguir carreiras em ciência.", "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400"}]'::jsonb
WHERE career_id = 'aerospace-engineering';

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('Zilda Arns Neumann') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Patricia Bath", "achievement": "Oftalmologista que inventou o Laserphaco Probe, aparelho para tratar catarata, e foi a primeira mulher negra a receber uma patente médica nos EUA.", "story": "Patricia Bath foi médica oftalmologista e pesquisadora nos Estados Unidos. Desenvolveu o Laserphaco Probe, que usa laser para remover catarata com mais precisão, e patenteou a invenção em 1988. Também cofundou uma organização dedicada à prevenção da cegueira e defendeu o acesso a cuidados oftalmológicos para comunidades carentes.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Patricia Bath", "achievement": "Oftalmologista que inventou o Laserphaco Probe, aparelho para tratar catarata, e foi a primeira mulher negra a receber uma patente médica nos EUA.", "story": "Patricia Bath foi médica oftalmologista e pesquisadora nos Estados Unidos. Desenvolveu o Laserphaco Probe, que usa laser para remover catarata com mais precisão, e patenteou a invenção em 1988. Também cofundou uma organização dedicada à prevenção da cegueira e defendeu o acesso a cuidados oftalmológicos para comunidades carentes.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}]'::jsonb
WHERE career_id = 'biomedical-engineering';

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('Sueli Corrêa de Faria', 'Mária Teresa de Alvarenga Crespo') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Thelma Krug", "achievement": "Pesquisadora brasileira do INPE e vice-presidente do IPCC, o painel da ONU sobre mudanças climáticas.", "story": "Thelma Krug é engenheira cartógrafa e pesquisadora do Instituto Nacional de Pesquisas Espaciais (INPE). Trabalha com monitoramento de florestas e inventários de emissões de gases de efeito estufa e foi eleita vice-presidente do IPCC, o painel de cientistas da ONU que avalia as mudanças climáticas.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}, {"name": "Sylvia Earle", "achievement": "Oceanógrafa, ex-cientista-chefe da NOAA e fundadora da organização Mission Blue.", "story": "Sylvia Earle é oceanógrafa e exploradora americana, com milhares de horas de mergulho em pesquisa. Foi cientista-chefe da NOAA, agência americana de oceano e atmosfera, e lidera a Mission Blue, que promove áreas marinhas protegidas para conservar a vida nos oceanos.", "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Thelma Krug", "achievement": "Pesquisadora brasileira do INPE e vice-presidente do IPCC, o painel da ONU sobre mudanças climáticas.", "story": "Thelma Krug é engenheira cartógrafa e pesquisadora do Instituto Nacional de Pesquisas Espaciais (INPE). Trabalha com monitoramento de florestas e inventários de emissões de gases de efeito estufa e foi eleita vice-presidente do IPCC, o painel de cientistas da ONU que avalia as mudanças climáticas.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}, {"name": "Sylvia Earle", "achievement": "Oceanógrafa, ex-cientista-chefe da NOAA e fundadora da organização Mission Blue.", "story": "Sylvia Earle é oceanógrafa e exploradora americana, com milhares de horas de mergulho em pesquisa. Foi cientista-chefe da NOAA, agência americana de oceano e atmosfera, e lidera a Mission Blue, que promove áreas marinhas protegidas para conservar a vida nos oceanos.", "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400"}]'::jsonb
WHERE career_id = 'environmental-engineering';

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('Graziela Tonin') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Ayanna Howard", "achievement": "Roboticista americana que trabalhou em tecnologia para robôs de exploração de Marte no JPL da NASA e hoje lidera uma faculdade de engenharia.", "story": "Ayanna Howard é engenheira e roboticista. Trabalhou no Laboratório de Propulsão a Jato (JPL) da NASA com sistemas de navegação para exploração planetária e depois pesquisou robôs que auxiliam crianças em terapia e educação. Foi professora no Georgia Tech e hoje é reitora da Faculdade de Engenharia da Ohio State University.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Ayanna Howard", "achievement": "Roboticista americana que trabalhou em tecnologia para robôs de exploração de Marte no JPL da NASA e hoje lidera uma faculdade de engenharia.", "story": "Ayanna Howard é engenheira e roboticista. Trabalhou no Laboratório de Propulsão a Jato (JPL) da NASA com sistemas de navegação para exploração planetária e depois pesquisou robôs que auxiliam crianças em terapia e educação. Foi professora no Georgia Tech e hoje é reitora da Faculdade de Engenharia da Ohio State University.", "image": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400"}]'::jsonb
WHERE career_id = 'robotics';

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('C. R. Rao (colaboradora: Bhama Srinivasan)', 'Elza Furtado Gomide') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Nancy Reid", "achievement": "Estatística canadense da Universidade de Toronto, referência em teoria estatística e inferência.", "story": "Nancy Reid é professora da Universidade de Toronto e uma das principais pesquisadoras de teoria estatística, com foco em inferência baseada em verossimilhança. Recebeu importantes prêmios internacionais e é muito citada por quem estuda como tirar conclusões confiáveis a partir de dados.", "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400"}, {"name": "Florence Nightingale David", "achievement": "Estatística britânica que escreveu uma história clássica da probabilidade e fundou o departamento de estatística da Universidade da Califórnia em Riverside.", "story": "Florence Nightingale David trabalhou com estatística e probabilidade no Reino Unido e nos Estados Unidos. É autora do livro Games, Gods and Gambling, sobre a história da probabilidade, e ajudou a criar o departamento de estatística da Universidade da Califórnia em Riverside.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Nancy Reid", "achievement": "Estatística canadense da Universidade de Toronto, referência em teoria estatística e inferência.", "story": "Nancy Reid é professora da Universidade de Toronto e uma das principais pesquisadoras de teoria estatística, com foco em inferência baseada em verossimilhança. Recebeu importantes prêmios internacionais e é muito citada por quem estuda como tirar conclusões confiáveis a partir de dados.", "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400"}, {"name": "Florence Nightingale David", "achievement": "Estatística britânica que escreveu uma história clássica da probabilidade e fundou o departamento de estatística da Universidade da Califórnia em Riverside.", "story": "Florence Nightingale David trabalhou com estatística e probabilidade no Reino Unido e nos Estados Unidos. É autora do livro Games, Gods and Gambling, sobre a história da probabilidade, e ajudou a criar o departamento de estatística da Universidade da Califórnia em Riverside.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}]'::jsonb
WHERE career_id = 'statistics';

UPDATE public.career_areas_content
SET women = COALESCE((SELECT jsonb_agg(e) FROM jsonb_array_elements(women) e WHERE e->>'name' NOT IN ('Mary Frances Lyon', 'Emilie du Châtelet', 'Maria Thereza Velloso de Oliveira') AND e->>'name' NOT IN (SELECT n->>'name' FROM jsonb_array_elements('[{"name": "Florence Nightingale", "achievement": "Usou estatísticas de mortalidade e gráficos para convencer o governo britânico a reformar hospitais.", "story": "Florence Nightingale analisou dados de mortes de soldados na Guerra da Crimeia e mostrou, com gráficos inovadores, que a maioria das mortes vinha de doenças ligadas às más condições sanitárias. É um exemplo clássico de como números sobre risco e mortalidade orientam decisões importantes, a base do trabalho de atuárias hoje.", "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400"}, {"name": "Florence Nightingale David", "achievement": "Historiadora e estatística da probabilidade, base matemática do cálculo de riscos.", "story": "A probabilidade é a base do trabalho atuarial. Florence Nightingale David estudou como as ideias de probabilidade surgiram e evoluíram, desde jogos de azar até aplicações científicas, ajudando a explicar de onde vêm as ferramentas usadas para medir risco.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}]'::jsonb) n)), '[]'::jsonb) || '[{"name": "Florence Nightingale", "achievement": "Usou estatísticas de mortalidade e gráficos para convencer o governo britânico a reformar hospitais.", "story": "Florence Nightingale analisou dados de mortes de soldados na Guerra da Crimeia e mostrou, com gráficos inovadores, que a maioria das mortes vinha de doenças ligadas às más condições sanitárias. É um exemplo clássico de como números sobre risco e mortalidade orientam decisões importantes, a base do trabalho de atuárias hoje.", "image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400"}, {"name": "Florence Nightingale David", "achievement": "Historiadora e estatística da probabilidade, base matemática do cálculo de riscos.", "story": "A probabilidade é a base do trabalho atuarial. Florence Nightingale David estudou como as ideias de probabilidade surgiram e evoluíram, desde jogos de azar até aplicações científicas, ajudando a explicar de onde vêm as ferramentas usadas para medir risco.", "image": "https://images.unsplash.com/photo-1587614382346-4ec70e388b28?w=400"}]'::jsonb
WHERE career_id = 'actuarial-science';

UPDATE public.career_areas_content
SET women = jsonb_set(women, ARRAY[(SELECT (ord-1)::text FROM jsonb_array_elements(women) WITH ORDINALITY t(e,ord) WHERE e->>'name'='Joana D''Arc Félix de Souza')], (women->(SELECT (ord-1)::int FROM jsonb_array_elements(women) WITH ORDINALITY t(e,ord) WHERE e->>'name'='Joana D''Arc Félix de Souza')) || '{"story":"Joana D''Arc Félix de Souza nasceu em Franca (SP), estudou em escola pública e se tornou doutora em Química pela Unicamp. Sua pesquisa transforma resíduos, como o bagaço de cana, em carvão ativado, um material usado para purificar água e tratar efluentes. Sua trajetória mostra como ciência, inovação e sustentabilidade caminham juntas."}'::jsonb)
WHERE career_id='chemistry' AND EXISTS (SELECT 1 FROM jsonb_array_elements(women) e WHERE e->>'name'='Joana D''Arc Félix de Souza');

INSERT INTO public.blog_posts (title, excerpt, content, category, author_name, emoji, color_class, read_time, published)
SELECT p.t, p.e, p.c, p.cat, 'Equipe Conscientistas', p.em, p.col, p.rt, true
FROM (VALUES
  ('Meninas Digitais: por onde começar em computação','O programa da Sociedade Brasileira de Computação que incentiva meninas a descobrirem a área.','O programa Meninas Digitais, da Sociedade Brasileira de Computação (SBC), reúne projetos de universidades de todo o país para despertar o interesse de meninas e jovens por computação. As ações incluem oficinas de programação, robótica, jogos e encontros com profissionais da área.

**Como aproveitar**

1. Procure projetos do programa perto da sua cidade ou participe das atividades online.
2. Comece com ferramentas visuais, como o Scratch, antes de partir para linguagens de texto.
3. Monte um grupo de estudo com amigas: aprender junto ajuda a manter a motivação.

Não é preciso saber nada antes. O importante é começar com um projeto pequeno e ir aumentando aos poucos.

**Fonte:** Programa Meninas Digitais – SBC (https://meninas.sbc.org.br)','Tecnologia','💻','bg-blue-100','5 min'),
  ('11 de fevereiro: Dia de Mulheres e Meninas na Ciência','Por que a ONU criou uma data para lembrar que a ciência precisa de todas.','Em 11 de fevereiro se comemora o Dia Internacional de Mulheres e Meninas na Ciência, data criada pela Assembleia Geral da ONU. A ideia é reconhecer o papel das mulheres na ciência e incentivar a participação de meninas nas áreas de ciência, tecnologia, engenharia e matemática.

**Por que isso importa**

Ainda hoje, mulheres são minoria em várias carreiras de STEM em muitos países. Isso não acontece por falta de capacidade, e sim por estereótipos, falta de referências e de incentivo desde cedo.

**O que você pode fazer**

- Pesquisar uma cientista e contar a história dela para a turma.
- Participar de feiras de ciências e olimpíadas.
- Incentivar uma amiga a tentar um experimento ou um curso novo.

**Fonte:** ONU / UNESCO – Dia Internacional de Mulheres e Meninas na Ciência (https://www.un.org/en/observances/women-and-girls-in-science-day)','Ciência','🔬','bg-pink-100','4 min'),
  ('Como o telescópio James Webb enxerga o universo','Um telescópio que observa luz infravermelha para ver galáxias muito antigas.','O telescópio espacial James Webb foi lançado em dezembro de 2021 e observa o universo principalmente em luz infravermelha. Essa luz atravessa nuvens de poeira que bloqueiam a luz visível, o que permite estudar estrelas em formação e galáxias muito distantes, cuja luz demorou bilhões de anos para chegar até nós.

**Por que o espelho é tão grande?**

Quanto maior o espelho, mais luz o telescópio coleta e mais fracos são os objetos que ele consegue ver. O espelho do Webb é formado por segmentos hexagonais que se abriram no espaço depois do lançamento.

**Para pensar:** como a luz de uma galáxia distante pode nos mostrar como o universo era no passado?

**Fonte:** NASA – Webb (https://science.nasa.gov/mission/webb/)','Ciência','🔭','bg-purple-100','4 min')
) AS p(t, e, c, cat, em, col, rt)
WHERE NOT EXISTS (SELECT 1 FROM public.blog_posts b WHERE b.title = p.t);
