# Supply chain field guide

**Gamila Zhang**　/　[Interactive models](https://zhangyimeng438.github.io/zhangyimeng438/logistics.html)　/　[Reusable review skill](skills/supply-chain-review/SKILL.md)

A collection of independent practice examples for consumer goods logistics. The models use invented inputs. They illustrate how to investigate a decision and where a model stops being sufficient.

## 1. Test a delivery investment at the capacity boundary

A retailer needs predictable replenishment inside a fixed receiving window. Compare the staffed route and an automated vehicle with a paid final handoff on identical daily demand.

| Six-hour scenario | 240 cases | 241 cases |
|---|---:|---:|
| Staffed vehicles | 1 | 2 |
| Automated vehicles | 2 | 2 |
| Incremental 36-month NPV | −¥51,431 | +¥586,707 |

The one-case jump exposes a modeling assumption. A staffed vehicle can complete only three cycles in six hours. Buying a second vehicle for a single excess case makes the alternative look unusually attractive. Get an overflow quote, test flexible receiving hours and inspect the distribution of daily demand before committing capital.

**Pilot design.** Match routes by distance, volume and receiving constraints. Alternate comparable service days, log failed handoffs and include manual recovery. Compare fully loaded cost per accepted case, p95 arrival delay and complete delivery rate. Pause expansion if savings depend on missed windows or unrecorded manual work.

## 2. Normalize a warehouse bid

At 52,000 monthly orders and a 1.8× peak, outbound demand reaches 3,600 orders per day. The shared site falls short by 400. The dedicated site has 1,700 slots to spare. With 20% returns and 1.5 items per order its illustrative monthly cost is ¥209,580. A quote of ¥4.92 per order clears the modeled 18% margin.

Before recommending a contract, test inventory footprint, peak dock hours, surge freight, minimum bills and reverse processing. Match inbound and outbound units. A handling quote per piece cannot be compared directly with an order-level bundle.

**Inventory pooling.** Separate stock ownership from physical location. For each SKU and channel, record available units, reservations, safety stock and transfer latency. Compare split shipments, stockouts and markdown exposure. Validate that an order reservation is released exactly once on cancellation.

## 3. Move from market research to an account list

Start with a product category, channel, geography and date. Estimate annual addressable logistics spend from eligible units × comparable service price. Independently reconcile it against buyer interviews or a spend benchmark. Record incompatible definitions alongside the estimates.

| Question | Evidence | Decision |
|---|---|---|
| Is the segment attractive? | Shipment growth, concentration, order density and seasonality | Select segments for interviews |
| Can we serve it? | Local capacity, required cutoffs, handling exceptions and systems fit | Identify blockers before pricing |
| Can we win profitably? | Buyer timeline, contract scope, expected margin and launch cost | Prioritize a pilot or defer |
| Did it convert? | Closed outcomes by qualification cohort | Update probability assumptions |

The opportunity simulator starts at the third step. Its 48 fictional records are open opportunities. Stage shares in a single snapshot cannot measure conversion. Track first entry, first exit and final outcomes for each stage, allowing the same follow-up period for all cohorts.

## 4. Diagnose inventory discrepancies

Separate receiving errors, wrong putaway, unposted movements and picking errors. Start from a frozen list of location–SKU records. Draw a random sample, blind-count and require independent reconciliation for mismatches. Check high-value locations separately.

In the example, 299 random checks give at least a 95% chance of detecting one or more errors if the independent error probability is 1%. A clean sample still permits errors. If failures cluster by shift or zone, stratify first and revisit the sampling assumptions.

**Technology pilot.** Compare scanning and RFID-assisted counts on matched SKU groups. Record unread tags, duplicate reads, manual exceptions and time per reconciled location. Include integration, tags, training and exception labor in the investment case.

## 5. Design a research assistant with human review

An analyst asks which segments deserve interviews. The assistant should return an evidence table and an interview plan.

1. Normalize the question into category, geography, period, buyer and decision.
2. Retrieve approved evidence. Store claim ID, publication date, original unit, scope, excerpt and source.
3. Compare definitions and flag conflicting values. Keep unresolved numbers out of the headline.
4. Calculate ranges with explicit assumptions. Route missing price, volume and capacity inputs to the relevant owner.
5. Require analyst approval before any external communication. Evaluate citation support, unsupported claim rate and review minutes per accepted brief against a manual baseline.

This is a workflow specification. The [Coffee research desk](https://zhangyimeng438.github.io/zhangyimeng438/#research) demonstrates rule-based routing on a separate sample.

## 6. Define operating metrics before launch

| Metric | Numerator / denominator | Guardrail |
|---|---|---|
| On-time, in-full | Complete orders accepted inside the agreed window / orders due | Keep missed orders in the denominator |
| Inventory accuracy | Exact location–SKU matches / audited location–SKU records | Report random and targeted samples separately |
| Cost per accepted case | Comparable route spend including recovery / accepted cases | Expose failed deliveries separately |
| Stage conversion | Opportunities reaching the next stage / eligible entry cohort | Fix the observation window |
| Assistant evidence coverage | Supported factual claims / factual claims reviewed | Inspect source meaning as well as ID validity |

For each exception, record the owner, next action, due date, decision and reopening condition. Review pilot results against pre-agreed service and cost thresholds before changing operating procedures.

## Reproduce

Open logistics.html from the extracted repository or use the hosted link above. Inspect supply.js for assumptions and run `node tests.cjs` to verify fleet boundaries, discounted break-even handoff fees, quote margins and sample sizes.
