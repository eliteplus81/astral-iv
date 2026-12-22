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
