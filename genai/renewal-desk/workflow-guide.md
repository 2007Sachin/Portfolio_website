# Insurance Renewal Calls | n8n simulation

Import `Insurance_Renewal_Calls_n8n.json`, open it, then click **Execute workflow**. Open **Batch QA summary → JSON** to see twelve synthetic outcomes. No credentials, external nodes, calls, messages, real links, payments, or policy updates are involved.

**Flow:** manual trigger → synthetic transcripts → input minimization → native IF for opt-out → stop or evaluate policy → append decisions → route by human-review need → simulate a queue task or link/suppression/no action → append outcomes → event trace → result checks → batch summary. The default runnable workflow is a mixed batch; preserve both paths through each append when replacing fixtures. Transcript is context only, not automatically transcribed or interpreted. Verification, intent, payment state and approved facts are synthetic upstream inputs. Final reports contain no transcript.

**Late-stage payment failure:** stop automation, ask the caller not to pay again before review, and create a human task. A confirmed payment is not a confirmed renewal or coverage. The sample link action records an intent only and contains no URL. A request to stop reminders overrides the payment/identity flow; no new link or contact is attempted. No claim guarantee or insurance advice is provided.

`scenarios.json` includes expected outcomes; `sample-report.json` is generated from the embedded workflow logic. `node build.cjs && node expand.cjs` regenerates the workflow and fixtures using only built-in Node modules. The QA evaluates deterministic routing, not real conversion, voice accuracy, successful claims, payments, or channel-level opt-out persistence.
