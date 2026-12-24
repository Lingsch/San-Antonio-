// On the water: who rents what where, what goes by while you float, and what people say from one tube to the next.
export const RAMP = {
  woodlawn: { n: 'Woodlawn Lake', man: 'A man under the pecan tree, with a cash box', say: ['Fifteen dollars, and you have it till dark. Don\'t race the ducks. They cheat.', 'The yellow one goes left. All by itself. You get used to it.'] },
  elmendorf: { n: 'Elmendorf Lake', man: 'A woman in a folding chair, with a cash box', say: ['Fifteen. Stay off the island. The egrets have a lawyer.', 'Vests are in the bin. You wear one. I\'m not asking.'] },
  bluestar: { n: 'Blue Star', man: 'A girl with a clipboard, and wet shoes', say: ['It\'s fifteen. Downstream\'s easy. It\'s the other way that you\'ll remember.', 'If you get to the missions, call me. I come with the van.'] },
  calaveras: { n: 'the dock at Calaveras', man: 'A man who smells like bait', say: ['Bring it back with the same number of holes.', 'The power plant side\'s warm. The fish know it, and now you do.'] },
  braunig: { n: 'the dock at Braunig', man: 'A man who smells like bait', say: ['No wake by the pier. My mother-in-law fishes there.', 'If it coughs, count to ten, and don\'t swear at it. It\'s sensitive.'] }
};
export const PRICE = { kayak: 15, boat: 85, jetski: 60 };
export const SEEN = ['A turtle looks at you, thinks about it, and lets go of the log.', 'Something large turns over, just under the top.', 'A heron walks along the edge like it\'s looking for its keys.', 'The paddle drips. It\'s the loudest thing out here.', 'A dragonfly rides along on the front for a while.', 'Two kids on the bank count your strokes out loud. They get to forty, and lose interest.', 'There\'s a shopping cart down there. It has been there long enough to have a neighborhood.', 'From out here the city\'s just a sound.', 'A man on the bank lifts one finger off his fishing rod. That\'s hello.'];
// the float: told as you go by; at: how far down (0..1)
export const FLOAT = [
  { at: .07, t: 'Somebody has already lost a shoe.' }, { at: .2, t: 'Four turtles on one log, in order of size.' }, { at: .31, t: 'A cooler goes by, in its own tube, with a name on it: BRENDA.' }, { at: .44, t: 'A dog runs along the bank and barks at every one of you, by turns, so that nobody feels left out.' },
  { at: .57, t: 'It gets quiet under the trees. Somebody\'s humming, and doesn\'t know it.' }, { at: .7, t: 'A man asleep in his tube, with his hat on his face, passes everybody.' }, { at: .84, t: 'Swallows, under the bridge. Hundreds of them, all talking.' }, { at: .95, t: 'There\'s the bus. Nobody paddles toward it.' }
];
export const TALK = ['Put your hand in. It\'s cold down there.', 'I\'m going to be sore in places that I don\'t own.', 'Who has the sunscreen? Who HAD the sunscreen?', 'If I fall asleep, don\'t let me go to Corpus.', 'Nobody can call me. My phone\'s in a sandwich bag, and it\'s OFF.', 'My grandfather learned to swim right here. Then they put a sign up.', 'Is that a snake? That\'s a stick. That\'s a stick, right?', 'Left. LEFT. The other left!', 'I should do this every week. I say that every year.', 'You\'re drifting. Come back. Bring the chips.'];
export const RAPID = ['Here it comes!', 'Feet up! Feet up!', 'Hold on to something! Not me!'];
