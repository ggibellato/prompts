---
name: desafio-scripts
description: Prepara e mantém, uma etapa de cada vez, a validação automática de um desafio do MBA Full Cycle em scripts/ (validar_etapas.py, avaliador.py, comum.py, só biblioteca padrão do Python). Use no clone do desafio, durante a execução do PLANO.md — no setup para montar a base, ao começar cada etapa para escrever o etapa_N antes de implementar, e na última etapa para montar o avaliador local. Dispare sempre que o usuário disser "vou começar a etapa N", "prepara a validação da etapa", "scripts de validação do desafio", "validar as etapas", "avaliador local", ou quando uma etapa do plano mudar e o script precisar acompanhar.
---

# Validação por etapa de um desafio (scripts/)

O aluno implementa o desafio etapa por etapa. Os scripts respondem, ao fim de cada
etapa, "posso avançar?" e, antes da entrega, "o corretor vai ver o que eu acho que
ele vai ver?". São material pessoal de estudo, fora do Git do desafio.

Eles são escritos **durante a execução, uma etapa de cada vez**, e não todos de
antemão. Três motivos:

- com o clone e o ambiente no ar, cada verificação pode ser exercitada de verdade,
  em vez de só compilada;
- as etapas finais dependem de decisões que o aluno ainda não tomou (nomes, modos,
  comandos); escrever cedo é chutar;
- escrever a verificação **antes** de implementar a etapa a mantém fiel ao que o
  enunciado pede, e não ao que acabou sendo construído.

## Onde e quando roda

Na raiz do **clone do desafio** (a pasta que tem o `EXERCICIO.md`, o `PLANO.md`,
o `CLAUDE.md` e, quando o desafio tem starter, o código dele), no Linux (no
Windows, dentro do WSL). Se o clone ainda não existe, não há o que fazer aqui:
diga que a skill entra na etapa de setup do plano.

Descubra o momento olhando `scripts/` e `.testes/progresso.json`, e confirme com o
que o usuário pediu:

| Situação | Modo |
|---|---|
| `scripts/` não existe | **Preparar** |
| O usuário vai começar a etapa N (ou a próxima não concluída não tem `etapa_N`) | **Etapa N** |
| A etapa N do plano mudou, ou a verificação se mostrou errada | **Etapa N** (revisar) |
| Última etapa do plano (fluxo do avaliador e entrega) | **Avaliador** |

Faça só o modo da vez. Não adiante métodos de etapas futuras "para aproveitar".
Normalmente quem chama esta skill é a `desafio-execucao`, no passo "preparar a
validação" de cada etapa; ela também pode ser chamada direto.

## Modo Preparar (uma vez, no setup)

1. Leia `PLANO.md` (mapa de etapas, Etapas 0 e 1, apêndices) e, no `EXERCICIO.md`,
   as restrições e os arquivos que não podem ser alterados.
2. Copie as bases de `assets/` desta skill para `scripts/`: `comum_base.py` →
   `comum.py`, `validar_etapas_base.py` → `validar_etapas.py`. Elas já trazem o que
   se repete em todo desafio: execução com resumo, progresso em
   `.testes/progresso.json`, todas as opções de linha de comando (`--etapa`, `--de`,
   `--ate`, `--gerenciar`, `--sem-pausa`, `--parar-na-falha`, `--zerar-progresso`),
   cliente HTTP que não segue redirect e mede o tempo de cada trecho (com leitor de
   SSE), helpers de processo e de Docker Compose, checagem das pastas protegidas
   contra o commit do starter, checagem do material pessoal fora do Git, checagem
   de que os entregáveis não citam etapas do plano nem "o usuário" e leitura de
   seções de Markdown.
3. Adapte o que está marcado com `ADAPTAR` em `comum.py`: marcadores da raiz, hash
   do commit do starter (`git log --reverse` no clone; se o fork partiu de um
   commit mais novo, use o que o plano indicar), pastas protegidas, URLs e comandos
   de subida que já existem no starter. **Desafio sem starter** (o repositório
   nasce vazio): `commit_starter` fica `None`, `pastas_intocaveis` fica `[]` e a
   checagem de protegidos vira um aviso; os comandos do produto entram no
   `CONFIG` quando o plano os decidir. **Nomes que o enunciado manda versionar**
   (um `CLAUDE.md` que aponta para outro arquivo, por exemplo) saem de
   `material_pessoal` e vão para `versionados_obrigatorios`; se o conflito for com
   `scripts/`, os scripts do produto ficam em outra pasta, decidida no plano, e
   esta continua pessoal.
4. Em `validar_etapas.py`, preencha `ETAPAS` com **todas** as etapas do plano
   (número, título, o que prova) e `SEM_REGRESSAO` com as de estado passageiro.
   Escreva só os métodos `etapa_0` e `etapa_1`. As demais ficam sem método: o
   script avisa "ainda sem validação" quando alguém tenta rodá-las.
5. Rode de verdade: `python3 scripts/validar_etapas.py --etapa 0` e `--etapa 1`.
6. Atualize a "Situação atual" do `CLAUDE.md`.

## Modo Etapa N (ao começar cada etapa, antes de implementar)

1. Leia a etapa N no `PLANO.md`. O "✅ Como verificar" e os critérios de aceite
   que ela cobre são a especificação do método; leia esses critérios no
   `EXERCICIO.md` com as palavras do enunciado.
2. Veja o que já existe para não duplicar: helpers em `comum.py`, métodos das
   etapas anteriores, formatos reais das respostas (chame o endpoint e olhe).
3. Escreva `etapa_N`. Helpers que outra etapa ou o avaliador vão reutilizar vão
   para `comum.py`.
4. Rode `python3 scripts/validar_etapas.py --etapa N` **antes** de a etapa ser
   implementada. O esperado é falhar pelo motivo certo: as verificações reprovam
   com mensagens claras, e nenhuma quebra com exceção nem passa sem razão. Uma
   verificação que já passa antes da implementação não está provando nada: troque
   por uma que dependa do que a etapa entrega (ou, se for uma proteção de
   regressão legítima, deixe e diga isso).
5. Entregue ao aluno: o que o método verifica, o que ele deixou como aviso por não
   dar para provar automaticamente e quais chaves de `CONFIG` precisam ser
   preenchidas quando ele decidir.

Depois que a etapa for implementada, o aluno roda a validação. Se algo reprovar,
primeiro pergunte se a implementação está errada. Só mude a verificação quando ela
estiver em desacordo com o enunciado ou com uma decisão registrada do aluno, e
diga o que mudou e por quê. Afrouxar a verificação para ela passar desfaz o
propósito dela.

## Modo Avaliador (última etapa)

Copie `assets/avaliador_base.py` → `scripts/avaliador.py` e monte os passos na
ordem em que o corretor agiria, seguindo o apêndice "Fluxo do avaliador" do plano
e a descrição de como a entrega é avaliada no enunciado. Reaproveite as
verificações já escritas e testadas em `comum.py` e nos `etapa_N`; aqui o trabalho
é ordenar e cobrir o fluxo do zero, não escrever verificações novas.

"Do zero" é literal: o script clona o repositório entregue do remoto numa pasta
vazia, fora do clone de trabalho, e segue **só o README** desse clone para achar
endereços, credenciais e comandos. Limpar o ambiente local antes (containers,
volumes) apaga dados: o script só faz isso com uma opção explícita
(`--limpar-ambiente`, por exemplo), que o aluno autoriza. Os passos de interface
que dá para reproduzir com as mesmas requisições que o navegador envia entram no
script; os que não dá viram um roteiro manual assistido, com aviso. O roteiro
diz o que abrir, com que conta entrar, o que fazer e **onde** na tela o
resultado aparece (a lista e a página de detalhe costumam mostrar coisas
diferentes); o script imprime esse roteiro no fim, e o aviso fica pendente até
o aluno conferir no navegador. Ver uma tela pela API não conta como vê-la: a
verificação final independente aponta isso como limite.

## Como escrever boas verificações

**Verifique comportamento observável.** "O arquivo existe" não prova requisito
nenhum. Chame o endpoint e confira status, corpo e tempo; leia o registro que o
ambiente oferece (logs, endpoint de administração, saída do validador oficial);
rode a suíte do aluno e confira o código de saída. Para documentos exigidos,
confira conteúdo: a seção existe **e** traz o que o enunciado pede dentro dela.

**Entregáveis falam a língua da entrega.** A base já traz
`comum.checar_entregaveis_sem_vocabulario_pessoal`, chamada no `etapa_1` (e,
portanto, em toda regressão): procura "Etapa N", "escolha/aceito do/pelo usuário",
`PLANO.md`, `NOTAS.md` e `EXERCICIO.md` nos arquivos versionados ou a versionar
(o enunciado é citado pela seção, porque o `EXERCICIO.md` não vai para o repositório entregue). Mantenha a
chamada ao escrever o `etapa_1` do desafio. Os textos de exemplo que um `etapa_N`
sugere para README ou ADR seguem a mesma regra.

**Não resolva o exercício dentro do validador.** Se a etapa pede que o aluno
escreva um cálculo, um parser ou uma decisão, o script não pode trazer uma
implementação de referência disso: ele leria a resposta ali. Valide por outro
ângulo: consistência interna do resultado (as fórmulas fecham entre si, os totais
batem), reprodutibilidade (rodar a ferramenta do aluno de novo dá o mesmo arquivo
versionado), propriedades que qualquer solução correta tem e o efeito observável.
O mesmo vale para fatos que o plano manda descobrir: o script confere que a
descoberta aconteceu, sem imprimir o valor.

**O que só o aluno sabe entra no `CONFIG`.** Nomes que ele escolheu, números que
declarou no README, o comando da ferramenta que escreveu. Se ele já decidiu,
pergunte ou leia de onde ele registrou. Se ainda não, deixe a chave com `None`,
um comentário dizendo quando preencher, e faça a verificação falhar com "preencha
`CONFIG[...]` em scripts/comum.py". Nunca chute um valor para o script passar.

**Toda falha diz o que foi visto e como corrigir.** Use `ex.checar(condição,
descrição, detalhe, corrigir)`: o detalhe mostra o observado (status, trecho do
corpo, as chamadas registradas) e o `corrigir` aponta o próximo passo. Use
`ex.aviso` para o que não dá para provar automaticamente; heurística fraca não
vira falha.

**O verificador também precisa ser verificado.** Quando uma checagem nova
reprova, antes de culpar o produto, refaça o mesmo passo à mão (o `curl`, o
comando do enunciado) e compare. Erros típicos do próprio script: ler um campo
com o nome errado (o contrato diz `id`, o script lê `eventId`), um regex que
captura mais do que devia (pares de outra parte da página), um valor do README
lido do lugar errado (a primeira crase da linha em vez da chave). O detalhe com
o valor observado é o que separa os dois casos em segundos; corrigir o script
nesse caso não é afrouxar a verificação, e vale dizer isso ao aluno.

**Etapas de estado passageiro não entram na regressão.** Uma etapa que confere a
versão original (reproduzir um defeito antes de consertá-lo, por exemplo) deixa de
valer depois que o código evolui. Liste-a em `SEM_REGRESSAO` e, dentro do método,
detecte o estado e emita aviso em vez de falhar quando ele já passou.

**Deixe o ambiente como encontrou.** Tudo que o script altera para testar (modo de
falha ligado, arquivo de configuração trocado, serviço derrubado) é desfeito num
`finally` ou registrado com `comum.ao_sair(...)`. Sem `--gerenciar`, o script não
sobe nem reinicia nada: pausa e pede para o aluno fazer, ou falha explicando o
comando. Ao testar o método você mesmo, vale a mesma regra: não derrube volumes,
não apague dados e não mexa em nada fora do projeto do desafio.

**`--help` funciona em qualquer pasta.** A raiz do projeto é resolvida sob demanda
(`comum.raiz()`), nunca na importação.

**Dependências de ambiente ficam explícitas.** Se algo só funciona no WSL (um
`bash`, um caminho, uma ferramenta), escreva isso na docstring do script, na
mensagem de erro e no `CLAUDE.md`. Um shell não interativo não carrega o
gerenciador de versões do aluno (nvm, pyenv, asdf): quando o script chamar o
comando do produto (`npm run ...`, por exemplo), rode-o por um shell de login
(`bash -lc "<comando>"`), e não direto pelo `subprocess`.

## Marcar a origem de cada pergunta

Toda pergunta dirigida ao usuário começa com **⚙️ Skill:** (processo: posso mudar
esta verificação?, qual modo rodar, confirmar um comando) ou **🤝 Decisão
(<origem>):** (conteúdo, decidido junto com ele: um valor que ele escolheu ou declarou e que vai para o
`CONFIG`, como nomes lógicos e número máximo de tentativas, citando a linha do
`EXERCICIO.md` ou do `PLANO.md` que o pede; ou se a implementação está errada
quando a validação reprova). A convenção completa está na skill
`desafio-execucao`.

## Fechar cada invocação

- `python3 -m py_compile scripts/*.py` e apague os `__pycache__`.
- Confira que os arquivos pessoais continuam fora do Git (`git status` não lista
  `scripts/`).
- Atualize a "Situação atual" do `CLAUDE.md`: quais etapas têm validação, qual foi
  exercitada contra a aplicação e com que resultado.
- Relate em poucas linhas: o que foi escrito, o que você rodou e o resultado real,
  as chaves de `CONFIG` pendentes e o próximo passo (implementar a etapa N e rodar
  `python3 scripts/validar_etapas.py`).
