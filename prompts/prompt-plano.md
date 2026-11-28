Novo desafio do MBA Full Cycle. A página do enunciado está salva em:
"E:\dev\fullcycle-mba-ai\material-do-curso\desafios\Da integração frágil à arquitetura resiliente IA em produção num helpdesk\MBA em Engenharia de Software com IA _ Desafios Técnicos - MBA IA.html"

A página exportada em PDF, para conferência do enunciado, está em:
"E:\dev\fullcycle-mba-ai\material-do-curso\desafios\Da integração frágil à arquitetura resiliente IA em produção num helpdesk\MBA em Engenharia de Software com IA Desafios Técnicos - MBA IA.pdf"

Pasta raiz do exercício (todo artefato gerado deve ficar aqui, e SÓ aqui):
"E:\dev\fullcycle-mba-ai\material-do-curso\desafios\Da integração frágil à arquitetura resiliente IA em produção num helpdesk"

Todos os caminhos relativos a arquivos e pastas do exercício devem ser
resolvidos a partir de:
"E:\dev\fullcycle-mba-ai\material-do-curso\desafios\Da integração frágil à arquitetura resiliente IA em produção num helpdesk"

Nunca use caminhos absolutos diferentes deste base, salvo se o enunciado
exigir explicitamente.


Arquivos e pastas de saída, com nomes fixos:
- <<PASTA_RAIZ_DO_EXERCICIO>>/EXERCICIO.md
- <<PASTA_RAIZ_DO_EXERCICIO>>/PLANO.md
- <<PASTA_RAIZ_DO_EXERCICIO>>/CLAUDE.md
- <<PASTA_RAIZ_DO_EXERCICIO>>/NOTAS.md
- <<PASTA_RAIZ_DO_EXERCICIO>>/scripts/
- <<PASTA_RAIZ_DO_EXERCICIO>>/.testes/

IMPORTANTE: NÃO escreva nada em outras pastas de desafios, por exemplo:
"E:\dev\fullcycle-mba-ai\material-do-curso\desafios\A Ponte um agente A2A com MCP por dentro"


Você pode lê-las como referência, se for útil.
Objetivo deste prompt:
Gerar os documentos iniciais do desafio, antes de implementar qualquer código:
1. EXERCICIO.md — transcrição fiel do enunciado.
2. PLANO.md — plano de implementação em etapas pequenas, orientado à aprendizagem.
3. CLAUDE.md — instruções operacionais específicas deste exercício.
4. scripts/ — validação automática das etapas, quando aplicável.

Escopo desta fase: SÓ LER E ESCREVER DOCUMENTOS.
- Nesta fase você apenas lê (HTML, PDF, código do starter) e escreve os
  arquivos acima. Não instale bibliotecas nem SDKs, não crie venv, não suba
  Docker/compose, não chame o provider ou a aplicação e não faça experimentos
  ou medições.
- Experimentar, medir e comparar (ex.: rodar o starter, testar modelos,
  conferir timeouts dos SDKs instalados) é trabalho MEU, feito nas etapas do
  PLANO.md. Descrever no plano o que eu vou descobrir, sem descobrir por mim
  e sem entregar a resposta pronta.
- Versões exatas saem do enunciado e dos arquivos do starter
  (requirements, Dockerfile, compose, README). Se faltar alguma, consulte o
  índice público (PyPI/Docker Hub) sem instalar nada, ou deixe o ponto como
  decisão pendente da etapa correspondente.

Se estiver em modo de planejamento (plan mode):
- O plano a apresentar é curto: quais arquivos serão escritos, as decisões
  que precisam da minha resposta e as que você tomou. Não detalhe ali as
  etapas do exercício: elas são o CONTEÚDO do PLANO.md, escrito depois da
  aprovação.

O objetivo principal NÃO é apenas entregar o desafio: é garantir que eu
aprenda os conceitos envolvidos. Portanto, explique decisões, trade-offs,
conceitos e o porquê de cada passo.

============================================================
1. EXERCICIO.md
============================================================

Crie EXERCICIO.md como cópia FIEL do enunciado contido no HTML.

Regras:
- É a fonte da verdade do exercício.
- Não resuma, não interprete, não reorganize e não comente o conteúdo.
- Preserve a ordem, títulos, listas, blocos de código, avisos, exemplos,
  contratos, restrições e requisitos.
- Converta o HTML para Markdown legível.
- Use um conversor baseado em HTMLParser, suportando pelo menos:
  h1–h6, p, ol/ul, pre, code, strong/em, hr e checkboxes como “☐”.
- Extraia apenas o conteúdo do desafio: ignore menu, rodapé, navegação,
  scripts e elementos que não fazem parte do enunciado.
- A extração deve terminar antes da seção “Área de entrega”, no ponto em que
  o enunciado pede a submissão da URL do repositório para correção.
- Primeira linha do arquivo:
  Desafio referente ao módulo **<<MÓDULO>>**.
- Depois dessa linha, insira:
  ---

Verificação obrigatória:
- Compare o EXERCICIO.md com o HTML original.
- Nenhuma seção, requisito, lista, tabela, bloco de código, aviso ou
  restrição pode faltar.
- Se houver divergência entre HTML e PDF, priorize o HTML, mas registre a
  divergência em uma seção final chamada “Notas de conferência”.
- Não inclua conteúdo da “Área de entrega” nem instruções de submissão.

============================================================
2. PLANO.md
============================================================

Crie PLANO.md como um plano de estudo e implementação incremental.

O PLANO.md é o roteiro de EXECUÇÃO DO EXERCÍCIO: o que eu, aluno, vou fazer,
etapa por etapa, do fork até a entrega. Ele NÃO é um plano de como escrever
EXERCICIO.md, PLANO.md, CLAUDE.md e scripts/: esses arquivos você escreve
direto, nesta fase.

O plano deve me permitir:
- Entender o problema antes de codar.
- Implementar em passos pequenos e verificáveis.
- Aprender os conceitos centrais do desafio.
- Cumprir todos os requisitos do enunciado.
- Saber exatamente o que validar após cada etapa.

Estrutura obrigatória:

## Decisões iniciais

Crie uma tabela com:
- Stack e linguagem.
- Versões exatas de runtime, frameworks, SDKs e ferramentas.
- Ambiente de execução.
- Estratégia de testes.
- Estratégia de execução local.
- Decisões já tomadas e o motivo de cada uma.
- Fontes da verdade, nesta ordem:
  1. EXERCICIO.md
  2. Exemplos, contratos e validador do starter
  3. Documentação oficial
  4. Código instalado dos SDKs/dependências

## Como usar este plano

Explique o ciclo de trabalho para cada etapa:
1. Ler o objetivo e o conceito.
2. Ler a documentação indicada.
3. Implementar apenas o escopo da etapa.
4. Rodar a validação da etapa.
5. Registrar o que foi aprendido em NOTAS.md.
6. Só avançar quando a validação passar.

## Mapa de etapas

Organize as etapas assim:

- Etapa 0 — Entender o contrato, os dados, as regras de negócio e o fluxo
  do avaliador.
- Etapa 1 — Setup do ambiente, clone do starter, instalação de dependências
  e organização dos arquivos pessoais.
- Etapas seguintes — Implementação incremental, seguindo a “Ordem de execução
  sugerida” do enunciado, se ela existir.
- Etapa final — Fluxo completo do avaliador, README e preparação da entrega.

Se o starter tiver um validador oficial:
- Mapeie quais verificações passam a valer em cada etapa.
- Indique como executá-lo.
- Explique o que cada verificação valida.

Para cada etapa, use exatamente esta estrutura:

### Etapa N — <nome curto>

🎯 Objetivo
- O que esta etapa entrega.

📚 Conceito
- Conceitos que preciso aprender nesta etapa.
- Explique o porquê, com linguagem clara e exemplos quando ajudar.
- Cite trechos ou requisitos do EXERCICIO.md que motivam a etapa.

📖 Documentação
- Links e seções específicas da documentação oficial.
- Arquivos, exemplos e contratos relevantes do starter.

🛠️ Passos
- Passos pequenos, numerados e executáveis.
- Não agrupe muitas responsabilidades em uma etapa.
- Indique arquivos a criar ou modificar.

✅ Como verificar
- Comandos exatos para validar.
- Resultado esperado.
- Critérios objetivos de conclusão.

👀 Observe
- Pontos de aprendizagem.
- Erros comuns.
- Trade-offs e decisões de design.
- Perguntas que eu devo conseguir responder após a etapa.

## Regras da Etapa 1

Na Etapa 1, inclua obrigatoriamente:

- Clonar o starter indicado pelo enunciado.
- Copiar para a raiz do clone:
  - CLAUDE.md
  - EXERCICIO.md
  - PLANO.md
  - scripts/
- Criar NOTAS.md na raiz do clone.
- Adicionar ao `.git/info/exclude`:
  - CLAUDE.md
  - EXERCICIO.md
  - PLANO.md
  - NOTAS.md
  - scripts/
- Adicionar `.testes/` ao `.gitignore`.
- Não alterar arquivos do starter que o enunciado proíba alterar.
- Registrar no PLANO.md a lista exata de arquivos e pastas protegidos.

## Apêndices

Inclua:

### Estrutura de arquivos
- Estrutura esperada do repositório ao final.
- O que é código do starter.
- O que é implementação minha.
- O que é material pessoal e deve ficar fora do Git.

### Variáveis de ambiente
- Variáveis necessárias.
- Finalidade de cada uma.
- Onde devem ser definidas.
- Quais não devem ser commitadas.

### Riscos e armadilhas
- Requisitos fáceis de esquecer.
- Problemas comuns.
- Dependências de ambiente, inclusive limitações de WSL, se houver.
- Pontos onde um erro pode quebrar o avaliador.

### Fluxo do avaliador
- Reproduza, em passos, o fluxo descrito no enunciado.
- Para cada passo, indique:
  - O que o avaliador espera.
  - O que minha implementação deve fazer.
  - Como validar localmente.

============================================================
3. CLAUDE.md
============================================================

Crie um CLAUDE.md específico deste exercício.

Ele deve ser curto, objetivo e útil em qualquer nova sessão de trabalho.
Inclua apenas informações que o agente não conseguiria inferir facilmente
do código ou do enunciado.

Estrutura sugerida:

# Contexto
- Nome do desafio e módulo.
- Objetivo de aprendizagem.
- Referência principal: EXERCICIO.md.
- Plano de execução: PLANO.md.

# Organização
- Material pessoal e documentos de estudo ficam na raiz do exercício:
  <<PASTA_RAIZ_DO_EXERCICIO>>.
- Os seguintes arquivos têm nomes fixos:
  - CLAUDE.md
  - EXERCICIO.md
  - PLANO.md
  - NOTAS.md
- Os scripts ficam em:
  - scripts/
- O progresso das validações fica em:
  - .testes/
- Nenhum desses arquivos ou pastas deve ser commitado, exceto se o
  enunciado exigir explicitamente.
  
# Comandos
- Comando para instalar dependências.
- Comando para rodar a aplicação.
- Comando para rodar testes.
- Comando para rodar o validador oficial, se existir.
- Comando para rodar a validação da etapa atual.
- Comando para rodar o avaliador local.

# Decisões já tomadas
- Stack, versões e ferramentas.
- Padrões de código.
- Estratégia de testes.
- Decisões de arquitetura relevantes.

# Regras não negociáveis
- Copie fielmente as restrições do enunciado.
- Não altere arquivos proibidos.
- Não invente requisitos.
- Não pule etapas de validação.
- Não faça commit sem eu pedir explicitamente.
- Use Conventional Commits quando eu solicitar um commit.

# Situação atual
- Etapa atual.
- Última validação bem-sucedida.
- Próximo passo.
- Pendências ou riscos conhecidos.

Mantenha o CLAUDE.md enxuto, preferencialmente abaixo de 200 linhas, com
instruções concretas e verificáveis.

============================================================
4. scripts/
============================================================

Crie scripts de validação automática usando apenas a biblioteca padrão do
Python, salvo se o enunciado exigir outra ferramenta.

Arquivos esperados:

- validar_etapas.py
  - Um método `etapa_N` para cada etapa do PLANO.md.
  - Progresso em `.testes/progresso.json`.
  - Opções:
    - `--etapa`
    - `--de`
    - `--ate`
    - `--gerenciar` para subir/reiniciar processos necessários
    - `--sem-pausa`
    - `--parar-na-falha`
    - `--zerar-progresso`

- avaliador.py
  - Reproduz passo a passo o “Fluxo do avaliador” do enunciado.
  - Deve validar o comportamento observável, não apenas a existência de
    arquivos ou funções.

- comum.py
  - CONFIG.
  - Detecção da raiz do projeto.
  - Helpers para processos.
  - Clientes HTTP.
  - Execução do validador oficial, se houver.
  - Verificação de que pastas/arquivos proibidos continuam idênticos ao
    commit original do starter.

Regras:
- Os scripts devem falhar com mensagens claras.
- Cada validação deve indicar o que passou, o que falhou e como corrigir.
- Não trate “arquivo existe” como prova de requisito cumprido.
- Nesta fase, valide os scripts só sem efeitos colaterais: compilação
  (`python -m py_compile`), `--help` e checagens que leem arquivos locais. Não
  rode os scripts contra Docker, processos ou rede: o teste real de cada
  `etapa_N` acontece quando eu chegar àquela etapa, e o CLAUDE.md deve
  registrar isso em "Situação atual".
- Se algo funcionar apenas no WSL, deixe isso explícito.

============================================================
Como trabalhar
============================================================

- Leia o HTML e o PDF antes de gerar qualquer documento.
- Clone o starter do enunciado em um scratchpad só para LER código,
  exemplos, contratos e validador (não rode nada dele).
- Não instale SDKs nem dependências nesta fase. No PLANO.md, indique em
  cada etapa onde eu confiro as APIs no código instalado (ex.: arquivo do
  SDK no meu venv), para que eu não confie na memória.
- Documentos, explicações e comentários em português do Brasil.
- Explique o porquê das decisões; este é um MBA e o foco é aprendizagem.
- Pergunte antes de decidir algo que seja escolha minha, como stack ou
  linguagem.
- Para o restante, decida com base no enunciado e me informe o motivo.
- Não implemente o desafio neste prompt, nem uma implementação de sondagem.
- Ao final, liste:
  - Arquivos criados.
  - Validações executadas.
  - Decisões pendentes.
  - Próximo passo.