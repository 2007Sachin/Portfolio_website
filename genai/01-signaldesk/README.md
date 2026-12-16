# SignalDesk

**From noisy issue reports to an evidence-backed review queue.**  
n8n automation · Review-first AI · Product operations

## Why it exists

Product teams can see the same symptom described in different words, including across languages. A keyword report can mislead in both directions: it may split genuine recurring feedback or lump together unrelated bugs from the same feature. SignalDesk proposes a short queue of **themes to investigate**, keeps the original issue links visible, and leaves final triage with a person.

## Try it in 60 seconds

1. Open **[index.html](index.html)** locally and choose a theme. View its evidence and mark it reviewed. The review state is just a demo and clears on refresh.
2. Open the **[sample triage brief](WEEKLY_BRIEF.md)** for the text output.
3. In n8n, import **`SignalDesk.n8n.json`** into a fresh or private workspace, choose **Execute workflow**, then open **Human review queue → Output → JSON**. No credentials, GitHub POST, or activation needed.

| Input | Processing | Output |
|---|---|---|
| 16 paraphrased issue reports from the public n8n project | Validate source + exclude sensitive-looking fields + deduplicate imported rows by issue ID + apply visible topic/symptom rules | 4 recurring themes, 9 grouped reports, 7 left to triage individually |

A Spanish and two English reports describe a Sheets operation hanging without an error. A Sheets quota error is separate. Nine grouped issue reports do not mean nine distinct people or nine verified occurrences. Two titles can describe different root causes even when grouped as one theme. Counts indicate volume **within this curated fixture**, not product impact or global priority.

## Optional weekly intake

**`SignalDesk-weekly-read-only.n8n.json`** reads recent public n8n issues from GitHub Search and produces the same review output. Manual execution works without credentials, subject to GitHub limits. The workflow is inactive on import; it contains a Monday 09:00 UTC trigger for an owner who chooses to enable it. It stops on truncated or incomplete results instead of presenting partial counts. GitHub search can lag, raw API responses are not a deliverable, and the workflow only retains the four review fields in its output. The workflow is configured not to save execution data.

In the actual recent-intake smoke test, 65 titles arrived, two were withheld by the prefilter, and just two of the 63 eligible titles fit one recurrent theme. The other 61 remained for human triage. The historical demo is deliberately richer in known examples; the live check makes the limits of the four-rule baseline visible.

## Optional GenAI branch

**`SignalDesk-optional-Ollama.n8n.json`** offers a short follow-up suggestion from a local Ollama model. The benchmark uses rules, and model text is a separate field labelled unverified; it cannot change an issue ID, source URL, cluster, count, or review status. Only known aggregate titles, areas, and counts reach the model. The data is not sent to a hosted model. The workflow stops at a review payload and has no send or publishing node.

To run that branch, start a trusted local Ollama server on the same host, make `qwen2.5:1.5b` available, then import and execute the optional workflow. The expected URL is `http://127.0.0.1:11434/api/generate`. An unavailable model or out-of-bounds output falls back to the rules-only evidence. Do not expose Ollama publicly. If n8n and Ollama run in separate containers, the default loopback intentionally does not cross the container boundary.

**Verified CPU alternative:** `SignalDesk-local-Qwen-verified.n8n.json` uses the supplied local `src/local-gguf-bridge.mjs` instead of Ollama. Install [node-llama-cpp](https://github.com/withcatai/node-llama-cpp) (tested 3.22.4), download the official [Qwen2.5-0.5B-Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF) `qwen2.5-0.5b-instruct-q4_k_m.gguf`, then run:

```sh
SIGNAL_GGUF_PATH=/path/to/qwen2.5-0.5b-instruct-q4_k_m.gguf node src/local-gguf-bridge.mjs
```

Import the verified CPU workflow and execute while the bridge is available on the same host. This makes no hosted inference calls or external writes. No model weights are bundled.

**What actually happened:** With Qwen on CPU, the real n8n workflow produced one draft suggestion about investigating the sticky-note editing blocker, with no changes to the evidence or counts. SmolLM2 only repeated a theme title, so the echo guard discarded the text and retained the rules brief. The Ollama-specific configuration itself was checked against a mock and an unavailable endpoint, not a live Ollama daemon. [Sanitized verification results](data/verification.json) are from the private smoke run; the public paraphrase fixture reproduces the same benchmark counts. This is a smoke test, not proof of model usefulness or accuracy.

## Evidence and QA

- **Source and scope:** [n8n's public issues](https://github.com/n8n-io/n8n/issues). The 16 distinct issue IDs were checked on the [GitHub Issues REST API](https://docs.github.com/en/rest/issues/issues), then frozen in `data/pinned-issues.json` on 16 December 2026. This public copy uses original paraphrases of the issue titles and retains their numbers, dates, and source links. Those paraphrases are test fixtures, not quotes. No issue bodies, comments, usernames, private repos, or model credentials are included.
- **Pair checks:** Six related and ten unrelated pairs, including same-node hard negatives, agreed with the manually defined expectations. This is an author-curated regression suite, **not** a held-out model benchmark or a precision/recall estimate. Broader input will need independently reviewed examples and more robust multilingual handling.
- **Runtime and browser:** n8n 2.50.14 imported and executed the pinned, weekly, and local-model configurations. The default flow reproduced the pinned report; the optional live read-only intake also reached the review node. Chromium at desktop and 390 px mobile verified filters, source link destinations, local review/reset and viewport fit. Seven automated tests passed.
- **Safety controls:** Exact allowlisted repo and URL patterns, no writes to external systems, and tests for repeated input and sensitive-looking data. The title filter is a conservative prefilter, not a comprehensive privacy system.
- **Rebuild:** Node 20+; from this directory run `node src/make.cjs` and `node --test src/qa.test.cjs`. The default workflow, Markdown, and demo use the same core. The demo HTML has no network dependency until a human follows a source link.
- **What I'd measure next:** On a new independently labelled tranche, measure false merges and reviewer time versus manual triage. Keep high-impact one-off issues eligible for investigation rather than ranking solely by report count. No savings or impact are claimed from this prototype.
