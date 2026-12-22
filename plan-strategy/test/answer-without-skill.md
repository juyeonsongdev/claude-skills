# 발주 → 출고 → 거래명세서 데이터 설계

## 핵심 원칙

**발주서, 출고 실적, 거래명세서는 서로 다른 사실을 기록하므로 별도 테이블로 두세요.** 거래명세서는 발주 내용의 복사본이 아닙니다. 출고 실적에 비용을 더해 확정한 문서입니다.

| 문서 | 기록하는 사실 | 작성 주체 | 수정 가능 시점 |
|---|---|---|---|
| 발주 (Order) | 거래처가 요청한 것 | 거래처, 사무실 확인 | 확인 전까지 |
| 출고 (Shipment) | 창고가 실제로 포장해 보낸 것 | 창고 | 출고 확정 전까지 |
| 거래명세서 (Invoice) | 청구하는 금액 | 시스템이 생성, 사무실이 확정 | 확정 후에는 수정 불가 |

## 테이블 구조

```
order (발주)
  id, customer_id, status, ordered_at, confirmed_at, ...

order_line (발주 라인)
  id, order_id, product_id,
  qty_ordered,            -- 요청 수량 (확인 후 불변)
  unit_price_agreed       -- 확인 시점에 확정한 단가

shipment (출고)           -- order 1 : N (분할 출고 대응)
  id, order_id, status, packed_at, shipped_at, ...

shipment_line (출고 라인)
  id, shipment_id, order_line_id,
  qty_shipped,            -- 실제 포장 수량
  short_reason            -- 결품, 파손, 재고 불일치 등

invoice (거래명세서)
  id, customer_id, status(draft/issued/void),
  issued_at, subtotal, tax, total,
  supersedes_invoice_id   -- 정정 시 원본 참조

invoice_line (명세서 라인)
  id, invoice_id,
  line_type,              -- 'product' | 'box' | 'freight' | 'discount' | 'adjustment'
  shipment_line_id NULL,  -- 상품 라인이면 출고 라인 참조
  description, qty, unit_price, amount  -- 발행 시점 스냅샷
```

## 설계 포인트

1. **수량은 단계별로 따로 저장합니다.** `qty_ordered`와 `qty_shipped`를 각각 두면 "주문 100개, 출고 96개, 4개 결품"을 언제든 추적할 수 있습니다. 하나의 수량 컬럼을 덮어쓰면 이 이력이 사라집니다.

2. **추가 비용은 `invoice_line`의 한 줄로 넣습니다.** 박스비, 운임, 할인은 상품이 아니므로 `line_type`으로 구분합니다. 비용 종류가 늘어도 스키마를 바꾸지 않아도 됩니다. 비용 규칙(예: 박스 개당 얼마, 운임 구간표)이 복잡하다면 `charge_rule` 테이블을 따로 두고, 명세서 생성 시 그 규칙을 적용한 결과를 라인으로 기록합니다.

3. **명세서 라인은 스냅샷입니다.** 단가, 품명, 금액을 명세서에 복사해 저장합니다. 상품 마스터나 단가표를 나중에 바꿔도 발행된 명세서가 달라지면 안 됩니다. 법적 증빙이자 거래처와의 정산 근거이기 때문입니다.

4. **명세서는 자동 초안, 사무실 확정 흐름으로 만듭니다.** 출고 확정 시 시스템이 `shipment_line`으로 draft를 만들고, 사무실이 비용을 추가하거나 수정한 뒤 발행(issued)합니다. 발행 후에는 수정하지 않습니다.

5. **발행 후 정정은 새 문서로 처리합니다.** 원본을 `void`로 바꾸고 `supersedes_invoice_id`로 연결한 새 명세서를 발행하거나, 차액을 `adjustment` 라인으로 가진 별도 명세서를 발행합니다. 세금계산서 연동이 있다면 이 방식이 필수입니다.

6. **상태는 각 문서에 독립적으로 둡니다.**
   - 발주: `submitted → confirmed → (partially_shipped) → shipped → closed / cancelled`
   - 출고: `picking → packed → shipped`
   - 명세서: `draft → issued → (void)`

## 결품 처리

결품은 두 가지로 나뉘며, 정책을 미리 정해 두세요.
- **취소**: 해당 수량을 `closed`로 처리하고 청구하지 않습니다.
- **후출고(back-order)**: 같은 `order_line`에 두 번째 `shipment`를 만듭니다. 미출고 수량은 `qty_ordered - sum(qty_shipped)`로 계산하므로 별도 컬럼이 필요 없습니다.

## 거래처에 보이는 화면

포털에서는 발주 대비 출고 비교(주문 100 / 출고 96 / 결품 4)와 추가 비용 항목을 보여주면, 발주서와 명세서가 다른 이유를 설명하기 쉬워서 문의가 줄어듭니다.

## 확인이 필요한 부분

- **출고 한 번에 명세서 한 장인가요, 월 합산 청구(마감)인가요?** 월 합산이면 `invoice`와 `shipment`가 N:M이 되므로, `invoice_line.shipment_line_id`가 이미 이를 지원합니다. 다만 월 마감 단계가 추가됩니다.
- **거래처별 단가나 운임 조건이 다른가요?** 그렇다면 `customer_price`와 `charge_rule`을 거래처 단위로 관리해야 합니다.
- **세금계산서 발행 시스템과 연동하나요?** 연동하면 정정 절차를 더 엄격하게 설계해야 합니다.

이 부분을 알려주시면 구체적인 DDL이나 상태 전이 규칙까지 정리해 드리겠습니다.
