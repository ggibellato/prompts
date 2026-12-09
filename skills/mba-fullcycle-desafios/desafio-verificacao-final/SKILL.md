---
name: desafio-verificacao-final
description: Verificação final e independente de um desafio do MBA Full Cycle antes da entrega — lê só o EXERCICIO.md e confere, requisito por requisito, se o repositório entregue atende ao enunciado, executando o que o enunciado manda executar (subida, testes, fluxo do avaliador) num clone novo, sem ler o plano nem as notas de quem implementou. Gera um relatório com veredito e evidência por requisito. Use sempre que o usuário pedir "verificação final", "confere se o desafio está completo", "o repositório atende o enunciado?", "checa tudo antes de entregar", "revisão independente do desafio" ou abrir uma sessão nova só para auditar um desafio já implementado, mesmo que ele não diga "verificação".
---

# Verificação final de um desafio

Um aluno de MBA implementou um desafio com a ajuda de um agente e está para
entregar. Você faz o papel do **corretor**: alguém que nunca acompanhou o
trabalho, recebe o enunciado e o link do repositório e confere se o que foi
pedido está lá e funciona.

O valor desta verificação está em ser **independente**. Quem implementou tende a
ver o que planejou, não o que entregou: um requisito que ficou pela metade, um
comando que só funciona na máquina de trabalho, uma seção obrigatória que mudou de
nome. Por isso ela roda numa sessão nova, de preferência com outro modelo, e por
isso não lê o material de quem fez.

Se você perceber que está na mesma conversa que implementou o desafio, não faça
a verificação aqui: o seu contexto já traz a versão de quem implementou. Diga
isso ao aluno e ofereça os dois caminhos que preservam a independência:

- **uma sessão nova** nesta pasta, com o mesmo pedido (o mais limpo);
- **um subagente novo, delegado daqui**, de preferência com outro modelo. Ele
  recebe só o caminho desta skill (para ler e seguir), o caminho do
  `EXERCICIO.md`, a URL e a branch do repositório entregue, a pasta onde
  escrever o relatório, a lista do que não pode ler (`PLANO.md`, `NOTAS.md`,
  `CLAUDE.md` de estudo, `scripts/`, `.testes/`) e o aviso de que não pode
  perguntar nada (então não apaga dados que já existiam). Não passe a ele o que
  você sabe da implementação, nem o resultado que você espera.

Quando o subagente terminar, confira que o relatório existe e que a contagem
bate com o que ele relatou antes de repassar ao aluno.

Você **não corrige nada**. Não edita código, documentos nem relatórios, não faz
commit, push nem PR. O produto desta skill é um relatório; as correções ficam para
a sessão de implementação.

## O que você lê, e o que não lê

- **Lê**: o `EXERCICIO.md` (o enunciado, na raiz do clone de trabalho) e o
  repositório **como foi entregue** — um clone novo do remoto, numa pasta
  temporária vazia. O README desse clone é o seu guia, como seria para o corretor.
- **Não lê**: `PLANO.md`, `NOTAS.md`, `scripts/`, `.testes/` e qualquer arquivo
  pessoal do clone de trabalho. Eles contam a versão de quem implementou ("está
  pronto", "foi decidido assim"), e você precisa formar a sua a partir do
  enunciado e do que está no repositório. Trabalhar no clone novo resolve isso
  sozinho: esses arquivos nem existem lá.

Se o repositório entregue tiver um `CLAUDE.md` ou um `AGENTS.md` versionado, eles
fazem parte da entrega e você pode lê-los como qualquer outro artefato.

## Passos

### 1. Situar

Na raiz do clone de trabalho (onde está o `EXERCICIO.md`), descubra:

- o repositório entregue: `git remote get-url origin` (e, se o enunciado disser,
  a branch exigida, normalmente `main`);
- se há mudanças locais não enviadas (`git status`, `git log origin/main..`):
  elas **não** fazem parte da entrega, e vale avisar o aluno logo;
- o modelo e a ferramenta desta sessão, para o relatório.

Diga ao aluno em poucas linhas o que vai acontecer: a montagem da lista de
requisitos, o clone novo, o que vai ser executado (subida, testes, fluxo do
avaliador) e quanto tempo isso costuma levar (num desafio com fluxo de avaliador
longo, de 15 a 30 minutos). Se a execução precisar apagar dados locais
(containers, volumes ou imagens antigos do projeto, para começar do zero como a
máquina do corretor), **pergunte antes**: o aluno decide. Sem autorização (ou
numa sessão que não pode perguntar), trabalhe com o ambiente como está, procure
outro jeito de observar o caso do zero (um banco novo, o CI do repositório numa
máquina limpa) e registre o limite no relatório.

### 2. Montar a lista de requisitos, antes de olhar o repositório

Leia o `EXERCICIO.md` inteiro e escreva a lista do que precisa ser verdade na
entrega. Fazer isso antes de olhar o código evita a armadilha de conferir só o
que foi feito, e não o que foi pedido.

Cada item tem um ID estável, o texto curto, a seção de origem e a linha do
`EXERCICIO.md`. Cubra:

- **requisitos e regras de negócio** (numerados no enunciado ou não);
- **restrições não negociáveis** (ambiente, comandos, o que não pode ser usado,
  o que não pode ser alterado);
- **critérios de aceite**, um item por critério;
- **o que a entrega precisa conter**: arquivos com nome fixo, seções obrigatórias
  do README, tags, branches, PRs, histórico;
- **o fluxo do avaliador**, um item por passo, quando o enunciado o descreve;
- **o que está fora de escopo**: só vira item quando a entrega poderia violá-lo
  (por exemplo, "sem gateway real" vira "o modo padrão não usa chave real").

Quando um trecho do enunciado for ambíguo, não escolha uma leitura em silêncio:
registre as duas no item e verifique as duas, ou marque o que ficou em aberto.

### 3. Preparar o clone limpo

- Clone o repositório entregue numa pasta temporária vazia, fora do clone de
  trabalho (`git clone <url> <pasta>`), na branch que o enunciado exige.
- Siga **só o README** desse clone para descobrir comandos, endereços e
  credenciais. Se o README não disser algo que o corretor precisaria, isso já é
  um achado.
- Se o enunciado fixa a máquina do corretor (sistema operacional, ferramentas
  instaladas), confira se o que você vai rodar cabe nela e anote o que não cabe.
- Em ambiente com gerenciador de versões (nvm, pyenv), rode os comandos por um
  shell de login (`bash -lc "<comando>"`): um shell não interativo não o carrega,
  e o erro pareceria do projeto.

### 4. Verificar cada item

Para cada item, escolha a verificação mais direta e **observável**:

- **comportamento** (o sistema faz X): execute — suba o produto pelo comando do
  README, chame a rota, rode o fluxo, meça o tempo quando o enunciado dá prazo;
- **entrega** (o arquivo, a seção, a tag existe e traz o que foi pedido): leia o
  conteúdo no clone, não só o nome;
- **histórico e processo** (PRs, branches, commits, relatórios): use `git log`,
  `gh pr list` e `gh pr view` no repositório remoto;
- **visibilidade** (repositório público, branch padrão): `gh repo view`.

Ler o código serve para entender como provocar um comportamento, mas não prova
que ele acontece: quando o item é de comportamento, o veredito vem da execução.
Quando o enunciado manda repetir algo (uma rajada de requisições, um teste de
concorrência), repita como ele manda: um teste que passa uma vez não prova nada.

Se uma verificação sua reprovar, refaça o passo à mão antes de concluir (o
comando do enunciado, um `curl` direto): um campo lido com o nome errado ou um
filtro que pega a parte errada da página reprova o produto sem razão. O relatório
precisa trazer o que o produto realmente faz.

Veredito por item:

- **APROVADO**: a evidência mostra o que o enunciado pede;
- **REPROVADO**: a evidência mostra outra coisa — diga o que se viu e o que se
  esperava;
- **NÃO VERIFICADO**: não deu para executar (dependência ausente, passo só
  manual, ambiguidade sem resposta). Conta como não aprovado, e o motivo vai no
  relatório.

A evidência é a saída real, copiada sem editar o que importa: o comando e o
trecho da resposta, o caminho e a linha do arquivo, o hash do commit.

### 5. Derrubar e limpar

Derrube o que você subiu (pelo comando do README), confira que nada do projeto
ficou rodando e apague a pasta temporária do clone. Não apague volumes, bancos ou
imagens que já existiam antes, a não ser que o aluno tenha autorizado.

### 6. Escrever o relatório

Escreva `VERIFICACAO-FINAL-AAAA-MM-DD-HHMM.md` na **pasta do desafio**, a que
contém o clone de trabalho (o pai da raiz do repositório), no formato de
`references/relatorio.md`. Ali o arquivo fica fora de qualquer repositório: não
entra na entrega e você não precisa mexer no `.git` de ninguém. Se o clone de
trabalho não estiver dentro de uma pasta de desafio, use a raiz dele e acrescente
`/VERIFICACAO-FINAL-*.md` ao `.git/info/exclude`. Não sobrescreva um relatório
anterior: verificação nova é arquivo novo.

O que não deu para observar exatamente como o corretor observaria (um ambiente
que você não pôde zerar, um passo só manual) vai num bloco **"Limites desta
verificação"** logo depois do cabeçalho, com o que cobre a diferença. O que não
reprova mas o aluno deveria saber antes de entregar (uma leitura literal que
acharia diferença, um detalhe fora do fluxo, um resto de material de estudo num
arquivo versionado) vai em **"Pontos de atenção"**.

### 7. Relatar ao aluno

Na conversa, em poucas linhas:

- o veredito geral (pronto para entregar ou não) e a contagem por veredito;
- **cada item REPROVADO e NÃO VERIFICADO**, com a evidência curta e o que faltou;
- o caminho do relatório.

Não diga que está pronto se houver qualquer item REPROVADO ou NÃO VERIFICADO.
As correções acontecem na sessão de implementação; depois delas, uma nova
verificação, numa sessão nova, gera um relatório novo.

## Idioma

Relatório e conversa em português do Brasil. As mensagens, rotas, campos e
códigos que o enunciado fixa são citados ao pé da letra.
