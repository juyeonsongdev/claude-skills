#!/usr/bin/env python3
"""design-answer check: does a markdown answer follow the eight-part shape?
usage: python3 check_answer.py [--first] answer.md
--first: a new project or first design; also requires goal, counted current state, candidates x criteria table
If the file holds the answer between two `---` lines, only that part is checked.
exit 0 = pass, 1 = fail. Korean and English keywords both count."""
import re, sys

def strategy(text):
    errs = []
    if not re.search(r"^\W*(S1|goal|목표)\b", text, re.I | re.M):
        errs.append("S1 goal: missing")
    m = re.search(r"(current state|현황)(.*?)(\n\s*\n\W*(S3|candidates|후보)|$)", text, re.I | re.S)
    if not m or not re.search(r"\d", m.group(2)):
        errs.append("S2 current state: missing or has no counted number")
    ok = False
    lines = text.splitlines()
    for i in range(len(lines) - 1):
        if lines[i].startswith("|") and re.match(r"^\|\s*:?-{3,}", lines[i + 1]):
            j = i + 2
            while j < len(lines) and lines[j].startswith("|"):
                j += 1
            if j - (i + 2) >= 3 and lines[i].count("|") - 1 >= 4:
                ok = True
    if not ok:
        errs.append("S3-S5 candidates: need a table with 3+ candidate rows and 3+ criteria columns")
    return errs

def parts(text):
    lines = [l.rstrip() for l in text.splitlines()]
    body = [l for l in lines if l.strip()]
    errs = []
    first = body[0].strip() if body else ""
    if not re.fullmatch(r"\*\*[^*].*[^*]\*\*", first):
        errs.append("1 recommendation: first line must be one bold sentence")
    if re.search(r"\?\*?\*?$", first):
        errs.append("1 recommendation: first line is a question")
    if not re.search(r"hardest|가장 까다로운|가장 어려운", text, re.I):
        errs.append("3 decisions: mark one decision as hardest (가장 까다로운|가장 어려운)")
    # tables: header row, separator, >=2 data rows, then a choice line
    tables, i = 0, 0
    chose = 0
    while i < len(lines):
        if lines[i].startswith("|") and i + 1 < len(lines) and re.match(r"^\|\s*:?-{3,}", lines[i + 1]):
            j = i + 2
            while j < len(lines) and lines[j].startswith("|"):
                j += 1
            rows = j - (i + 2)
            head = lines[i].lower()
            decided_table = re.search(r"decision|결정", head) and rows >= 1 and head.count("|") <= 3
            if not decided_table and rows >= 2:
                tables += 1
                after = " ".join(l for l in lines[j:j + 4] if l.strip())
                if re.search(r"choose|chose|pick|go with|i would|first|second|third|첫째|둘째|셋째|고른|고르겠|선택|갑니다|가겠|로 간다|택", after, re.I):
                    chose += 1
            i = j
        else:
            i += 1
    if tables == 0:
        errs.append("4 options: no options table with two or more rows")
    elif chose < tables:
        errs.append(f"4 options: {tables - chose} table(s) not followed by the chosen option")
    if not re.search(r"not doing|won't do|later|V2|이번에 안 하는|안 하는 것|미루", text, re.I):
        errs.append("5 not doing: missing")
    if not re.search(r"checked|verified|확인했|확인한 것|본 것", text, re.I) or not re.search(r"needs checking|not checked|unverified|검증이 더 필요|검증 안 된|확인하지 않은", text, re.I):
        errs.append("6 checked vs not checked: need both sides")
    if not re.search(r"^\|\s*(item|항목)\s*\|\s*(decision|결정)\s*\|", text, re.I | re.M):
        errs.append("7 decided: missing an `item | decision` table")
    if not re.search(r"remaining|남은 결정", text, re.I):
        errs.append("7 remaining decisions: missing")
    tail = " ".join(body[-3:])
    if tail.count("?") > 1:
        errs.append("8 end: more than one question at the end")
    return errs

if __name__ == "__main__":
    args = sys.argv[1:]
    first = "--first" in args
    args = [a for a in args if a != "--first"]
    if len(args) != 1:
        sys.exit(__doc__)
    text = open(args[0], encoding="utf-8").read()
    # an example file may wrap the answer between two `---` lines; check only that part
    cut = [i for i, l in enumerate(text.splitlines()) if l.strip() == "---"]
    if len(cut) >= 2:
        text = "\n".join(text.splitlines()[cut[0] + 1:cut[1]])
    errs = parts(text) + (strategy(text) if first else [])
    for e in errs:
        print("FAIL", e)
    print("PASS" if not errs else f"{len(errs)} problem(s)")
    sys.exit(1 if errs else 0)
