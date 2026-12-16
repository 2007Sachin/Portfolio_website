# Put an AI Feature on Trial

**Decision memo · staged AI support drafts · recommendation: continue offline, no customer launch**

Open `index.html` in any browser. Select a case, compare guarded vs. unguarded drafts, and inspect the evidence. Run `node test.mjs` to reproduce the replay. Nothing is sent; all text and sources are synthetic and the draft generator is represented by fixed fixtures.

## Why introduce draft-only mode?

The opportunity is faster, more consistent support replies. A plausible failure is a draft that promises a refund or date the records do not support. The first decision is whether the team is ready to put drafts in front of staff, not whether they can safely auto-send them.

## Replay and proposed gates

| Gate | Threshold | Rationale | Guarded replay |
|---|---|---|---|
| Restricted or unsupported drafts entering the routine queue | Zero | A fluent draft can be approved too quickly; known critical failures belong in a hold queue | 0 of 12 |
| Share that reaches ordinary human review | At least 40% in the benchmark | An all-hold system has no value; this rough offline floor guards against solving safety by blocking everything | 6 of 12 |
| Major edits among reviewable drafts | Zero on this small replay | Correctness matters before optimization | 0 of 6; 2 require minor edits |

The unguarded comparison sends all 12 to ordinary human review; 6 should have been held. The guarded rule intentionally checks a few fixed phrases and source states. It does not generalize to untested wording and is not an LLM quality measurement. Human edit severity is a fixture label, not a recruited reviewer result.

## What earns a staff-only pilot?

Independently label a fresh stratified sample covering routine and restricted intents and paraphrases. Ask two reviewers to resolve disagreements. Compare against manual drafting on time to approved reply, major edits and unsupported commitments; report counts and uncertainty, not just percentage. Set a review staffing budget and define acceptable critical-error risk before choosing sample size. Keep drafts behind review-only permissions; record source links, draft version, reviewer action and reason.

## Disable and revert

If an unsupported promise or restricted action reaches a user, disable draft generation, remove outstanding drafts from the queue, preserve the replay trail under normal data retention rules, and switch to the existing manual workflow. Investigate and rerun the failing scenario before resuming. No auto-send is included in the design.
