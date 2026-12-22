#!/usr/bin/env python3
"""한국어 녹음 → 시각 붙은 녹취록. faster-whisper 를 이 컴퓨터에서 돌린다(음성을 밖으로 보내지 않음).

사용: python3 transcribe.py 녹음.m4a 녹취록.txt [--model medium] [--device auto|mps|cuda|cpu] [--lang ko]
출력: 줄마다 「[hh:mm:ss] 말」. 줄을 쓸 때마다 저장하므로 도중에 열어 봐도 된다.
설치: pip install faster-whisper
"""
import sys
import argparse


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("out")
    ap.add_argument("--model", default="medium")
    ap.add_argument("--device", default="auto")
    ap.add_argument("--lang", default="ko")
    a = ap.parse_args()
    from faster_whisper import WhisperModel

    tries = ["mps", "cpu"] if a.device == "auto" else [a.device]
    m = None
    for d in tries:
        try:
            m = WhisperModel(a.model, device=d, compute_type="int8" if d == "cpu" else "default")
            print(f"장치 {d}", file=sys.stderr)
            break
        except Exception as e:  # 장치가 없으면 다음으로
            print(f"장치 {d} 안 됨: {e}", file=sys.stderr)
    if m is None:
        return 1
    segs, info = m.transcribe(a.src, language=a.lang, vad_filter=True, beam_size=1, condition_on_previous_text=False)
    print(f"길이 {info.duration / 60:.1f}분", file=sys.stderr)
    with open(a.out, "w", encoding="utf-8") as f:
        for s in segs:
            mm, ss = divmod(int(s.start), 60)
            hh, mm = divmod(mm, 60)
            f.write(f"[{hh:02d}:{mm:02d}:{ss:02d}] {s.text.strip()}\n")
            f.flush()
    print("끝", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
