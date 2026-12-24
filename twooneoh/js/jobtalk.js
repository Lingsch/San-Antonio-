// What they ask you when you want the job. a: [what you say, how it sits with most bosses, a skill that helps to say it well]
export const ASKED = [
  { q: 'Why here?', a: [['It\'s close, and I need the work.', 5], ['I watched how you run this place before I came in.', 9, 'reading_people'], ['I\'ll take anything, honestly.', -4]] },
  { q: 'What do you do when nobody\'s watching?', a: [['The same thing.', 6], ['Whatever is next on the list.', 8], ['It depends on what I\'m being paid.', -7]] },
  { q: 'Tell me about the last job.', a: [['I learned a lot, and it was time to go.', 4], ['My boss was an idiot.', -11], ['I was good at it. I can tell you what I did wrong, too.', 9, 'talking']] },
  { q: 'How are you with mornings?', a: [['I\'m on time.', 7], ['I\'ll be honest, not great. I own two alarm clocks.', 5, 'charm'], ['Mornings and I don\'t speak.', -6]] },
  { q: 'Somebody yells at you. What happens then?', a: [['I let them finish, and then I ask what they need.', 9, 'listening'], ['I get my boss.', 3], ['I yell back.', -9]] },
  { q: 'Have you done this before?', a: [['Not this. I learn quickly, and I ask when I don\'t know.', 6], ['Sure. All of it.', -3, 'cons'], ['Some of it. Ask me anything.', 7]] },
  { q: 'We\'re closed on some days and open on all the bad ones. Holidays, Fiesta. Is that a problem?', a: [['Put me down for them.', 9], ['Some of them. I\'ve got family.', 3], ['I\'d rather not.', -4]] },
  { q: 'What\'s the thing you\'re worst at?', a: [['Sitting still.', 5], ['Asking for help. I\'m working on it.', 7, 'talking'], ['I can\'t think of anything.', -5]] },
  { q: 'How long do you plan on staying?', a: [['As long as there\'s something to learn.', 6], ['I don\'t know. I\'m not going to lie to you.', 4], ['Until something better comes along.', -8]] },
  { q: 'How did you get here today?', a: [['I left early, in case.', 6], ['By bus. It takes forty minutes, and I timed it twice.', 8], ['Somebody dropped me off. Why?', -1]] },
  { q: 'You find twenty dollars on the floor. It\'s Friday.', a: [['It goes in the drawer with a note.', 8], ['I ask whose it is.', 6], ['Finders keepers.', -10]] },
  { q: 'What do you want to know from me?', a: [['Who does it well here, and what do they do?', 10, 'interviewing'], ['When do I get paid?', 1], ['Nothing. I\'m good.', -3]] },
  { q: 'Can you lift fifty pounds?', a: [['Yes. Do you want to see?', 5, 'strength'], ['With my legs.', 7], ['How often?', 0]] },
  { q: 'If I call the last place, what will they say?', a: [['That I showed up.', 7], ['That they were sorry I left.', 5, 'talking'], ['Please don\'t call them.', -9]] }];
export const YES = ['All right. Let\'s try it.', 'I\'ve heard enough. When can you start?', 'Good. Somebody will show you where things are.', 'You\'ll do.'], NO = ['We\'ll call you.', 'I\'ve got a few more people to talk to.', 'I don\'t think so. Thank you for coming in.', 'Not this time.'];
// said over your shoulder during a shift
export const DURING = { good: ['Good. Keep it like that.', 'I saw that.', 'That\'s how it\'s done.', 'You\'re getting quick.'], bad: ['Do that one again.', 'Is everything all right with you today?', 'Slow down.', 'There\'s a line.'], end: { good: ['Good shift.', 'See you next time. Good work.', 'Go home. You earned it.'], mid: ['See you.', 'That\'s it for today.', 'Good night.'], bad: ['We need to talk about today. Not now.', 'Get some rest.', 'Tomorrow has to be better.'] } };
