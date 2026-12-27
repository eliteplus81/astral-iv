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

The editor, Vesper and sign reflection work locally. The AI panel submits the text displayed in its review field, consent, locale and action only after a click. The provider processes that excerpt. The application does not persist submitted text in KV. The model can still misunderstand details. The editor asks the reader to accept an alternative explicitly and supports undo. If a request fails or the reader changes drafts, the original stays editable.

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
