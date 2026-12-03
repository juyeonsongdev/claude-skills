#!/usr/bin/env python3
"""다른 도구가 낸 녹취록을 「[hh:mm:ss] 화자: 말」 한 꼴로 바꾼다.

사용: python3 normalize.py 입력파일 > 녹취록.txt
읽는 꼴: .vtt · .srt(자막) · .json(Otter · Fireflies 내보내기처럼 speaker/text 가 든 배열) · .txt · .md
화자가 없으면 「화자:」 없이 시각만 붙인다. 시각이 없으면 [--:--:--].
"""
import json
import re
import sys

TS = re.compile(r"(\d{1,2}):(\d{2}):(\d{2})(?:[.,]\d+)?\s*-->")
TS2 = re.compile(r"^(\d{1,2}):(\d{2})(?:[.,]\d+)?\s*-->")


def hms(s):
    s = int(s)
    return f"{s // 3600:02d}:{s % 3600 // 60:02d}:{s % 60:02d}"


def cues(text):
    out, t, buf = [], None, []
    for line in text.splitlines() + [""]:
        m = TS.search(line) or TS2.search(line)
        if m:
            g = [int(x) for x in m.groups()]
            t = g[0] * 3600 + g[1] * 60 + g[2] if len(g) == 3 else g[0] * 60 + g[1]
            buf = []
            continue
        if not line.strip():
            if t is not None and buf:
                say = " ".join(buf)
                who = None
                v = re.match(r"<v\s+([^>]+)>(.*)", say)
                if v:
                    who, say = v.group(1).strip(), v.group(2)
                say = re.sub(r"<[^>]+>", "", say).strip()
                out.append((t, who, say))
            t, buf = None, []
            continue
        if t is not None and not line.strip().isdigit():
            buf.append(line.strip())
    return out


def from_json(text):
    d = json.loads(text)
    rows = d if isinstance(d, list) else d.get("segments") or d.get("transcript") or d.get("results") or []
    out = []
    for r in rows:
        if not isinstance(r, dict):
            continue
        say = r.get("text") or r.get("words") or r.get("content") or ""
        if isinstance(say, list):
            say = " ".join(w.get("text", "") if isinstance(w, dict) else str(w) for w in say)
        t = r.get("start") or r.get("start_time") or r.get("startTime") or r.get("timestamp")
        try:
            t = float(t) / (1000 if t and float(t) > 36000 else 1)
        except (TypeError, ValueError):
            t = None
        out.append((t, r.get("speaker") or r.get("speaker_name") or r.get("name"), str(say).strip()))
    return out


def main(argv):
    if not argv:
        print(__doc__)
        return 0
    p = argv[0]
    text = open(p, encoding="utf-8-sig").read()
    if p.endswith(".json"):
        rows = from_json(text)
    elif p.endswith((".vtt", ".srt")):
        rows = cues(text)
    else:
        rows = None
        for line in text.splitlines():
            line = re.sub(r"[*_#>`]", "", line).rstrip()
            if line.strip():
                print(line)
    for t, who, say in rows or []:
        if say:
            print(f"[{hms(t) if t is not None else '--:--:--'}] " + (f"{who}: " if who else "") + say)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
