# Venus in Drafts · release and operations

The public site is the Venus Pages project. The 3D app and legacy redirect have separate deployments. Run from the repository root in PowerShell.

```powershell
npm.cmd run build:journal
node scripts/check-journal-locales.mjs
Set-Location journal-cloud
npx.cmd wrangler pages deploy --branch=studio-preview
Set-Location ..
node scripts/check-venus-intent.mjs https://studio-preview.venus-in-drafts.pages.dev/
node scripts/check-venus-studio.mjs https://studio-preview.venus-in-drafts.pages.dev/
Set-Location journal-cloud
npx.cmd wrangler pages deploy --branch=main
```

Deploying the static output on its own omits the Function. Keep the AI and PILOT bindings in wrangler.toml. Both environments use the same Workers AI allowance and KV namespace. Never put an API key in the browser bundle.

## Automatic model selection

The editor, Vesper and sign reflection work locally. The optional AI panel sends the reviewed text, consent, locale and action only after a click. Readers can separately opt into sharing the displayed earlier message. An earlier message without explicit consent is rejected.

All five editions use the Workers AI binding through editor-model.js. Each consented request runs @cf/deepseek-ai/deepseek-v4.1-flash-1214 with reasoning_effort set to none, generating only the two drafts. A separate inference checks them against the original material. Availability errors switch remaining work to @cf/openai/gpt-oss-120b with low reasoning effort for that request only. Negative reviews and quota errors do not trigger fallback.

Run `node scripts/bench-venus-ai.mjs https://venus-in-drafts.pages.dev 0 15` from the repo root for a synthetic five-edition sample. This uses live AI quota. Timings include the full POST response and both stages. Inspect returned text and rejected cases before comparing medians. Use `node scripts/bench-venus-ai.mjs https://venus-in-drafts.pages.dev 0 5 --browser` for isolated mobile-width Chrome sessions measuring from click to visible result. Both commands use invented inputs. Keep customer data out of these scripts.

Quota limits, refusals and failed meaning checks do not trigger retries with a different model. If the reviewer cannot run, no AI wording is released. Check X-Editor-Writer and X-Editor-Reviewer on POST /api/studio in the browser network panel. Each label identifies the last attempted model for that stage. A successful 200 with both labels shows that both stages completed. A rejected request may lack one or both labels.

Server-Timing reports elapsed milliseconds by model stage. The two stages share a 30-second wait budget. Stop waiting in the browser discards late results. It cannot retract submitted text or guarantee a running inference stops. Check a preview rejection with X-Editor-Checks for broad categories only. This header is omitted on the production domain. Never log messages, generated replies or private notes.

Run node --test tests/venus-model-routing.test.mjs from the repository root for simulated failure and recovery tests. Use synthetic text for live checks. A successful request can incur two inference charges, including reasoning tokens. A model outage can add a failed attempt. The binding follows Cloudflare account access automatically. This setting does not change the account plan.
 The application does not persist submitted text in KV. The model can still misunderstand details. The editor asks the reader to accept an alternative explicitly and supports undo. If a request fails or the reader changes drafts, the original stays editable.

The optional 24-hour save stores one unencrypted reply plus an expiry time on this browser. Expired data is cleared by the open page timer or on the next visit. The remembered sign and a poll completion flag are separate. Clearing site storage removes these preferences. A shared browser is not private storage.

## Pilot reporting

From journal-cloud, run these commands to count the last 30 days of interest. Prefixes keep preview tests separate. Responses indicate interest only. The browser remembers an answer locally but another device or cleared storage can vote again.

```powershell
foreach ($choice in 'once','free','neither') {
  $rows = npx.cmd wrangler kv key list --binding PILOT --remote --prefix "friends5-$choice" | ConvertFrom-Json
  Write-Output "$choice $(@($rows).Count)"
}
```

The pilot keeps expiring keys for 30 days with a choice, UTC day and random event ID. No vote account, email or text field. The application caps each choice at about 100 events per UTC day and AI at about 600 attempts per UTC day, shared across preview and production for AI. AI usage markers expire after two days. KV is eventually consistent. These are approximate abuse controls, not billing caps. Monitor the account's Workers AI usage before scaling. The endpoints fail closed when bindings or quota are unavailable. Check the provider dashboard for billing and infrastructure logging settings.

The studio browser test intercepts AI and votes. Test provider quality separately with made-up notes. Never seed production poll counts with simulated participants.
