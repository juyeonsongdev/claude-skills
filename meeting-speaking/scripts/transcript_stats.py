#!/usr/bin/env python3
"""녹취록 숫자 세기 · 말한 비율 · 최장 독백 · 군말 · 질문 수.

사용: python3 transcript_stats.py 녹취록.txt [--me 화자이름]
읽는 꼴: 줄마다 「화자: 말」 또는 「[00:12:34] 화자: 말」 또는 「00:12 화자 말」. 화자 표시가 없으면 전체를 한 사람으로 센다.
시각이 있으면 독백 길이를 시간으로, 없으면 어절 수로 낸다.
"""
import re
import sys

FILLERS = ["어", "음", "그", "저", "약간", "이제", "뭐", "막", "좀", "그러니까", "뭐랄까", "사실", "뭔가", "어쨌든", "그냥"]
# 말버릇 갈래 · 사용자 줄에서 낱말이 들어간 횟수(부분 일치) · 판정은 SKILL.md 표대로 사람이 읽고 한다
PATTERNS = {
    "얼버무림": ["것 같아요", "것 같은데", "아마", "어떻게 보면", "나름", "일단은", "약간", "좀"],
    "허락 구하기": ["괜찮으시면", "해도 될까요", "여쭤봐도", "제가 잘 모르는", "맞는지 모르겠", "실례지만"],
    "떠넘기기": ["편하신 대로", "알아서", "정해 주시면", "뭐든 괜찮", "아무거나", "그쪽에서"],
    "반대 전 완충": ["틀릴 수도 있는데", "다른 건 아니고", "오해하실까", "기분 나쁘실 수도", "그런 건 아닌데"],
    "다 된다 약속": ["다 할 수 있", "다 돼요", "다 됩니다", "할 수 있어요", "문제없", "금방 돼", "구현할 수 있"],
}
LINE = re.compile(r"^\s*(?:\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*)?([^:：\d\[][^:：]{0,20})[:：]\s*(.+)$")
TIME_ONLY = re.compile(r"^\s*\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*(.*)$")


def secs(t):
    parts = [int(x) for x in t.split(":")]
    return parts[0] * 3600 + parts[1] * 60 + parts[2] if len(parts) == 3 else parts[0] * 60 + parts[1]


def parse(text):
    turns = []
    for raw in text.splitlines():
        if not raw.strip():
            continue
        m = LINE.match(raw)
        if m:
            turns.append({"t": secs(m.group(1)) if m.group(1) else None, "who": m.group(2).strip(), "say": m.group(3).strip()})
            continue
        m = TIME_ONLY.match(raw)
        if m and turns:
            turns.append({"t": secs(m.group(1)), "who": turns[-1]["who"], "say": m.group(2).strip()})
        elif turns:
            turns[-1]["say"] += " " + raw.strip()
        else:
            turns.append({"t": None, "who": "화자", "say": raw.strip()})
    return turns


def words(s):
    return [w for w in re.split(r"\s+", s) if w]


def fillers(s):
    toks = [re.sub(r"[^가-힣]", "", w) for w in words(s)]
    return sum(1 for w in toks if w in FILLERS)


def questions(s):
    # 문장 하나에 한 번만 센다 · 「?」로 끝나거나 의문 어미로 끝나는 문장
    sents = [x.strip() for x in re.split(r"(?<=[.?!])\s+", s) if x.strip()]
    return sum(1 for x in sents if x.endswith("?") or re.search(r"(?:나요|까요|가요|습니까|ㄹ까)\s*[.]?$", x))


def patterns(turns, me):
    lines = [t for t in turns if me is None or me in t["who"]]
    n = sum(len(words(t["say"])) for t in lines) or 1
    out = []
    for k, ps in PATTERNS.items():
        hits = []
        for t in lines:
            spans = sorted((m.start(), m.start() + len(p), p) for p in ps for m in re.finditer(re.escape(p), t["say"]))
            end = -1
            for a, b, p in spans:  # 겹치는 구절은 한 번만
                if a >= end:
                    hits.append((t["t"], p))
                end = max(end, b)
        if hits:
            first = ", ".join(f"{(h[0] or 0) // 60}:{(h[0] or 0) % 60:02d} {h[1]}" for h in hits[:3])
            out.append(f"  {k} {len(hits)}회(100어절당 {len(hits) * 100 / n:.1f}) · 처음 셋 {first}")
    return out


def stats(turns, me=None):
    who = {}
    # 독백 = 같은 화자가 이어 말한 줄 묶음 · 길이는 그 묶음 첫 줄부터 다른 화자 첫 줄까지
    # 줄 사이가 20초 넘게 비면 무음으로 보고 끊는다(전사 도구는 무음 구간을 건너뛴다)
    GAP = 20
    for i, t in enumerate(turns):
        w = who.setdefault(t["who"], {"words": 0, "turns": 0, "fillers": 0, "questions": 0, "longest": (0, None)})
        w["words"] += len(words(t["say"]))
        w["turns"] += 1
        w["fillers"] += fillers(t["say"])
        w["questions"] += questions(t["say"])
    i = 0
    while i < len(turns):
        j, start, n = i, turns[i]["t"], 0
        last = start
        while j < len(turns) and turns[j]["who"] == turns[i]["who"]:
            if turns[j]["t"] is not None and last is not None and turns[j]["t"] - last > GAP:
                break
            n += len(words(turns[j]["say"]))
            if turns[j]["t"] is not None:
                last = turns[j]["t"]
            j += 1
        nxt = turns[j]["t"] if j < len(turns) and turns[j]["t"] is not None else None
        end = nxt if (nxt is not None and last is not None and nxt - last <= GAP) else (last + 5 if last is not None else None)
        dur = (end - start) if (start is not None and end is not None and end >= start) else None
        w = who[turns[i]["who"]]
        key = dur if dur is not None else n
        if key > w["longest"][0]:
            w["longest"] = (key, start, dur is not None)
        i = max(j, i + 1)
    # 화자 교대: 앞 줄과 화자가 바뀌고, 바뀐 쪽 말이 3어절 이상(맞장구 제외)
    switches = 0
    for a, b in zip(turns, turns[1:]):
        if a["who"] != b["who"] and len(words(b["say"])) >= 3:
            switches += 1
    times = [t["t"] for t in turns if t["t"] is not None]
    hours = (max(times) - min(times)) / 3600 if len(times) > 1 and max(times) > min(times) else None
    total = sum(v["words"] for v in who.values()) or 1
    out = []
    for name, v in sorted(who.items(), key=lambda kv: -kv[1]["words"]):
        lg = v["longest"]
        longest = (f"{lg[0] // 60}분 {lg[0] % 60}초" if len(lg) > 2 and lg[2] else f"{lg[0]}어절") + (f" (시작 {lg[1] // 60}:{lg[1] % 60:02d})" if lg[1] is not None else "")
        mark = " ← 사용자" if me and me in name else ""
        per100 = v["fillers"] * 100 / max(v["words"], 1)
        qh = f" · 시간당 {v['questions'] / hours:.1f}개" if hours else ""
        flag = " (100어절당 3회 넘음 · 고칠 것 후보)" if per100 > 3 else ""
        out.append(f"{name}{mark}: 말한 비율 {v['words'] * 100 // total}% · {v['turns']}번 · 어절 {v['words']} · 최장 독백 {longest} · 군말 {v['fillers']}회(100어절당 {per100:.1f}){flag} · 질문 {v['questions']}개{qh}")
    sw = f" · 시간당 {switches / hours:.1f}회" if hours else ""
    out.append(f"화자 교대 {switches}회{sw} (3어절 미만 맞장구 제외)" + (f" · 길이 {int(hours * 60)}분" if hours else ""))
    return out


def main(argv):
    if not argv:
        print(__doc__)
        return 0
    me = argv[argv.index("--me") + 1] if "--me" in argv and argv.index("--me") + 1 < len(argv) else None
    text = sys.stdin.read() if argv[0] == "-" else open(argv[0], encoding="utf-8").read()
    turns = parse(text)
    if not turns:
        print("읽을 줄이 없습니다")
        return 1
    print(f"줄 {len(turns)} · 화자 {len({t['who'] for t in turns})}명 · 시각 {'있음' if any(t['t'] is not None for t in turns) else '없음'}")
    for line in stats(turns, me):
        print(line)
    pl = patterns(turns, me)
    if pl:
        print("말버릇 갈래" + (f" ({me})" if me else " (전체)"))
        for line in pl:
            print(line)
    print("주의: 군말 · 질문 수는 낱말 대조라 어림이다. 판단에 쓸 때는 녹취록의 그 대목을 직접 읽는다.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
