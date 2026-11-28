Novo desafio do MBA Full Cycle. A página do enunciado está salva em:
<<CAMINHO_DO_HTML>>

Pasta de trabalho (tudo o que for gerado vai aqui, e SÓ aqui):
<<PASTA_DO_EXERCICIO>>

IMPORTANTE: NÃO escreva nada em outras pastas de desafios (por exemplo
<<PASTAS_DE_OUTROS_DESAFIOS>>). Pode lê-las como referência, se ajudar.

Quero o mesmo pacote de estudo que fizemos nos desafios anteriores:

1. EXERCICIO.md: cópia FIEL do enunciado do HTML em Markdown. É a fonte
   da verdade e o contexto. Não resuma, não reorganize, não comente.
   - Escreva um conversor com HTMLParser (h1–h6, p, ol/ul, pre, code,
     strong/em, hr, checkboxes como ☐) e gere o arquivo a partir do HTML.
   - Extraia só o conteúdo do desafio (sem menu, rodapé e scripts da página),
     indo até a "Área de entrega".
   - Primeira linha: "Desafio referente ao módulo **<<MÓDULO>>**." seguida
     de "---".
   - Confira o resultado contra o HTML: nenhuma seção, lista ou bloco de
     código pode faltar.

2. PLANO.md: como implementar, para eu APRENDER, em etapas pequenas.
   - Comece com uma tabela de decisões (stack, versões exatas, ambiente)
     e as fontes da verdade (EXERCICIO.md → exemplos/contratos do starter →
     specs oficiais → código instalado dos SDKs).
   - Inclua uma seção "Como usar" (o ciclo por etapa) e uma "Validação
     automática" explicando os scripts.
   - Inclua o mapa das etapas: Etapa 0 (entender o contrato/dados),
     Etapa 1 (setup), etapas incrementais seguindo a "Ordem de execução
     sugerida" do enunciado (se existir), e no fim o fluxo do avaliador e o
     README/entrega. Se o starter tiver um validador oficial, mapeie quais
     verificações passam a valer em cada etapa.
   - Cada etapa tem: 🎯 Objetivo, 📚 Conceito (citando o enunciado),
     📖 Documentação, 🛠️ Passos, ✅ Como verificar, 👀 Observe.
   - Na Etapa 1: copiar CLAUDE.md, EXERCICIO.md, PLANO.md e scripts/ para a
     raiz do clone e colocá-los (mais NOTAS.md) em .git/info/exclude.
     .testes/ entra no .gitignore.
   - Apêndices: estrutura de arquivos, variáveis de ambiente, riscos.

4. CLAUDE.md específico deste exercício: contexto, organização das pastas
   (material pessoal fora do Git), comandos, decisões já tomadas, regras de
   trabalho (restrições não negociáveis do enunciado copiadas fielmente),
   boas práticas de código, Git (Conventional Commits, commit só quando eu
   pedir) e a situação atual.

Como trabalhar:
- Clone o starter do enunciado no scratchpad para ler o código, os
  exemplos e o validador. Instale os SDKs com as versões exatas e confira
  as APIs no código instalado, sem confiar na memória.
- Teste os scripts de verdade contra uma implementação mínima de
  sondagem no scratchpad. Se algo só funcionar no WSL, diga.
- Documentos e explicações em português do Brasil. É um curso: explique
  o porquê.
- Pergunte antes de decidir algo que é escolha minha (stack, linguagem).
  O resto, decida com base no enunciado e me informe.
- Ao final, liste os arquivos entregues e o próximo passo.

