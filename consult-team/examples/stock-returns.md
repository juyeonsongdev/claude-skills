# Example: stock that never matches (made up)

Every name and number here is invented to show the steps.

**What the user said:** "Our stock is always off. Let's rebuild the stock feature in our ERP. Is that right?"

**Round one, what the skill asks for**

1. The 20 items whose stock didn't match at the last count: shows whether they have something in common
2. The returns log for the same period: shows whether returns are part of it
3. The first request for the ERP: shows what the stock feature was asked to handle
4. Screenshots of the ERP stock screens: show which movements can be entered today

**Round two, what the files say**

| | When the ERP was built | Today | File |
|---|---|---|---|
| What changes the stock | receiving, sales | receiving, sales, returns | first request, returns log |
| Fields in the ERP | receiving, sales | receiving, sales | screenshots |

Suspected cause: there is no field for returns. Check: 16 of the 20 items had returns. Add the returned quantity to the ERP stock and 15 of the 16 match the warehouse count.

- **The problem in one sentence:** 15 of the 20 items that don't match are off because the ERP has no field for returns.
- **Not explained:** 1 item with returns and 4 without. Check them separately.
- **The user's first description:** the stock feature has to be rebuilt.
- **Pick:** add a returns field.
- **Not doing now:** rebuilding the stock feature.
- **What would change this:** more than 10 of the 20 items still off a month after the field is added.
