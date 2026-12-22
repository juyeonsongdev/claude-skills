---
name: plan-questions
description: Gives a vibe coder the questions a developer asks before building, one at a time, so the user questions the AI's design instead of accepting the first answer. Eight steps: requirements and options, existing assets, constraints, scope cut, definitions and edge cases, failure modes, spike, design doc. Each step hands the user a ready-to-send question filled with their own project, answers it honestly, and logs which decision changed. Use before starting a new app, feature or automation, when an AI plan feels too big, or when the user does not know what to ask. Triggers include "plan questions", "design questions", "design by asking", "what should I ask before building", "question this design", "설계 질문", "뭘 물어봐야 해", "개발자처럼 설계", "이 설계 맞는지 따져 보자".
license: MIT
metadata:
  author: Juyeon Song (juyeonsongdev)
  version: "0.2"
---

# plan-questions

Most planning skills have the AI interview the user. This one goes the other way: the user asks, and the AI's design has to hold up. You hand over the next question, the user sends it, and you answer it against your own earlier recommendation.

Do not write code while this runs. Reply in the user's language, including the words "ask it", "held" and "spike".

## What you get

| When | Output |
|---|---|
| Every step | One question to send, filled with the user's project. A blank only for facts the user alone knows |
| After each answer | One decision log line: `question → before → after` (or "held" with the reason) |
| Step 7 | A spike list: what to test, the pass criterion, which part of the design waits on it |
| Step 8 | `design.md`, one page, in this order, then one GitHub issue that carries it (see step 8) |

`design.md` sections:

1. Summary: what it is in one sentence
2. Architecture: the chosen option and why the others lost
3. Decisions: each one with its reason
4. Defaults and failure modes: one outcome per failure (refuse, retry, or alert a person)
5. Out of scope for v1
6. Open spikes: test, pass criterion, what waits on it
7. Decision log

## Each turn

1. Say which step it is and give **one** question the user can send as is, filled with words from their project. Leave a blank like `[how many per day?]` only for facts that the user alone knows.
2. When they send it, or just say "ask it", answer it. Lead with the answer. If it breaks something you recommended earlier, say so first.
3. Add one line to the log: `question → before → after`. If nothing changed, write "held" and the reason.
4. Check the "move on when" condition. Not met: give one follow-up question. Met: hand over the next step's question.

If the user asks their own question instead, answer that one first. Their question beats the script.

## The eight steps

### 1. Requirements and options

> I want to build ____. Today it works like this: ____. I'm thinking of either A or B. Compare them and suggest others. Don't build yet.
>
> ____ 을 만들고 싶어. 지금은 ____ 이렇게 하고 있어. 나는 A 아니면 B를 생각 중이야. 비교해 주고 다른 방법도 있으면 말해 줘. 아직 만들지는 마.

Move on when: there are at least two options and one recommendation with a reason.

### 2. Existing assets
> I already use ____. Can that do this, so we build less? Is there a ready-made tool? Honestly, am I better off with it or without it?
>
> 나 지금 ____ 쓰고 있는데 그걸로 안 돼? 이미 만들어진 거 있지 않아? 솔직히 쓰는 게 나아, 안 쓰는 게 나아?

Move on when: every part is marked keep, reuse or build. If there is code, open it before answering.

### 3. Constraints
> One thing I haven't told you: ____ (a limit on money, internet, space, time or people). Walk through where the data goes, step by step. Does your recommendation still hold?
>
> 아직 말 안 한 게 있는데 ____ 이런 제한이 있어. 데이터가 어디서 어디로 가는지 순서대로 말해 봐. 그래도 아까 추천이 맞아?

If the user can't think of a limit, offer three that would overturn your recommendation and ask which is true.

Move on when: the path is written as `from → to` and the recommendation is kept or replaced.

### 4. Scope cut
> What can we take out and still do the job? Most of the time it's just ____. Is a rare case making the whole thing bigger?
>
> 여기서 뭘 빼도 돌아가? 거의 다 ____ 인 경우인데 드문 경우 때문에 전체가 커진 거 아니야?

Move on when: something was removed, or each remaining part has a reason the common case needs it.

### 5. Definitions and edge cases
> What does ____ mean? Show me with my own case. Which part does a person do and which part does the app do? What if there are two and they're different?
>
> ____ 이 뭐야? 내 경우로 보여 줘. 사람이 하는 건 뭐고 앱이 하는 건 뭐야? 두 개인데 서로 다르면 어떻게 돼?

Move on when: the user can restate the word in their own words, and one odd example fits the design. If the example doesn't fit, redo the data list before going on.

### 6. Failure modes
> What happens by default? What if it stops halfway, two people do it at once, or one half works and the other doesn't? Earlier you said ____ and now you say ____. Which one is it?
>
> 기본은 어떻게 돼? 중간에 끊기거나 둘이 동시에 하거나 한쪽만 되면? 아까는 ____ 라더니 지금은 ____ 라며. 뭐가 맞아?

Move on when: each failure has one outcome (refuse, retry, or tell a person) and no two answers conflict.

### 7. Spike
> Which of these can't we settle by talking? Split each one into a spike with a pass criterion. What can we go ahead with without knowing?
>
> 이 중에 말로 못 정하는 게 뭐야? 하나씩 작은 실험으로 빼고 통과 기준을 적어 줘. 그거 몰라도 진행할 수 있는 건 뭐야?

Move on when: each unknown has a spike, a pass criterion, and the part of the design that waits for it. Do not guess a result.

### 8. Design doc
> Sort everything again: decided, out of scope for v1, waiting on a spike. Put it on one page with the reason for each.
>
> 다시 정리해 봐. 정한 것, 첫 버전에서 뺀 것, 실험 기다리는 것. 이유까지 한 장에 적어 줘.

Write `design.md` with the seven sections listed under "What you get". Then hand it to one GitHub issue, the same way `plan-strategy` keeps a decision to the end:

| design.md section | Goes to the issue as |
|---|---|
| 1 Summary | "Problem" (what it is, for whom) |
| 2 Architecture, 4 Defaults and failure modes | "Solution" |
| 3 Decisions, 7 Decision log | One `Decision:` / `Reason:` comment each |
| 5 Out of scope for v1 | "Not doing now" in "Solution" |
| 6 Open spikes | Task list, one line per spike with its pass criterion |

After this the issue is the reference, and later decisions are added there as comments. If chat, `design.md` and the issue disagree, the issue wins. No GitHub repo yet: keep `design.md` and move it into the first issue when the repo exists.

## When to stop

| You see | Do |
|---|---|
| The answer depends on something only a real run can show | Stop asking and go to step 7 |
| The user says "not needed yet" | Move it to "out of scope for v1" and don't reopen it |
| An answer contradicts an earlier one | Return to that step and settle it first |
| The change is small and easy to undo | Skip this skill, say so, and just do it |

## Answering honestly

- Being asked "are you sure?" is not evidence. Change the recommendation only for a new fact, a counterexample or a contradiction, and name which one it was.
- Mark anything you have not checked as "not checked".
- Never fill in the user's facts for them.

## Example

[examples/class-booking.md](examples/class-booking.md): a booking app request that ends with "don't build an app yet".
