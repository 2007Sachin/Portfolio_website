# Where the AI Router Gets It Wrong

**Product decision:** Can we send ambiguous support requests to a reviewer without asking them to triage every request?

Open `index.html` to see the case study and decision, or run the PostgreSQL analysis below. The prototype only classifies intents; it cannot access accounts or take actions.

## Findings

| Held-out test result | Count | Rate |
|---|---:|---:|
| Baseline correct | 2,717 / 3,072 | 88.44% |
| Sent to review | 573 / 3,072 | 18.65% |
| Mistakes flagged for review | 257 / 355 | 72.39% |
| Correct among cases left for automated routing | 2,401 / 2,499 | 96.08% |

A validation-only rule flags requests whose highest two model scores differ by less than **0.24**. It used 19.6% of the validation review budget. The original benchmark test split was evaluated once against that frozen threshold. The margin ranks uncertainty; it is not a calibrated probability. “Flagged” means eligible for review, not necessarily corrected.

The biggest individual mistake was routing an identity-verification request to an explanation of why identity verification is required (8 examples; 5 flagged). **Recommendation:** run draft-only routing first, monitor per-intent errors, and keep identity-related routes in the human queue pending a separate evaluation. That additional safeguard has **not** been tested here; 98 misroutes passed the reported policy.

## Run it

Node 20+, npm; Python 3.11+ and curl only if regenerating model predictions. Committed prediction rows omit utterances. The SQL runs in PGlite, an embedded PostgreSQL distribution, with no database account or data upload:

```sh
npm ci
npm test
npm run report
python scripts/visualize.py
```

Optional end-to-end model run:

```sh
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python scripts/predict.py
npm test
npm run report
python scripts/visualize.py
```

The prediction script downloads two CSVs using a pinned [PolyAI repository commit](https://github.com/PolyAI-LDN/task-specific-datasets/tree/57ec275d8078af65b7731c2a98be812d844a6d6b/banking_data), verifies published data-file SHA-256 values, and does not store the source utterances. It splits the public train data 80/20 stratified by intent (seed 77). Case-folded whitespace-normalized exact duplicate utterances are removed from validation and test relative to earlier splits and within each split. This excludes 1 validation row and 8 test rows. The model is fit on 8,002 training rows. Near-duplicates and benchmark representativeness have not been evaluated.

## Artifacts

- `sql/01_schema.sql`: checked schema, one prediction per row.
- `sql/02_policy.sql`: budgeted threshold selection, test operating point, and directional confusion pairs.
- `scripts/report.mjs`: runs the SQL and independently checks the calculations against JavaScript.
- `results/predictions.csv`: actual held-out and validation model outputs, without query text.
- `results/metrics.json`: SQL-derived metrics, validation trade-off curve, and observed confusion pairs.
- `results/source.json`: pinned provenance and sample counts.
- `index.html`: shareable, offline case study.

**Data credit:** PolyAI, BANKING77; Casanueva et al., [Efficient Intent Detection with Dual Sentence Encoders](https://aclanthology.org/2020.nlp4convai-1.5/), 2020. [Dataset and license details](https://huggingface.co/datasets/PolyAI/banking77); [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Labels are retained in derived prediction data; the routing model and review analysis are new. This is a TF-IDF + logistic regression baseline, not an LLM and not production evidence.
