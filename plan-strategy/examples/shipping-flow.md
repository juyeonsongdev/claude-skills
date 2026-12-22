# Example: what the warehouse packed vs what the customer ordered

Client work, December 2026. A lighting wholesaler runs a partner portal where its customers place orders, and an ERP where the office and the warehouse process them in four steps: 1 confirm and send to the accounting system, 2 payment check, 3 warehouse excel and packing, 4 tracking numbers. Names are removed.

What I said in the thread: "The warehouse staff download the file as orders come in, pack from it, and must be able to enter extra costs. That has to go into the final statement. The purchase order and the statement can be different." Then: "Split the tabs by who does the work."

The answer below was written with this skill. It passes `check_answer.py`.

---

**I would let the warehouse team finish everything from one Shipping tab, from the warehouse excel to packing, shipped quantity, extra costs and tracking, and build the statement from what was packed, not from what was ordered.**

## Problem

After packing, the warehouse team has nowhere to record a changed quantity or an extra cost, so the statement goes out with the ordered quantities. Steps 3 and 4 also exist twice, once in the Orders screen and once as separate Shipping and Tracking screens with different tables, so the hand-off from the office to the warehouse breaks. What cannot change: the purchase order and the sale already sent to the accounting system keep the ordered quantities; only quick-courier tracking is typed by hand; live stock from the accounting system is not connected yet.

## 1. Where to store shipped quantity and extra costs (hardest)

| Option | Purchase order | Statement | When it fails |
|---|---|---|---|
| Overwrite the ordered quantity | Changes | Right | The customer's original order is lost |
| A shipped-quantity field per item and separate extra-cost lines | Unchanged | Right | An empty field falls back to the ordered quantity |

I would go with the second. It keeps "the order and the statement can differ" true by design.

## 2. How the two tabs connect

| Option | Warehouse sees | Office sees | Screens |
|---|---|---|---|
| One screen, menus only jump to steps | Steps 1 and 2 as well | Everything | 1 |
| Tabs by role, same step bar, hand-off toast | Steps 3 and 4 | Steps 1 and 2 | 1, role differs |

Second, as you chose. Other roles' steps stay visible but muted, a toast says "3 orders moved to Shipping", and new arrivals get a red dot.

## Not doing now

- The list of extra-cost types waits for the client's reply. Free text plus four suggestions until then.
- Automatic stock shortage checks wait until live stock is connected (V2). The old "short" badges are removed because they could never fire.

## Checked and needs checking

- Checked: the live code already re-downloads only new orders to the warehouse excel; one statement function serves both the portal and the ERP; the shortage badge is always zero.
- Needs checking: how extra costs add to the statement total while item prices are still empty.

## Decided and remaining

| Item | Decision |
|---|---|
| Delivery method | Customer picks one of four with freight terms; warehouse can change it in steps 3 and 4 |
| Shipped quantity, extra costs | Stored apart from the order; only the statement uses them |
| Tabs | Orders tab = office steps 1 and 2; Shipping tab = warehouse steps 3 and 4 |
| Shortage badges | Removed |

Remaining: the statement total rule, the order for fixing the logic gaps.

**Should extra costs count in the statement total before item prices are connected?** Yes: the total shows only extra costs for now. No: the total stays blank until prices arrive.

---

## What it led to

Two pull requests the same evening: packing check (shipped quantity, extra costs, statement) and role tabs (step bar at the same position in both tabs, 1440 / 1024 / 375). The issue holds the two decisions as comments, and a spec-to-UI audit found 30 logic gaps to fix next, 3 of them critical.

## 한국어 원문 첫 줄

**나는 출고 담당이 배송 탭 하나에서 물류 엑셀 → 포장 → 출고 수량과 추가 비용 → 송장까지 끝내게 하고, 거래명세서는 발주가 아니라 포장 확인 값으로 만들겠어.**
