# SignalDesk | triage brief

**Draft for human review • Historical demonstration • snapshot 2026-12-16**

**Source:** [n8n public repository](https://github.com/n8n-io/n8n/issues). This deliberately curated sample is not a complete reporting week.

| Eligible issue IDs | Recurring themes | In themes | Unclustered |
|---:|---:|---:|---:|
| 16 | 4 | 9 | 7 |

## Review queue

### Google Sheets operations hang without an error
**3 issue reports** · Integrations

- [#34807](https://github.com/n8n-io/n8n/issues/34807) — Operaciones Google Sheets de append quedan colgado sin mostrar un fallo
- [#34814](https://github.com/n8n-io/n8n/issues/34814) — Google Sheets Get Row or Append execution hangs with no error shown
- [#34815](https://github.com/n8n-io/n8n/issues/34815) — Google Sheets Appendix workflow hangs on append without reporting a failure

**Suggested investigation:** Try Append Row and Get Row separately; capture where the execution stalls.

### Date parsing uses the server time zone
**2 issue reports** · Date & Time

- [#46989](https://github.com/n8n-io/n8n/issues/46989) — Workflow date is read using the server timezone instead of the configured zone
- [#47634](https://github.com/n8n-io/n8n/issues/47634) — Date & Time reads offset-free input in server timezone

**Suggested investigation:** Compare a zone-less date and a date with explicit offset in server and workflow environments.

### Sticky-note colour controls
**2 issue reports** · Workflow editor

- [#11426](https://github.com/n8n-io/n8n/issues/11426) — Sticky note color picker stays light in dark mode
- [#29899](https://github.com/n8n-io/n8n/issues/29899) — Cannot change sticky note color on a local Windows install

**Suggested investigation:** Compare desktop and dark-mode behaviour; keep theme issues separate if the symptoms differ.

### Sticky-note editing is blocked
**2 issue reports** · Workflow editor

- [#18226](https://github.com/n8n-io/n8n/issues/18226) — Sticky note edit dialog dismisses immediately
- [#18265](https://github.com/n8n-io/n8n/issues/18265) — Unable to edit an existing sticky note

**Suggested investigation:** Reproduce the open-and-edit interaction before changing the editor. Check edit versus display mode.

## Do not auto-merge

- [#18293](https://github.com/n8n-io/n8n/issues/18293) — Confusing double-click behaviour on sticky notes
- [#18855](https://github.com/n8n-io/n8n/issues/18855) — Markdown checklist inside a sticky note displays entries twice
- [#20372](https://github.com/n8n-io/n8n/issues/20372) — In Google Sheets, Append Row sends values to the first tab when two inputs connect
- [#25580](https://github.com/n8n-io/n8n/issues/25580) — Google Sheets Append Row puts data into columns unexpectedly
- [#32869](https://github.com/n8n-io/n8n/issues/32869) — Google Sheets Append Row hits a project write quota
- [#42088](https://github.com/n8n-io/n8n/issues/42088) — A date-only range check loses a day outside UTC
- [#47759](https://github.com/n8n-io/n8n/issues/47759) — Data table import carries the timezone from the previous run

Snapshot canonical JSON SHA-256: `6d3417a6b141cb5b47cac8718570b4bed3360ffae2c648b087349a6d31cad08c`.

- Counts are unique GitHub issue IDs, not users, impact estimates, or confirmed root causes.
- Curated historical sample, not a complete week or representative estimate.
- No issues have been updated or created.
