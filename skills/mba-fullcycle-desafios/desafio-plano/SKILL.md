---
name: desafio-plano
description: A partir do EXERCICIO.md de um desafio do MBA Full Cycle, escreve o PLANO.md (roteiro de estudo e implementação em etapas pequenas, orientado à aprendizagem) e o CLAUDE.md (instruções operacionais do exercício). Use sempre que o usuário pedir o plano de um desafio, "como implementar o exercício", "gerar PLANO.md e CLAUDE.md", "preparar o desafio para eu estudar" ou quiser refazer o plano depois de mudar uma decisão. Requer o EXERCICIO.md já gerado (skill desafio-enunciado); os scripts de validação ficam com a skill desafio-scripts.
---

# Plano de estudo de um desafio (PLANO.md + CLAUDE.md)

O aluno vai implementar o desafio etapa por etapa, com um agente ao lado que
conduz em passos pequenos, explica cada decisão e o ajuda a tomar as que são dele
(skill `desafio-execucao`). O objetivo não é só entregar: é **aprender os
conceitos** que o desafio cobra, acompanhando o desenvolvimento. O
`PLANO.md` é o roteiro que ele segue do fork até a entrega; o `CLAUDE.md` é o que
qualquer sessão nova precisa saber para ajudá-lo sem reler tudo.

Esta skill escreve esses dois arquivos na pasta do exercício e nada mais. Não gera
`EXERCICIO.md` (já existe) nem `scripts/` (outra skill), e não escreve em pastas de
outros desafios.

## O que esta fase não faz, e por quê

Esta fase só **lê e escreve documentos**. Não instale bibliotecas, não crie venv,
não suba Docker, não chame a aplicação nem o provider, não meça nada e não escreva
uma implementação de sondagem. Rodar o starter, comparar modelos, descobrir o
timeout padrão de um SDK: tudo isso acontece dentro das etapas, com o aluno
acompanhando, porque é ali que o resultado aparece e é explicado. Um resultado
escrito de antemão no plano é chute (não foi medido) e chega sem o contexto que
o torna compreensível.

A regra prática: o plano diz **o que ele vai descobrir e como descobrir**, não o
que vai encontrar.

- Em vez de "o SDK tem timeout de N segundos e M retries", escreva "descubra o
  timeout e o número de retries padrão do SDK (procure as constantes no pacote
  instalado em `<caminho>`) e compare com o limite do proxy".
- Em vez de "use streaming na feature X", apresente as perguntas que decidem e
  deixe a escolha como decisão da etapa, a registrar onde o enunciado mandar.

- Para uma pista de infraestrutura, aponte o lugar e deixe a conclusão com ele:
  "leia a diretiva X na documentação do proxy, inclusive como o upstream pode
  mudar esse comportamento por resposta", e não "o proxy faz buffer por padrão;
  mande o header Y".

Ao ler o starter você vai ver respostas (o que cada modelo devolve, onde está o
defeito proposital). Use isso para escrever boas perguntas e bons critérios de
verificação, sem transcrever a resposta. O teste é simples: se o enunciado trata o
ponto como pista, fricção ou "descubra", o plano não traz o resultado.

## Passos

### 1. Ler o enunciado

Leia o `EXERCICIO.md` inteiro. Se ele não existir na pasta, pare e peça para rodar
a skill `desafio-enunciado` primeiro. Levante, para usar depois:

- requisitos numerados e o "porquê" de cada um;
- restrições não negociáveis e o que está fora de escopo;
- critérios de aceite (numere-os por grupo, ex.: G1…G6, para poder mapeá-los);
- estrutura obrigatória do entregável e seções obrigatórias do README;
- marcos exigidos (tags, branches, arquivos com nome fixo);
- arquivos e pastas que não podem ser alterados;
- a "Ordem de execução sugerida", se existir;
- como a entrega é avaliada (o fluxo do corretor).

### 2. Ler o starter

Clone o repositório base indicado no enunciado numa pasta temporária (scratchpad),
só para **ler**: código, exemplos, contratos, README dos componentes, compose,
Dockerfiles, arquivos de dependências e o validador oficial, se houver. Anote o
hash do commit do starter (os scripts vão usá-lo para provar que os arquivos
protegidos não mudaram).

Versões exatas saem do enunciado e desses arquivos. Se faltar alguma (por exemplo,
de uma ferramenta que o enunciado deixa livre), consulte o índice público (PyPI,
Docker Hub) sem instalar, ou registre como decisão pendente da etapa que a usa.
Não escreva número de versão de memória.

Ponteiros de documentação são outra coisa: você pode indicar a página oficial e o
pacote onde procurar a partir do que sabe, mas como ponto de partida a confirmar.
Prefira "procure por `<termo>` no pacote instalado em `<diretório>`" e "na
documentação de X, a página sobre Y" a nomes de arquivo internos e URLs profundas
que você não conferiu; um link quebrado ou um arquivo que não existe naquela
versão custa mais ao aluno do que um ponteiro um pouco menos preciso.

Diga no plano o que fazer se o fork do aluno partir de um commit mais novo que o
anotado (atualizar o hash usado nas conferências).

Se a pasta de desafios tiver um desafio anterior já planejado, vale abrir o
`PLANO.md` dele para sentir o nível de detalhe. Só leitura; no formato, vale o
template desta skill, mesmo que o plano antigo use outro.

### 3. Separar as decisões

Antes de escrever, classifique cada escolha em um de três grupos:

1. **Fixada pelo enunciado ou pelo starter** (linguagem, framework, portas, nomes):
   não pergunte; registre na tabela com a citação.
2. **Escolha pessoal do aluno** que muda o plano inteiro: **pergunte**, de uma vez
   só, com uma recomendação e o motivo, logo depois de ler enunciado e starter e
   antes de escrever qualquer arquivo. O critério é: as alternativas levariam a
   etapas, comandos ou serviços diferentes em boa parte do plano? Costuma ser o
   caso de stack e linguagem quando são livres, da ferramenta central que o
   enunciado deixa a critério, do ambiente (Windows ou WSL) e do gerenciador de
   dependências. Em geral são de duas a quatro perguntas.
3. **Decisão que é o próprio objeto do exercício** (a arquitetura que ele precisa
   justificar num ADR, o modo de execução de cada feature): não pergunte e não
   decida agora. Vira "decisão da etapa N", com as opções reais, o trade-off de
   cada uma e a evidência que vai sustentá-la (o que medir antes). Na execução, o
   agente apresenta isso com uma recomendação e o aluno escolhe. Às vezes os
   critérios de aceite praticamente revelam a decisão (um tempo até o primeiro
   trecho, um "aceita e entrega depois"). Mesmo assim, nomeie a etapa pelo
   requisito de experiência, não pela solução, e escreva os contratos de cada
   alternativa na forma condicional do enunciado ("se usar X, então…").

Todo o resto decida você e informe o motivo no relatório final: nomes de arquivos
pessoais, ordem fina das etapas e escolhas pequenas que afetam uma etapa só (a
biblioteca de gráfico, o formato de um relatório). Para estas, escreva no plano
"sugestão: X; troque se preferir", com a versão consultada. Quando o enunciado
pede "um agente de IA de sua escolha", não pergunte: o plano fala em "o agente que
você estiver usando".

Se uma ferramenta escolhida no grupo 2 arrasta uma consequência (um serviço
extra, um banco, um passo de inicialização), registre a consequência como fato na
tabela de decisões e deixe o **como** para a etapa em que ela aparece, com o
requisito do enunciado que a cerca (por exemplo, a exigência de justificar cada
serviço adicional).

Em modo de planejamento (plan mode), o plano a apresentar é curto: os arquivos que
serão escritos, as perguntas do grupo 2 e as decisões que você tomou. As etapas do
exercício são o conteúdo do `PLANO.md`, escrito depois da aprovação.

### 4. Escrever o PLANO.md

Siga a estrutura de `references/estrutura-plano.md` (leia antes de escrever). Os
pontos que mais pesam na qualidade:

- **Etapas pequenas, uma responsabilidade cada.** Etapa 0 é entender; Etapa 1 é
  setup; as seguintes seguem a "Ordem de execução sugerida" do enunciado, quebrando
  um item em duas etapas quando ele junta responsabilidades diferentes; o fim
  cobre README, fluxo do avaliador e entrega (em uma etapa ou em duas, se o README
  for grande).
- **Etapa 0 é leitura, já dentro do clone; a prática começa depois do setup.** A
  Etapa 0 abre com o mínimo para ter o starter local: fork, clone, cópia do
  material pessoal, `.git/info/exclude` e `NOTAS.md` (ver "Regras da Etapa 0" em
  `references/estrutura-plano.md`). O resto do setup (ferramentas, dependências,
  `.gitignore`, base de `scripts/`) fica na Etapa 1. Se o primeiro item da ordem
  sugerida do enunciado já manda subir o ambiente ou chamar algo, ele vira a
  primeira etapa depois do setup (um "reconhecimento"), e a Etapa 0 fica com o
  que dá para entender lendo o enunciado e o starter clonado.
- **O rascunho da Etapa 0 é extração, não descoberta.** Tabelas de features,
  exigências de cada marco, lista de protegidos e fluxo do avaliador saem do
  enunciado: o plano diz que o agente os monta no `NOTAS.md` com a seção de
  origem e o aluno revisa. O que o enunciado trata como pista ou decisão continua
  com o aluno.
- **Documentos que nascem cedo.** Quando um marco intermediário (uma tag, por
  exemplo) já exige um pedaço do README ou de um ADR, a etapa que produz o fato
  escreve o rascunho daquela seção, e as etapas finais só fecham e conferem.
- **"Etapa N" é vocabulário do plano, não da entrega.** O plano numera etapas,
  mas o que ele manda escrever em ADR, README, `docs/` ou comentário de código
  não cita etapa nem "o usuário": quem lê a entrega não tem o plano, e o autor
  é o aluno. Quando um rascunho precisar apontar para algo que vem depois,
  aponte para o documento ou a decisão ("a política de fallback", "o ADR de
  execução"), não para o número da etapa. O mesmo vale para o `EXERCICIO.md`:
  ele fica fora do fork, então o texto dos entregáveis cita a seção do enunciado
  ("enunciado, requisito 3"), e não `EXERCICIO.md:213`. No plano e no
  `NOTAS.md`, a linha do `EXERCICIO.md` continua sendo a referência.
- **Tamanho que se lê.** Um desafio costuma caber em 10 a 20 etapas de 30 a 45
  linhas cada; com as tabelas e os apêndices, o plano fica entre 600 e 1.100
  linhas. Se estiver passando disso, corte repetição (o que já está no enunciado
  é citado em uma linha, não recontado) antes de cortar conceito ou verificação.
- **Cada etapa cita o enunciado** que a motiva e explica o conceito com palavras
  simples e o porquê. É um curso.
- **Cada etapa aponta onde conferir a API de verdade**: a seção da documentação
  oficial e o arquivo do pacote instalado no ambiente do aluno, para ele não
  depender da memória de ninguém.
- **Todo requisito, restrição e critério de aceite cai em alguma etapa.** Monte o
  mapa "critério → etapa" e inclua-o no plano. Se o starter tiver validador
  oficial, mapeie quais verificações passam a valer em cada etapa.
- **"Como verificar" é observável**: comando exato e resultado esperado. Inclua
  também a chamada `python3 scripts/validar_etapas.py --etapa N` em toda etapa.
  Os scripts não são escritos nesta fase: a skill `desafio-scripts` monta a base
  no setup (Etapa 1) e escreve a verificação de cada etapa quando o aluno vai
  começá-la, antes de implementar. Por isso o "✅" de cada etapa precisa ser
  preciso o bastante para virar verificação automática (o que chamar, o que
  esperar, em quanto tempo), e os comandos manuais garantem que o plano serve
  mesmo sem os scripts.
- **Etapas que retratam um estado passageiro** (diagnóstico da versão original,
  antes de uma tag) dizem isso com clareza: a verificação delas deixa de valer
  depois que o código evolui.

### 5. Escrever o CLAUDE.md

Siga `references/estrutura-claude-md.md`. Curto (de preferência abaixo de 200
linhas), só com o que um agente não infere do código nem do enunciado. As
restrições não negociáveis são **copiadas** do enunciado, não parafraseadas. A
seção "Compact Instructions" do modelo entra sempre, copiada literalmente. Em
"Situação atual", registre que o planejamento terminou, que nenhuma etapa foi
executada e que os scripts de validação ainda não existem (nascem na Etapa 1 e
crescem uma etapa por vez, com a skill `desafio-scripts`).

### 6. Revisar com olhos de aluno

Releia os dois arquivos conferindo:

- algum requisito, restrição, critério de aceite ou seção obrigatória ficou sem
  etapa?
- alguma etapa entrega a resposta de algo que o enunciado manda descobrir ou
  decidir?
- todo comando existe no starter ou no enunciado (nomes de serviço, portas,
  caminhos, tags)?
- a lista de arquivos protegidos está exata e aparece na Etapa 1 e no CLAUDE.md?
- algum texto que o plano manda pôr num entregável (ADR, README, comentário)
  cita "Etapa N", "o usuário" ou `EXERCICIO.md`?
- alguma versão foi escrita sem fonte?

### 7. Relatar

Liste os arquivos escritos, as decisões tomadas (com motivo), as decisões
pendentes (e em qual etapa serão tomadas) e o próximo passo: começar a Etapa 0
com a skill `desafio-execucao`.

## Marcar a origem de cada pergunta

Toda pergunta dirigida ao usuário começa com **⚙️ Skill:** (processo: escolhas
do grupo 2, como stack, ambiente e ferramenta; confirmar arquivos; sobrescrever um
plano existente) ou **👀 Exercício (EXERCICIO.md:N):** (conteúdo do desafio: uma
ambiguidade do enunciado que muda a entrega, com a linha do trecho). As perguntas
do grupo 3 não são feitas nesta fase; no `PLANO.md` elas aparecem no 👀 de cada
etapa e, na execução, são marcadas **👀 Exercício (PLANO.md:N):**. A convenção
completa, inclusive a regra de que perguntas de verificação criadas pelo agente
vêm sempre com opções, está na skill `desafio-execucao`.

## Idioma e tom

Documentos e explicações em português do Brasil. Frases diretas, exemplos quando
ajudam, sem jargão sem explicação. Onde houver trade-off, mostre os dois lados e
diga em que etapa e com qual evidência a decisão será tomada.
