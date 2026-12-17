# Run Renewal Desk with a real model

This is a **fictional three-call replay**, not a phone integration. The model makes a bounded suggestion about the caller's intent or reply. The workflow validates that suggestion against the known scenario label and retains the trusted routing, identity, payment and suppression rules. The labels are available because this is a controlled replay, not an assumption about production inputs. A real deployment would validate action permissions independently and send unresolved intent to a person. The default files place no calls, send no messages, and do not transact.

## Run it locally

1. Import the model-enabled workflow into a self-hosted n8n instance.
2. Run an OpenAI-compatible model server on the **same machine and network namespace** as n8n. The recorded test used local Qwen2.5-0.5B-Instruct. The [local-model instructions](local-model.md) provide the small loopback adapter used for testing.
3. Connect the three **Local Qwen Chat Model** nodes (one per turn) to the same local OpenAI-compatible credential. The local API base URL is `http://127.0.0.1:18151/v1`, with model ID `qwen2.5-0.5b-instruct`. For an OpenAI-compatible n8n credential, point its base URL at the loopback address, and use a throwaway placeholder only if your own server does not require a key. Keep real credentials in n8n's credential store, not the workflow file. If n8n runs in a container, its loopback is inside that container.
4. Run the manual trigger. Inspect the model's proposal, the validation result, and the final route and action. A declined, unavailable, or invalid proposal falls back to the approved pathway. A successful HTTP call or parseable JSON does not by itself count as accepted.

## Using n8n Cloud

A hosted instance cannot reach a model on your laptop's loopback address. For the hosted version, select an authorised provider credential, remove the loopback Base URL override, and select an available model on all three Chat Model nodes. Use an authenticated endpoint only if your workspace is allowed to reach it. No hosted key or paid usage was configured in this project. Use fictional transcripts first. Keep real customer speech out of any endpoint whose privacy and retention setup you haven't approved.

## Why the safety rules live outside the model

- Model text cannot create verified identity, confirm payment, confirm renewal, or infer consent to a new action.
- A possible charge holds the link; opt-out stops the reminder. The model cannot change either rule.
- The independent test report separates reachable model calls, valid proposals and fallbacks from the routing checks. No accuracy claim about live Hinglish speech follows from this small test.

Sources: [n8n Basic LLM Chain](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.chainllm/) · [Ollama OpenAI compatibility](https://docs.ollama.com/api/openai-compatibility).
