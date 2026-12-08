# Skills dos desafios do MBA Full Cycle

Cinco skills para resolver os desafios técnicos do MBA com foco em aprender, e não só em entregar. Elas substituem os prompts antigos guardados em [prompts/](../../prompts/README.md). Cada uma faz uma coisa, na ordem abaixo.

| Ordem | Skill | Onde roda | Entrada | Saída |
|---|---|---|---|---|
| 1 | [desafio-enunciado](desafio-enunciado/SKILL.md) | pasta do exercício (pode ser no Windows) | página do desafio em HTML (e PDF, se houver) | `EXERCICIO.md` fiel, conferido contra o HTML e o PDF |
| 2 | [desafio-plano](desafio-plano/SKILL.md) | pasta do desafio no Linux (WSL) | `EXERCICIO.md` + starter, se houver (só leitura) | `PLANO.md` e `CLAUDE.md` |
| 3 | [desafio-execucao](desafio-execucao/SKILL.md) | pasta do desafio no Linux (início da Etapa 0), depois o clone | `PLANO.md` | uma etapa implementada, validada e registrada por vez |
| — | [desafio-scripts](desafio-scripts/SKILL.md) | clone do desafio, no Linux | a etapa atual do `PLANO.md` | `scripts/` com a validação daquela etapa |
| 4 | [desafio-verificacao-final](desafio-verificacao-final/SKILL.md) | sessão nova (de preferência outro modelo), no clone de trabalho, no Linux | só o `EXERCICIO.md` e um clone novo do repositório entregue | `VERIFICACAO-FINAL-<data>.md` na pasta do desafio, fora do Git, com veredito e evidência por requisito |

Depois do `EXERCICIO.md`, tudo roda no Linux (no Windows, no WSL): o plano, a execução e os scripts. A `desafio-plano` copia o `EXERCICIO.md` de `/mnt/<letra>/...` se ele foi gerado no Windows. Os desafios podem partir de um starter (fork) ou de um repositório vazio; as skills tratam os dois casos.

A `desafio-verificacao-final` roda depois da última etapa, numa sessão nova e de preferência com outro modelo: lê só o enunciado e um clone novo do que foi entregue, sem o plano nem as notas, e confere cada requisito executando o que o enunciado manda. Ela não corrige nada; os achados voltam para a sessão de implementação. Testada na Catraca com o Fable (`claude -p --model claude-fable-5-2`): 84 itens, 15 minutos, cerca de US$ 6.

A `desafio-scripts` é chamada pela `desafio-execucao` no começo de cada etapa: a base nasce no setup, cada `etapa_N` é escrito antes de a etapa ser implementada e o `avaliador.py` é montado na última.

## O que cada pasta traz

- `desafio-enunciado/scripts/`: `html2md.py` (conversor) e `conferir.py` (comparação com o HTML e o PDF). Só biblioteca padrão do Python.
- `desafio-plano/references/`: a estrutura obrigatória do `PLANO.md` e a do `CLAUDE.md`.
- `desafio-scripts/assets/`: as bases que a skill copia para o desafio (`comum_base.py`, `validar_etapas_base.py`, `avaliador_base.py`).
- `desafio-execucao/`: só o `SKILL.md`.

## Ideias que as skills seguem

- O `EXERCICIO.md` é a fonte da verdade e é gerado por script, não reescrito à mão.
- O plano diz o que o aluno vai descobrir e como, sem trazer o resultado do experimento nem a decisão que o desafio quer que ele tome.
- A verificação de cada etapa é escrita antes da implementação e não é afrouxada para passar.
- Material pessoal (`CLAUDE.md`, `EXERCICIO.md`, `PLANO.md`, `NOTAS.md`, `scripts/`, `.testes/`) fica fora do Git do desafio, salvo quando o enunciado exige versionar um desses nomes (aí o exigido é versionado e o pessoal que colidia muda de lugar).

## Instalação

O Claude Code carrega skills pessoais de `~/.claude/skills/<nome>/`. Para editar aqui e valer lá sem copiar, crie links simbólicos para as cinco pastas.

WSL ou Linux (ajuste o caminho do repositório):

```bash
for s in desafio-enunciado desafio-plano desafio-execucao desafio-scripts desafio-verificacao-final; do ln -s "$HOME/dev/prompts/skills/mba-fullcycle-desafios/$s" "$HOME/.claude/skills/$s"; done
```

Windows, num PowerShell de administrador (ou com o Modo de Desenvolvedor ligado):

```powershell
'desafio-enunciado','desafio-plano','desafio-execucao','desafio-scripts','desafio-verificacao-final' | ForEach-Object { New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\.claude\skills\$_" -Target "E:\dev\prompts\skills\mba-fullcycle-desafios\$_" }
```

Windows e WSL têm pastas `~/.claude` separadas: o plano e a execução rodam no WSL, então os links precisam existir lá; os do Windows servem para rodar a `desafio-enunciado` fora do WSL. Os exemplos acima supõem um clone do repositório em cada lado (`~/dev/prompts` no WSL e `E:\dev\prompts` no Windows): nesse arranjo, uma edição numa skill só chega ao outro lado depois de commit, push e `git pull`. O link guarda o caminho completo: se a pasta mudar de lugar, apague o link e crie de novo. Se uma edição não aparecer numa sessão aberta, use `/reload-skills`.

## Estado

`desafio-enunciado` foi testada em dois desafios e `desafio-plano` em um. As quatro rodaram de ponta a ponta num desafio sem starter (Catraca), com entrega por PRs e avaliação independente; o que se aprendeu ali foi generalizado nas skills (repositório que nasce vazio, conflito de nomes com o material pessoal, merge que preserva a prova, verificar o verificador, avaliador local num clone limpo).
