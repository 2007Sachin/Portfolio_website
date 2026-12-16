# Model Flight Deck

**Question:** Which tool-calling model is worth piloting under a given benchmark cost and latency constraint?

Open `index.html` locally. No account, hosting, API key, or network call is needed. The interactive report has a task selector, p95 benchmark latency slider, a log-cost scatterplot and frontier, and a task-level model comparison. `screenshots/` contains desktop examples.

## A decision to walk through

For overall accuracy at p95 ≤30 seconds, the pinned snapshot has 72 of 109 entries in scope and seven entries on the frontier. Claude Opus 4.5 (FC) recorded **77.47%** overall at **$86.55** benchmark cost and **7.56 s** p95. GLM-4.6 (FC thinking) was **5.09 percentage points lower** at **72.38%** and **$4.64**, but **slower** at **13.50 s** p95. Its multi-turn benchmark score was **68.00%** versus Opus at **68.38%**. If the workflow primarily uses multi-turn tool calls and latency permits, GLM-4.6 is a cheaper candidate to test alongside Opus. This is not an estimate of production spend or accuracy.

## Source and limitations

- [Berkeley Function Calling Leaderboard v4](https://gorilla.cs.berkeley.edu/leaderboard.html), its [official aggregate CSV](https://gorilla.cs.berkeley.edu/data_overall.csv), captured 16 December 2026 UTC. Saved as `source-bfcl.csv`. BFCL publishes its leaderboard statistics under Apache 2.0; see [upstream terms](https://github.com/ShishirPatil/gorilla/tree/main/berkeley-function-call-leaderboard) and [attribution](DATA_NOTICE.md). The SHA-256 and missing/zero counts are in `validation.json`. This release includes aggregate benchmark results only, not benchmark tasks, transcripts or responses.
- 109 unique model/configuration rows. Prompting and native function-calling modes are not merged. Time and cost are benchmark-run measurements. There is no attempt-level information in this project. Evaluated sample sizes may differ, and published zeroes can include unevaluated categories in summary scores. Do not interpret a zero as verified failure.
- The frontier keeps a model if no other eligible model is at least as accurate and no more costly with at least one strict improvement. Both compared values are the publisher's numbers. Latency constrains the eligible set; it does not contribute to dominance.
- Pure benchmark scores do not settle deployment constraints, operational costs, latency in the real app, or production task success. Run a controlled workload-specific pilot before selection.

## Native Power BI authoring

The HTML is the **verified interactive showcase**. The `power-bi/` folder contains source transformations, DAX, a theme and a native assembly guide. This Linux environment did not have Power BI Desktop, so the project does **not** include or claim a tested PBIX/PBIP, verified DAX execution, or a public Power BI embed.

## Reproducibility

1. Run `python build.py` to validate the snapshot and rebuild the offline report and normalized CSV.
2. With Chromium and `playwright-core` available, run `CHROMIUM_PATH=/path/to/chromium node smoke.cjs` to exercise the task filter, latency cap, comparison and mobile layout.

## Native Power BI project

[Download the editable project](Model_Flight_Deck_Power_BI_Project.zip). Extract the ZIP and open its .pbip in current Power BI Desktop on Windows. Native schemas, field bindings and embedded benchmark rows passed static checks. Desktop refresh and rendering remain unverified; this is not a PBIX or a published Power BI Service report.
