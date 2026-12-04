# Estrutura do CLAUDE.md do exercício

Um arquivo curto que serve a qualquer sessão nova de trabalho no clone do
desafio. Inclua só o que o agente não inferiria com facilidade do código ou do
enunciado; o que está no `PLANO.md` é referenciado, não repetido.

```markdown
# Contexto
- Nome do desafio e módulo.
- Objetivo de aprendizagem (o que o desafio avalia, em uma ou duas frases).
- Referência principal: EXERCICIO.md (fonte da verdade).
- Plano de execução: PLANO.md (siga a etapa em que o usuário está).

# Organização
- Material pessoal e documentos de estudo ficam na raiz do clone (copiados da
  pasta do exercício na Etapa 0; dali em diante vale a cópia do clone).
- Onde está o clone (caminho) e de onde veio o material (ex.: `/mnt/e/...`).
- Nomes fixos: CLAUDE.md, EXERCICIO.md, PLANO.md, NOTAS.md (NOTAS.md é o diário
  de progresso).
- Scripts de validação em scripts/; progresso das validações em .testes/.
- Nada disso é commitado (está em .git/info/exclude), salvo exigência explícita do
  enunciado.
- Arquivos e pastas do starter que não podem ser alterados (lista exata).

# Comandos
- Instalar dependências.
- Rodar a aplicação.
- Rodar os testes.
- Rodar o validador oficial, se existir.
- Validar a etapa atual: python3 scripts/validar_etapas.py
- Rodar o avaliador local: python3 scripts/avaliador.py (existe a partir da
  última etapa)

# Decisões já tomadas
- Stack, versões e ferramentas (com a fonte).
- Ambiente (ex.: tudo no WSL).
- Estratégia de testes.
- Decisões de arquitetura já fechadas. As que são objeto do exercício ficam em
  aberto até a etapa correspondente: não decida por ele.

# Regras não negociáveis
- As restrições do enunciado, copiadas fielmente.
- Não alterar arquivos proibidos.
- Não inventar requisitos; em dúvida, consultar o EXERCICIO.md e perguntar.
- Implementar só o escopo da etapa atual e não pular a validação.
- Ao começar uma etapa, escrever primeiro a verificação dela (skill
  desafio-scripts) e só depois implementar; não afrouxar a verificação para passar.
- O objetivo é aprender acompanhando: passos pequenos, cada um com o que e o
  porquê (linha do EXERCICIO.md); experimentos rodados junto e explicados; nas
  decisões que o enunciado reserva ao usuário, opções + trade-offs +
  recomendação, e ele escolhe. Sem questionário nem esqueleto para preencher.
- Não fazer commit sem pedido explícito; Conventional Commits quando pedido.
- Entregáveis (ADRs, README, docs/, comentários de código, configs) não citam
  "Etapa N", PLANO.md/NOTAS.md, EXERCICIO.md:N nem "escolha do usuário" (o
  enunciado é citado pela seção: "enunciado, requisito 3"): o leitor nunca viu o
  plano e o autor é o aluno. Citar o próprio material entregue (ADR, revisão do
  plano, tag).

## Compact Instructions

When compacting context, always preserve:

- The user's original requirements and acceptance criteria.
- Current implementation status.
- Important technical decisions and their rationale.
- Files changed and their responsibilities.
- API contracts, data structures and important code snippets.
- Test results, including failures that remain unresolved.
- Outstanding questions and next steps.

Never:
- Mark unfinished work as completed.
- Replace explicit requirements with assumptions.
- Forget rejected approaches if they explain an important constraint.
- Remove information needed to continue the implementation.

Prioritise task continuity over conversation history.

# Situação atual
- Etapa atual.
- Última validação bem-sucedida.
- Próximo passo.
- Pendências ou riscos conhecidos (inclusive o estado dos scripts de validação).
```

Observações:

- Os comandos são os reais do starter e das decisões tomadas (nomes de serviço,
  portas, gerenciador de dependências). Se um comando ainda depende de uma decisão
  pendente ou de algo que o aluno só vai criar numa etapa futura (a suíte de
  testes, uma ferramenta própria), escreva "a definir na etapa N" em vez de
  inventar o comando.
- "Compact Instructions" é copiada **literalmente**, em inglês, igual em todo
  desafio: orienta o resumo automático quando a conversa estoura o contexto, para
  que a sessão continue sem perder requisitos, decisões e pendências. Não adapte
  nem traduza.
- "Situação atual" é a única seção que muda com frequência; mantenha-a no fim para
  ser fácil de atualizar ao fechar cada etapa.
