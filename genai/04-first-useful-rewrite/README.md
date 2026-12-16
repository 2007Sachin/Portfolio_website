# First Useful Rewrite
**A working prototype and activation measurement plan for an AI writing tool.**

The decision: do guided fields get a user to a usable first draft, or just create more work before they submit? “Generated” is output. “Accepted” is the user's declared outcome in this prototype; it is not real-world use, publication, or proof of draft quality.

## Open and try
- Open **First_Useful_Rewrite_Demo.html** directly in a modern browser. It is self-contained, has no credentials, and uses fixed, clearly labelled examples.
- Pick a brief and compare Blank prompt vs Guided brief. Generate, revise or regenerate, then accept. The inspector explains which analytics events each action creates. Export in QA mode downloads just a small allowlisted JSON sample.
- Switch to **Measurement preview** for a synthetic Mixpanel-style report design. It is not a native Mixpanel board. The two PNGs in `screenshots/` are actual Chromium captures of the local project.

## Run and verify
```sh
npm start                       # http://127.0.0.1:4175
npm test                        # payload, fixture metrics, optional edits and content checks
node mixpanel-import.mjs         # validate the fixture, no network
node standalone.mjs             # rebuild the self-contained demo
```
With Playwright installed and Chromium available: `CHROMIUM_BIN=/path/to/chromium node tests/browser.cjs`. This exercises both write paths, export, non-transmission, 390px layout and the measurement preview through the real UI.

### Optional local model, not required for the demo
With Ollama already installed, listening on 127.0.0.1:11434 and an instruct model already pulled, launch `OLLAMA_MODEL=your-installed-model npm start` and opt in in the UI. Source and guidance become editable. Only the selected brief and guidance go to the local model. No draft or prompt is logged or added to export. HTTP errors are surfaced explicitly; fixture text never silently stands in for model output. This code is not intended to expose the inference endpoint publicly. Production-quality outputs are not claimed.

## Experiment contract
| Decision | Design |
|---|---|
| Main test | Randomly assign users privately in a consented study; persist assignment per anonymous study ID. The packaged demo uses manual selection for comparison, so it is not an A/B test. |
| Primary product metric | Accepted draft within 20 minutes per participant who starts the same assigned task. This intention-to-treat denominator includes users put off by extra fields. |
| Packaged diagnostic metric | Accepted draft within 20 minutes per submitted session. In the next test, instrument `brief_started` to observe pre-submit abandonment; the fixture does not contain that event. |
| Diagnostics | Regeneration, median time among accepted sessions, and the optional edit branch. Analyse time with completion/abandonment, not in isolation; median time among acceptors can be misleading. |
| Quality check | On scripted, non-sensitive messages, compare output against source facts and constraints using a blinded rubric. Ask if the output would really be used. |
| Interpretation | Fixture output merely verifies the report and cannot compare product variants. A small usability study yields observations; an adequately powered randomized test is needed before claiming lift. Use a single first task per participant for learning, or counterbalance and model carryover explicitly. |

The deterministic dataset (`npm run fixture`) has 48 fictitious users/sessions and 159 metadata-only events, all dated 10 November 2026 UTC. Of 24 fixture submissions in each variant, 22 generate at least one draft in each; 12 blank and 17 guided accept by design, with medians of 86s and 73s among acceptors. The numbers are manufactured to exercise both the reporting funnel and the optional edit branch, not model evaluation or user evidence.

## Handoff to Mixpanel
See **MIXPANEL_SETUP.md** for exact report steps and payload fields. The integration is a deliberate batch import, not browser tracking. The default command cannot send anything. No account login, paid subscription, user outreach, dashboard publication, native Mixpanel import, or actual participant study was performed for this build.
