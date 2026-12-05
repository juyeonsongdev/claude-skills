---
name: ui-pattern-board
description: Recommend a UI pattern for each feature in a product spec, with the reason and a link to working component code. Sorts each feature into one of 9 task types (list, detail, batch job, metrics and others), asks only the decision criteria that change the pattern for that type, matches the answers against 47 pattern rules from the UI Pattern Board (30 components rebuilt from Stripe, Shopify, Linear, GitHub, Vercel, Notion, ShipStation and ElevenLabs), and writes one HTML page with a node diagram and a recommendation table. Says "not on the board" instead of inventing a pattern. Logs where you shipped something different and why, and shows that decision the next time the same pattern comes up. Triggers include "which UI pattern", "pick a pattern for this feature", "what component should this be", "recommend UI patterns for this spec", "ui-pattern-board", "UI 패턴 추천", "패턴 골라 줘".
license: MIT
metadata:
  author: Juyeon Song (juyeonsongdev)
  version: "0.1"
---

# ui-pattern-board

Every screen in a business app is a stack of small decisions: a table or a drawer, a modal or a side panel, a bulk action bar or one button per row. Designers usually make these calls from experience, and the reason is gone a week later. This skill writes the reason down. It asks the questions that actually change the pattern, applies fixed rules, and links each recommendation to component code you can copy.

How I built it and where I didn't follow it: [juyeonsong.dev/notes/ui-pattern-skill](https://juyeonsong.dev/notes/ui-pattern-skill/)
The board with all components: [juyeonsong.dev/ui](https://juyeonsong.dev/ui/)

## Files

| File | What it holds |
|---|---|
| `rules.json` | 9 task types, 15 decision criteria with their options, 47 pattern rules, paired patterns, and for each pattern its source product, reason, evidence level and code link. 20 board patterns also link to the same pattern with motion on [UImotion](https://uimotion.app) Edit rules here, not in this file |
| `scripts/run.js` | Applies the rules. Node 18 or later, no dependencies |
| `examples/order-list.json` | A 7-feature input for a logistics order list |
| `examples/order-list.html` | What the skill returned for it |

## Steps

### 1. Write features, not screens

Pull features from the spec, one per line. A feature is a user action. "Order list" is a screen. "Select several orders and ship them at once" is a feature. If a line holds two actions, split it.

```bash
node scripts/run.js form
```

prints an empty input file and, for each task type, the questions it asks and their options.

### 2. Pick a task type

```bash
node scripts/run.js schema
```

Give each feature one of the 9 task ids. If none fits, keep the feature in the table as "not on the board, outside the task types". Do not invent a recommendation.

### 3. Answer only the questions that task type asks

A list asks three: list action, dimensions, usage frequency. A detail asks two: what happens after the detail, usage frequency. Use the option ids exactly as `schema` lists them. If the spec answers a question, fill it and note the page. If it doesn't, ask the user. With many features, show a table and ask only for the blanks.

### 4. Run

```json
{ "title": "Order list",
  "features": [ { "name": "Select several orders and ship them at once", "task": "list", "ans": { "act": "bulk", "axes": "one", "expert": "power" } } ] }
```

```bash
node scripts/run.js run input.json out.html
```

Every feature lands in one of four outcomes. Keep all four in the answer.

| Outcome | Meaning | In the table |
|---|---|---|
| Recommended | All answered criteria match one rule | Pattern, matched criteria, reason, evidence level, code link, and a UImotion motion link when one exists |
| Paired | A pattern that usually comes with the recommendation | Grey, one-line reason |
| Needs more answers | A rule could match, but a question was not answered | Which question to ask. Ask it and run again |
| Not on the board | A rule matches but has no component code yet, or no rule matches | "Not on the board". No code link is made up |

If an input uses an unknown task or option, the script stops and lists the valid ones.

### 5. Check the page

`out.html` has a node diagram on top (feature spec, task types, decision criteria, rule matching, recommendations, component code) and the table below. Before sharing it, check that the page has no horizontal scroll at 375px and reads in dark mode, and open one code link to confirm it lands on the right component.

### 6. Log what you shipped

When the screen is decided, record each feature, including the ones that followed the recommendation.

```json
{ "date": "2026-12-05", "project": "Logistics ERP", "feature": "Open an order's detail and go back to the list",
  "task": "detail", "ans": { "dflow": "back", "expert": "power" }, "recommended": ["st-drawer"],
  "chosen": { "id": "", "name": "Center modal" }, "reason": "A side drawer narrows the list, and order detail needs wide line items." }
```

```bash
node scripts/run.js log decision.json
```

This appends one line to `decisions.jsonl` in the current folder (or the path in `UIPB_DECISIONS`). A different choice without a reason is refused. On the next run, when the same pattern is recommended for the same task type, the earlier decision appears next to it. When decisions keep pointing the same way, change the rule in `rules.json`.

## Don't

- Recommend a pattern that is not in `rules.json`. Say "not on the board".
- Fill an unanswered question with a likely value. Ask.
- Treat the recommendation as the decision. It is a starting point with a reason attached. When you ship something else, log why.
