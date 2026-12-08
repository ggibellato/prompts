---
name: desafio-enunciado
description: Gera o EXERCICIO.md de um desafio do MBA Full Cycle, cópia fiel em Markdown do enunciado salvo como HTML, e confere o resultado contra o HTML e contra o PDF da mesma página. Use sempre que o usuário trouxer a página de um desafio (HTML e/ou PDF exportados da plataforma) e pedir o enunciado em Markdown, o EXERCICIO.md, "transcrever o enunciado", "novo desafio do MBA" ou conferir se um EXERCICIO.md existente bate com a página. É o primeiro passo do pacote de estudo; o plano e os scripts ficam com as skills desafio-plano e desafio-scripts.
---

# Enunciado fiel de um desafio (EXERCICIO.md)

O `EXERCICIO.md` é a fonte da verdade de todo o trabalho seguinte: o plano, o
`CLAUDE.md`, os scripts de validação e a própria implementação citam e obedecem a
ele. Um requisito que se perde ou muda de sentido aqui vira nota perdida na
correção. Por isso a conversão é feita por script e conferida por script, e não
reescrita à mão: um modelo que "passa a limpo" tende a resumir, reordenar e
corrigir o que não devia.

Esta skill só lê a página e escreve um arquivo. Não clona o starter, não planeja e
não implementa nada.

## Entradas

- **Pasta do exercício** (ou o caminho do HTML). Procure nela um `.html` e,
  se existir, um `.pdf` da mesma página. Se houver mais de um candidato, pergunte
  (com a marca **⚙️ Skill:**, como toda pergunta de processo nas skills
  `desafio-*`; ver a convenção na skill `desafio-execucao`).
- Saída: `EXERCICIO.md` na pasta do exercício, salvo se o usuário indicar outro
  lugar. Não escreva em pastas de outros desafios.

Se já existir um `EXERCICIO.md`, não sobrescreva sem olhar: rode só a conferência
(passo 2) e diga o resultado; regenere se o usuário pedir ou se ele divergir.

## Passos

Os scripts ficam em `scripts/` desta skill e usam só a biblioteca padrão. Chame-os
pelo caminho absoluto, com `python -X utf8` (no Windows o console não é UTF-8).

### 1. Converter

```
python -X utf8 <skill>/scripts/html2md.py "<pagina.html>" "<pasta>/EXERCICIO.md"
```

O script recorta do parágrafo "Desafio referente ao módulo …" até antes do título
"Área de entrega", ignora menu, rodapé e scripts da página, e grava o arquivo com a
primeira linha `Desafio referente ao módulo **<módulo>**.` seguida de `---`. O nome
do módulo é lido da própria página.

Se ele parar dizendo que não achou o início ou o fim, a página tem outra estrutura.
Abra o HTML, descubra como o enunciado começa e onde começa a área de submissão, e
rode de novo com `--inicio "<texto>"`, `--fim "<texto>"` ou `--modulo "<nome>"`. Se
faltar suporte a algum elemento (o script cobre títulos, parágrafos, listas
aninhadas, `pre`/`code`, negrito/itálico, `hr`, links, tabelas, `br` e checkboxes
como ☐), corrija o script e rode de novo, em vez de consertar o Markdown à mão:
assim a correção vale para o próximo desafio.

### 2. Conferir

```
python -X utf8 <skill>/scripts/conferir.py "<pagina.html>" "<pasta>/EXERCICIO.md" --pdf "<pagina.pdf>"
```

Omita `--pdf` quando não houver PDF. O script faz duas comparações:

- **HTML × Markdown** (decide o código de saída): o texto, ignorando espaços e
  marcação, precisa ser idêntico, e a contagem de títulos, itens de lista, blocos
  de código, código inline, negritos, linhas, tabelas, checkboxes e links precisa
  bater. Qualquer `DIVERGE` ou diferença de texto é defeito da conversão: volte ao
  passo 1 e corrija a causa.
- **HTML × PDF** (para você julgar): lista o que difere entre o texto da página e o
  texto extraído do PDF. Diferenças **dentro de blocos de código** quase sempre são
  a extração do PDF embaralhando colunas (árvores de pastas, tabelas em ASCII) e
  vêm só contadas. Diferenças **em prosa** vêm listadas: cabeçalho e rodapé de
  página, numeração e hifenização são artefatos; uma frase, número ou requisito
  diferente é divergência real.

Se o script avisar que o PDF não foi conferido por falta de ferramenta
(`pdftotext`, `pdfminer` ou `pypdf`), diga isso ao usuário. Não instale nada por
conta própria.

### 3. Registrar divergências reais

O HTML tem prioridade. Só quando houver divergência real entre HTML e PDF,
acrescente ao fim do `EXERCICIO.md` uma seção `## Notas de conferência` com um item
por divergência (onde está, o que diz o HTML, o que diz o PDF). Sem divergência
real, não crie a seção: o arquivo deve conter o enunciado e mais nada. O
conferidor ignora essa seção, então pode rodá-lo de novo depois.

Não inclua nada da "Área de entrega" nem instruções de submissão.

### 4. Relatar

Em poucas linhas: o caminho do arquivo, o módulo, o tamanho, o resultado das duas
conferências (com os números que o script imprimiu) e as divergências registradas,
se houver. Se o PDF não existia ou não pôde ser lido, diga com todas as letras que
a conferência foi só contra o HTML.

O próximo passo natural é a skill `desafio-plano`, que roda no Linux (no
Windows, numa sessão aberta no WSL, na pasta do desafio do lado Linux, como o
espelho em `~/dev/...`). Esta skill pode rodar no Windows, onde estão o HTML e o
PDF; a partir do plano, tudo acontece do lado Linux, e a `desafio-plano` copia o
`EXERCICIO.md` de `/mnt/<letra>/...` se ele ainda não estiver lá. Diga isso ao
aluno no relato.
