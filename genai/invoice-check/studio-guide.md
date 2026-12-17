# Invoice Check Studio

Two workflow files:

- **Invoice_Check_Studio_n8n.json:** Manual run with fictional CSVs. Import into n8n and select **Execute workflow**. The final **Export the audit CSV** node shows the review queue and a CSV in its Binary output. The sample records unresolved exceptions as pending human review. It does not impersonate a reviewer.
- **Invoice_Check_Studio_Private_Review_n8n.json:** Three-file upload and a human decision form. Import into a private-network n8n instance or one behind an authenticated reverse proxy that protects **both** the initial upload and every waiting/review URL. Set your own HTTP Basic Auth credential at **Private CSV upload**. Test with the fictional files first. It waits at **Wait for reviewer decision** when it finds exceptions. The reviewer can request supporting evidence, return for correction, or keep the batch on hold, optionally with a note. Only then does the review CSV download. A run with no exception skips the review question, but still does not approve payment.

The private workflow has 31 processing nodes, including the two form stages and explicit input-error route. Its five colored notes separate the stages. Neither workflow requires a paid integration to run with the local model turned off, and neither sends supplier messages, changes a finance system, or pays an invoice.

## Optional local LLM

The default is **off**, including on hosted n8n. Enable it in **Read inputs and settings** only on a secured self-hosted setup with an OpenAI-compatible model server on the **same host/network namespace**. Configure `model` and `url`; the workflow only accepts a loopback URL such as `http://127.0.0.1:11434/v1/chat/completions` for an Ollama instance with a model already installed, or the preconfigured test port `18141` for a local Qwen adapter. If n8n runs in a container, its loopback is inside that container. Do not point a hosted n8n instance at your laptop's loopback. The default rule-based review questions still work.

The workflow sends only anonymous exception codes and allowed question categories for up to three cases to the model. No supplier name, invoice ID, price, CSV text, or reviewer note goes into the prompt. A valid model response chooses one allowed category; the workflow generates the actual question from an approved list. A bad or unavailable response falls back to rules. The model cannot set an exception, change a number, confirm a payment, or submit the review form.

## Inputs and privacy

Use the same [required CSV columns](setup.md) as the starter. Include the prior invoice rows allocated to the same purchase orders if you want cumulative quantities checked. Do not publish this form directly on the public internet. In testing, n8n’s Basic Auth rejected an unauthenticated initial upload, but the separate resume URL did not enforce the same login. Treat that URL as sensitive and require network- or proxy-level authentication for every upload, waiting, status, and resume route, with no way to bypass the proxy. Use HTTPS and conservative upload limits and retention settings. While an execution is waiting for review, n8n can store its state on your instance. Only upload data you are allowed to process there.

[Official n8n form documentation](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.form/) · [Ollama OpenAI compatibility](https://docs.ollama.com/api/openai-compatibility)
