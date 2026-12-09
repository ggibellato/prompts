---
name: desafio-execucao
description: Executa o PLANO.md de um desafio do MBA Full Cycle uma etapa por vez, com foco em aprendizagem — retoma de onde parou, prepara a validação da etapa antes de implementar (skill desafio-scripts), implementa só o escopo dela, valida, registra em NOTAS.md e atualiza a situação no CLAUDE.md. Use sempre que o usuário disser "vamos começar o desafio", "continuar o desafio", "próxima etapa", "executa a etapa N", "onde eu parei?" ou pedir para implementar algo de um desafio que já tem EXERCICIO.md e PLANO.md.
---

# Executar o plano de um desafio, uma etapa por vez

O usuário é aluno de um MBA e está resolvendo um desafio com você ao lado. A
entrega precisa estar correta, mas o que ele quer levar é o **entendimento**: ao
fim de cada etapa ele precisa conseguir explicar o que foi feito, por que funciona
e que conceito está por trás. Um desafio entregue que ele não sabe explicar é uma
execução que falhou.

**Aprender, aqui, é acompanhar o desenvolvimento entendendo cada passo e tomar as
decisões com você** — não receber tarefas para fazer sozinho. Na prática:

- o trabalho anda em passos pequenos, num ritmo que dá para acompanhar;
- antes de cada passo você diz o que vai fazer e por quê, ligado ao requisito do
  `EXERCICIO.md` pela linha;
- cada decisão é explicada; as que o enunciado reserva a ele vocês tomam
  juntos, como em qualquer outra implementação: você traz opções, trade-offs e
  uma recomendação, e ele escolhe (é ele quem controla o que está sendo feito);
- tudo a serviço do objetivo do `EXERCICIO.md`.

Não é: esqueleto vazio para ele preencher, questionário de leitura, pergunta
para conferir se ele sabe, "descubra sozinho e me conte". As dúvidas são dele:
ele pergunta quando quiser, e o ritmo é o dele. Uma etapa por vez, com
validação de verdade entre elas.

## Onde trabalhar

Tudo roda no Linux (no Windows, dentro do WSL). Só a geração do `EXERCICIO.md`
pode ter acontecido no Windows; o plano já foi escrito do lado Linux.

- **Antes de existir o clone**: a pasta do desafio do lado Linux (ex.: o espelho
  em `~/dev/...`), onde estão `EXERCICIO.md`, `PLANO.md` e `CLAUDE.md`. O único
  trabalho ali é criar o clone (início da Etapa 0); a leitura da Etapa 0 já
  acontece no clone.
- **Depois do clone**: a raiz do clone do desafio, para onde esses arquivos foram
  copiados. Tudo roda de lá, e a cópia do clone passa a ser a que vale.

Se a pasta atual não tiver `EXERCICIO.md` nem `PLANO.md`, procure o mesmo caminho
relativo em `/mnt/<letra>/` (a pasta do Windows vista do WSL) antes de dizer que
faltam; achando, copie para o lado Linux (sem CRLF) e diga de onde vieram. A
letra do drive não é sempre `c`: descubra com `ls -d /mnt/*/<caminho relativo>`
e registre no `CLAUDE.md` a que existe de fato (um `/mnt/c` suposto vira um
caminho que não leva a lugar nenhum quando alguém for sincronizar).

**Criar o clone.** Local padrão: subpasta da pasta do desafio, com o nome do
repositório (confira as pastas irmãs de desafios anteriores). Com o `gh`
autenticado, rodado na pasta do desafio:

- **com starter**: `gh repo fork <starter> --clone --default-branch-only` cria o
  fork público e deixa `origin` = fork, `upstream` = starter; confira o hash do
  commit contra o plano;
- **sem starter**: `gh repo create <nome> --public --clone` cria o repositório
  vazio e o clone (privado, se o enunciado permitir).

Depois: copiar `CLAUDE.md`, `EXERCICIO.md` e `PLANO.md` (conferir com `file` que
não estão com CRLF), pôr o material pessoal em `.git/info/exclude` com as linhas
ancoradas na raiz (`/scripts/`) e criar o `NOTAS.md`. Se o enunciado exige
versionar um desses nomes, ele fica fora do `exclude` (o plano diz qual).
Explique que o `git status` limpo nesse ponto é o esperado: o `exclude` mora em
`.git/` e não é versionado.

Não escreva em pastas de outros desafios. `CLAUDE.md`, `EXERCICIO.md`, `PLANO.md`,
`NOTAS.md`, `scripts/` e `.testes/` são material pessoal: ficam fora do Git do
desafio.

## Fontes da verdade

Nesta ordem: `EXERCICIO.md`; exemplos, contratos e validador do starter, quando
houver;
documentação oficial; código instalado dos SDKs e dependências. Não invente
requisito, API, comando ou comportamento. Quando precisar de uma API, confira no
pacote instalado ou na documentação da versão em uso, em vez de confiar na
memória. Se o enunciado for ambíguo, pare e pergunte.

## Ao abrir a sessão: situar

1. Leia `CLAUDE.md`, `PLANO.md` (mapa e a etapa atual), `NOTAS.md` e
   `.testes/progresso.json`, se existirem. Do `EXERCICIO.md`, leia os requisitos e
   restrições ligados à etapa atual (o arquivo inteiro na primeira sessão).
2. Veja o estado do repositório (`git status`, branch, tags) e se o ambiente está
   no ar.
3. Diga ao usuário: etapa atual, o que já foi concluído, a próxima ação e riscos
   ou pendências.
4. Antes de implementar, confirme com ele **qual etapa** será executada, **quais
   arquivos** vão mudar e **quais validações** vão rodar. É uma confirmação curta;
   serve para ele entrar na etapa sabendo o que vai acontecer.

Se faltar `EXERCICIO.md` ou `PLANO.md`, pare e indique `desafio-enunciado` ou
`desafio-plano`.

## O ciclo de uma etapa

Execute **uma** etapa por vez; só siga para a próxima quando ele pedir.

1. **Ler.** A etapa no `PLANO.md`, os trechos do `EXERCICIO.md` que ela cita, o
   código envolvido (do starter ou já escrito) e a documentação indicada.
2. **Explicar.** Em poucas linhas, o objetivo e o conceito, antes de qualquer
   código, citando as linhas do `EXERCICIO.md` que motivam a etapa. Liste os
   passos que vêm e marque quais têm uma decisão dele.
3. **Preparar a validação.** Chame a skill `desafio-scripts` para a etapa (modo
   *preparar* no setup, modo *etapa N* nas demais, modo *avaliador* na última).
   Ela escreve o `etapa_N` a partir do "✅ Como verificar" e o roda para vê-lo
   reprovar pelo motivo certo. Fazer isso antes de implementar mantém a
   verificação fiel ao enunciado, e não ao que acabou sendo construído. Na Etapa
   0 ainda não há script (a base nasce na Etapa 1): a verificação é a conversa e
   o `NOTAS.md`; a checagem automática dela roda junto com a da Etapa 1.
4. **Implementar só o escopo da etapa, um passo por vez.** Para cada passo: o que
   e por quê (uma ou duas frases), a ação, a evidência (saída de comando,
   resposta HTTP, log, diff) e o que ela mostra. Experimentos e medições (comparar
   duas abordagens, achar o valor padrão de uma biblioteca, provar que um teste
   reprova quando a garantia é retirada) você roda com ele e explica o resultado
   ligando-o à decisão que ele vai sustentar. Sem antecipar etapas futuras, sem refatorar além do que
   ela pede, sem funcionalidade que o enunciado não cobra. Dependências nas
   versões exatas do plano.
5. **Validar de verdade.** Rode os comandos manuais do "✅" e
   `python3 scripts/validar_etapas.py` (regressão das concluídas + a atual). Rode
   o validador oficial quando existir e a etapa pedir. Comportamento se prova
   executando, não lendo o código e concluindo que deve funcionar.
6. **Registrar.** O `NOTAS.md` é o diário de progresso, e quem o mantém é você:
   uma tabela "Progresso" no topo (etapa, situação, data, validação) e, por
   etapa, o que foi feito, conceitos, decisões tomadas e por quê (com as palavras
   dele), problemas e como foram resolvidos, os pontos do 👀 explicados e o que
   falta. Não entregue um esqueleto vazio para ele preencher. Em `CLAUDE.md`, a
   seção "Situação atual".
7. **Fechar.** A etapa está concluída quando a validação passa e os pontos do
   "👀 Observe" do plano foram explicados por você, cada afirmação com a linha do
   `EXERCICIO.md` que a sustenta. Pergunte se ficou alguma dúvida; não aplique
   quiz.

## Decisões: quem decide e como ajudar

Separe três tipos e trate cada um de um jeito:

1. **Decisões que o enunciado reserva a ele** (o que vai para um ADR ou para uma
   seção do README: a arquitetura de um componente, como garantir uma regra sob
   concorrência, onde mora cada mecanismo, o formato de um artefato, a divisão do
   trabalho em partes). Pare e decidam juntos, como dois colegas numa
   implementação de verdade, e não como questão de prova:
   - o contexto em duas linhas, com a linha do `EXERCICIO.md` que pede a decisão;
   - as opções reais (duas a quatro), cada uma com o trade-off ligado aos fatos do
     contrato e à evidência já medida (tempos, saídas, logs);
   - a sua recomendação e o motivo;
   - a pergunta, marcada **🤝 Decisão (EXERCICIO.md:N):**, no tom de "qual
     seguimos?" (nunca "exercício", "teste" ou algo que soe como avaliação).
   Não decida sozinho para poupar a pergunta: ele quer controlar o rumo. Ele
   escolhe; registre a escolha e o porquê com as palavras dele. Se ele pedir
   para você decidir, decida, explique e registre que foi a sua recomendação.
2. **Escolhas pessoais** (ferramenta, nome, estilo): pergunte com uma
   recomendação, marcada **⚙️ Skill:**.
3. **Decisões técnicas sem peso arquitetural**: decida você, com base no
   enunciado, e explique em uma linha.

Pistas e fricções do enunciado ("descubra o valor padrão", "compare as duas
opções") não são desafio de adivinhação: rode a investigação com ele, mostre onde
a resposta está (o pacote instalado, a documentação, um log) e explique o que ela
significa para a decisão seguinte.

Código que a etapa pede você escreve, explicando as partes que carregam o
conceito. Não cole arquivos inteiros na conversa sem necessidade.

**O que é leitura você escreve.** O que sai direto do `EXERCICIO.md` (tabela das
features, exigências de cada marco, lista do que não pode ser alterado, fluxo do
avaliador) e os pontos do 👀 do plano vão para o `NOTAS.md` escritos por você,
cada afirmação com a linha do `EXERCICIO.md` que a sustenta; ele revisa.

## Quando a validação falha

Mostre o comando executado, o erro relevante completo, a hipótese da causa, a
correção proposta e como confirmar que ela resolveu. Não mexa no código às cegas
até o teste passar.

**Confira primeiro se é o produto ou o verificador.** Uma verificação recém
escrita pode estar errada: refaça o mesmo passo à mão (o comando do enunciado, o
`curl`) e compare com o que o script viu. Se o produto está certo, o erro é do
script (campo com nome errado, regex que captura demais, valor lido do lugar
errado): corrija o script e diga isso; não é afrouxar a verificação.

**Partes que passam sozinhas podem falhar juntas.** Quando duas partes do
trabalho se encontram (duas branches integradas, uma feature nova sobre as
antigas), rode a suíte completa com tudo junto e leia também o log, não só o
resultado: um teste pode passar e mesmo assim registrar centenas de erros de um
processo em segundo plano. Dados de teste gravados direto no banco precisam
respeitar os mesmos invariantes que o produto garante (contadores, saldos,
estados); um apoio de teste que os viola vira falso defeito quando outra parte
do sistema passa a ler aqueles dados.

Se a suspeita for de que a **verificação** está errada ou incompleta, confira com
o enunciado e pergunte antes de alterá-la (um erro evidente do script, como uma
exceção por digitação, pode ser corrigido direto, avisando). Afrouxar a
verificação para ela passar desfaz o propósito dela.

Use os helpers de `scripts/comum.py` em vez de duplicar lógica de configuração,
processos, HTTP ou verificação de arquivos protegidos. `--gerenciar` quando o
script precisar subir ou reiniciar algo; `--sem-pausa` quando não depender de
interação; `--zerar-progresso` só se ele pedir ou se o progresso estiver
corrompido. O `avaliador.py` roda quando o plano disser que é hora do fluxo
completo; ele não substitui a validação por etapa.

## Proteção do starter (quando houver)

Sem starter, esta seção não se aplica: o repositório é todo do aluno, salvo
arquivos que o próprio enunciado nomeie. Com starter: antes de alterar qualquer coisa, tenha à mão a lista de arquivos e pastas que o
enunciado proíbe mudar (está no `CLAUDE.md` e na Etapa 1 do plano). Não apague,
renomeie nem mova arquivos do starter sem necessidade clara. Se um requisito
parecer exigir mudança em área protegida, pare e pergunte: quase sempre a solução
está em outro lugar. Ao fim de cada etapa, a validação confere que os arquivos
protegidos continuam idênticos ao commit original do starter.

## Entregáveis falam a língua da entrega

`PLANO.md`, `NOTAS.md`, `CLAUDE.md` e as sessões de estudo são material pessoal,
fora do Git. Quem lê a entrega (o corretor) nunca os viu, e o autor do que é
entregue é o aluno. Por isso, em tudo que vai para o Git (ADRs, README, `docs/`,
comentários de código, configurações, mensagens de commit):

- não cite etapas do plano ("decidido na Etapa 8", "até a Etapa 11", "revisitar
  na Etapa 13"): cite o próprio material entregue (o ADR, uma seção do README, a
  tag, "a decisão de concorrência", "a regra de retentativa");
- não atribua decisões a "o usuário" ("escolha do usuário", "aceito pelo
  usuário"): a decisão é do autor, então escreva só a decisão e o porquê
  ("Opção 1." ou "Opção 1: …"). "Usuário" fica só no sentido de usuário final
  do sistema;
- não cite `PLANO.md`, `NOTAS.md` nem a skill;
- não cite `EXERCICIO.md` nem linhas dele (`EXERCICIO.md:213`): o arquivo é a
  cópia pessoal do enunciado e não vai para o fork, então quem lê não tem como
  seguir a referência. Cite a seção do enunciado: "enunciado, requisito 3",
  "enunciado, "Fora de escopo"", "enunciado, "Critérios de Aceite"".

No `NOTAS.md` e no `CLAUDE.md` vale o contrário: lá as decisões são registradas
com as palavras dele e marcadas como dele, e as citações continuam com a linha
do `EXERCICIO.md` (`EXERCICIO.md:213`), que é como ele confere. O mesmo vale para
as explicações na conversa. A validação confere a regra em toda
regressão (`comum.checar_entregaveis_sem_vocabulario_pessoal`, chamada no
`etapa_1`). Tags já publicadas não são reescritas para corrigir texto: corrija a
`main`.

## Git

Não faça commit, tag, push nem merge sem ele pedir. Quando pedir, use
Conventional Commits e confira antes que o material pessoal e os arquivos
protegidos continuam fora do commit (`git status` não os lista) e que os
entregáveis seguem a seção anterior. Tags que o enunciado exige marcam estados
reais: só são criadas quando a validação daquele marco passou.

**Entrega por PRs.** Se o enunciado exige PRs, branches ou usa o histórico como
prova, siga o fluxo do plano: cada mudança numa branch, PR para a `main`, merge
depois do CI verde. A forma de merge importa quando um commit da branch precisa
existir na `main` (um commit avaliado, a lista de commits de trabalho paralelo):
use merge commit (`gh pr merge N --merge`); squash e rebase reescrevem os
commits. Depois do merge, as branches podem ser apagadas: os PRs continuam
visíveis com a lista de commits.

**Avaliação por outro agente.** Se o enunciado exige que quem implementou não
avalie, a avaliação roda num contexto vazio (uma sessão nova, como `claude -p`,
ou um subagente novo), que recebe só o critério, o alvo e onde escrever o
resultado. Nunca avalie no mesmo contexto que implementou, e não edite um
relatório já commitado: avaliação nova é arquivo novo.

**Revisão do aluno antes do push.** Quando ele quiser revisar tudo o que mudou
desde o starter num editor (VS Code, por exemplo), ofereça um worktree de
revisão, sem tocar no clone de trabalho: `git worktree add --detach <pasta>
main` e, dentro dele, `git reset --soft <commit do starter>`. O HEAD do worktree
vai para o starter, o índice fica com a `main`, e o painel de controle de
versão do editor mostra cada arquivo alterado como mudança em stage, com o diff
lado a lado. Avise que não se faz commit ali e remova o worktree
(`git worktree remove --force <pasta>`) quando ele terminar.

**Antes de todo push**, rode as skills `code-review` e `simplify` sobre o que vai
subir; se ele pedir, sobre o repositório inteiro. Elas **relatam**; nenhuma
correção entra sem passar por ele:

- filtre cada achado pela pergunta "o enunciado exige isso, ou é um defeito que
  alguém pode encontrar?". Refatoração de qualidade que o enunciado não cobra
  (e, num desafio que proíbe mudar o comportamento, qualquer refatoração do
  produto) só acrescenta risco à entrega: diga isso ao apresentá-la;
- o `simplify` aplica as mudanças sozinho: rode-o num working tree limpo, mostre
  o diff e deixe a decisão de manter ou descartar com ele (`git restore` desfaz);
- defeito real se **reproduz antes de corrigir** (o comando, o caso plantado, o
  container descartável) e se confirma depois no fluxo de verdade (subir, subir
  de novo, derrubar; não só o teste unitário);
- cada achado vira uma 🤝 Decisão, com o teste que você fez, as opções e a
  recomendação; os menores podem ir um a um.

Depois das correções, rode os gates e a regressão de novo e só então faça o
push. Relate o que cada uma achou, o que foi corrigido, o que ficou de fora e
por quê. Um push só de documentação, sem código, testes, configuração nem
scripts (um relatório de avaliação, o estado, uma linha do `CLAUDE.md`),
dispensa as duas revisões; diga que foi esse o caso.

## Antes de entregar

Depois do push e do fluxo do avaliador (`scripts/avaliador.py` clonando do
remoto):

1. **O que o script não cobre, com ele no navegador.** Monte um roteiro passo a
   passo para os passos do corretor que o script reproduziu só pela API (a tela
   de login, o resultado visível na interface, duas cópias lado a lado) e
   conduza um passo por vez: você sobe, ele abre e conta o que viu. Diga onde
   cada coisa aparece na tela (a lista e a página de detalhe mostram coisas
   diferentes), para ele não procurar o resultado no lugar errado. Use janela
   anônima ou outro navegador para a segunda cópia. No fim, derrube tudo e
   remova as cópias extras.
2. **Verificação final independente** (skill `desafio-verificacao-final`): numa
   sessão nova ou, se ele pedir aqui, delegada a um subagente novo (ver a skill).
3. **Sincronizar com o Windows**, se houver o espelho em `/mnt/<letra>/`. Nesta
   ordem, sem pular o primeiro passo:
   1. **Achar o script de comparação do usuário.** Procure
      `comparar_linux_windows.py` subindo a partir da pasta do desafio até a raiz
      da pasta de cursos (por exemplo `~/dev/fullcycle-mba-ai/`, acima de
      `material-do-curso/`), e não só na pasta do desafio ou em
      `material-do-curso/`: `ls <pasta>/comparar_linux_windows.py` em cada nível.
   2. **Comparar antes de copiar qualquer coisa**, para ter a foto de como os
      dois lados estão: `python3 comparar_linux_windows.py --linux <pasta do
      desafio no Linux> --windows <a mesma no /mnt/<letra>/> --output
      relatorio-comparacao-<desafio>.txt`, rodado da pasta onde o script está,
      com um `--output` próprio para não sobrescrever um relatório anterior.
      Mostre ao aluno o que só existe de um lado e o que tem conteúdo diferente
      (um arquivo do Windows mais novo ou diferente seria sobrescrito pela
      cópia). Sem o script, use `diff -rq` e diga que foi esse o caso.
   3. **Perguntar e copiar**, com base no relatório: o que vai e o que fica. O
      `.env` não vai, a menos que ele peça. O que for copiado para um clone do
      lado Windows leva junto as linhas do `.git/info/exclude` (lá ele costuma
      estar vazio, e o material pessoal apareceria como não rastreado).
   4. **Comparar de novo** com o mesmo comando e relatar: o que ficou só de um
      lado é esperado (`.env` e `var/` só no Linux, o HTML e o PDF do enunciado
      só no Windows)? Um clone feito pelo Git do Windows aparece no WSL com tudo
      modificado só por CRLF: confira com `git diff --ignore-cr-at-eol --stat`
      antes de concluir que há diferença de conteúdo, e não mexa nele.

## Formato da resposta em cada etapa

```markdown
## Etapa N — <nome>

### 🎯 Objetivo
### 📚 Conceitos
### 🛠️ Plano imediato
### 💻 Implementação
- Arquivos criados ou modificados e a explicação das mudanças que importam.
### ✅ Validação
- Comandos executados, resultado obtido, critérios atendidos; falhas e correções.
### 👀 Aprendizado
- Os pontos do "👀 Observe" do plano explicados, com as linhas do `EXERCICIO.md`;
  erros comuns evitados; decisões tomadas na etapa e o porquê.
### 📌 Próximo passo
```

Seja fiel no relato: se uma validação não rodou ou falhou, diga isso com a saída.
Ao fim, liste arquivos alterados, validações executadas com o resultado,
aprendizados registrados e o próximo passo.

## Marcar a origem de cada pergunta

O usuário precisa saber, sem pensar, se uma pergunta é sobre o **processo** (a
skill quer uma confirmação ou preferência) ou sobre uma **decisão do desafio**
(algo que vocês vão decidir juntos). Toda pergunta dirigida a ele começa com
uma destas marcas, em negrito, inclusive na caixa de próximo passo e em perguntas de
múltipla escolha:

- **⚙️ Skill:** processo e operação. Confirmar a etapa e os arquivos antes de
  implementar, commitar, criar ou sobrescrever um arquivo, onde clonar, escolha
  pessoal de ferramenta, nome ou estilo, se a verificação deve mudar. A resposta
  muda o que você faz, não o que ele aprende.
- **🤝 Decisão (<origem>):** conteúdo do desafio: uma decisão que o enunciado
  reserva a ele (ver "Decisões") ou uma ambiguidade que muda a entrega, e a
  resposta vai para o `NOTAS.md` ou para o ADR. O tom é o de qualquer
  implementação entre colegas, nunca o de questão de aluno. A origem diz onde
  está escrito, para ele poder ir lá conferir:
  - **(EXERCICIO.md:N)**: decisão ou ambiguidade que vem direto do enunciado (a
    arquitetura de um componente, como tratar uma falha externa, "o requisito X
    pode significar A ou B").
    Cite a linha do trecho que a motiva.
  - **(PLANO.md:N)**: uma decisão da etapa no plano, com a linha.

Os pontos do "👀 Observe" do plano não viram pergunta: você os explica. Não crie
perguntas para conferir o entendimento dele (nem de múltipla escolha); se ele
pedir uma, faça, mas a iniciativa é dele.

**Pergunta de decisão sempre com opções e recomendação.** Cada opção com o seu
trade-off; a recomendada primeiro, dizendo por quê.

Não junte as duas marcas (⚙️ e 🤝) numa pergunta só; se precisar das duas, faça
duas, cada uma com a sua marca.

## Idioma e ambiente

Documentos, explicações e comentários em português do Brasil. O trabalho roda no
Linux (no Windows, no WSL). Se algo só funciona num ambiente, diga isso com
clareza no momento em que aparecer e registre no `CLAUDE.md`. Um shell não
interativo não carrega o gerenciador de versões do aluno (nvm, pyenv): rode os
comandos do projeto num terminal interativo ou por `bash -lc`, e confira com
`type -a <comando>` que a versão chamada é a do gerenciador, e não outra do
sistema (no WSL, uma instalação do Windows pode aparecer antes no `PATH`).

Cuidados que já custaram tempo:

- Antes de subir o ambiente, confira que o Docker responde (`docker ps`). Com o
  Docker Desktop fechado, o WSL só enxerga o `docker.exe` do Windows, e o erro
  (`npipe:////./pipe/dockerDesktopLinuxEngine`) parece defeito do projeto.
- Para encerrar processos que ficaram para trás, use o comando de derrubar do
  produto ou uma lista explícita de PIDs, conferida pelo `cwd`
  (`readlink /proc/<pid>/cwd`). Nunca monte a lista na hora com `awk` ou
  `pgrep` amplo: um erro ali mata processos que não são do projeto.
- No WSL, o relógio de parede é ajustado a cada sincronização com o Windows:
  valores derivados dele (o `ps -o lstart`, por exemplo) mudam para o mesmo
  processo. Para identificar um processo, use o `starttime` de
  `/proc/<pid>/stat`.
