# Formato do relatório da verificação final

Use esta estrutura. A tabela de resumo vem primeiro, para o aluno ver em segundos
o que falta; os detalhes vêm depois, um bloco por item.

```markdown
# Verificação final — <nome do desafio> — AAAA-MM-DD HH:MM

- **Repositório verificado**: <url> (branch <branch>, commit <hash curto>)
- **Clone**: novo, em pasta temporária; seguido só o README
- **Enunciado**: EXERCICIO.md (<n> itens extraídos)
- **Ferramenta e modelo**: <ferramenta e versão>, <ID do modelo>
- **Mudanças locais não enviadas no clone de trabalho**: nenhuma | <lista>
- **Veredito geral**: PRONTO PARA ENTREGAR | NÃO PRONTO — <a> aprovados, <r> reprovados, <n> não verificados

**Limites desta verificação.** O que não foi observado como o corretor observaria
(ambiente que não pôde ser zerado, passo só manual) e o que cobre a diferença.
(Omita o bloco se não houver.)

## Resumo

| ID | Item | Origem | Veredito |
|---|---|---|---|
| R01 | <texto curto> | <seção> (EXERCICIO.md:<linha>) | APROVADO |
| ... | | | |

## Reprovados e não verificados

Um parágrafo por item, na ordem da tabela: o que o enunciado pede, o que se viu,
o que faltou. (Vazio se tudo foi aprovado.)

## Pontos de atenção

O que não reprova, mas o aluno deveria saber antes de entregar: uma leitura
literal do enunciado que acharia diferença, um comportamento fora do fluxo, um
resto de material de estudo num arquivo versionado. Numerados, cada um com a
evidência curta. (Omita a seção se não houver.)

## Itens

### R01 — <texto curto> — APROVADO

**Enunciado**: "<trecho citado>" (<seção>, EXERCICIO.md:<linha>)

**Como verifiquei**:

    <comandos ou caminhos>

**Evidência**:

    <saída real, sem editar o que importa>

**Observação**: <só se houver: leitura ambígua, desvio de método, limite da verificação>

## Ambiente

O que foi subido, o que foi apagado com autorização, o que ficou rodando (deve
ser nada) e o que foi limpo no fim.
```

Regras do formato:

- os IDs seguem a numeração que o enunciado já usa quando ela existe (critérios de
  aceite com código próprio mantêm o código); os demais recebem um prefixo por
  grupo (R para requisitos, C para critérios, E para entrega, F para o fluxo do
  avaliador, X para restrições);
- o veredito geral só é PRONTO PARA ENTREGAR com zero REPROVADO e zero NÃO
  VERIFICADO;
- a evidência é copiada da execução; se precisar encurtar, corte o que não
  importa e marque o corte com `...`, nunca o trecho que sustenta o veredito.
