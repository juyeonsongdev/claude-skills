---
name: pd-portfoliocheck
description: Check and fix a product designer portfolio against the job postings you are applying to. Lists required and preferred qualifications from one or more postings (URL or pasted text), groups them into about six skill categories in the company's own words, and matches each category 1:1 to portfolio evidence (method, before and after number, case panel). No number means "none", never an invented one. Also checks the portfolio UI for a "required skills" drawer, skill tags on panels, results on the first screen, and KO/EN rendering. Output is a requirement x evidence matrix (met / partial / none), a prioritized fix list and a navigation checklist, as one self-contained HTML page. Triggers include "portfolio check", "product designer portfolio", "match my portfolio to this posting", "포폴 점검", "공고 매칭", "포트폴리오 공고 대조".
license: MIT
metadata:
  author: Juyeon Song (juyeonsongdev)
  version: "0.1"
---

# pd-portfoliocheck

Reviewers read a product designer portfolio with the posting open next to it. They drop off at the requirements: if they cannot find evidence for a requirement within a few seconds, they stop. This skill makes every requirement findable from the first screen, with evidence the reviewer can judge for themselves.

Notes on how it was built: [juyeonsong.dev/notes/pd-portfolio-check](https://juyeonsong.dev/notes/pd-portfolio-check/)

## Inputs

1. One or more postings: URLs, or pasted text. Read each one. If a URL cannot be fetched, ask for the text.
2. The portfolio: a live URL, an HTML file, a PDF, or case write-ups.
3. Optional: an evidence file the user keeps (numbers with their source). If it exists, numbers come only from there.

## Steps

1. List requirements. For each posting, copy every required and preferred line as written. Tag each line with posting, required or preferred.
2. Group into categories. Merge lines that ask for the same thing. Keep the posting's own keywords in the category name. Start from the six defaults below and rename, merge or add one only when the postings clearly ask for something else. Stay around six; more than eight is too many for a reviewer to hold.
3. Match evidence 1:1. For each category find one piece of evidence in the portfolio:
   - Method: one line, what the designer did.
   - Evidence number: a before and after value, or a count with its unit.
   - Case panel: the exact panel or section where that number appears.
   If there is no number, the status is none. Do not estimate, round up or borrow a number from another case. A method with no number, or a number with no before value, is **partial**.
4. Decide what to do with gaps. For a "none" category, either tell the user to leave that skill out of the portfolio, or name real work that would produce the evidence (a small study, a measured release, a documented decision). Never write copy that implies evidence that does not exist.
5. Check the portfolio UI. Use the navigation checklist below. Open the live page if there is one, at desktop width and at 375px, in both languages if it has two.
6. Write the report. Fill `references/report-template.html` and save it as one HTML file that opens on its own.

## Six default categories

| Category | Posting keywords it covers |
|---|---|
| Problem framing and end-to-end | End-to-end ownership, problem framing |
| Research and iteration | User research, iterate with users |
| IA for complex work tools | Information architecture, data-heavy workflows |
| Design systems | Design systems, components, foundations |
| Interaction and UI states | Interaction craft, edge cases, UI state |
| Tradeoffs and alignment | Tradeoffs, cross-functional alignment |

## Status rules

| Status | Meaning |
|---|---|
| Met | Method line, a before and after number (or count with unit), and a panel where the reviewer can see it |
| Partial | One of the three is missing, or the number has no before value |
| None | No number in the portfolio for this category |

## The most important rule

The reviewer judges, not the portfolio. Put the evidence next to each requirement from the first screen, and let the reviewer decide whether it is enough.

- Do not paste posting text, a "posting match table" or match scores into the portfolio body. The posting's language goes only into titles and labels: category names, panel tags, case titles.
- A table near the top lists each category with its method, evidence number and a link to the case panel. That table uses the company's keywords, not a quote of the posting.

## Navigation checklist

| Check | Pass when |
|---|---|
| Results first | Result numbers are visible on the first screen of each case with no click |
| Capability table | Near the top: category, method, evidence number, case link, one row each |
| Panel tags | Every case panel that serves a category shows that category's tag |
| Chip | A fixed chip at the bottom right reads "Required skills n / 6" and opens a drawer |
| Drawer rows | Each category row toggles open to list its panels; clicking a panel scrolls there |
| Seen state | Panels the reviewer passed are checked; the chip count goes up |
| Keyboard | Escape and an outside click close the drawer; focus goes back to the chip |
| Languages | KO and EN both render with no mixed language, cut labels or overflow |
| Narrow screen | At 375px there is no horizontal overflow and the chip does not cover other fixed navigation |
| No posting text | Nothing from the posting is pasted into the body |

`references/nav-drawer.html` is a minimal working sample of the table, tags, chip and drawer (HTML, CSS and JS, one file, no company names). Panels opt in with `data-rq="<category id>"`; a panel can list two ids. Copy it and replace the `SKILLS` array.

## Output

One self-contained HTML page from `references/report-template.html` with three blocks:

1. Requirement x evidence matrix: category, requirement in the posting's words, method, evidence number, case panel, status.
2. Fix list by priority: what to change and where, and which requirement it serves. Gaps with "none" come first if the requirement is required, last if preferred.
3. Navigation checklist: pass, partial or fail for each row above.

Also give the user one line in chat: how many categories are met, partial and none, and the first fix.

## Writing rules for the portfolio copy you suggest

- Use designer terms: component, variant, token, foundation, user flow, IA, edge case.
- Each claim has a subject, an input and a result. No metaphors.
- Numbers come from the portfolio or the user's evidence file only.
- Company and client names stay out of public copy unless the user says they are public.

## Related skills

Run this before writing a new case. A case that fills a "none" category is worth more than a fourth case for a category that is already met.
