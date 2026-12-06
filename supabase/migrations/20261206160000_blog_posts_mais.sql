-- Mais artigos publicados no blog (escritos com palavras próprias, com fontes quando há).
INSERT INTO public.blog_posts (title, excerpt, content, category, author_name, emoji, color_class, read_time, published)
SELECT p.t, p.e, p.c, p.cat, 'Equipe Conscientistas', p.em, p.col, p.rt, true
FROM (VALUES
('Como a internet funciona: do seu celular ao outro lado do mundo','Pacotes, endereços IP, DNS e cabos submarinos: a viagem de uma mensagem em menos de um segundo.','Quando você manda uma foto para uma amiga, ela não viaja inteira de uma vez. A internet quebra tudo em pedacinhos pequenos chamados **pacotes**, manda cada um por um caminho possível e a outra ponta monta tudo de novo. É como mandar um quebra-cabeça pelo correio, peça por peça, em envelopes diferentes.

# Os 4 personagens da viagem

1. **Endereço IP:** é o "CEP" de cada aparelho conectado. Sem ele, os pacotes não saberiam para onde ir.
2. **DNS:** é a agenda da internet. Você digita um nome fácil, como um site, e o DNS descobre o endereço IP correspondente.
3. **Roteadores:** funcionam como cruzamentos. Cada um olha o endereço do pacote e decide para qual rua mandar.
4. **Protocolos:** são as regras de convivência. O TCP, por exemplo, confere se todos os pacotes chegaram e pede de novo os que se perderam.

# E o Wi-Fi?

O Wi-Fi é só o último trechinho: ele leva os dados do seu celular até o roteador de casa por ondas de rádio. Dali em diante, tudo segue por cabos.

!curiosidade: A maior parte do tráfego entre continentes passa por cabos de fibra óptica no fundo do mar, e não por satélites. Dentro deles, os dados viajam como pulsos de luz.

# Teste você mesma

Abra o computador, procure o programa "Prompt de Comando" ou "Terminal" e use o comando **ping** seguido do nome de um site. Ele mostra quantos milissegundos um pacote leva para ir e voltar. Compare um site brasileiro com um de outro continente e veja a diferença.

!desafio: Descubra o que significa "latência" e explique para alguém da sua família por que ela importa em jogos online.','Tecnologia','🌐','bg-blue-100','6 min'),
('Pensamento computacional: 4 superpoderes para resolver qualquer problema','Dividir, achar padrões, simplificar e criar passo a passo: o que programadoras fazem e você já pode treinar sem computador.','Pensamento computacional não é pensar como um robô. É um jeito de organizar ideias para resolver problemas grandes sem se perder. E dá para treinar sem nenhum computador.

# Os 4 pilares

1. **Decomposição:** quebrar um problema grande em partes pequenas. Organizar uma festa vira: lista de convidados, comida, música, local.
2. **Reconhecimento de padrões:** perceber o que se repete. Se toda segunda você esquece o caderno, existe um padrão para resolver.
3. **Abstração:** guardar só o que importa. Um mapa de metrô ignora a forma exata das ruas e mostra apenas as estações e as conexões.
4. **Algoritmo:** escrever o passo a passo para outra pessoa conseguir repetir. Uma receita de bolo é um algoritmo.

# Exemplo prático

Problema: "Quero arrumar meu quarto". Decomposição: roupas, livros, cama, mesa. Padrão: tudo que está fora do lugar volta para a mesma caixa. Algoritmo: pegue um item, decida onde mora, guarde, repita até acabar.

!dica: Se você escreve um passo a passo e a outra pessoa trava em algum ponto, achou um bug no seu algoritmo. Ajustar é parte do processo.

# Por que isso serve para qualquer carreira

Médicas, engenheiras, advogadas e cientistas usam esses quatro pilares todo dia. Programação é só uma das formas de colocá-los para trabalhar.

!desafio: Escreva o algoritmo para "fazer um sanduíche" com o máximo de detalhes. Peça para alguém seguir exatamente o que está escrito, sem interpretar nada. Onde deu errado?','Tecnologia','🧠','bg-indigo-100','6 min'),
('Fibonacci e a razão áurea: o que é verdade e o que é mito','A sequência aparece mesmo na natureza, mas nem tudo o que dizem por aí é verdade.','A sequência de Fibonacci começa com 1 e 1, e cada número seguinte é a soma dos dois anteriores: 1, 1, 2, 3, 5, 8, 13, 21, 34... Ela ganhou o nome de Leonardo de Pisa, o Fibonacci, que a apresentou num livro de 1202 usando um problema de coelhos.

# Onde ela realmente aparece

- **Girassóis e pinhas:** as sementes e as escamas formam espirais. Contando as espirais em cada sentido, muitas vezes você encontra dois números de Fibonacci vizinhos, como 21 e 34.
- **Número de pétalas:** várias flores têm 3, 5, 8 ou 13 pétalas.
- **Árvore genealógica das abelhas:** o macho tem só mãe, a fêmea tem pai e mãe. Contando os ancestrais geração por geração, sai a sequência.

# A razão áurea

Divida um número da sequência pelo anterior: 21/13, 34/21, 55/34. Os resultados chegam cada vez mais perto de 1,618..., o número de ouro, simbolizado pela letra grega fi.

!atenção: Você deve ter ouvido que "tudo na natureza segue a razão áurea" ou que a Mona Lisa foi desenhada com ela. Isso é exagero. Muitas dessas medidas são escolhidas depois, de modo a encaixar. Em ciência, a pergunta certa é: eu medi antes de decidir o resultado?

# Por que acontece nas plantas

Quando uma planta cresce, cada folha ou semente nova nasce girando um certo ângulo em relação à anterior. O ângulo que evita sobreposição e aproveita melhor o espaço está ligado à razão áurea. É uma solução econômica, não magia.

!desafio: Pegue uma pinha ou um girassol (ou procure uma foto bem nítida) e conte as espirais em cada sentido. Quais números você achou? São vizinhos na sequência?','Matemática','🌻','bg-yellow-100','6 min'),
('Por que o céu é azul e o pôr do sol é vermelho?','A resposta está na luz do Sol, nas moléculas do ar e em um fenômeno chamado espalhamento.','A luz branca do Sol é uma mistura de todas as cores do arco-íris. Cada cor é uma onda de comprimento diferente: o vermelho tem ondas mais compridas e o azul, mais curtas.

# O que o ar faz com a luz

Quando a luz atravessa a atmosfera, esbarra em moléculas de gases, como nitrogênio e oxigênio. Essas moléculas desviam a luz em todas as direções. Esse desvio se chama **espalhamento de Rayleigh**, em homenagem ao físico britânico que o estudou. O ponto-chave: as ondas curtas, como o azul, são espalhadas muito mais do que as longas. Por isso, olhando para qualquer ponto do céu, você recebe luz azul vinda de todos os lados.

# E o violeta?

O violeta é espalhado ainda mais, mas o Sol emite menos dele, a atmosfera absorve parte e nossos olhos são menos sensíveis a essa cor. O resultado final que enxergamos é o azul.

# O pôr do sol

No fim do dia, a luz do Sol atravessa um caminho muito mais longo na atmosfera. Ao longo dele, quase todo o azul é espalhado para outras direções e sobra o laranja e o vermelho para chegar aos seus olhos.

!curiosidade: Em Marte, o céu durante o dia tem tom amarelado ou alaranjado e o pôr do sol tende ao azul, o contrário da Terra. A poeira e a atmosfera fina de lá mudam o jogo.

!desafio: Encha um copo transparente com água, pingue algumas gotas de leite e ilumine de lado com uma lanterna. Observe a cor vista de lado e a cor da luz que atravessa o copo. O que isso lembra?','Ciência','🌅','bg-sky-100','5 min'),
('7 hábitos de segurança digital para usar a internet com tranquilidade','Senhas fortes, verificação em duas etapas, golpes comuns e como pedir ajuda: o básico que protege você e sua família.','A internet é incrível, mas ter alguns cuidados evita muita dor de cabeça. Estes sete hábitos valem para qualquer idade.

1. **Use senhas longas.** Uma frase de 4 palavras aleatórias é mais difícil de adivinhar do que uma palavra com número no final. Evite nome, data de nascimento e sequências como 123456.
2. **Uma senha para cada conta.** Se uma senha vazar, as outras contas continuam protegidas. Um gerenciador de senhas ajuda a guardar tudo.
3. **Ative a verificação em duas etapas.** Mesmo que descubram sua senha, ainda precisam do código do aplicativo ou do celular.
4. **Desconfie de pressa e de prêmios.** Mensagens como "você ganhou" ou "sua conta será bloqueada hoje" são o truque preferido dos golpistas.
5. **Confira o endereço antes de clicar.** Golpes costumam imitar sites e mensagens de bancos, lojas e redes sociais.
6. **Pense antes de postar.** Foto da escola, do bairro ou do uniforme revela onde você está. O que vai para a internet é difícil de apagar.
7. **Peça ajuda.** Se alguém te deixar desconfortável, pedir fotos, segredos ou encontros, não responda, guarde a conversa e conte para um adulto de confiança.

!atenção: Nenhum site sério pede sua senha por mensagem, e-mail ou telefone.

# Onde aprender mais

O CERT.br publica a Cartilha de Segurança para Internet, gratuita e em português: https://cartilha.cert.br. A SaferNet Brasil oferece orientação e canal de ajuda sobre crimes e violações na internet: https://new.safernet.org.br.

!desafio: Abra as configurações de uma conta sua com a ajuda de um adulto e ative a verificação em duas etapas.','Tecnologia','🔐','bg-purple-100','6 min'),
('Como estudar melhor: técnicas que a ciência comprova','Praticar a lembrança, espaçar as revisões e misturar assuntos funcionam bem mais do que reler e grifar.','Muita gente estuda relendo o caderno e grifando o texto. Isso dá a sensação de que aprendeu, mas pesquisas sobre aprendizagem mostram que há técnicas bem mais eficientes.

# 3 técnicas que funcionam

1. **Prática de recuperação:** em vez de reler, feche o caderno e tente lembrar o que estudou: escreva, fale em voz alta ou responda perguntas. O esforço de lembrar é o que fortalece a memória.
2. **Revisão espaçada:** estudar um pouco em vários dias funciona melhor do que estudar tudo na véspera. Revise depois de 1 dia, 3 dias, uma semana e assim por diante.
3. **Intercalar assuntos:** misture tipos de problemas na mesma sessão. É mais difícil, mas treina o cérebro a escolher a estratégia certa.

# Bônus: ensine alguém

Explicar um assunto em voz alta, como se fosse para uma criança, mostra rapidamente o que você ainda não entendeu. Essa ideia é conhecida como técnica de Feynman.

!dica: Dormir bem faz parte do estudo. É durante o sono que o cérebro organiza o que você aprendeu.

# Um plano simples para esta semana

- Dia 1: estude 25 minutos e, depois, feche tudo e escreva o que lembra.
- Dia 2: faça 5 perguntas sobre o conteúdo e responda sem consultar.
- Dia 4: revise só o que errou.
- Dia 7: explique o assunto para alguém.

!desafio: Escolha uma matéria da escola e aplique o plano por uma semana. Compare com o jeito que você estudava antes.','Ciência','📚','bg-green-100','6 min'),
('Katherine Johnson, Dorothy Vaughan e Mary Jackson: as mulheres da corrida espacial','Três matemáticas e engenheiras que ajudaram a levar os Estados Unidos ao espaço, enfrentando barreiras de gênero e de raça.','Antes dos computadores eletrônicos serem comuns, a NASA contava com "computadoras humanas": mulheres que faziam cálculos complexos à mão. Três delas ficaram conhecidas pelo filme e pelo livro Estrelas Além do Tempo.

# Katherine Johnson

Matemática que calculou trajetórias de voos espaciais. Seus cálculos foram usados na missão de Alan Shepard, primeiro americano no espaço, em 1961. Em 1962, John Glenn pediu que ela conferisse os números calculados pelo computador antes do voo orbital. Em 2015, recebeu a Medalha Presidencial da Liberdade.

# Dorothy Vaughan

Chefiou o grupo de computadoras de West Area Computing e se tornou a primeira supervisora negra da NACA, antecessora da NASA. Quando chegaram os computadores eletrônicos, ela aprendeu a linguagem de programação FORTRAN e preparou sua equipe para a mudança.

# Mary Jackson

Começou como computadora e, em 1958, tornou-se a primeira engenheira negra da NASA. Para cursar as disciplinas exigidas, precisou de autorização especial para frequentar aulas numa escola que era só para brancos. Depois, dedicou-se a ajudar outras mulheres a avançarem na carreira.

!curiosidade: Na época, as regras de segregação racial separavam até banheiros e refeitórios no local de trabalho. Elas venceram essas barreiras com competência e persistência.

# O que aprender com elas

- Prepare-se para a próxima tecnologia: Dorothy aprendeu programação antes de ser obrigada.
- Confie nos números, mas confira: Katherine foi chamada para checar o computador.
- Abra portas para outras pessoas: Mary dedicou parte da carreira a isso.

Fonte: NASA, páginas de biografias de Katherine Johnson, Dorothy Vaughan e Mary Jackson (https://www.nasa.gov/history).

!desafio: Pesquise uma cientista brasileira e escreva um parágrafo sobre ela com suas palavras.','Matemática','🚀','bg-rose-100','7 min')
) AS p(t, e, c, cat, em, col, rt)
WHERE NOT EXISTS (SELECT 1 FROM public.blog_posts b WHERE b.title = p.t);

-- Fotos de banco de imagens estavam ligadas a cientistas reais (pessoas aleatórias).
-- Limpa: a tela mostra avatar com iniciais até que uma foto com licença seja enviada.
UPDATE public.career_areas_content
SET women = (
  SELECT COALESCE(jsonb_agg(CASE WHEN e->>'image' LIKE '%unsplash.com%' THEN jsonb_set(e, '{image}', '""') ELSE e END), '[]'::jsonb)
  FROM jsonb_array_elements(women) e
)
WHERE women::text LIKE '%unsplash.com%';
