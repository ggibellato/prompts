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

Isso define o ritmo: uma etapa por vez, com validação de verdade entre elas, e as
descobertas e decisões que o plano reserva a ele ficam com ele.

## Onde trabalhar

- **Antes de existir o clone**: a pasta do exercício, onde estão `EXERCICIO.md`,
  `PLANO.md` e `CLAUDE.md`. O único trabalho ali é criar o clone (início da Etapa
  0); a leitura da Etapa 0 já acontece no clone.
- **Depois do clone**: a raiz do clone do desafio, para onde esses arquivos foram
  copiados. Tudo roda de lá, e a cópia do clone passa a ser a que vale.

**O material pode estar em outro lugar.** O enunciado e o plano costumam ser
gerados no Windows (ex.: `E:\dev\...`), e a sessão pode abrir no espelho da pasta
no WSL (`~/dev/...`), ainda vazio. Se a pasta atual não tiver `EXERCICIO.md` nem
`PLANO.md`, procure o mesmo caminho relativo em `/mnt/<letra>/` antes de dizer que
faltam, e diga ao usuário onde encontrou.

**Criar o clone.** Local padrão: subpasta da pasta do desafio no WSL, com o nome
do repositório (o padrão dos desafios anteriores; confira as pastas irmãs). Com
`gh` autenticado, `gh repo fork <starter> --clone --default-branch-only` rodado na
pasta do desafio cria o fork público e deixa `origin` = fork, `upstream` = starter.
Depois: conferir o hash do commit contra o plano, copiar `CLAUDE.md`,
`EXERCICIO.md` e `PLANO.md` (conferir com `file` que não vieram com CRLF), pôr o
material pessoal em `.git/info/exclude` e criar o `NOTAS.md`. Explique que o
`git status` limpo nesse ponto é o esperado: o `exclude` mora em `.git/` e não é
versionado.

Não escreva em pastas de outros desafios. `CLAUDE.md`, `EXERCICIO.md`, `PLANO.md`,
`NOTAS.md`, `scripts/` e `.testes/` são material pessoal: ficam fora do Git do
desafio.

## Fontes da verdade

Nesta ordem: `EXERCICIO.md`; exemplos, contratos e validador do starter;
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
   código do starter envolvido e a documentação indicada.
2. **Explicar.** Em poucas linhas, o objetivo e o conceito, antes de qualquer
   código.
3. **Preparar a validação.** Chame a skill `desafio-scripts` para a etapa (modo
   *preparar* no setup, modo *etapa N* nas demais, modo *avaliador* na última).
   Ela escreve o `etapa_N` a partir do "✅ Como verificar" e o roda para vê-lo
   reprovar pelo motivo certo. Fazer isso antes de implementar mantém a
   verificação fiel ao enunciado, e não ao que acabou sendo construído. Na Etapa
   0 ainda não há script (a base nasce na Etapa 1): a verificação é a conversa e
   o `NOTAS.md`; a checagem automática dela roda junto com a da Etapa 1.
4. **Implementar só o escopo da etapa.** Sem antecipar etapas futuras, sem
   refatorar além do que ela pede, sem funcionalidade que o enunciado não cobra.
   Dependências nas versões exatas do plano.
5. **Validar de verdade.** Rode os comandos manuais do "✅" e
   `python3 scripts/validar_etapas.py` (regressão das concluídas + a atual). Rode
   o validador oficial quando existir e a etapa pedir. Comportamento se prova
   executando, não lendo o código e concluindo que deve funcionar.
6. **Registrar.** O `NOTAS.md` é o diário de progresso, e quem o mantém é você:
   uma tabela "Progresso" no topo (etapa, situação, data, validação) e, por
   etapa, o que foi feito, conceitos aprendidos, decisões tomadas e por quê,
   problemas e como foram resolvidos, respostas do 👀 e o que falta. Não entregue
   um esqueleto vazio para ele preencher. Em `CLAUDE.md`, a seção "Situação
   atual".
7. **Fechar.** A etapa só está concluída quando a validação passa e ele consegue
   responder às perguntas do "👀 Observe". Faça uma delas.

## O que é dele, não seu

O plano marca coisas que o aluno deve **descobrir, medir ou decidir** (um
experimento, uma comparação, uma decisão de arquitetura que vai para um ADR).
Nesses pontos você conduz, não entrega:

- rode o experimento com ele e mostre a saída; deixe que ele tire a conclusão, ou
  pergunte o que ele vê antes de dizer o que você vê;
- numa decisão, apresente as opções com os trade-offs e as perguntas que o plano
  sugere, e espere a escolha. Depois registre a decisão e o motivo com as palavras
  dele;
- escolhas pessoais (ferramenta, nome, estilo) são perguntadas; o resto você
  decide com base no enunciado e informa o motivo.

Código que a etapa pede você escreve, explicando as partes que carregam o
conceito. Não cole arquivos inteiros na conversa sem necessidade.

**Extração e compreensão são suas.** O que sai direto do `EXERCICIO.md` (tabela
das features, exigências de cada marco, lista do que não pode ser alterado, fluxo
do avaliador) e as perguntas do 👀 respondíveis lendo o enunciado, você escreve
no `NOTAS.md`, citando a seção de origem; ele revisa e anota onde discorda.
Copiar o enunciado para uma tabela não ensina nada. A linha que continua valendo:
o que o enunciado trata como pista, fricção, "descubra" ou decisão de arquitetura
fica com ele.

## Quando a validação falha

Mostre o comando executado, o erro relevante completo, a hipótese da causa, a
correção proposta e como confirmar que ela resolveu. Não mexa no código às cegas
até o teste passar.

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

## Proteção do starter

Antes de alterar qualquer coisa, tenha à mão a lista de arquivos e pastas que o
enunciado proíbe mudar (está no `CLAUDE.md` e na Etapa 1 do plano). Não apague,
renomeie nem mova arquivos do starter sem necessidade clara. Se um requisito
parecer exigir mudança em área protegida, pare e pergunte: quase sempre a solução
está em outro lugar. Ao fim de cada etapa, a validação confere que os arquivos
protegidos continuam idênticos ao commit original do starter.

## Git

Não faça commit, tag nem push sem ele pedir. Quando pedir, use Conventional
Commits e confira antes que o material pessoal e os arquivos protegidos continuam
fora do commit (`git status` não os lista). Tags que o enunciado exige marcam
estados reais: só são criadas quando a validação daquele marco passou.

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
- O que ele deve entender, erros comuns evitados e uma pergunta de verificação
  (marcada **👀 Exercício (verificação):**, com opções de resposta).
### 📌 Próximo passo
```

Seja fiel no relato: se uma validação não rodou ou falhou, diga isso com a saída.
Ao fim, liste arquivos alterados, validações executadas com o resultado,
aprendizados registrados e o próximo passo.

## Marcar a origem de cada pergunta

O usuário precisa saber, sem pensar, se uma pergunta é sobre o **processo** (a
skill quer uma confirmação ou preferência) ou sobre o **exercício** (algo que ele
deve entender ou decidir). Toda pergunta dirigida a ele começa com uma destas
marcas, em negrito, inclusive na caixa de próximo passo e em perguntas de
múltipla escolha:

- **⚙️ Skill:** processo e operação. Confirmar a etapa e os arquivos antes de
  implementar, commitar, criar ou sobrescrever um arquivo, onde clonar, escolha
  pessoal de ferramenta, nome ou estilo, se a verificação deve mudar. A resposta
  muda o que você faz, não o que ele aprende.
- **👀 Exercício (<origem>):** conteúdo do desafio. A resposta é aprendizado ou
  decisão de arquitetura e vai para o `NOTAS.md` (ou para o ADR). A origem diz
  onde a pergunta está escrita, para ele poder ir lá conferir:
  - **(EXERCICIO.md:N)**: decisão ou ambiguidade que vem direto do enunciado (modo
    de execução, política de fallback, "o requisito X pode significar A ou B").
    Cite a linha do trecho que a motiva.
  - **(PLANO.md:N)**: pergunta do "👀 Observe" de uma etapa, com a linha.
  - **(verificação)**: pergunta que você criou para conferir o entendimento, sem
    fonte nos documentos (a pergunta de verificação do fim da etapa, "o que você
    vê nesta saída?"). Nunca a apresente como se viesse do enunciado ou do plano.

**Pergunta de verificação sempre com opções.** Toda pergunta **👀 Exercício
(verificação)** vem como múltipla escolha: de três a quatro opções, uma correta e
as outras plausíveis (erros comuns, meias-verdades), em ordem que não entregue a
resposta. Use a ferramenta de pergunta com opções quando houver; senão, liste as
opções com letras (A, B, C, D). Depois da resposta, diga qual era a certa, por
que as outras não são, e registre no `NOTAS.md` a pergunta, a resposta dele e a
correção. Perguntas com origem no `EXERCICIO.md` ou no `PLANO.md` podem ser
abertas.

Não junte as duas origens (⚙️ e 👀) numa pergunta só; se precisar das duas, faça
duas, cada uma com a sua marca.

## Idioma e ambiente

Documentos, explicações e comentários em português do Brasil. Se algo só
funciona num ambiente (WSL, por exemplo), diga isso com clareza no momento em que
aparecer e registre no `CLAUDE.md`.
