import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

test('Replay keeps sendable words separate from background', async () => {
  const server = await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
  try {
    const {messageDraft,addressRecipient} = await server.ssrLoadModule('/journal/reply.ts');
    const draft = input => messageDraft(input, s=>s).line;
    assert.equal(draft('would rather see her sunday after 2, friday no, still want to go.'),'I still want to go. I’d rather see you Sunday after 2. Friday won’t work for me.');
    assert.equal(draft('I would rather see him Thurs at 6, no Tuesday.'),'I’d rather see you Thursday at 6. Tuesday won’t work for me.');
    assert.equal(addressRecipient('I want to see her Sunday.', 'en'),'I want to see you Sunday.');
    assert.doesNotMatch(addressRecipient('I want to see her tomorrow.', 'en'), /your tomorrow/);
    assert.match(draft('Would rather see her Friday if she is free, Monday no.'), /if she is free/i);
    assert.equal(draft('want to see her. can do Sun after 2, no Fri.'),'I’d love to see you. I can do Sunday after 2, but Friday won’t work.');
    assert.equal(draft('no Mon, free Tues at 3:15 pm'),'I can do Tuesday at 3:15 pm, but Monday won’t work.');
    assert.equal(draft('je veux le voir. dispo mer après 3, pas ven.'),'J’aimerais te voir. Je suis libre mercredi après 3, mais pas vendredi.');
    assert.equal(draft('puedo el jueves, no el viernes.'),'Puedo el jueves, pero el viernes no.');
    assert.equal(draft('posso dom, sex não.'),'Posso domingo, mas sexta-feira não dá para mim.');
    assert.match(draft('can do Sun after 2, no Fri unless the shift changes.'),/unless the shift changes/);
    assert.doesNotMatch(draft('can do Fri, no Fri.'),/I can do Friday/);
    for (const [words, aside] of [
      ['I can help on Friday.', 'I’m scared they’ll judge me.'],
      ['Posso ajudar na sexta.', 'Tenho receio de parecer forreta.'],
      ['Posso ajudar na sexta.', 'Não quero parecer grossa.'],
      ['Je peux venir vendredi.', 'J’ai peur de passer pour une radine.'],
      ['Puedo ir el viernes.', 'Me da miedo parecer tacaña.'],
    ]) {
      assert.equal(draft(words+' '+aside),draft(words));
      assert.equal(draft(aside),'');
    }
    assert.equal(draft('I’m embarrassed to admit I can’t afford the dinner. Please don’t tell anyone I’m broke.'),'That’s outside my budget. Please keep this between us.');
    assert.equal(draft('I want to say that I was hurt when you joked about my accent.'),'I was hurt when you joked about my accent.');
    assert.match(draft('I meant I’d book the table, not collect everyone’s money, unless Sam cancels.'),/unless Sam cancels/);
    assert.match(draft('Please don’t tell anyone to come before 9.'),/before 9/);
  } finally {
    await server.close();
  }
});

test('Rough third-person notes become first-person drafts with all constraints and never pass raw as clear', async () => {
  const server = await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
  try {
    const {messageDraft} = await server.ssrLoadModule('/journal/reply.ts');
    const run = input => messageDraft(input, s=>s);

    const boss = run("Tell my boss I can review the slides Friday morning, but I can't own the rollout.");
    assert.equal(boss.kind, 'draft');
    assert.equal(boss.line, 'I can review the slides Friday morning. I can’t take responsibility for the rollout.');

    const dinner = run("Need to tell Sarah I can't make dinner Saturday, budget is tight, still want to catch up next week");
    assert.equal(dinner.kind, 'draft');
    assert.equal(dinner.line, 'I can’t make dinner Saturday. Budget is tight. I still want to catch up next week.');

    const bullets = run("Tell Sarah:\n- can't make dinner Saturday\n- budget is tight\n- still want to catch up next week");
    assert.equal(bullets.kind, 'draft');
    assert.equal(bullets.line, 'I can’t make dinner Saturday. Budget is tight. I still want to catch up next week.');

    const date = run("Want to tell him I liked meeting him, I just don't want to go out again.");
    assert.equal(date.kind, 'draft');
    assert.equal(date.line, 'I liked meeting you. I just don’t want to go out again.');

    const maya = run("Explain to Maya that I wasn't ignoring her, my week has been slammed, and I can call Sunday.");
    assert.equal(maya.kind, 'draft');
    assert.equal(maya.line, 'I wasn’t ignoring you. My week has been slammed, and I can call Sunday.');

    const askSelf = run('Ask my manager if I can move our 1:1 to Thursday at 2 pm.');
    assert.equal(askSelf.kind, 'draft');
    assert.equal(askSelf.line, 'Can I move our 1:1 to Thursday at 2 pm?');

    const askOther = run('Ask her if she can send the invoice by Friday.');
    assert.equal(askOther.kind, 'draft');
    assert.equal(askOther.line, 'Can you send the invoice by Friday?');

    const shift = run('She keeps asking me to cover Friday shifts, but I have an exam and can only do Thursday before 5.');
    assert.equal(shift.kind, 'draft');
    assert.match(shift.line, /Friday shifts/);
    assert.match(shift.line, /exam/);
    assert.match(shift.line, /Thursday before 5/);
    assert.doesNotMatch(shift.line, /\bShe keeps\b/i);

    const roommate = run('My roommate wants me to host Saturday, but I can only bring dessert and leave by 9.');
    assert.equal(roommate.kind, 'draft');
    assert.equal(roommate.line, 'I can’t host Saturday. I can only bring dessert and leave by 9.');

    const sister = run("I want to tell my sister that she keeps volunteering me for rides without asking and I need her to check with me first");
    assert.equal(sister.kind, 'draft');
    assert.match(sister.line, /you keep volunteering me for rides/i);
    assert.match(sister.line, /I need you to check with me first/i);

    const lend = run("I should tell my sister I can't lend her $200 right now, I can cover groceries this week though");
    assert.equal(lend.kind, 'draft');
    assert.match(lend.line, /lend you \$200 right now/);
    assert.match(lend.line, /cover groceries this week/);

    // Keep other named people intact when unwrapping a recipient note.
    const namedThird = run('Tell Sarah I can join if Jo drives.');
    assert.equal(namedThird.kind, 'draft');
    assert.equal(namedThird.line, 'I can join if Jo drives.');

    // Never declare raw notes or third-person instructions ready to send.
    for (const rawNote of [
      'Tell my boss about the launch',
      'Need to talk to Sarah about Saturday',
      'She keeps asking me about Friday',
      'My friend keeps inviting me to expensive dinners',
      'Note to self: figure out the Friday shift',
    ]) {
      const res = run(rawNote);
      assert.notEqual(res.kind, 'clear', `Raw note wrongly marked clear: ${rawNote}`);
      assert.equal(res.kind, 'question');
      assert.equal(res.line, '');
    }

    // Multilingual third-person wrapper notes.
    for (const [rawNote, mustMatch] of [
      ['Diz à minha chefe que posso rever os diapositivos sexta de manhã, mas não posso assumir o lançamento.', /^Posso rever os diapositivos sexta de manhã\. Não posso assumir o lançamento\.$/],
      ['Preciso dizer pra Sarah que não posso ir ao jantar sábado, o orçamento está apertado, ainda quero ver ela semana que vem.', /Não posso ir ao jantar sábado.*orçamento está apertado.*te ver semana que vem/],
      ['Dis à ma cheffe que je peux relire les slides vendredi matin, mais je ne peux pas porter le lancement.', /^Je peux relire les slides vendredi matin\. Je ne peux pas porter le lancement\.$/],
      ['Dile a mi jefa que puedo revisar las diapositivas el viernes por la mañana, pero no puedo encargarme del lanzamiento.', /^Puedo revisar las diapositivas el viernes por la mañana\. No puedo encargarme del lanzamiento\.$/],
    ]) {
      const res = run(rawNote);
      assert.equal(res.kind, 'draft', rawNote);
      assert.match(res.line, mustMatch);
    }
  } finally {
    await server.close();
  }
});

test('Recipient, competing deadlines, recurring help and private motives stay separate', async()=>{
 const server=await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
 try{
  const {messageDraft}=await server.ssrLoadModule('/journal/reply.ts');
  const run=s=>messageDraft(s,x=>x).line;
  const [family,work,invite]=["Mom volunteered me to drive Grandma to every appointment because I work from home. I can do Tuesday this week only. I need Mom to ask me first next time. I love Grandma and I don't want her to feel like a burden.","My manager wants the slides and the sales report by 4. I can only finish one by then. Can she tell me which one to prioritize? I can do the other by 10 tomorrow.","I said yes to drinks after pottery because I thought the whole class was going. Now I realize he meant a date. I like chatting with him in class but I don't want to date him or make next week weird."];
  assert.equal(run("I want to tell Jenna I can take her to her appointment Friday but I can't wait around all day."),'I can take you to your appointment Friday. I can’t wait around all day.');
  assert.match(run("My boss wants both reports by 3. I can only finish one before lunch. Can she pick one? I could send the other Monday."),/both reports by 3.*before lunch.*first\?.*could send the other Monday/);
  assert.match(run("I can bring the projector. I need Alex to return it on Saturday. I can't stay late."),/^Alex, .*projector.*return it on Saturday.*stay late/);
  assert.equal(run(family),"Mom, I can drive Grandma this Tuesday. I can’t commit to every appointment. Please check with me first next time.");
  assert.equal(run(work),"I can finish either the slides or the sales report by 4 and have the other ready by 10 tomorrow. Which would you like first?");
  assert.match(run(invite),/whole class.*drinks.*chatting with you.*don’t want to go on a date/);
  assert.equal(run('My sister volunteered me for every Sunday. I can only do the 12th. I need her to ask me first, not assume.'),'I can only do the 12th. I can’t make it a regular commitment. Please ask me first.');
  assert.equal(run('I can meet Tuesday. I need Ana to send the agenda by Monday.'),'Ana, I can meet Tuesday. Could you send the agenda by Monday?');
  assert.equal(run(work+' They asked for space.'),'');
  assert.notEqual(run(work+' I can only stay until 3.'),'I can only finish one by then.');
  assert.match(run('My supervisor needs the menu and the photos by noon. I can only do one by then. Could they decide which comes first? I can finish the other by Friday.'),/menu.*photos.*noon.*Friday.*\?/);
 }finally{await server.close()}
});
