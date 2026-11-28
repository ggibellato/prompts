---
name: notion-week-log
description: Turns a detailed weekly-log file (weekly-log-<start>-to-<end>.md) plus any extra notes into a short, plain-spoken Notion week log in the user's fixed template and personal note-taking tone. Use whenever the user asks for their Notion week log, weekly work log, weekly notes, or to "summarise the week" for their work page, even if they don't name the file or the template (the skill asks for the file path when it is missing).
argument-hint: "<path to weekly-log-*.md> [extra notes]"
---
# Notion week log

The user keeps a detailed, technical log of the week in `weekly-log-<start>-to-<end>.md`. Their Notion work page needs a much shorter version in a fixed set of headings, written the way they normally write their own notes. This skill does that conversion.

## Inputs

1. **Source log**: the path in the arguments. There is no default folder: if no path is given, ask the user for the `weekly-log-*-to-*.md` file before doing anything else, and do not go looking for one on disk. If the path is a folder, use the newest `weekly-log-*-to-*.md` in it and say which file you picked.
2. **Extra notes** (optional): anything else in the arguments. Treat it as additional facts for the week. It wins over the source log if they disagree.
3. **Tone reference**: read `E:\dev\projetos\cv\gleison\farewell and my notes\my notes 2026.md` every run, at least the entries from the last few months. It is the only reliable guide to how the user writes. It lives outside this repo and is personal, so never copy text from it into the output or into this skill.
4. **Template**: [template.md](template.md). The headings, their order and the question lines under them are fixed because they mirror the Notion page. Do not rename, reorder, add or drop any.

## Output

Write the result next to the source log and tell the user the path. Do not paste the whole file into chat.

- **File name**: if the arguments name an output file, use exactly that. Otherwise use `notion-week-log-<start>-to-<end>.report.md` (same dates as the source filename). The plain `notion-week-log-<start>-to-<end>.md` name is reserved for versions the user has curated by hand.
- **Never overwrite an existing file.** If the target already exists, keep it and write to the same name with `-2`, `-3`, ... before the extension, and say so in the final message.

- Title: `D Month YYYY - D Month YYYY` from the source's first line.
- The `<aside>`: copy the consultancy and client lines from the source verbatim. Never name the client if the source doesn't.
- Leave "Do you need any support?" as `- No blockers.` only if the source or notes say so; otherwise leave the bullet empty. Likewise leave "Next week" empty rather than inventing plans.

## Tone

The source log is long and technical; the Notion log should read like the user's own notes. Before writing, reread a few entries of the tone reference and match them: short bullets, plain words, past tense, first person left implicit ("Completed Slice 1." not "I completed Slice 1."), concrete names of the thing worked on, no marketing language and no deep technical detail. Where the user's notes explain a result, they do it in one clause ("so both can be deployed together"), not a paragraph.

Why this matters: the reader is a manager or client skimming a work page. Long, jargon-heavy bullets get skipped, and an inflated tone doesn't sound like the user.

## How to condense

- **Scope of work / aim**: 2 to 5 bullets of what the week was meant to achieve. Merge related items.
- **How did it go**: one bullet per meaningful outcome, in order of importance, not a chronology of every step. Roughly 5 to 8 bullets for a normal week.
- **Impact / Outcome**: only results the source states or clearly implies (shipped, fixed, removed a limitation, saved effort). Do not add numbers or claims the source doesn't contain.
- **Skills / Tags**: short noun phrases (tools, methods), deduplicated and grouped, about 9. Source logs often list 25 or more; keep the ones the week was really about.
- **Decisions, Challenges, Learnings**: the few that matter most. Challenges say what went wrong and what was done. Learnings must be transferable lessons, stated simply, not restated outcomes.
- Keep every fact traceable to the source or notes. If something seems important but is missing, leave it out rather than guess, and mention the gap to the user in the final message.
- If the source contradicts itself (for example one section says something is done and another says it is still pending), trust the more detailed and more recent section, leave the stale item out, and tell the user about the contradiction in the final message so they can confirm.
- Add up counts only when the source gives them ("about ten pull requests" twice is fine to combine); say in the final message when you did.
- Drop secrets, credentials, personal data and anything the source marks as not to be shared.

## Finish

Reread the output once against the tone reference: any bullet over about two lines, or any sentence that sounds like a report rather than a note, gets shortened. Then report the output path, the source file used, and any gaps you left empty.
