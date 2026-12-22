# Venus in Drafts • listening edition

The public build stays silent unless VENUS_AUDIO is exactly 1 and a recording is listed in releases.json. A recording is published per page and language. Missing editions stay text-only, including after a language switch. Recording generation is a local editorial operation. A visitor playing an episode never invokes Gemini.

## Start here

Use PowerShell in the repository root. Node 22.12+ and Chrome are suitable. Install dependencies with npm ci on a new checkout. Set AUDIO_BROWSER to an installed Chromium executable if Chrome is unavailable.

```powershell
npm.cmd run build:journal
npm.cmd run audio -- prepare
npm.cmd run audio -- plan
npm.cmd run audio -- demo
```

The demo listens on localhost port 4376. It copies the text build to an isolated preview and uses quiet test tones. The tones test the controls only. They cannot be approved. To test without running a permanent server, run `npm.cmd run audio -- demo --build-only` and pass the resulting preview folder to `node scripts/audio/check.mjs <folder>`. The check uses port 4378.

The catalogue and scripts live in .cache/venus-audio. The catalogue includes the article ID, estimated word count, source revision and format. The browser used by prepare has a fresh profile and serves only local build files. It reads published prose, including closed reading sections, and skips personal forms. Use a fresh text build for preparation. Generated scripts are drafts. Read each one for missing context, stray interface labels, alternative outcomes and awkward transitions.

## Pilot and costs

Use en/signs/gemini to hear the reflective voice and en/casebook for a conversation. Review their scripts before authorising a call. Portraits should feel personal but never claim certainty. Keep the hesitation before a difficult reply. For a conversation let one voice ask the question a listener might be embarrassed to ask. Let the other bring out the fact that changes the answer. Leave every important condition intact.

To edit a script, copy .cache/venus-audio/scripts/<id>.json to journal/audio/scripts/<id>.json. Keep the original id, path, lang and revision. Edit sections and lines. The formats are solo, essay and conversation. Prefix lines with Mia: and Jo: for precise turns. Optional lead and guest fields select Google voice IDs. Each chapter can split into several requests. Avoid very short chapters, abrupt changes of tone and background music. An edited script with an old revision needs review after preparation.

The production path uses the [Google Cloud Text-to-Speech API](https://docs.cloud.google.com/text-to-speech/docs/gemini-tts) with gemini-2.5-flash-tts. It requires billing, the API enabled and a permitted identity. Use a local shell with GOOGLE_CLOUD_PROJECT and a short-lived GOOGLE_ACCESS_TOKEN. A Gemini AI Studio API key alone does not authenticate this Cloud TTS endpoint. Keep credentials out of chat, the repository and Vite variables. With the Google Cloud CLI configured, obtain a token locally using `$env:GOOGLE_ACCESS_TOKEN = gcloud auth application-default print-access-token`. Remove it after the session.

```powershell
npm.cmd run audio -- plan en/casebook
npm.cmd run audio -- sample en/casebook --max-calls 1
npm.cmd run audio -- sample en/signs/gemini --max-calls 1
```

Sample is billable and places only the opening in .cache/venus-audio/renders/samples. Samples cannot be approved as whole episodes. Listen for natural interruptions, pacing, consistent accents, correct prices and dates, and pronunciation of the four roles. Check pt-PT and pt-BR separately with local listeners. The default Spanish accent is Spain. Calls are capped per invocation, not by dollar amount. Consult [Google pricing](https://cloud.google.com/text-to-speech/pricing). Do not start a bulk run before reviewing the pilots.

## Produce and approve

1. Run `npm.cmd run audio -- plan <id>`. Inspect the request plan under .cache/venus-audio/requests. It contains public script text and voice directions.
2. Run `npm.cmd run audio -- render <id> --max-calls N` using an explicit limit. Successful PCM parts are cached by request content. A retry reuses them. No automatic retry or paid batch job runs. To retake one part, remove its corresponding WAV from the private parts cache. Protect this cache to avoid paying twice.
3. Listen to the entire rendered MP3 with `npm.cmd run audio -- preview <id>`. Compare against the transcript and source, especially sensitive topics, branches and final sentences. The transcript is the script supplied to Gemini. Verify the recording follows it before approval.
4. For a small Pages-only pilot, run `npm.cmd run audio -- approve <id> <recording-digest>`. This records the release locally and retains the approved file under .cache/venus-audio/approved. Keep a private backup of approved masters. A fresh checkout will need those files for this mode. Files above 24 MiB require R2.
5. For R2, use a dedicated public media bucket with a production HTTPS custom domain. Set VENUS_R2_BUCKET and VENUS_AUDIO_ORIGIN (origin only, no trailing slash). Authenticate Wrangler to that bucket. Run `npm.cmd run audio -- approve <id> <recording-digest> --r2` instead. This command **uploads the approved audio publicly**, checks byte-range support and records its immutable URL. Only the finished MP3 is uploaded to R2. No Worker or listening-time synthesis is required. See [R2 public buckets](https://developers.cloudflare.com/r2/buckets/public-buckets/).
6. On approval, releases.json contains the public transcript and episode metadata. Review the diff. To withdraw a recording remove its entry and rebuild. Remove the corresponding remote object separately if needed.

## Enable the approved edition

```powershell
$env:VENUS_AUDIO = '1'
npm.cmd run build:journal
node scripts/check-journal-locales.mjs
npm.cmd run preview:journal
```

Verify playback, chapter changes, transcript, speed and resume on the preview, including a language without audio. Use the existing Venus in Drafts Pages deployment only after release approval. Keep the flag enabled in subsequent audio builds. To return to the text edition remove the environment variable and rebuild. Building never deploys or calls Google.

The player fetches media and transcript only when opened. The device stores playback position by path, language and immutable recording digest. A language change stops the old track. The text remains available on media failure. No playback analytics are added.
