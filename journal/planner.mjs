import { note } from './evidence.mjs';
export const planner = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Boundaries and decisions | Astral IV Journal</title>
<meta name="description" content="Set a clear boundary, repair trust, or compare two options calmly—leaving with one message you can send and a backup step you control.">
<link rel="stylesheet" href="/field-notes/journal.css"></head>
<body><a class="skip" href="#content">Skip to content</a>
<header class="masthead"><a class="wordmark" href="/field-notes/">Astral IV Journal</a><a class="app-link" href="/">Open Astral IV</a></header>
<main id="content" class="planner">
<header><a class="return-library" href="/field-notes/">← Back to check-in</a>
<h1 id="planner-title">Work through a decision</h1>
<p>If you already know your answer, pick a situation for help saying it. If you’re torn, compare what each choice gives you and what it costs.</p>
<a class="plan-alt-link" href="/#replay">Need to rewrite a specific text instead? Write a clearer message →</a></header>
<noscript>Enable JavaScript to draft a plan here, or <a href="/the-four-roles/">read a worked example</a>.</noscript>
<div id="workshop" hidden><label class="plan-picker" for="situation">Situation<select id="situation">
<option value="own">My own situation</option><option value="decline">Say no to a request</option>
<option value="capacity">Setting a work or Slack boundary</option>
<option value="chores">Sharing chores fairly</option>
<option value="trust">Repairing trust</option>
<option value="event">Postponing an event</option>
</select></label>
<div class="plan-grid">
<section><div id="preset-starters" class="preset-starters" hidden></div><div id="quick-no" hidden>

<fieldset id="no-lines"><legend>Choose your reply</legend>
<label><input type="radio" name="tone" value="0" checked>Thanks for asking, but I can’t take this on.</label>
<label><input type="radio" name="tone" value="1">I appreciate the invitation, but I’ll have to pass this time.</label>
<label><input type="radio" name="tone" value="2">I’m not available for that shift.</label>
<label><input type="radio" name="tone" value="3">I’m at capacity this week, so I won’t be able to jump in.</label>
<label><input type="radio" name="tone" value="4">I’d love to catch up, just not this week—can we aim for next week instead?</label></fieldset>
<div id="quick-tools" class="plan-tools"></div><small id="quick-status" role="status">Only the reply goes on your clipboard. Your reasons stay in your notes.</small>
<a href="/plan/#own">Still deciding? Compare two options →</a>
<h2>Private notes <i>Optional</i></h2>
<label>What are you declining? <input id="request" maxlength="120" placeholder="Covering the Friday shift"></label>
</div><div id="decision-fields"><h2>Step 1 · What matters most</h2><div id="motive"></div><div id="own-core" hidden>
<label>What do you want to protect or achieve?<textarea id="goal" rows="2" maxlength="160" placeholder="A weekly routine I can keep"></textarea></label>
<p class="hint">A and B are your options. If doing nothing for now is a real choice, leave B empty and we’ll include waiting.</p>
<div class="options"><label>A<input id="first" maxlength="80" placeholder="Join a weekly class"></label><label>B<input id="second" maxlength="80" placeholder="Wait for now"></label></div>
</div>
<h2>Step 2 · Weigh the tradeoffs</h2><div id="weigh"></div><div id="own-checks" hidden>
<p class="hint">Your selections below determine the recommendation. The written notes are for you. If a detail changes your answer, update the selection too.</p>
<p class="hint decision-context">${note("limit")}</p><fieldset id="ownership" hidden><legend>Who keeps track?</legend>
<p>If you still have to remind everyone, the work isn’t fully shared. Compare what each option leaves you responsible for.</p>
<label>Who notices what’s due and sets the schedule? (optional)<input id="scheduleOwner" maxlength="160" autocomplete="off"></label>
<label>Who sends reminders and checks it happened? (optional)<input id="reminderOwner" maxlength="160" autocomplete="off"></label>
</fieldset>
<fieldset><legend>Benefit · What serves your goal?</legend>
<label>What have you seen that supports this choice? (optional)<textarea rows="2" maxlength="260" id="benefit" placeholder="The same people meet every week."></textarea></label>
<label for="prefer">Which option helps more?<select id="prefer">
<option value="">Pick which helps more</option><option value="a">A helps more</option><option value="b">B helps more</option><option value="both">Either would help</option><option value="none">Neither helps</option><option value="unknown">I’m unsure</option></select></label></fieldset>
<fieldset><legend>Limit · What is possible?</legend>
<label for="limit">What would you have to give up or rearrange? (optional)<textarea rows="2" maxlength="260" id="limit" placeholder="My shifts change each week."></textarea></label>
<label for="feasible">Which can you do within that limit?<select id="feasible">
<option value="">Check what fits</option><option value="both">Both fit</option><option value="a">Only A fits</option><option value="b">Only B fits</option><option value="none">Neither fits</option><option value="unknown">I need to check</option></select></label></fieldset>

<label for="method">What kind of decision is this?<select id="method"><option value="trial">Try a small version</option><option value="once">One-time decision</option><option value="capacity">Work within a fixed limit</option><option value="ask">Check with someone</option><option value="compare">Compare two trials</option></select></label>
<div id="reply-box" hidden>
<label for="stance"><span id="stance-label">How will you respond?</span>
<select id="stance"><option value="">No reply · private plan only</option><option value="yes">Accept</option><option value="no">Decline</option><option value="later">Ask for time</option><option value="own">Write my own reply</option></select></label>
<div id="wording" hidden><label for="reply">Reply to send</label><textarea id="reply" maxlength="350" rows="3" placeholder="Only your message goes here."></textarea></div>
<small id="stance-note"></small><p id="mismatch" hidden role="alert"></p></div>
<label id="capacity-box" hidden>How much room do you have?<input id="capacity" maxlength="70" placeholder="e.g., 3 free hours this week"></label>
<label>How will you know the choice worked for you? (optional)<input id="measure" maxlength="140" placeholder="I talk to the same person twice"></label>
</div></div><div id="timing"><p class="hint timing-context">${note("timing")}</p>
<label id="step-box">What exactly will you do next? (optional)<input id="step" maxlength="220" placeholder="Text Sam to confirm one shift"></label>
<label>Reply or act by <input id="deadline" maxlength="100" placeholder="Optional · Friday at 4 pm"></label><label>If they say no or plans change · your own next step <input id="fallback" maxlength="160" placeholder="Optional · a step you control yourself"></label><label>When will you check the result?<input id="when" maxlength="80" placeholder="Optional follow-up"></label></div><button type="button" id="view-result">Review my next step ↓</button>
</section>
<section id="result" tabindex="-1"><h2>Step 3 · What to say or do</h2>
<h3 id="outcome" hidden></h3><p id="reason" aria-live="polite"></p>
<div id="tradeoff" hidden><label for="accept" id="minimum"></label><select id="accept"><option value="">I need to compare</option><option value="yes">Yes, it meets my minimum</option><option value="no">No, I need another way</option></select></div>
<section id="note-review" hidden aria-labelledby="note-title">
<h3 id="note-title" tabindex="-1">Check your action and fallback</h3>
<p id="note-message" role="status"></p>
${['step','fallback'].map((key,i)=>`<div id="review-${key}" hidden>
<b>${i?'Fallback':'Next action'}</b><p></p>
<button type="button" data-note="confirm">Confirm ${i?'fallback':'action'}</button>
<button type="button" data-note="edit">Edit</button>
<button type="button" data-note="omit">Leave out</button></div>`).join('')}
<button type="button" id="omit-notes">Leave both out of my plan</button></section>
<div id="action-preview" hidden><strong></strong><span></span></div>
<div id="stale" role="status" hidden>Your answers changed. Your edits are still here. Review them before copying.</div>
<details id="set-aside" hidden><summary>Earlier draft · excluded from copying</summary><p></p></details>
<div id="check-reply" hidden><strong id="chosen-action"></strong><p id="outgoing"></p><label id="approval"><input type="checkbox" id="agrees">I’ve checked that this reply matches my decision.</label></div>
<label for="next-action" id="draft-label">Your private plan</label>
<textarea id="next-action" rows="7" maxlength="3600" placeholder="I’ll…"></textarea>
<label id="repair-check" hidden><input id="repair-accurate" type="checkbox">I’ve checked that the action in this apology is accurate.</label>
<div class="plan-tools" id="result-tools"><button type="button" id="copy-reply" hidden disabled>Copy reply</button><button type="button" data-copy disabled>Copy my plan</button>
<button type="button" id="suggestion" hidden>Compare with new plan</button>
<button type="button" id="keep" hidden>Keep my version</button>
<button type="button" id="undo" hidden>Undo replacement</button></div>
<div id="revision" hidden><p></p><button type="button">Replace my draft</button></div>
<small role="status" id="plan-status">Saved privately in this tab if you go back. Nothing is sent.</small><button id="reset-plan" type="button">Clear this draft</button>
<p id="follow"></p><a id="further" href="/the-four-roles/">Read a worked example →</a></section>
</div><details class="plan-study"><summary>How the four-sign method maps here</summary><a href="/research/#plan">Why a plan needs a trigger</a><p class="role-caption">Your goal is the Core. Your two Balance checks weigh benefit and feasibility. Your next action is the Exterior. When a fact changes, revisit the check it affects. <a href="/the-four-roles/#decision">See all four roles in one example</a>.</p>
</details><a class="sample-link" href="/casebook/">Try the group chat case</a></div></main></body></html>`;
