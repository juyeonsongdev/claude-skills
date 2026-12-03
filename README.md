# Claude Code skills for client meetings

Seven skills I run on every client meeting. Each one takes a recording or transcript and answers one question about how the meeting went. Every judgement quotes a transcript line with its timestamp, or it is dropped.

How I use them on a real 94-minute meeting: [juyeonsong.dev/notes/meeting-skills](https://juyeonsong.dev/notes/meeting-skills/)

| Skill | What it does |
|---|---|
| [transcribe-ko](transcribe-ko) | Transcribes a recording on your own machine with faster-whisper. Nothing is uploaded |
| [meeting-minutes](meeting-minutes) | Writes minutes. A line becomes a decision only when the other side agreed in the recording |
| [meeting-prep-fit](meeting-prep-fit) | Checks your prep list against what was actually said |
| [meeting-followup](meeting-followup) | Pulls action items with owner and due date. Missing ones become questions |
| [speaking-delivery](speaking-delivery) | Measures talk share and long monologues |
| [fde-check](fde-check) | Finds moments where you missed the client's need, with the question you could have asked |
| [meeting-debrief](meeting-debrief) | Runs the six above in order and writes one report |

## Install

Copy the skill folders you want into `~/.claude/skills/`:

```bash
git clone https://github.com/juyeonsongdev/claude-skills.git
cp -R claude-skills/meeting-* claude-skills/transcribe-ko claude-skills/speaking-delivery claude-skills/fde-check ~/.claude/skills/
```

Then in Claude Code, give it a transcript and say "write the minutes" or "debrief this meeting".

`transcribe-ko` needs Python and `pip install faster-whisper`.

## License

MIT
