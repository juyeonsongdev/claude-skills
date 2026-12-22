---
name: ui-state-axis
description: Keep one business flow on one UI across every list screen. Give it list screen URLs; it collects the state labels on each screen, groups screens that show the same flow, and asks one question per flow ("does one record move through these states in order?"). The answer sets a spec value (ordered = stepper, unordered = filter chips starting with All, none = neither), inserts a one-line declaration into each screen, and lists the screens that need a different UI. Then it opens each screen in a browser and fails it if the UI does not match the declaration or if table columns move more than 1px when you click a step or chip. Use before designing a new list screen, when the same flow appears across several menus, or as design QA before release. Triggers include "same flow different UI", "stepper or chips", "columns jump when I click a chip", "state axis", "상태 축", "같은 흐름인데 왜 달라".
license: MIT
metadata:
  author: Juyeon Song (juyeonsongdev)
  version: "0.1"
---

# ui-state-axis

In a business app the same flow often shows up on several list screens. Orders appear in the order list, in exchanges, in internal requests. Each screen gets reviewed on its own and each one looks fine. Put them side by side and the same flow is a stepper on one screen and filter chips on another. The cause is usually the spec: it lists the states but never says whether they happen in order. This skill puts that decision in the spec and checks every screen against it.

How I built it and where it came from: [juyeonsong.dev/notes/state-axis](https://juyeonsong.dev/notes/state-axis/)

## The three values

| Value | Test | UI |
|---|---|---|
| ordered | One record moves through the states in order. The next starts after the previous ends | Stepper, a count per step, click to show that step only |
| unordered | One record stays in one state: a type, on or off, open or closed | Filter chips starting with All, no stepper |
| none | A list you never filter by state: ledger, statement, history | Neither |

- Screens that show the same flow use the same value. One screen with a different UI is a defect.
- Tabs that change the scope of a screen, or chips that pick an input method, are not a state axis. The state axis answers one question: where is this record now.

## Fixed area

Clicking a step, chip or tab may change rows and counts only. Columns, column widths, table width and header height stay put.
- Measure column widths once over all rows and fix them. Measuring the visible rows gives a different width per chip.
- Reserve the scrollbar gutter (`scrollbar-gutter: stable`). Row counts differ per chip, and a scrollbar that comes and goes changes the table width.

## Steps

You need Python 3 and Playwright: `pip install playwright && playwright install chromium`.

1. Draft the spec questions.
   `python3 check.py --draft spec.md <list screen URLs>`
   Writes `spec.md` with one row per flow and `answers.json` next to it.
2. Ask the user, all questions at once. Answers are yes, no or none. Do not answer from how the screens look today: that is the inconsistency you are fixing. Write the answers into `answers.json`.
3. Apply.
   `python3 check.py --apply answers.json --root <site folder> --base <URL prefix>`
   Fills the value column in `spec.md`, inserts `<meta name="ui-state-axis" content="...">` into each screen's `<head>`, and prints the UI each screen needs. Without `--root` and `--base` it only prints the lines.
4. Change the UI. Same flow, same UI.
5. Check.
   `python3 check.py <URLs> --w 1440,1024`
   Zero failures before you ship. Copy the table in `spec.md` into your project spec.

## Declaring a screen (pick one)

```html
<meta name="ui-state-axis" content="ordered">
```
```html
<main data-state-axis="unordered">
```
```js
// ui-state-axis: ordered
```
A script comment must sit in the first 6000 characters of a same-origin script.

## What the check catches

| Check | Fails when |
|---|---|
| g | A screen has a table but no declaration. Declared ordered with no stepper. Declared unordered with a stepper. Declared none with a stepper or chips |
| h | Clicking each step and chip moves a column of the first table more than 1px (tables with the same header text are compared) |

It recognises UI by role, not by your component names:
- Stepper: `[aria-current="step"]`, `[data-step]`
- Chips: `[role="tablist"] [role="tab"]`, `[data-state-chip]`
- Chips that are links to another screen are not clicked.
- Summary number cards are not recognised yet. If you filter by state with cards, switch to a stepper or chips, or add `data-step`.

## Example

`examples/` holds three list screens that show the same order flow: `orders.html` uses a stepper, `exchanges.html` and `internal-requests.html` use chips whose columns shift 140px.

- `spec.md`: the draft after answering yes to the one question.
- `check-before-fix.txt`: 4 of 6 checks fail after the declaration goes in.
- `check-after-fix.txt`: 0 of 6 after both chip screens switch to a stepper with fixed column widths.

On a real ERP project I checked 62 list screens this way. Failures at 1440px went from 22 to 14; the rest were screens with summary cards and older layout defects.
