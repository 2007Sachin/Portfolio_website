# Can I trust that citation?
## Product teardown · NotebookLM (currently branded Gemini Notebook)

A trustworthy answer makes it quick to check not merely **which source was cited**, but **what that source actually supports**.

**Setup.** 16 Dec 2026, desktop web, one private notebook, two fictional documents, one live answer. No personal or organizational source data. [Official citation documentation](https://support.google.com/gemininotebook/answer/16179559). This public case study describes the observations in original wording. It does not redistribute third-party interface captures or private notebook links.

| Step | Observed | Assessment |
|---|---|---|
| 1 · Import two conflicting sources | Both copied-text sources appeared in the Sources pane and could be selected. | Healthy; source titles visible on hover or selection. |
| 2 · Ask for the current decision | Answer correctly reported February 12, 2027, 350 participants, and budget not yet approved. It explicitly identified the earlier plan as superseded. | Healthy in this run; no inaccurate answer observed. |
| 3 · Inspect the old citation | Two numbered chips appear on the compound launch-date claim, one supporting the current date and one supporting the previous date. Opening the second shows the previous plan. | Traceable, but the inline number doesn't tell the reader which part of the sentence it supports. The older source explained history, not the current date. |
| 4 · Inspect the current citation | Opening the first chip surfaces the signed update. | Reader can verify the date and status. The signed update explicitly superseded the early plan. |

**Finding.** Prioritize labels on claims with contradictory source values. Keep the citation mechanism; add separate text labels for current and superseded evidence, each opening the excerpt it supports. Show the document date and status next to the value. If the sources don't establish precedence, use **Conflicting sources — needs review**, rather than choosing the most recent automatically. The supplied test material explicitly establishes precedence; this concept is not an automated source-authority classifier.

**Accessibility.** The accessibility snapshot exposed source titles on the existing numbered buttons. It did not expose their specific current/superseded roles as part of their button names. In the concept, use visible text for both roles and native keyboard controls. Full assistive-technology operation and mobile behavior of NotebookLM were not tested.

**Concept.** Open [Evidence Lens](index.html) locally. This is an original proposed redesign, not a shipped feature or captured screenshot. Both evidence panels use the same fictional documents as the live test. [View the original concept screenshot](preview.png).

**Next test.** Run a counterbalanced within-participant usability test with 12 analysts or PMs and two equivalent document pairs. Ask participants to select the current launch date and open a supporting passage. Primary measure: elapsed time to the first **correct, evidence-backed** answer, from the answer appearing to submission. Secondary: wrong-version choice, citation clicks, and confidence mismatch. Report median time among correct attempts alongside errors and timeouts; don't present 12 people as a launch-scale effect. Set a directional pilot bar of fewer wrong-version choices and ≥20% faster median without more timeouts. Include keyboard-only attempts.

**Limits.** Single workflow, one live answer, intentionally obvious version markers. Not a claim about model-wide reliability, user behavior or measured redesign lift.
