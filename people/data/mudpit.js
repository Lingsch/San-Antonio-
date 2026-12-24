// The mud hole off Noyes Road: who's there on a weekend, and what they say when you get through it, or don't.
export const RULES = ['One go. If you come out the other end on your own wheels, the jar\'s yours. If you don\'t, Dub gets the tractor, and the tractor\'s twenty dollars.', 'Don\'t stand on it. Everybody stands on it. If she starts to dig, rock her. Back and forth, like a baby that you\'re mad at.'];
export const GO = ['Get it, get it, GET IT!', 'Don\'t lift! Don\'t lift!', 'Oh, she\'s flying!', 'Look at it go sideways!', 'My truck did that once. Once.'];
export const STUCK = ['And there she sits.', 'Dub! Get the tractor!', 'That\'s a real pretty place to park.', 'Take a number. There\'s a hat down there from 2011.'];
export const THROUGH = ['NO WAY. No way! Pay the man!', 'Give them the jar. Give them the whole jar!', 'I saw it, and I don\'t believe it.', 'Somebody call my brother. He\'s going to be so mad.'];
export const FAR = d => d < 40 ? 'Your front wheels got a nice bath.' : d < 90 ? 'That\'s farther than the preacher.' : d < 140 ? 'That\'s past the washing machine. Most people don\'t get past the washing machine.' : 'So close that somebody cried a little.';
