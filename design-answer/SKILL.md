---
name: design-answer
description: Makes the AI answer a design or "how should we build this" question the way a senior engineer does in a good chat thread, then carries the decision to the end in one GitHub issue. A new project or a first design starts like strategic planning: goal, current state counted from what was opened, three or more candidates, scoring criteria, and the pick. The answer opens with one bold recommendation, names the hardest decision, compares options in a table with criteria, says what it will not do yet, separates what it checked from what it did not, lists decided items and remaining ones, and ends with one question or one next step. check_answer.py fails an answer that skips any of these. Use when a new feature, a restructure or a workflow change is asked for, when the user says "how should we do this", "design this", "설계해", "어떻게 하는 게 좋을까", "구조 잡아줘", or when an AI reply lists options without choosing.
license: MIT
metadata:
  author: Juyeon Song (juyeonsongdev)
  version: "0.2"
---

# design-answer

I learned this from a friend's ChatGPT thread about building a print agent. The user only described the situation. The reply did the rest: it named the three decisions, called one of them the hardest, compared four approaches in a table, picked one, said what to leave for later, and suggested keeping the design doc in a GitHub issue. Every later decision went into that issue as a comment, and the work shipped behind a switch.

This skill turns that reply into a shape the AI must follow, and the thread into one issue per piece of work.

Reply in the user's language. Do not ask the user to say "design this". A request that adds a feature or changes a structure gets this answer before any code.

## 0. Strategy first (a new project or the first design of something)

A first design is planning, not picking a library. Before the eight parts below, the answer carries five blocks, in this order. Later forks in the same work skip this section and start at part 1.

| # | Block | Rule |
|---|---|---|
| S1 Goal | One sentence: what must be true when this is done, for whom, by when. If the user stated a goal earlier, quote it with its date |
| S2 Current state | What exists now, counted from what was actually opened: files, screens, records, people, dates. Numbers, not adjectives. Unopened things go under "Needs checking" |
| S3 Candidates | Three or more ways to reach the goal, including "change nothing" or "reuse what exists" when it is real |
| S4 Criteria | Three to six criteria that come from the goal and the constraints (time to first result, who maintains it, what breaks when it fails, cost, reversibility). Say which one weighs most and why |
| S5 Pick | One table: candidates as rows, criteria as columns, a short verdict per cell. Under it, the chosen candidate and the criterion that decided it. This pick becomes the bold first line of the answer |

Then continue with part 1. The bold recommendation states the pick from S5; the decisions in part 3 are the ones the pick leaves open.

## 1. The answer, in this order

| # | Part | Rule |
|---|---|---|
| 1 | Recommendation | First line, bold, one sentence, first person: "I would ...". Never open with a question back |
| 2 | Problem | One paragraph: what does not work, for whom, and what cannot change (accounts, devices, money, deadline, data that must stay as it is) |
| 3 | Decisions | Number them. Mark exactly one "(hardest)" |
| 4 | Options table per decision | 2 to 4 options as rows, 2 to 4 criteria as columns (who does it, effort, what happens when it fails, cost). Under each table: the chosen option and why. A table without a choice fails |
| 5 | Not doing now | What is removed, and what waits for a later version (V2) with the condition that brings it back |
| 6 | Checked vs not checked | "Checked" lists what was actually opened (code, database, live screen). "Needs checking" lists the rest. Do not mix them |
| 7 | Decided and remaining | A two-column table `item | decision`, then a short list of remaining decisions |
| 8 | End with one thing | If a remaining decision changes the structure, ask that one question in bold and say what changes for each answer. Otherwise write one next step and start it |

Short confirmations and small fixes do not need all eight. Anything that adds a screen, a field, a role or a state does.

If this answer contradicts something said earlier in the thread, say so in one line and keep one version.

## 2. One issue, start to finish

| Step | What happens | Where it lives |
|---|---|---|
| 1 Problem | Talk until the problem fits one paragraph. Ask one question at a time | Issue "Problem" |
| 2 Cause and constraints | Why it happens, what cannot change | "Cause and constraints" |
| 3 Solution | The answer above | "Solution" + one `Decision:` / `Reason:` comment per decision |
| 4 Sources | Links to the code, data, screenshots and experiments you looked at, not summaries | "Sources" |
| 5 Build | One branch per issue. Shared types and interfaces first, then parallel work. Files touched by several people have one owner | PRs with `Closes #<issue>` |
| 6 Forks | Each new choice during the build gets the same options table and a `Decision:` comment the same day | Comments |
| 7 Ship | Merge early. Big visible changes stay behind a switch that is off by default | PR |
| 8 Verify | Open the live screen and check the done condition there | Last comment |
| 9 Record | Closing the issue leaves problem, decisions, PRs and the check in one place | Issue |

Side problems get their own issue. Only the number goes into this one.

Coming from `design-questions`: its step 8 already wrote `design.md` and opened this issue. Start at step 5 and keep adding decisions as comments; do not ask its eight questions again.

## 3. Check the answer

```bash
python3 check_answer.py answer.md
```

It reads a markdown answer (or the part between two `---` lines) and fails when the first line is not a bold sentence, when there is no options table with at least two rows, when a table is not followed by a chosen option, when no part is marked hardest, when "not doing" or "checked" is missing, when there is no decided table, or when the answer ends with more than one question. Korean and English headings both count.

```bash
python3 check_answer.py --first answer.md
```

For a new project or a first design. It also fails when the goal, the current state with at least one counted number, or a candidates table with three or more rows and three or more criteria columns is missing.

Examples: `examples/shipping-flow.md` (a change to a running system) and `examples/skill-collection.md` (a first design, with the strategy blocks).

## Example

`examples/shipping-flow.md` is a real answer from my client work: the ERP and partner portal of a lighting wholesaler, where the warehouse team needed to record what they actually packed. Company and customer names are removed.
