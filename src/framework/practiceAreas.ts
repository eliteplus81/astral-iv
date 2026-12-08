import type { SituationId } from './operatingManual';

interface PracticeSource {
  credit: string;
  url: string;
  scope: string;
}

interface PracticeArea {
  id: string;
  label: string;
  article: { slug: string; title: string };
  question: string;
  example: string;
  aim: string;
  checks: readonly [string, string];
  action: string;
  review: string;
  reflection: readonly [self: string, other: string];
  worked: {
    aim: string;
    firstCheck: string;
    secondCheck: string;
    judgment: string;
    nextMove: string;
  };
  protocol?: SituationId;
  source: PracticeSource;
}

export const PRACTICE_AREAS: readonly PracticeArea[] = [
  {
    id: 'decisions',
    label: 'Decisions & priorities',
    article: { slug: 'weighing-two-perspectives', title: 'How to weigh two perspectives' },
    question: 'Which option deserves more weight?',
    example: 'You can take on one commitment this week, and two people are counting on you.',
    aim: 'Write the choice in one line. Put your most important criterion first, such as honoring an existing commitment.',
    checks: [
      'Assume your leading option went badly. Name one believable reason and what you could check before committing.',
      'Give the other option the same test. Separate a serious downside from a preference you can live without.',
    ],
    action: 'Write what matters most and one way each option could fail. Make a choice and name what would change your mind.',
    review: 'At a date you choose now, check whether that criterion held up. Update your reasoning if the facts changed.',
    reflection: [
      'When both commitments feel urgent, what are you most reluctant to let go of: keeping your word, being available, or doing the work well?',
      'Ask each person what would actually be disrupted if you said no. Their answer may reveal a need you can meet another way.',
    ],
    worked: {
      aim: 'Keep my promise to finish the team handoff on Friday.',
      firstCheck: 'If I accept the new request, I lose the only afternoon I can use to check the handoff.',
      secondCheck: 'If I decline, the new request still has another volunteer. I checked with the organizer.',
      judgment: 'The deadline I already agreed to carries more weight because the new request has cover.',
      nextMove: 'Tell the organizer today that I can help next week. Revisit only if Friday’s handoff moves.',
    },
    protocol: 'leadership',
    source: {
      credit: 'Gary Klein · Performing a Project Premortem (2007)',
      url: 'https://hbr.org/2007/09/performing-a-project-premortem',
      scope: 'Klein describes imagining that a plan has failed to surface plausible causes. This guide adapts the exercise to compare everyday options.',
    },
  },
  {
    id: 'relationships',
    label: 'Relationships & boundaries',
    article: { slug: 'understanding-other-people', title: 'How to understand someone else' },
    question: 'How do I say what I need and hear the other person?',
    example: 'Someone close to you keeps changing plans at the last minute. You want to address it without guessing why it happens.',
    aim: 'Name the relationship you want to protect and the specific behavior you want to discuss.',
    checks: [
      'Describe one thing that happened in words you could both recognize.',
      'Ask how the other person saw it. Summarize what they said and give them a chance to correct you.',
    ],
    action: 'State one request and what you’ll do if the pattern continues. “If plans change, please tell me by noon. After that I’ll make my own plans.”',
    review: 'Look for the agreed action over the next few occasions. Use what actually happens to decide whether the arrangement works.',
    reflection: [
      'Which part bothered you most: losing the evening, being left to wait, or wondering whether the time together mattered? The answer can help you name what you need.',
      'Ask what makes it hard to confirm. Listen for what they can reliably promise, then see whether they follow through.',
    ],
    worked: {
      aim: 'Keep making time for my friend and keep my evening usable.',
      firstCheck: 'Our last two dinners moved after I had already left home.',
      secondCheck: 'My friend says their shift end is unpredictable and they can usually confirm by noon.',
      judgment: 'Their schedule matters when we pick the time. What I can reliably plan around matters when we set a cutoff.',
      nextMove: 'Ask them to confirm by noon and make my own plans when I haven’t heard back. Check after two invitations.',
    },
    protocol: 'relationship',
    source: {
      credit: 'Weger and colleagues · The Relative Effectiveness of Active Listening (2014)',
      url: 'https://reachfamilies.umn.edu/sites/default/files/prtw/2021-09/Weger_2014__2021091010606.pdf',
      scope: 'The study compared listening, advice, and acknowledgments in initial interactions. This guide uses the listening technique. The boundary is a separate reflection prompt.',
    },
  },
  {
    id: 'teamwork',
    label: 'Work & collaboration',
    article: { slug: 'understanding-other-people', title: 'How to understand someone else' },
    question: 'Who owns the next step, and how will we know it’s done?',
    example: 'A teammate says they can handle the next handoff, but you each mean something different by “done.”',
    aim: 'Name the result the next person needs, such as a file they can open, edit, and pass on.',
    checks: [
      'Confirm who has the inputs and the time. Ask about the dependency most likely to delay the handoff.',
      'Ask the receiver to describe what they’ll accept as complete. Compare their answer with what the sender plans to provide.',
    ],
    action: 'Write the owner, deliverable, and date in one message. Ask the receiver to repeat the key points, then confirm or correct the read-back.',
    review: 'After the handoff, note whether the receiver could continue without clarification. Change the instruction that caused the most rework.',
    reflection: [
      'What do you tend to protect when work is handed over: speed, completeness, or the next person’s ability to work independently?',
      'Ask your teammate to show you their first step after receiving the work. It can reveal why their definition of “done” differs from yours.',
    ],
    worked: {
      aim: 'Give the editor something they can start using on Thursday.',
      firstCheck: 'The draft will be ready Thursday. The final images arrive Friday.',
      secondCheck: 'The editor says they can start on the draft if it includes the image captions and placeholders.',
      judgment: 'The editor’s definition of a usable draft decides what to send first. Final images can follow.',
      nextMove: 'Send the editable draft and captions Thursday, then ask the editor to confirm they can start.',
    },
    protocol: 'collaboration',
    source: {
      credit: 'Agency for Healthcare Research and Quality · TeamSTEPPS communication tools',
      url: 'https://www.ahrq.gov/teamstepps-program/curriculum/communication/tools/checkback.html',
      scope: 'TeamSTEPPS teaches a check-back to verify shared understanding in healthcare teams. This exercise adapts the communication pattern to ordinary handoffs.',
    },
  },
  {
    id: 'offers',
    label: 'Offers & negotiations',
    article: { slug: 'weighing-two-perspectives', title: 'How to weigh two perspectives' },
    question: 'What can we trade without giving up what matters?',
    example: 'Someone asks for a lower fee or an earlier deadline. You could change the scope, timing, or responsibilities.',
    aim: 'Write what you want from the agreement and one condition you need to keep.',
    checks: [
      'Check what you can deliver at each price, date, or scope. Put real numbers beside each option.',
      'Ask what the other side most needs to protect. Use their answer to distinguish a firm constraint from your guess.',
    ],
    action: 'Offer two options and name the trade-off. “I can deliver the basics by Tuesday, or include the extras by Thursday. Which better fits your deadline?”',
    review: 'Write the final terms in one message. Check that your limit still holds and that both sides can repeat the trade.',
    reflection: [
      'What makes you want to say yes quickly: wanting the work, preserving the relationship, or avoiding an uncomfortable answer? Identify one term you would regret agreeing to.',
      'Ask what the other person needs to protect. Their request for a lower price might be about an approval limit, timing, or which part of the work matters most.',
    ],
    worked: {
      aim: 'Get something usable to their Tuesday meeting and keep enough time to check the full package.',
      firstCheck: 'I can check the brief by Tuesday. The brief and appendix together need until Thursday.',
      secondCheck: 'They confirmed that the meeting needs the brief and that the appendix is for later.',
      judgment: 'The meeting fixes the brief’s date. The appendix can move so I can keep the review time.',
      nextMove: 'Send two dates in writing: brief Tuesday, appendix Thursday. Ask them to confirm the split.',
    },
    protocol: 'negotiation',
    source: {
      credit: 'Galinsky and colleagues · Perspective taking in negotiation (2008)',
      url: 'https://journals.sagepub.com/doi/10.1111/j.1467-9280.2008.02096.x',
      scope: 'These negotiation experiments examined perspective taking and agreement. This guide uses it to generate options, then asks the other party to confirm their priorities.',
    },
  },
  {
    id: 'learning',
    label: 'Learning & skill',
    article: { slug: 'learning-and-creative-work', title: 'Learn by testing what you can do' },
    question: 'Can I use this without looking it up?',
    example: 'You’ve watched an explanation or read your notes, but you still feel unsure solving a problem on your own.',
    aim: 'Choose one thing you want to explain or do from memory by the end of the week.',
    checks: [
      'Close your notes and attempt one representative question. Mark the step where you get stuck.',
      'Check your effort against a clear answer or example. Separate a missing idea from a small execution error.',
    ],
    action: 'Close your notes and try one question. Check where you got stuck. Tomorrow, try a similar question from memory before you reopen your notes.',
    review: 'Record what you recalled correctly without prompts. Practise the gap that carried over to the new question.',
    reflection: [
      'When you get stuck, do you look up the answer, keep guessing, or isolate the missing step? Watch what you do on your next attempt.',
      'If you’re helping someone learn, ask them to explain the last step that still made sense. Use their answer to decide what to explain next.',
    ],
    worked: {
      aim: 'Choose the right equation for a new physics problem from memory.',
      firstCheck: 'With my notes closed, I remembered the equation but chose it for the wrong situation.',
      secondCheck: 'The worked answer says to check whether acceleration is constant. I skipped that check.',
      judgment: 'Recognizing when the equation applies is the gap to work on first. I recalled the equation correctly.',
      nextMove: 'Tomorrow, try one new problem. Explain which equation applies and why before doing the calculation.',
    },
    source: {
      credit: 'Roediger & Karpicke · Test-enhanced learning (2006)',
      url: 'https://pubmed.ncbi.nlm.nih.gov/16507066/',
      scope: 'The experiments compared recall tests with restudy of prose passages. This guide uses retrieval and later checks for learning. Other skills may also need supervised practice.',
    },
  },
  {
    id: 'habits',
    label: 'Habits & follow-through',
    article: { slug: 'the-tempo-flip', title: 'What the Tempo Flip means in daily life' },
    question: 'What will actually cue me to start?',
    example: 'You keep postponing a small task such as reviewing your week, putting something away, or making a follow-up call.',
    aim: 'Pick a modest result you value enough to repeat. Define its smallest useful version.',
    checks: [
      'Think of a cue that already occurs in your day. Check that the action fits the time, tools, and place you’ll have.',
      'Name the obstacle that most often stops you. Choose a smaller response you could still do on a busy day.',
    ],
    action: 'Write an if–then plan. “If I close my laptop on Friday, then I’ll spend two minutes writing next week’s first task.”',
    review: 'For one week, count how often the cue happened and how often you acted. Change the cue or shrink the action if you repeatedly miss it.',
    reflection: [
      'Think of the last day you skipped the habit. Where did it break down: noticing the cue, finding the time, or feeling that the action was worth doing?',
      'If the habit involves someone else, ask which cue or time actually fits their day. Let them choose whether they want a reminder.',
    ],
    worked: {
      aim: 'Know my first task before I start work the next day.',
      firstCheck: 'I close the laptop every workday, even when I finish at different times.',
      secondCheck: 'A ten-minute review falls apart when I finish late. Writing one task still fits.',
      judgment: 'The event I already do is a better cue for this week than a fixed time I often miss.',
      nextMove: 'If I close my laptop for the day, then I’ll write tomorrow’s first task. Count how often I do it this week.',
    },
    source: {
      credit: 'Wang, Wang & Gai · Mental contrasting with implementation intentions (2021)',
      url: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.565202/full',
      scope: 'The meta-analysis examines pairing a desired outcome and a real obstacle with an if–then response. Effects varied across studies.',
    },
  },
  {
    id: 'creative',
    label: 'Creative blocks',
    article: { slug: 'learning-and-creative-work', title: 'Learn by testing what you can do' },
    question: 'What small version can I finish and show?',
    example: 'You have several ideas for a project and keep restarting before anyone can try a version.',
    aim: 'Name the effect you want the draft to have on someone who sees or uses it.',
    checks: [
      'Choose one constraint, such as a one-minute recording or three screens. Define what counts as finished within it.',
      'Spend a short block on the problem, then step away. On return, capture one idea before re-opening earlier versions.',
    ],
    action: 'Make the smallest draft that shows the idea. Share it with one person and ask what they understood.',
    review: 'Compare their answer with your aim. Change one thing that improves the result and leave the rest for a later pass.',
    reflection: [
      'What usually makes you restart: losing interest, finding a real flaw, or feeling uncomfortable showing an unfinished idea? Think of the last time, then name the trigger.',
      'Ask someone to show you where they got confused or interested. Their first experience can reveal something your familiarity with the work hides.',
    ],
    worked: {
      aim: 'Help a first-time player tell which planet they can visit.',
      firstCheck: 'One playable screen is enough to see whether someone finds the planet.',
      secondCheck: 'After stepping away, I sketched a plain destination marker I could add in a few minutes.',
      judgment: 'Finding the destination matters first. Extra planet detail can wait until someone tries this version.',
      nextMove: 'Give one player the screen and ask where they’d go first. See if they reach the destination without a hint.',
    },
    protocol: 'creative_block',
    source: {
      credit: 'Sio & Ormerod · Does incubation enhance problem solving? (2009)',
      url: 'https://pubmed.ncbi.nlm.nih.gov/19210055/',
      scope: 'The meta-analysis studies whether a break from a problem helps. The effect depended on the task and conditions. Try the break and judge its usefulness on your work.',
    },
  },
];

export function readPracticeArea(search: string) {
  const id = new URLSearchParams(search).get('practice');
  return PRACTICE_AREAS.find((area) => area.id === id);
}

export const SIGN_LENSES: Readonly<Record<string, readonly [string, string, string]>> = {
  Aries: ['What is worth starting now?', 'Which check could I make today?', 'Make the smallest move that tests the choice.'],
  Taurus: ['What tangible result do I want to keep?', 'What can I verify with a sample or a record?', 'Show the result or make the process repeatable.'],
  Gemini: ['What do I need to know before deciding?', 'What information is missing or coming from the same source?', 'Share the useful information and where it came from.'],
  Cancer: ['Which person, relationship, or commitment deserves care?', 'What has the person actually said they need?', 'Make a concrete gesture that shows care and respects the boundary.'],
  Leo: ['What contribution would I be glad to stand behind?', 'Whose contribution or perspective could I be overlooking?', 'Show what you bring through a specific example.'],
  Virgo: ['Which part of the work needs to improve?', 'Where exactly is the error, bottleneck, or ambiguity?', 'Produce a work sample that shows how you fixed it.'],
  Libra: ['What would count as a fair and workable agreement?', 'Which consideration deserves more weight even if agreement is harder?', 'State the terms clearly and accept a respectful disagreement if needed.'],
  Scorpio: ['What question is underneath my first reaction?', 'What evidence would change my reading of this?', 'Test your strongest hunch against a plausible alternative.'],
  Sagittarius: ['What possibility would make the effort worthwhile?', 'What obstacle could derail the plan I’m excited about?', 'Invite someone to try a small version on a real date.'],
  Capricorn: ['What should this effort produce over time?', 'What would the actual workload or timeline require?', 'Give the plan a milestone and a date you can defend.'],
  Aquarius: ['Which relationship or rule keeps this pattern going?', 'What changes elsewhere if I intervene here?', 'Test one change and measure what happens on both sides.'],
  Pisces: ['What feeling or possibility am I trying to express?', 'What am I imagining that I could ask about or observe?', 'Make a rough version someone else can experience.'],
};
