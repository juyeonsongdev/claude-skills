# Claude Code skills for client meetings, portfolios, UI patterns and design questions

Seven skills I run on every client meeting, and one I run on my product designer portfolio before each application. The meeting skills take a recording or transcript and answer one question about how the meeting went. Every judgement quotes a transcript line with its timestamp, or it is dropped. The portfolio skill matches each job requirement to a number in the portfolio, or marks it none.

How I use them on a real 94-minute meeting: [juyeonsong.dev/notes/meeting-skills](https://juyeonsong.dev/notes/meeting-skills/)

How I check a portfolio against postings: [juyeonsong.dev/notes/pd-portfolio-check](https://juyeonsong.dev/notes/pd-portfolio-check/)

How I pick a UI pattern for each feature: [juyeonsong.dev/notes/ui-pattern-skill](https://juyeonsong.dev/notes/ui-pattern-skill/)

How I keep one flow on one UI across list screens: [juyeonsong.dev/notes/state-axis](https://juyeonsong.dev/notes/state-axis/)

How I stop AI from building the wrong app: [juyeonsong.dev/notes/design-by-asking](https://juyeonsong.dev/notes/design-by-asking/)

| Skill | What it does |
|---|---|
| [transcribe-ko](transcribe-ko) | Transcribes a recording on your own machine with faster-whisper. Nothing is uploaded |
| [meeting-minutes](meeting-minutes) | Writes minutes. A line becomes a decision only when the other side agreed in the recording |
| [meeting-prep-fit](meeting-prep-fit) | Checks your prep list against what was actually said |
| [meeting-followup](meeting-followup) | Pulls action items with owner and due date. Missing ones become questions |
| [speaking-delivery](speaking-delivery) | Measures talk share and long monologues |
| [fde-check](fde-check) | Finds moments where you missed the client's need, with the question you could have asked |
| [meeting-debrief](meeting-debrief) | Runs the six above in order and writes one report |
| [pd-portfoliocheck](pd-portfoliocheck) | Checks a product designer portfolio against job postings. Each requirement gets a method, a before and after number and a case panel, or "none" |
| [ui-pattern-board](ui-pattern-board) | Recommends a UI pattern for each feature in a spec. Asks the questions that change the pattern, matches 47 rules, and links working component code, or says "not on the board" |
| [state-axis](state-axis) | Keeps one business flow on one UI across every list screen. Asks one question per flow, writes the spec value (stepper, filter chips or neither), and fails screens whose UI does not match or whose columns move on a chip click |
| [design-by-asking](design-by-asking) | Hands you the eight questions a developer asks before building, one at a time, filled with your own project. The AI answers each one against its earlier plan and logs which decision changed. Ends with a one-page design.md |

## Install

Copy the skill folders you want into `~/.claude/skills/`:

```bash
git clone https://github.com/juyeonsongdev/claude-skills.git
cp -R claude-skills/meeting-* claude-skills/transcribe-ko claude-skills/speaking-delivery claude-skills/fde-check claude-skills/pd-portfoliocheck claude-skills/ui-pattern-board claude-skills/state-axis claude-skills/design-by-asking ~/.claude/skills/
```

Then in Claude Code, give it a transcript and say "write the minutes" or "debrief this meeting". For the portfolio, give it posting links and your portfolio URL and say "portfolio check". For UI patterns, give it a spec or feature list and say "recommend UI patterns". For list screens, give it the screen URLs and say "check the state axis". Before building something new, say "design by asking" and send the questions it hands you.

`transcribe-ko` needs Python and `pip install faster-whisper`. `ui-pattern-board` needs Node 18 or later. `state-axis` needs Python and `pip install playwright && playwright install chromium`.

## License

MIT
