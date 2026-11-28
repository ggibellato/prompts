# prompts

My prompts and Claude Code skills.

| Folder | What it holds |
|---|---|
| [skills/](skills/README.md) | Claude Code skills I maintain: a testing-guide generator, a test coverage and quality auditor, and the four skills for the MBA Full Cycle challenges. |
| [prompts/](prompts/README.md) | Standalone prompts to paste into a chat, plus the older MBA challenge prompts that the skills replaced. |
| [examples-fullcyle/](examples-fullcyle/) | Reference material from the Full Cycle course: the same rules and skills laid out for Claude Code (`.claude/`), Cursor (`.cursor/`) and GitHub Copilot (`.github/`), with two sample `CLAUDE.md` files. |
| [experiments/](experiments/) | Work in progress and older material: the agent workflow prompts ([base](experiments/workflows/base/README.md), [templates](experiments/workflows/templates/README.md)) and weekly-log samples. |
| [.claude/skills/](.claude/skills/) | Skills available when Claude Code runs in this repository: `notion-week-log` and a copy of `skill-creator`. |

[prompt-example.md](prompt-example.md) is a sample master prompt for a project: the system rules plus which extra prompts and agents to load for each kind of task.

## Using a skill from this repository

Claude Code loads personal skills from `~/.claude/skills/<name>/` and project skills from `.claude/skills/<name>/`. To keep a skill editable here and live in Claude Code, link it instead of copying it:

```bash
ln -s /path/to/prompts/skills/<folder>/<name> ~/.claude/skills/<name>
```

```powershell
New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\.claude\skills\<name>" -Target "E:\dev\prompts\skills\<folder>\<name>"
```

The PowerShell command needs an administrator terminal or Windows Developer Mode. Windows and WSL have separate `~/.claude` folders, so link in both when both are used. A link stores the full path: after moving a skill folder, remove the link and create it again.
