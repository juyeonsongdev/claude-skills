# Example: a first design, with the strategy blocks

**Request:** `I publish Claude Code skills one at a time. I want a collection that covers everything needed to finish one project. Design it.`

The reply:

---

**I would publish one entry skill first, then fill each project stage with one skill at a time, and build the two stages that have no skill yet.**

S1 Goal: by the end of January, someone who installs the collection can take one client project from the first request to a published case study without leaving it. (Stated 2026-12-22.)

S2 Current state, counted from what I opened: 69 skills across three places (34 in `~/.claude/skills`, 29 in a private repo, 6 in a plugin). 43 belong to project work; 11 are personal routines. 12 are public. By stage: kickoff 0 public of 5, meetings 7 of 7, design 2 of 7, screen design 2 of 8, design review 0 of 5, build and QA 0 of 3, retro and publish 1 of 4. Two stages have no skill at all: release check and post-launch metrics.

S3 Candidates and S4 criteria. The goal is a collection that runs end to end, so "every stage has at least one public skill" weighs most.

| Candidate | Every stage covered | Time to first result | Cleanup per skill | Reversible |
|---|---|---|---|---|
| A Entry skill, then one skill per stage | Yes after 7 releases | One week | One skill at a time | Each release stands alone |
| B Publish all 27 private skills at once | Yes, but uneven depth | Weeks before anything ships | Client names and private rules in most of them | Hard to pull back |
| C Bundle the 12 public skills as a plugin | No, four stages stay empty | One day | None | Easy |
| D Change nothing, keep publishing whatever is ready | No | Ongoing | Low | Easy |

S5 Pick: A. It is the only candidate that covers every stage without a big unreviewed release, and each release becomes one post.

## Decisions

1. Release order (hardest): which stage gets its skill first.

| Option | Who benefits first | Risk |
|---|---|---|
| Entry skill first | Anyone installing the collection sees the whole path | The path shows empty stages for a while |
| Kickoff skill first | Users who start new projects | No map of what comes next |

I choose the entry skill first; empty stages are shown as "not yet", which is honest and tells readers what comes next.

## Not doing now

Personal routine skills (to-do intake, posting schedulers, weekly review) stay out. They do not help finish a project.

## Checked and not checked

Checked: every skill folder in the three places, opened and placed on a stage map. Needs checking: how many client names or private rules remain inside each of the 27 private skills.

## Decided

| Item | Decision |
|---|---|
| Naming | `stage-what-it-does`: project-, meeting-, design-, ui-, qa-, release-, portfolio- |
| Entry skill | project-flow: reads where the project is and names the next skill |
| Release order | project-flow, problem-gate, figma-wire-first, ui-fix-flow, qa-cases, handoff-retro |
| New skills | release-check, release-metrics |
| Release bar | No client names, rewritten with my own example, at least one check script, passes the slop scan |

Remaining decisions: none that change the structure.

Next step: rewrite the entry skill with this project as its example.

---
