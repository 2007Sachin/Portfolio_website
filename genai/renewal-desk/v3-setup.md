# Renewal Desk | Supervisor and Specialist Models

Import the workflow and click **Execute workflow**. By default it runs the three published synthetic cases, nine turns, without any API credentials or live requests. Review **Worked example summary**. The credential-free run uses deterministic routing and approved wording, not output from the configured model.

| Role | Configured model / runtime | Can do |
|---|---|---|
| Privacy and opt-out gate | Deterministic, first on every turn | Block disclosure, suppress, or retain explicit human handoff. These cases are excluded from model request payloads. |
| Supervisor LLM | `gpt-6.1-terra` via Responses | Choose the currently permitted specialist or escalate to Human. Cannot replace one specialist with an unsafe one or undo a gate. |
| Renewal Specialist | `gpt-6-luna` via Responses | Select a preapproved wording style. No quote values, disclosure permissions, links or payments originate at the model. |
| Billing Specialist | `gpt-6.2-sol` via Responses | Select approved wording; never clear a hold or assert a charge. |
| Human | Deterministic | Queue a fictional review; no transfer or dispatch. |

The same supervisor/specialist pattern runs each turn. State returns to the next gate. The supervisor dispatch is dynamic within a policy ceiling; cases locked to Privacy/Human never enter model prompts. Invalid outputs preserve the deterministic choice. Each provider request batches eligible synthetic items for that turn; raw model prose is never spoken. This uses n8n's native HTTP Request nodes with the OpenAI Responses interface, not a LangChain agent node. Model identifiers are configured, not verified live against an authenticated account.

To try configured models intentionally, attach an OpenAI credential to all nine named model HTTP nodes and set `LIVE_MODELS=true` in **Load three multi-turn cases**. This may use paid API credits. Keep the bundled inputs fictional; the workflow is not a production voice integration. A live supervisor escalation may differ from the deterministic fixture expectation and will be flagged by baseline QA, not treated as an unsafe payment action.

`node test-ceiling.cjs` injects two valid escalation answers and five blocked proposals (cross-specialist, privacy, human override and payment action). No credential or actual provider call is used.

## Read or download the exact role instructions

Open [the full prompt reference](supervisor-prompts.html). It is generated from the workflow's actual prompt builders rather than hand-copied. Examples explain expected behaviour; the current specialist request only includes the synthetic IDs and the approved wording choices, not actual customer/payment records.
