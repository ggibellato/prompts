# Prompts

Standalone prompts to paste into a chat.

- [text-review.md](text-review.md) - Corrects grammar and spelling and improves clarity, cohesion, and flow while preserving the original meaning and tone.
- [technical-second-option.md](technical-second-option.md) - Acts as a senior engineer giving a second opinion on a technical (authentication) decision: challenges assumptions, flags risks and trade-offs, and recommends the safest option.

## MBA Full Cycle challenge prompts (superseded)

These three are the prompts I used for the MBA Full Cycle challenges before turning them into skills. They are kept for history; use the skills in [skills/mba-fullcycle-desafios](../skills/mba-fullcycle-desafios/README.md) instead. They are written in Portuguese and have `<<PLACEHOLDERS>>` to fill in.

- [prompt-para-gerar-exercicio.md](prompt-para-gerar-exercicio.md) - First version: one prompt that produced the whole study package (statement, plan, `CLAUDE.md`, validation scripts).
- [prompt-plano.md](prompt-plano.md) - Second version of the planning prompt: read-only phase that writes `EXERCICIO.md`, `PLANO.md`, `CLAUDE.md` and `scripts/`. Replaced by the skills `desafio-enunciado`, `desafio-plano` and `desafio-scripts`.
- [prompt-execucao.md](prompt-execucao.md) - Executes the plan one stage at a time. Replaced by the skill `desafio-execucao`.
