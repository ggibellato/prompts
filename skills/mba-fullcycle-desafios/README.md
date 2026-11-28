# Skills dos desafios do MBA Full Cycle

Quatro skills para resolver os desafios técnicos do MBA com foco em aprender, e não só em entregar. Elas substituem os prompts antigos guardados em [prompts/](../../prompts/README.md). Cada uma faz uma coisa, na ordem abaixo.

| Ordem | Skill | Onde roda | Entrada | Saída |
|---|---|---|---|---|
| 1 | [desafio-enunciado](desafio-enunciado/SKILL.md) | pasta do exercício | página do desafio em HTML (e PDF, se houver) | `EXERCICIO.md` fiel, conferido contra o HTML e o PDF |
| 2 | [desafio-plano](desafio-plano/SKILL.md) | pasta do exercício | `EXERCICIO.md` + starter (só leitura) | `PLANO.md` e `CLAUDE.md` |
| 3 | [desafio-execucao](desafio-execucao/SKILL.md) | pasta do exercício (Etapas 0 e 1), depois o clone | `PLANO.md` | uma etapa implementada, validada e registrada por vez |
| — | [desafio-scripts](desafio-scripts/SKILL.md) | clone do desafio | a etapa atual do `PLANO.md` | `scripts/` com a validação daquela etapa |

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
- Material pessoal (`CLAUDE.md`, `EXERCICIO.md`, `PLANO.md`, `NOTAS.md`, `scripts/`, `.testes/`) fica fora do Git do desafio.

## Instalação

O Claude Code carrega skills pessoais de `~/.claude/skills/<nome>/`. Para editar aqui e valer lá sem copiar, crie links simbólicos para as quatro pastas.

WSL ou Linux (ajuste o caminho do repositório):

```bash
for s in desafio-enunciado desafio-plano desafio-execucao desafio-scripts; do ln -s "$HOME/dev/prompts/skills/mba-fullcycle-desafios/$s" "$HOME/.claude/skills/$s"; done
```

Windows, num PowerShell de administrador (ou com o Modo de Desenvolvedor ligado):

```powershell
'desafio-enunciado','desafio-plano','desafio-execucao','desafio-scripts' | ForEach-Object { New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\.claude\skills\$_" -Target "E:\dev\prompts\skills\mba-fullcycle-desafios\$_" }
```

Windows e WSL têm pastas `~/.claude` separadas: os desafios são executados no WSL, então os links precisam existir lá; os do Windows servem para rodar `desafio-enunciado` e `desafio-plano` fora do WSL. Os exemplos acima supõem um clone do repositório em cada lado (`~/dev/prompts` no WSL e `E:\dev\prompts` no Windows): nesse arranjo, uma edição numa skill só chega ao outro lado depois de commit, push e `git pull`. O link guarda o caminho completo: se a pasta mudar de lugar, apague o link e crie de novo. Se uma edição não aparecer numa sessão aberta, use `/reload-skills`.

## Estado

`desafio-enunciado` foi testada em dois desafios e `desafio-plano` em um. `desafio-execucao` e `desafio-scripts` (no formato incremental) ainda não rodaram num desafio de ponta a ponta.
