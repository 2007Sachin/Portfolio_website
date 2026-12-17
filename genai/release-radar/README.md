# Release Radar for n8n

Check two products’ public GitHub release notes and turn them into one weekly Markdown brief. The template starts with n8n and Dify, and you can swap in two other public repositories.

## Try it in n8n
1. Download **Release_Radar_n8n.json** and use **Import from File** from the workflow menu in your own n8n instance.
2. Select **Execute workflow**. Leave **Settings → mode** as `'sample'` on the first run. Open **Weekly brief** and look at **markdown** in the output JSON. Expect five fictional stable releases, two for n8n and three for Dify.
3. To fetch real releases, set **Settings → mode** to `'live'` and execute again. Use `owner/repo` in **Settings** to change the two GitHub repositories. You can change the window from 7 days to any whole number from 1 to 30.
4. Optional: publish/activate the workflow for Monday at 09:00 Asia/Kolkata. Change the schedule/timezone if needed. The report is saved in the run under **Executions**; this template does not post or email it.

An n8n instance is required. The workflow uses only built-in nodes and no credential or LLM key. Sample mode makes no external requests. Live mode needs access to GitHub’s public API, which can rate-limit unauthenticated requests.

## What to expect
- The report lists releases published in the selected UTC window. It skips prereleases, drafts, duplicates, and moving n8n tags such as `stable` and `v2`. Reruns for an overlapping window can repeat a release.
- Topic labels use keyword matching (AI/models, data/integrations, reliability/operations). A match is a cue to read the linked release, not a claim that a product shipped a specific feature.
- Only the first 50 GitHub API results per repo are checked. The report notes if that limit is reached. A failed request is flagged separately from a successful search with no releases.
- This watches GitHub releases, not prices, roadmaps, or feature changes published elsewhere.

Sources: [n8n import/export](https://docs.n8n.io/workflows/export-import/) · [GitHub Releases API](https://docs.github.com/en/rest/releases/releases#list-releases).
