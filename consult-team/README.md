# consult-team

Someone says "let's rebuild it." This skill asks for the files before it agrees, checks the suspected cause against them, writes the real problem in one sentence, and ends with one decision.

**Use it:** put this folder in your Claude skills folder and open a new chat.

- In Claude Code, type `/consult-team` and your question, for example `/consult-team 이 의견대로 만들어도 될까?` or `/consult-team Should we rebuild this feature?`
- In the Claude app, upload the folder as a ZIP and turn it on. Then type `/`, pick `consult-team` and add your question. If it isn't in the list, name it in your message: "Use the consult-team skill. Should we rebuild this feature?"

If you already have a skill named `consult-team`, rename one of them first. Two skills with the same name clash.

**What you get:** a list of files to collect first. When you send them, one page with the problem in one sentence, one pick, and what not to do now.

**What it doesn't do:** it doesn't fetch the files for you, it doesn't draw screens, and it stops at the decision.

The name is only a name: one Claude works through the steps in order. It is not a team of agents, and it is not made or endorsed by any consulting firm.

Made for Claude. Not tested in ChatGPT. A made-up walk-through is in [examples/stock-returns.md](examples/stock-returns.md).
