# State axis spec draft

Built from the state labels on your screens. Answer one question per flow and the value is set.
Do not answer from how the screens look today: that is what may be inconsistent.

| Flow | States (in order) | Question | Value | Screens | Shapes now |
|---|---|---|---|---|---|
| 1 | Received, Confirmed, Sent, Shipped | Does one record move through Received -> Confirmed -> Sent -> Shipped in order? | ordered | orders.html, exchanges.html, internal-requests.html | chips, stepper |

Answers: yes = ordered (stepper), no = unordered (filter chips starting with All), none = neither.

<!-- ui-state-axis {"groups": [{"states": ["Received", "Confirmed", "Sent", "Shipped"], "screens": ["http://localhost:8799/orders.html", "http://localhost:8799/exchanges.html", "http://localhost:8799/internal-requests.html"]}]} -->
