# Model Flight Deck — native Power BI Project

1. Extract this folder to a short local Windows path such as `C:\Reports\FlightDeck`. Keep the `.pbip` file and two sibling folders together.
2. In a recent Microsoft Power BI Desktop release with Power BI Project / Enhanced Report Format support, open **Model Flight Deck.pbip**.
3. Select **Home → Refresh** to populate the browser-independent semantic model on first open. The aggregate data snapshot is embedded in Power Query; no CSV path, account, privacy credentials, or internet fetch is needed to refresh it.
4. The two editable native report pages are **Choose a model** and **See where it breaks**. Check that the report shows the cost-vs-accuracy scatterplot, frontier table and selectors, and the editable model-by-task matrix. Use Power BI Desktop’s native export/save option if you specifically need a single-file format.

**Data:** Berkeley Function Calling Leaderboard v4, aggregate CSV captured 16 December 2026 UTC. 109 unique model configurations; 72 meet the 30-second p95 cap and 7 are on the overall cost–accuracy frontier. Cost is benchmark run cost, not an estimate of API charges or production spend. An observed zero can reflect unevaluated benchmark categories. Source: https://gorilla.cs.berkeley.edu/leaderboard.html.

**Validation:** Microsoft JSON Schema validation for project/report metadata, all query field references checked against TMDL, embedded data decoded and reconciled against its reference CSV. Power BI Desktop is unavailable in the build environment, so native opening, refresh, DAX execution, and rendering still need the first Windows check. This package contains an editable .pbip project and is not a .pbix, screenshot, or HTML dashboard.

**Optional authoring tools:** `build_native.py` is reproducible when the folder lives beside the original project’s `models.csv` and `power-bi/` folder; `validate_native.py` downloads official validation schemas, but running it is not required to open the project.
