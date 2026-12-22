"""ui-state-axis: draft the spec questions, apply the answers, check the screens.
Works on any site you can open in a browser.

1) Draft:  python3 check.py --draft spec.md URL [URL ...]
   Collects the state labels on each list screen (steps, chips, status column values)
   and groups screens that share labels into one flow. Writes spec.md with one question
   per flow ("Does one record move through A -> B -> C in order?") and answers.json next to it.
2) Apply:  python3 check.py --apply answers.json [--root DIR --base URL]
   Answers per flow: yes (ordered), no (unordered), none (not filtered by state).
   Fills the value column in spec.md and prints, per screen, the declaration line and the UI it needs.
   With --root and --base it maps each URL to a file and inserts <meta name="ui-state-axis"> into <head>.
3) Check:  python3 check.py URL [URL ...] [--w 1440,1024] [--json]
   g = shape matches the declaration, h = columns stay put on every step and chip click.
   Exit code 1 if any screen fails.
Needs: pip install playwright && playwright install chromium
"""
import json, os, re, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
JS = open(os.path.join(HERE, "axis.js"), encoding="utf-8").read()
VAL = {"yes": "ordered", "y": "ordered", "no": "unordered", "n": "unordered", "none": "none",
       "예": "ordered", "아니오": "unordered", "없음": "none"}
UI = {"ordered": "a stepper with a count per step", "unordered": "filter chips starting with All", "none": "no stepper and no chips"}
NOW = {"steps": "stepper", "chips": "chips", "none": "none"}


def open_all(urls, w, fn):
    out = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": w, "height": 900})
        for u in urls:
            try:
                pg.goto(u, wait_until="networkidle", timeout=30000); pg.wait_for_timeout(600)
                pg.add_script_tag(content=JS)
                out.append((u, pg.evaluate(fn)))
            except Exception as e:
                out.append((u, {"err": str(e).splitlines()[0][:120]}))
        b.close()
    return out


def question(states):
    if states:
        return "Does one record move through " + " -> ".join(states[:8]) + " in order?"
    return "Is this a list you never filter by state (ledger, history)?"


def draft(path, urls):
    rows = open_all(urls, 1440, "async()=>await window.__AXIS.labels()")
    scr = []
    for u, r in rows:
        if r.get("err") or not r.get("table"):
            continue
        st = r["steps"] or r["chips"] or r["col"]
        scr.append({"url": u, "name": u.rstrip("/").split("/")[-1], "states": st, "shape": r["shape"], "declared": r["declared"]})
    # Screens sharing at least half of their state labels belong to one flow.
    groups = []
    for s in scr:
        S = set(s["states"])
        for g in groups:
            G = set(g["states"])
            if S and G and len(S & G) / min(len(S), len(G)) >= 0.5:
                g["screens"].append(s)
                for x in s["states"]:
                    if x not in g["states"]: g["states"].append(x)
                break
        else:
            groups.append({"states": list(s["states"]), "screens": [s]})
    # If a screen already has a stepper, use its order.
    for g in groups:
        st = next((s["states"] for s in g["screens"] if s["shape"] == "steps"), None)
        if st: g["states"] = st + [x for x in g["states"] if x not in st]
    L = ["# State axis spec draft", "",
         "Built from the state labels on your screens. Answer one question per flow and the value is set.",
         "Do not answer from how the screens look today: that is what may be inconsistent.", "",
         "| Flow | States (in order) | Question | Value | Screens | Shapes now |", "|---|---|---|---|---|---|"]
    ans = {}
    for i, g in enumerate(groups, 1):
        names = ", ".join(s["name"] for s in g["screens"])
        shapes = ", ".join(sorted({NOW[s["shape"]] for s in g["screens"]}))
        L.append(f"| {i} | {', '.join(g['states'][:8]) or 'none'} | {question(g['states'])} | (open) | {names} | {shapes} |")
        ans[str(i)] = ""
    L += ["", "Answers: yes = ordered (stepper), no = unordered (filter chips starting with All), none = neither.", "",
          "<!-- ui-state-axis " + json.dumps({"groups": [{"states": g["states"], "screens": [s["url"] for s in g["screens"]]} for g in groups]}, ensure_ascii=False) + " -->"]
    open(path, "w", encoding="utf-8").write("\n".join(L) + "\n")
    ap = os.path.join(os.path.dirname(os.path.abspath(path)), "answers.json")
    json.dump({"draft": os.path.abspath(path), "answers": ans}, open(ap, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"Draft {path}: {len(groups)} flows from {len(scr)} list screens. Answers go in {ap}")
    for i, g in enumerate(groups, 1):
        shapes = {s["shape"] for s in g["screens"]}
        print(f"  {i}. {question(g['states'])}  [{len(g['screens'])} screens, {len(shapes)} shapes now]")
    return 0


def apply(ap, root=None, base=None):
    A = json.load(open(ap, encoding="utf-8"))
    path = A["draft"]; txt = open(path, encoding="utf-8").read()
    meta = json.loads(re.search(r"<!-- ui-state-axis (.*) -->", txt).group(1))
    todo, miss = [], []
    lines = txt.splitlines()
    for i, g in enumerate(meta["groups"], 1):
        v = VAL.get((A["answers"].get(str(i)) or "").strip().lower())
        if not v:
            miss.append(i); continue
        lines = [re.sub(r"\| \(open\) \|", f"| {v} |", l, count=1) if l.startswith(f"| {i} |") else l for l in lines]
        todo += [(u, v) for u in g["screens"]]
    open(path, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    if miss:
        print("Flows without an answer:", ", ".join(map(str, miss)))
    for u, v in todo:
        line = f'<meta name="ui-state-axis" content="{v}">'
        done = ""
        if root and base and u.startswith(base):
            f = os.path.join(root, u[len(base):].lstrip("/").split("?")[0])
            if os.path.isfile(f):
                h = open(f, encoding="utf-8").read()
                if 'name="ui-state-axis"' in h or "data-state-axis" in h:
                    done = " (already declared, left as is)"
                elif re.search(r"<head[^>]*>", h, re.I):
                    h = re.sub(r"(<head[^>]*>)", r"\1\n" + line, h, count=1, flags=re.I)
                    open(f, "w", encoding="utf-8").write(h); done = " (inserted)"
        print(f"{u.split('/')[-1]}: {line}{done} -> needs {UI[v]}")
    print("Next: python3 check.py <same URLs> to check shape and column positions.")
    return 1 if miss else 0


def check(urls, widths, as_json):
    out, bad = [], 0
    for w in widths:
        for u, r in open_all(urls, w, "async()=>({g:await window.__AXIS.g(),h:await window.__AXIS.h()})"):
            if r.get("err"):
                r = {"g": {"n": 1, "why": "error " + r["err"]}, "h": {"n": 0, "max": 0, "who": ""}}
            n = r["g"]["n"] + r["h"]["n"]; bad += 1 if n else 0
            out.append({"url": u, "w": w, **r})
    if as_json:
        print(json.dumps(out, ensure_ascii=False, indent=1))
    else:
        for r in out:
            mark = "FAIL" if r["g"]["n"] + r["h"]["n"] else "pass"
            shift = f'h={r["h"]["max"]}px' + (f' on "{r["h"]["who"]}"' if r["h"]["n"] else "")
            print(f'{mark} {r["w"]} {r["url"].split("/")[-1]}  g={r["g"]["why"]}  {shift}')
        print(f"Failed {bad} of {len(out)}")
    return 1 if bad else 0


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__); return 0
    if argv[0] == "--draft":
        return draft(argv[1], argv[2:])
    if argv[0] == "--apply":
        o = dict(zip(argv[2::2], argv[3::2]))
        return apply(argv[1], o.get("--root"), o.get("--base"))
    urls, widths, as_json, i = [], [1440], False, 0
    while i < len(argv):
        a = argv[i]
        if a == "--w": widths = [int(x) for x in argv[i + 1].split(",")]; i += 2; continue
        if a == "--json": as_json = True; i += 1; continue
        urls.append(a); i += 1
    return check(urls, widths, as_json)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
