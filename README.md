# Claude Code skills for a client project: meeting, plan, ui, portfolio

Thirteen skills, one per job in a client project. The meeting skills take a recording or transcript and answer one question about how the meeting went. Every judgement quotes a transcript line with its timestamp, or it is dropped. The portfolio skill matches each job requirement to a number in the portfolio, or marks it none.

How I use them on a real 94-minute meeting: [juyeonsong.dev/notes/meeting-skills](https://juyeonsong.dev/notes/meeting-skills/)

How I check a portfolio against postings: [juyeonsong.dev/notes/pd-portfolio-check](https://juyeonsong.dev/notes/pd-portfolio-check/)

How I pick a UI pattern for each feature: [juyeonsong.dev/notes/ui-pattern-skill](https://juyeonsong.dev/notes/ui-pattern-skill/)

How I keep one flow on one UI across list screens: [juyeonsong.dev/notes/state-axis](https://juyeonsong.dev/notes/state-axis/)

How I stop AI from building the wrong app: [juyeonsong.dev/notes/design-by-asking](https://juyeonsong.dev/notes/design-by-asking/)

How I check whether an opinion is the real problem before anyone builds: [consult-team](consult-team)

How I make AI plan before building, goal and candidates first, then one decision: [plan-strategy](plan-strategy)

Names follow `stage-what-it-does`. Four stages, in the order a client project runs:

```
meeting  →  plan  →  ui  →  portfolio
```

### 1 meeting: from a recording to what was agreed

| Skill | What it does |
|---|---|
| [meeting-transcribe](meeting-transcribe) | Transcribes a recording on your own machine with faster-whisper. Nothing is uploaded |
| [meeting-minutes](meeting-minutes) | Writes minutes. A line becomes a decision only when the other side agreed in the recording |
| [meeting-prep-check](meeting-prep-check) | Checks your prep list against what was actually said |
| [meeting-followup](meeting-followup) | Pulls action items with owner and due date. Missing ones become questions |
| [meeting-speaking](meeting-speaking) | Measures talk share and long monologues |
| [meeting-missed-needs](meeting-missed-needs) | Finds moments where you missed the client's need, with the question you could have asked |
| [meeting-debrief](meeting-debrief) | Runs the six above in order and writes one report |

### 2 plan: decide before building

| Skill | What it does |
|---|---|
| [consult-team](consult-team) | Asks for the files before it agrees with an opinion, checks the suspected cause against them, writes the real problem in one sentence, and ends with one decision |
| [plan-questions](plan-questions) | Hands you the eight questions a developer asks before building, one at a time, filled with your own project. The AI answers each one against its earlier plan and logs which decision changed. Ends with a one-page design.md that moves into one GitHub issue, where `plan-strategy` keeps adding decisions |
| [plan-strategy](plan-strategy) | A new project or first design starts like strategic planning: goal, current state counted from what was opened, three or more candidates, criteria, and the pick (`check_answer.py --first`). Then the AI answers in eight parts: one bold recommendation, the hardest decision, an options table with the one it picked, what it will not do yet, what it checked and what it did not, a decided table, and one question at the end. `check_answer.py` fails answers that skip a part. Then carries the decision to the end in one GitHub issue. Starts a new app with `plan-questions` first; both end in the same issue |

### 3 ui: one pattern per feature, one UI per flow

| Skill | What it does |
|---|---|
| [ui-pattern](ui-pattern) | Recommends a UI pattern for each feature in a spec. Asks the questions that change the pattern, matches 47 rules, and links working component code, or says "not on the board" |
| [ui-state-axis](ui-state-axis) | Keeps one business flow on one UI across every list screen. Asks one question per flow, writes the spec value (stepper, filter chips or neither), and fails screens whose UI does not match or whose columns move on a chip click |

### 4 portfolio: show the result

| Skill | What it does |
|---|---|
| [portfolio-check](portfolio-check) | Checks a product designer portfolio against job postings. Each requirement gets a method, a before and after number and a case panel, or "none" |

### Renamed on 2026-12-22

Old links to these folders no longer open. Use the new name.

| Old name | New name |
|---|---|
| transcribe-ko | meeting-transcribe |
| meeting-prep-fit | meeting-prep-check |
| speaking-delivery | meeting-speaking |
| fde-check | meeting-missed-needs |
| design-by-asking | plan-questions |
| ui-pattern-board | ui-pattern |
| design-answer | plan-strategy |
| design-questions | plan-questions |
| state-axis | ui-state-axis |
| pd-portfoliocheck | portfolio-check |

## Install

Copy the skill folders you want into `~/.claude/skills/`:

```bash
git clone https://github.com/juyeonsongdev/claude-skills.git
cp -R claude-skills/meeting-* claude-skills/consult-team claude-skills/plan-* claude-skills/ui-* claude-skills/portfolio-* ~/.claude/skills/
```

Then in Claude Code, give it a transcript and say "write the minutes" or "debrief this meeting". For the portfolio, give it posting links and your portfolio URL and say "portfolio check". For UI patterns, give it a spec or feature list and say "recommend UI patterns". For list screens, give it the screen URLs and say "check the state axis". To check an opinion before building, type `/consult-team` and paste the opinion. Before building something new, say "plan questions" and send the questions it hands you. When you ask how to build something, the `plan-strategy` shape applies on its own; check a saved answer with `python3 ~/.claude/skills/plan-strategy/check_answer.py answer.md`.

`meeting-transcribe` needs Python and `pip install faster-whisper`. `ui-pattern` needs Node 18 or later. `ui-state-axis` needs Python and `pip install playwright && playwright install chromium`.

## License

MIT
