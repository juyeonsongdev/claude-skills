# meeting-debrief

미팅 · 발표 · 면접 · 고객 회의 녹취록을 다섯 갈래로 복기하는 Claude 스킬.
모든 판단에 녹취록 인용(시각 포함)을 붙인다.

| 갈래 | 답하는 질문 |
|---|---|
| 1 전달력 | 말을 어떻게 했나 |
| 2 시나리오 정합성 | 준비한 예측이 맞았나 |
| 3 후속 조치 | 이제 무엇을 하나 |
| 4 회의록 | 무슨 말이 오갔고 무엇이 정해졌나 |
| 5 FDE 역량 | 고객 현장에서 문제를 제품으로 옮겼나 |

## 묶음

갈래마다 따로 쓸 수 있다. `meeting-debrief` 는 다섯을 순서대로 돌리는 묶음이다.

| 스킬 | 하는 일 |
|---|---|
| `meeting-transcribe` | 녹음을 이 컴퓨터에서 글로 · 화자 가르기 |
| `meeting-minutes` | 회의록 · 결정 · 사실 · 미결 |
| `meeting-prep-check` | 미팅 전 준비 · 미팅 뒤 준비와 실제 대조 |
| `meeting-followup` | 약속 · 받을 것 · 확인 메시지 초안 |
| `meeting-speaking` | 말하기 · 군말 · 최장 독백 · 질문 대응 |
| `meeting-missed-needs` | 고객 현장 역량 일곱 칸 · 보임 / 안 보임 |

## 설치

Claude Code 에서 이 폴더를 `~/.claude/skills/meeting-debrief/` 에 넣는다.

```bash
cp -R meeting-debrief meeting-transcribe meeting-minutes meeting-prep-check meeting-followup meeting-speaking meeting-missed-needs ~/.claude/skills/
```

## 사용

녹취록을 주고 「이 회의 복기해」 「회의록 만들어」라고 한다. 음성 파일만 있으면 먼저 전사한다(예: faster-whisper).
숫자는 스크립트가 센다.

```bash
python3 ../meeting-speaking/scripts/transcript_stats.py examples/sample-transcript.txt --me 나
```

말한 비율 · 최장 독백 · 군말(100어절당) · 질문 수(시간당) · 화자 교대를 낸다. 지표 기준과 출처는 `meeting-speaking/SKILL.md`.

## 파일

- `SKILL.md` 입력 · 원칙 · 순서
- `references/publishing.md` 공개 규칙
- `assets/report-template.md` 출력 틀
- `examples/` 가상의 녹취록과 복기 결과
- `evals/evals.json` 시험 프롬프트

## 참고

- 스킬 규격: https://agentskills.io/specification · https://github.com/anthropics/skills
- 통화 지표: https://help.gong.io/docs/understand-your-team-s-call-stats · https://www.gong.io/resources/labs/talk-to-listen-conversion-ratio/
- 비슷한 공개 스킬: alirezarezvani/claude-skills `meeting-analyzer` · ComposioHQ/awesome-claude-skills `meeting-insights-analyzer`

## 라이선스

MIT · `LICENSE.txt`
