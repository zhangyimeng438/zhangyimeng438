![Yimeng Zhang · Business and Data Analytics](https://raw.githubusercontent.com/zhangyimeng438/zhangyimeng438/main/banner.svg)

### Hi, I’m Yimeng ♡

I work in **business and data analytics**. I build market research agents, organize information in multidimensional tables and design AI dashboards. My favorite questions start with a surprise in the numbers.

## ☕ The Coffee Notebook

**How can a café sell more cups and earn less revenue?** In my fictional café, weekly sales rose from 450 to 462 cups, yet revenue fell by ¥126. The lower-priced Americano accounted for a larger share of sales. I built four connected tools to explore the numbers and decide what to test next.

[**♡ Open my interactive portfolio →**](https://zhangyimeng438.github.io/zhangyimeng438/)

| Project | What you can explore |
| :--- | :--- |
| [🌷 Market research agent](https://zhangyimeng438.github.io/zhangyimeng438/#research) | Search customer comments and menus for evidence of demand for a smaller latte. Trace findings back to individual records. |
| [🍓 Competitor price monitor](https://zhangyimeng438.github.io/zhangyimeng438/#prices) | Compare three brands by price per 100 ml, exclude coupons and adjust price-drop alerts. |
| [🎀 Sales dashboard](https://zhangyimeng438.github.io/zhangyimeng438/#sales) | Filter four weeks of sales by product and channel. Separate the effects of volume and product mix on revenue. |
| [💌 Consumer insights report](https://zhangyimeng438.github.io/zhangyimeng438/#voices) | Compare in-store and pickup reviews, inspect low ratings and design a follow-up experiment. |

> All examples use synthetic data created for this portfolio. My workplace projects remain private.

<details>
<summary><b>Behind the numbers · data and methods</b></summary>

The [portfolio source](https://github.com/zhangyimeng438/zhangyimeng438/blob/main/index.html) contains 16 weekly sales records, six menu comparisons and 12 fictional reviews. Download the [project ZIP](https://github.com/zhangyimeng438/zhangyimeng438/archive/refs/heads/main.zip), extract it and open <code>index.html</code> to explore offline.

- **Revenue bridge.** Twelve extra cups at the prior average add ¥227.04. A shift toward Americanos subtracts ¥353.04 at current volume. Unit prices are fixed. The net change is −¥126.
- **Competitive pricing.** Compare equal volumes and check promotion terms. Two menu snapshots cannot reveal a long-term trend.
- **Customer feedback.** Three of six pickup reviews mention delays and rate the experience two stars or lower. This suggests a pickup timing experiment. The sample is too small to estimate churn.

</details>

<details>
<summary><b>Local AI</b></summary>

The browser demo uses keyword retrieval and explicit evidence rules. For optional AI synthesis, run the following from the extracted project folder with Python 3 and a running local Ollama instance. Replace MODEL_NAME with an installed model.

<pre>python3 agent.py "smaller oat latte"
python3 agent.py "smaller oat latte" --model MODEL_NAME</pre>

The first command retrieves up to six records from <code>evidence.json</code>. The second asks the local model to draft findings, a limitation and a test. The script checks citation IDs against retrieved records. Review the source text to verify each claim.

</details>
