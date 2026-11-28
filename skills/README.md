# Skills

Claude Code skills. Each skill lives in its own folder with a `SKILL.md` and optional scripts, references and assets. See the [root README](../README.md#using-a-skill-from-this-repository) for how to link a skill into Claude Code.

## generate-layered-test-guide

[SKILL.md](generate-layered-test-guide/SKILL.md) - Analyzes a project's tech stack, researches testing best practices, asks clarifying questions, and generates a project-specific testing guide skill built around a Unit / Integration / E2E layered model. Includes [testing-fundamentals.md](generate-layered-test-guide/testing-fundamentals.md).

Invoke with `/generate-layered-test-guide <project-folder>`.

## test-coverage-and-test-quality-auditor

[SKILL.md](test-coverage-and-test-quality-auditor/SKILL.md) - Audits a repository's automated test coverage, test quality, and CI test gates. Produces an evidence-based report of gaps and tests to add, rewrite, or remove.

References:
- [gate-quality-rules.md](test-coverage-and-test-quality-auditor/references/gate-quality-rules.md)
- [recommendation-formats.md](test-coverage-and-test-quality-auditor/references/recommendation-formats.md)
- [risk-checklist.md](test-coverage-and-test-quality-auditor/references/risk-checklist.md)
- [test-quality-taxonomy.md](test-coverage-and-test-quality-auditor/references/test-quality-taxonomy.md)

## notion-week-log

[SKILL.md](notion-week-log/SKILL.md) - Turns a detailed weekly-log file plus any extra notes into a short, plain-spoken Notion week log that follows a fixed [template](notion-week-log/template.md) and my own note-taking tone. The source log path is passed as an argument. It also reads a personal tone reference from a path on my machine, which needs adjusting anywhere else.

Invoke with `/notion-week-log <path to weekly-log-*.md> [extra notes]`.

## mba-fullcycle-desafios

[README](mba-fullcycle-desafios/README.md) - A group of four skills, written in Portuguese, for working through the MBA Full Cycle technical challenges with a focus on learning. They run in this order:

- [desafio-enunciado](mba-fullcycle-desafios/desafio-enunciado/SKILL.md) - Converts the challenge page (HTML) into a faithful `EXERCICIO.md` and checks it against the HTML and the PDF. The conversion and the check are bundled scripts.
- [desafio-plano](mba-fullcycle-desafios/desafio-plano/SKILL.md) - Reads `EXERCICIO.md` and the starter repository and writes `PLANO.md` (small, learning-oriented stages) and the challenge's `CLAUDE.md`.
- [desafio-execucao](mba-fullcycle-desafios/desafio-execucao/SKILL.md) - Runs the plan one stage at a time: explain, prepare the validation, implement, validate, record.
- [desafio-scripts](mba-fullcycle-desafios/desafio-scripts/SKILL.md) - Writes the per-stage validation scripts incrementally, before each stage is implemented. Called by `desafio-execucao`.
