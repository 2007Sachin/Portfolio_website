# The Call That Needs a Human

Product case • delivery rescheduling • interactive voice-policy sandbox

**Decision:** Let an agent amend a mock booking only after an available, exact slot has been explicitly confirmed. A correction invalidates previous approval; after two unsuccessful clarifications or on request, hand off.

## See the work

Open `index.html` in any browser; no installation, keys, or network. Choose a call and compare the two rule sets. The mock booking only changes if the final action is APPLY. Run `node test.mjs` to independently replay all synthetic scenarios.

## Why this is a product problem

“Friday” may be obvious to a person and ambiguous to a machine, and “yes” can refer to a proposal the customer just interrupted. Goal: complete an authorized change without causing more incorrect bookings or making callers repeat themselves unnecessarily.

## What was measured

- 10 authored scenarios, including clear confirmation, interruption, one code-switch with read-back and one with an ambiguous relative date, unavailable slots, stale consent, and specialist escalation.
- Guarded engine: 10/10 expected decisions, zero wrong mock booking changes.
- Deliberately simple comparison rule: 6/10 expected decisions, three wrong mock booking changes. It trusts any confirmed exact slot and only transfers on an explicit request.
- Neither flow produced an unnecessary handoff on this authored set.

These are deterministic checks against labels authored with the policy. They are **not** an estimate of real voice quality, caller behavior, or improvement over a production system. No audio or speech recognition was tested.

## Next test and operating rules

Record consented scripted audio with varied accents and noisy conditions in a controlled test, then test with de-identified, independently labelled samples if available and authorized. Evaluate speech recognition, interpretation and mock writes separately. Track wrong booking changes per attempted reschedule, correct changes, unnecessary transfers, and caller effort. Keep all writes mocked until independently labelled testing and an explicitly approved limited pilot. Carry the reason for handoff and last confirmed facts, not a speculative summary.
