![Gamila Zhang · Business and Data Analytics](https://raw.githubusercontent.com/zhangyimeng438/zhangyimeng438/main/banner.svg)

### Hi, I’m Gamila ♡

I work in **commercial analytics and consumer goods supply chains**. My experience spans frontline delivery and warehouse operations, apparel fulfillment proposals, market research and business support. I build research assistants, multidimensional tables and dashboards to help teams evaluate commercial decisions.

## Supply Chain Decision Lab　♡

**Can one extra case change a fleet investment decision?** At 240 cases a day, the staffed route wins in this simulation. At 241, a second vehicle enters the calculation. Before approving automation, I would ask for the price of outsourcing that extra case.

[**Open the interactive lab →**](https://zhangyimeng438.github.io/zhangyimeng438/logistics.html)　 [Field guide](https://github.com/zhangyimeng438/zhangyimeng438/blob/main/PLAYBOOK.md)　 [Reusable AI review skill](https://github.com/zhangyimeng438/zhangyimeng438/blob/main/skills/supply-chain-review/SKILL.md)

| Interactive case | Decision and methods |
| :--- | :--- |
| [01　Last-mile automation](https://zhangyimeng438.github.io/zhangyimeng438/logistics.html#delivery) | Compare fleet capacity, operating cost, discounted cash flow and the maximum affordable handoff fee. |
| [02　Warehouse selection](https://zhangyimeng438.github.io/zhangyimeng438/logistics.html#warehouse) | Normalize two bids, stress-test peak throughput and calculate a margin-preserving quote. |
| [03　Commercial pipeline](https://zhangyimeng438.github.io/zhangyimeng438/logistics.html#pipeline) | Rank 48 opportunities by expected contribution and test how stale deals affect the outlook. |
| [04　Inventory assurance](https://zhangyimeng438.github.io/zhangyimeng438/logistics.html#audit) | Balance error detection, confidence and counting hours. Distinguish random checks from targeted inspections. |

### Experience behind the models

- **Fulfillment design.** I contributed to apparel warehousing and store replenishment proposals and studied the feasibility of autonomous retail delivery.
- **Field operations.** I investigated navigation friction, SKU placement and stock counts during warehouse launches. These observations shape the constraints I test in financial models.
- **Commercial research.** I worked on consumer goods analysis and a business support assistant. My public examples cover segment selection, evidence review, opportunity prioritization and KPI definitions.

> The interactive models are independent reconstructions with fictional inputs. They contain no client records, internal documents, commercial quotes or claims of realized savings.

## The Coffee Notebook　·　Commercial analytics

**Sales rose by ¥13,530. Why did contribution fall by ¥26?** In the final four weeks of this simulated case, volume added ¥12,671. A shift in sales mix and deeper discounts together cost ¥14,035. Other cost and fee effects offset most of the remaining gap.

[**Explore the interactive dashboard →**](https://zhangyimeng438.github.io/zhangyimeng438/)

| Decision | Analysis |
| :--- | :--- |
| [01　Where did growth come from?](https://zhangyimeng438.github.io/zhangyimeng438/#sales) | Compare 12 stores across 104 weeks. Reconcile six profit drivers and drill into city, store, channel and product. |
| [02　Should we reduce coupons?](https://zhangyimeng438.github.io/zhangyimeng438/#scenario) | Stress-test 49 scenarios against break-even volume loss, including delivery commission and setup costs. |
| [03　Should we match a competitor?](https://zhangyimeng438.github.io/zhangyimeng438/#prices) | Track six brands over 26 weeks. Separate list prices from promotions and normalize by serving size. |
| [04　Should we scale a pickup experiment?](https://zhangyimeng438.github.io/zhangyimeng438/#voices) | Evaluate 4,800 randomized customers. Compare 28-day repeat purchase with contribution after intervention costs. |
| [05　What evidence supports a decision?](https://zhangyimeng438.github.io/zhangyimeng438/#research) | Route questions to sales, trial and menu calculations. Inspect source records and assumptions. |

### A decision I would hold back

The simulated notification test lifted repeat purchase by **4.89 percentage points** (95% CI 2.18 to 7.60). Net contribution increased by an estimated **¥0.39 per assigned customer**, with a 95% interval from **−¥0.07 to ¥0.85**. I would test a lower-cost notification before committing to a rollout.

> Independent portfolio case. All observations are synthetic. My workplace data, systems and documents remain private.

<details>
<summary><b>Reproduce the analysis and audit the results</b></summary>

[Download the files](https://github.com/zhangyimeng438/zhangyimeng438/archive/refs/heads/main.zip), extract the folder and open <code>index.html</code>. The dashboard runs offline. Export filtered records from each quantitative view.

- <code>model.js</code> generates 18,720 weekly store × channel × drink rows with a fixed seed. The scenario includes higher delivery discounts, channel shifts and an oat cost shock. Weeks run from January 1, 2024 through December 28, 2025.
- Contribution excludes fixed overhead. The bridge applies volume, mix, list price, discount, cost and fee changes sequentially. It reconciles an accounting change without identifying causal effects.
- <code>node checks.cjs</code> checks 736 segment reconciliations across four end dates, four window lengths and two comparison methods.
- The customer experiment, 780 menu observations and 18 qualitative records are separate synthetic samples. The trial uses customer-level randomization, full follow-up and unpooled normal intervals. Store cuts are exploratory.

</details>

<details>
<summary><b>Research desk and optional AI synthesis</b></summary>

The browser uses deterministic routing, calculations and keyword retrieval. For optional language-model synthesis of the 18 review and menu records, run these commands in the extracted folder with Python 3. The second command requires a running local Ollama instance and an installed model.

<pre>python3 agent.py "smaller oat latte"
python3 agent.py "smaller oat latte" --model MODEL_NAME</pre>

The script checks citation IDs against retrieved records. Inspect the quoted evidence to verify factual support. The model has no access to workplace data.

</details>
