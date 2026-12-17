# Renewal Desk | Native specialist lanes

Import `Renewal_Desk_Multi_Agent_n8n.json`. Each turn has a Router node, four separately named n8n Code nodes for Privacy and Consent, Renewal, Billing and Human, a native four-input Merge, and a state return to the next turn. Router assigns a specialist based on state and synthetic signals, not scenario ID. Every lane sees the small local fixture envelope; a specialist acts only on its assignments. Empty lanes emit an explicit empty marker to keep Merge barrier semantics; the Return node discards those markers and rejects anything other than exactly one result per scenario. The final native IF separates the human review queue branch.

This is a bounded three-round native graph, not a reusable runtime loop or live voice workflow. Agents are deterministic role functions, not model calls; only approved sample facts can be used. No external services or live actions are connected.

Replay with local n8n: `n8n import:workflow --input=Renewal_Desk_Multi_Agent_n8n.json` then `n8n execute --id=RenewalDeskBranch --rawOutput`. Use an isolated local instance for a clean replay. In the editor, run the manual trigger and inspect **Worked example summary**. `orchestration-results.json` captures actual per-specialist assignment IDs when the native replay passes.
