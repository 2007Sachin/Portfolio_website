# n8n Editor capture provenance

Workflow: Renewal Calls | Simulation, 15 native nodes. Imported without modification from the source workflow export. Source SHA-256:
`2b7c0ff053d770388a4789f4e236cccc693b103dc2f50166e9e6034c4d21dda5`.

Captured from the real n8n 2.50.14 Editor in local headless Chromium. Used a fresh temporary synthetic owner in an isolated loopback instance. Browser requests to other origins were blocked during capture. Verified the workflow was inactive, matched all 15 rendered nodes, and visibly contained the identity and review gate nodes. No workflow run or simulation submission was performed in capture, and no real customer data, credentials, calls, or public service were used.

- `renewal-overview.webp`: cropped Editor canvas with all 15 nodes, 3512×535.
- `renewal-human-review.webp`: cropped close-up of the human review branch and QA reporting, 1686×535.

Images only crop the Editor canvas and convert the capture from PNG to WebP. No nodes, labels, or edges were redrawn. The temporary capture server is stopped.
