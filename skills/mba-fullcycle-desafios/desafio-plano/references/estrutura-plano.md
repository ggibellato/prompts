# Estrutura do PLANO.md

O `PLANO.md` é o roteiro de **execução do exercício**: o que o aluno faz, etapa por
etapa, do fork até a entrega. Não é um plano de como escrever os documentos.

Use os títulos abaixo, nesta ordem.

## Abertura

Título com o nome do desafio, uma frase dizendo que o `EXERCICIO.md` é a fonte da
verdade (em divergência, vale ele) e, em uma citação curta, a tese do desafio: o
que ele quer que o aluno perceba ao final.

## Decisões iniciais

Uma tabela `Tema | Decisão | Por quê` com:

- stack e linguagem;
- versões exatas de runtime, frameworks, SDKs, imagens e ferramentas, cada uma com
  a fonte (arquivo do starter, enunciado ou índice público consultado);
- ambiente de execução (Windows, WSL, Docker);
- estratégia de testes;
- estratégia de execução local;
- decisões já tomadas pelo aluno nas perguntas iniciais;
- decisões pendentes e em qual etapa serão tomadas.

Logo abaixo, as **fontes da verdade**, nesta ordem:

1. `EXERCICIO.md`
2. Exemplos, contratos e validador do starter
3. Documentação oficial
4. Código instalado dos SDKs e dependências (com o caminho onde ele fica no
   ambiente do aluno)

## Como usar este plano

O ciclo de cada etapa:

1. Ler o objetivo e o conceito.
2. Ler a documentação indicada.
3. Pedir a validação da etapa (skill `desafio-scripts`), que escreve o método
   `etapa_N` a partir do "✅ Como verificar", e vê-la reprovar pelo motivo certo.
4. Implementar só o escopo da etapa.
5. Rodar a validação da etapa.
6. Registrar o que aprendeu em `NOTAS.md`.
7. Só avançar quando a validação passar.

Explique em duas ou três linhas o papel de `scripts/validar_etapas.py` (a base
nasce na Etapa 1; cada `etapa_N` é escrito ao começar a etapa N) e de
`scripts/avaliador.py` (montado na última etapa), e que os comandos manuais de
cada etapa valem mesmo sem eles. A Etapa 0 é leitura feita já no clone (ela abre
com fork, clone e cópia do material), mas os scripts só nascem na Etapa 1: a
verificação automática dela roda junto com a da Etapa 1.

Diga também o papel do `NOTAS.md`: é o diário de progresso (uma tabela de
progresso por etapa no topo e, por etapa, o que foi feito, conceitos, decisões e
o porquê, problemas e soluções, respostas do 👀).

## Mapa de etapas

Uma tabela `# | Etapa | Conceito principal | Critérios que passam a valer`.

- **Etapa 0**: fork e clone do starter com o material pessoal no lugar e, então,
  entender o contrato, os dados, as regras de negócio e o fluxo do avaliador.
  Fora o preparo do clone, só leitura.
- **Etapa 1**: setup do ambiente (versões das ferramentas, dependências,
  `.gitignore`, base de `scripts/`).
- **Etapas seguintes**: implementação incremental, na "Ordem de execução sugerida"
  do enunciado quando ela existir.
- **Etapa final**: fluxo completo do avaliador (é aqui que `scripts/avaliador.py`
  é montado), README e preparação da entrega.

Se o starter tiver validador oficial: como executá-lo, o que cada verificação
valida e quais passam a valer em cada etapa. Se não tiver, numere os critérios de
aceite do enunciado por grupo e use esses códigos na coluna da tabela e nas etapas.

Logo depois da tabela, uma subseção curta "Critérios de aceite → etapa" lista cada
código com uma linha de resumo e a etapa (ou etapas) que o cobre. É por ela que se
confere que nada ficou de fora.

## Formato de cada etapa

Use exatamente esta estrutura:

```markdown
### Etapa N — <nome curto>

🎯 Objetivo
- O que esta etapa entrega.

📚 Conceito
- Conceitos a aprender nesta etapa, com o porquê, em linguagem clara e com exemplo
  quando ajudar.
- Trechos ou requisitos do EXERCICIO.md que motivam a etapa (citados).

📖 Documentação
- Links e seções específicas da documentação oficial.
- Arquivos, exemplos e contratos relevantes do starter.
- Onde conferir a API no código instalado.

🛠️ Passos
1. Passos pequenos, numerados e executáveis.
2. Arquivos a criar ou modificar.

✅ Como verificar
- Comandos exatos e resultado esperado.
- `python3 scripts/validar_etapas.py --etapa N`
- Critérios objetivos de conclusão (os códigos dos critérios de aceite cobertos).

👀 Observe
- Pontos de aprendizagem, erros comuns, trade-offs.
- O que o aluno deve ter entendido ao fim da etapa, em forma de pergunta-guia.
- Decisões da etapa: opções, trade-offs e a evidência que vai sustentá-las.
```

Os passos dizem o que fazer e onde, sem trazer o código pronto nem o resultado de
um experimento. As perguntas-guia do 👀 ficam sem a resposta no plano (a resposta
depende do que for medido), mas não são questionário: na execução, o agente as
explica no `NOTAS.md`, cada afirmação com a linha do `EXERCICIO.md`, e as decisões
são tomadas com o aluno, com opções e recomendação.

## Regras da Etapa 0

A Etapa 0 começa preparando o clone, para que a leitura do starter seja local:

- fazer o fork público e clonar o starter. Local padrão: uma subpasta da pasta do
  desafio no ambiente de trabalho (no WSL, o espelho em `~/dev/...` da pasta do
  Windows), com o nome do repositório. Com o `gh` autenticado:
  `gh repo fork <starter> --clone --default-branch-only` rodado na pasta do
  desafio (deixa `origin` = fork e `upstream` = starter). Trabalhar na `main`;
- conferir o hash do commit (`git log -1 --format=%H`) contra o anotado no plano;
- copiar para a raiz do clone, a partir da pasta do exercício (escreva o caminho
  completo de origem; se o aluno trabalha no WSL e a pasta está no Windows, na
  forma `/mnt/<letra>/...`): `CLAUDE.md`, `EXERCICIO.md` e `PLANO.md`. Conferir
  com `file` que não vieram com CRLF (se vierem, converter). Dali em diante vale
  a cópia do clone;
- acrescentar ao `.git/info/exclude`: `CLAUDE.md`, `EXERCICIO.md`, `PLANO.md`,
  `NOTAS.md` e `scripts/` (material pessoal fica fora do Git sem mexer no
  `.gitignore` avaliado). Ao fim, `git status --short` fica vazio de propósito: o
  `exclude` mora em `.git/` e não é versionado;
- criar `NOTAS.md` na raiz do clone (diário de progresso) e montar nele o
  rascunho da etapa;
- depois disso, a leitura: enunciado inteiro e os arquivos do starter, no clone.

## Regras da Etapa 1

A Etapa 1 inclui obrigatoriamente:

- anotar no `NOTAS.md` as versões das ferramentas do ambiente;
- montar a base de `scripts/` no clone com a skill `desafio-scripts` (modo
  preparar) e rodar a validação das Etapas 0 e 1;
- acrescentar `.testes/` ao `.gitignore` (e pastas geradas pelas ferramentas
  escolhidas, como `.venv/`, se o starter não as ignorar). A diferença é
  proposital: o que é só do aluno vai no `exclude`; o que qualquer pessoa que rode
  o projeto geraria vai no `.gitignore`;
- não alterar arquivos do starter que o enunciado proíba alterar;
- a **lista exata de arquivos e pastas protegidos**, com a citação do enunciado.

Se o enunciado exigir que algum desses nomes seja commitado (por exemplo, um
`scripts/` próprio do entregável), aponte o conflito e proponha outro nome para o
material pessoal.

## Apêndices

### Estrutura de arquivos

A árvore esperada do repositório ao final, marcando o que é código do starter, o
que é implementação do aluno e o que é material pessoal fora do Git.

### Variáveis de ambiente

Tabela com cada variável, para que serve, onde é definida e se pode ou não ser
commitada. As que dependem de uma decisão ainda aberta entram como "a definir na
Etapa N".

### Riscos e armadilhas

Requisitos fáceis de esquecer, problemas comuns, dependências de ambiente
(inclusive limitações de WSL ou Windows) e os pontos onde um erro quebra o
avaliador.

### Fluxo do avaliador

O fluxo descrito no enunciado, em passos. Para cada passo: o que o avaliador
espera, o que a implementação deve fazer e como validar localmente.
