---
name: consult-team
description: Turns an open question ("what should we do next", "how should we change this", "should we build it") into a problem written in one sentence and one decision a person can check, by asking for files before answering. Fixes the deadline and the task, finds the one person who knows the whole job, sends one list of files to collect, compares the first request with what happens today, checks the suspected cause against the files, writes the real problem in one sentence, leaves only what no file can answer for an expert, then writes one page that starts with the conclusion. Use when the user types /consult-team or asks for the consult-team skill, before a plan exists, or when an AI answered straight away and the answer sounds like it could fit anyone. For how to build something already decided, use a planning skill.
license: MIT
metadata:
  version: "0.10"
---

# consult-team

Don't answer first. Ask for files first. When someone explains a problem, their guess about the cause is already in the explanation, and an answer built on it repeats the guess. Reply in the user's language.

Work in two rounds. Round one ends with a list of files and no answer. Round two starts when the files arrive.

## Round one: what to collect

### 1. Fix the deadline and the task

Write four lines: the decision in one sentence that has an answer, the date it has to be made by, what is out of scope, and the goal, meaning what would be different if this goes well, with a number when there is one. If there is no date, propose one and mark it as yours. No file holds the goal or the limits on money, people and time. Only the user knows them. If the user hasn't given the goal, ask for it in one question, write "goal: not given" until they answer, and go on to the list. Then write one more line: what the user's description assumes is the cause. Don't build on it. The files have to confirm it.

### 2. Find the one person who knows the whole job

Start with the person who does this work from start to finish and could hand over the files. One name, not a group. If that isn't the user, write the list as one message the user can forward as it is.

### 3. Ask for files before opinions

Write one list, seven items at most, to be sent once. For each item give the exact file, what you expect to see in it, and what in the answer it could change. Turn every question that asks for an opinion into the file that would show it: not "what goes wrong?" but "the last three orders that went wrong, as they arrived". Cover these when they exist:

- the first request: the document that asked for the current way of working
- the working document the person follows today, with its screenshots
- real samples as they arrived, including one that went wrong
- the messages or log around those samples, with times
- what the system itself recorded: how many times each step or feature was used in the last month, an export of the board or queue as it stands, the change log

Then stop. Give no answer, no options and no early lean. End with: "Send me what exists. For the rest, write 'doesn't exist'."

## Round two: what the files say

Put the task lines and every file into one message in a new chat. An answer that grew bit by bit over a long chat keeps its early guesses.

### 4. Compare the first request with today

Make a table: what was asked for then, what happens now, where they differ, which file shows it. Read the screenshots as well as the words, and note any step that appears in one file and is missing in another. If no first request exists, say so and use the oldest document there is. Name the gap to look at first. A gap can also be an improvement, so say what the files show it costs. Then say whether the files confirm the cause in the user's description, or point to another one.

Test that cause before you use it. Name two things in the files that would match if the cause is right, compare them, and count how many cases it explains and how many it doesn't. If the files can't test it, ask for the one file that could and call the cause "not confirmed".

Then write the problem in one sentence: what is wrong, how much, and why. Use only what the files showed. Keep the solution out of the sentence. Cases the cause doesn't explain are a separate problem: list them, don't fold them in. Put the user's first description under it, so they can see what changed.

### 5. Leave only what no file can answer

Look up what is public first, above all any claim that something can't be done. What remains goes to a person outside: three questions at most, each with who would know and which answer would change the pick.

### 6. Write one page, conclusion first

Under 550 words, in this order:

1. The problem in one sentence from step 4, then the conclusion: one sentence, one pick
2. Three reasons, each with the file it comes from
3. The gap table from step 4, five rows at most
4. Not doing now, with the reason, and what can improve this week with nothing built
5. Questions for an expert, from step 5
6. What would change this: one result you could see, with a number. Check that what you measure would show the problem you picked
7. The first step for today

Mark anything no file supports as "assumed". Then ask: "Is this your pick?" This skill stops at the decision.
