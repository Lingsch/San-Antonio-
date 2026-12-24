// What people write on the days when people write, what you can say back, and what's in the box by your door.
// each: [what they write, [[what you say, what they say to that, how much it warms them, 'come' if they come over], ...]]
export const XMAS = [
  ['Merry Christmas. There were twelve dozen tamales. It\'s nine in the morning, and there\'s one.', [['Hide it', 'I\'m eating it right now. I\'m eating it in the closet.', 4], ['Merry Christmas to all of you', 'My mother says that you should eat. She says it about everybody, but she means it about you.', 3]]],
  ['Merry Christmas! Somebody gave the kids a drum. We\'re finding out who.', [['It was a good drum', 'IT WAS YOU?', 3], ['Merry Christmas', 'What? I can\'t hear you.', 3]]],
  ['Feliz Navidad. It\'s eighty degrees, and my uncle\'s wearing the sweater. He made us all look at the sweater.', [['Send me the sweater', 'He won\'t take it off.', 3], ['Feliz Navidad', 'Eat something today. Something hot.', 3]]],
  ['It\'s quiet over here this year. Merry Christmas.', [['Come over. I mean it.', 'Really? Give me an hour. I\'ll bring the thing with the marshmallows.', 7, 'come'], ['Merry Christmas', 'Thank you. That\'s nice. Thank you.', 2]]],
  ['Merry Christmas from me and the dog. The dog ate the angel.', [['Is the dog all right?', 'The dog\'s wonderful. The dog\'s never been better.', 4], ['Merry Christmas to the dog', 'He says thank you.', 4]]]];
export const YEAR = [
  ['HAPPY NEW YEAR! Can you hear that? That\'s only our street.', [['I can hear it from here', 'That\'s my brother. He bought the big ones.', 3], ['Happy New Year', 'This is the one. I\'ve got a feeling. I had it last year too.', 3]]],
  ['Happy New Year. Twelve grapes, one for every month. I got to seven.', [['August is going to be bad', 'August is always bad.', 4], ['Happy New Year', 'Sleep. And then eat beans. It\'s for money.', 3]]]];
export const THANKS = [
  ['Tomorrow, three o\'clock, our place. There are two turkeys, and one of them is a brisket.', [['I\'ll be there', 'Good. You\'re sitting next to my aunt. She\'ll ask.', 5, 'dinner'], ['I can\'t tomorrow', 'I\'ll put a plate in the freezer with your name on it.', 1]]],
  ['What are you doing tomorrow? Wrong. You\'re coming here. Three o\'clock.', [['All right', 'Bring a chair, if you have one.', 5, 'dinner'], ['I really can\'t', 'You really could.', 1]]]];
export const MOM = [
  ['I\'m not saying anything. I\'m only saying that it\'s Sunday, and what kind of a Sunday it is.', [['Happy Mother\'s Day, Mom', 'Oh! Is it today?', 6], ['I\'m coming over', 'I\'m not doing anything special. I\'ve been cooking since six.', 9, 'visit']]]];
export const LOVE = [
  ['Do we have a plan for tonight? I\'m not asking. I\'m asking.', [['Eight o\'clock. Wear something.', 'I was going to wear something.', 6, 'date'], ['A movie, and what\'s left of the soup', 'That\'s the best one yet. I mean it. I hate restaurants tonight.', 5], ['What\'s tonight?', 'Okay.', -5]]]];
export const CRUSH = [
  ['Every restaurant in this town is full tonight. I called one. For no reason.', [['I\'ll cook', 'You\'ll cook. All right. Eight?', 6, 'come'], ['I know a place without a line', 'Then I\'ll be outside at eight.', 6, 'date'], ['Good luck with that', 'Ha. Yes. Thank you.', -2]]]];
export const BORN = [
  ['Happy birthday! I\'d sing, but you know how I sing.', [['Sing', 'No. All right. You\'re not going to like it.', 4], ['Thank you for remembering', 'It\'s written on my refrigerator.', 4]]],
  ['It\'s today, right? Happy birthday. I had it down for yesterday, and I was too proud to ask.', [['It\'s today', 'I KNEW it.', 4], ['You could\'ve asked', 'I could\'ve asked.', 3]]],
  ['Happy birthday. There\'s a cake. It leans. Don\'t ask why there\'s a cake at my house and not at yours.', [['I\'m coming to the cake', 'Hurry. It\'s leaning more.', 6, 'visit'], ['Save me a piece', 'It\'ll be a piece in about an hour, whether we cut it or not.', 3]]]];
// by the door, on Christmas morning and on your birthday: [least liking, what it is, what you see when you open it]
export const BOX = [
  [40, 'coffee_mug', 'A mug with a fish on it. You\'ve never said one word about fish.'], [40, 'chocolate_bar', 'Chocolate, the good kind, with one square gone. "I checked it for you," says the card.'], [40, 'candle', 'A candle. It says that it smells like rain in Marfa. Nobody has smelled that in years.'], [40, 'puzzle', 'A puzzle of the river downtown, in a thousand pieces, and nine hundred of them are water.'],
  [52, 'scarf', 'A scarf, knitted. One end is wider than the other end. You put it on right there.'], [52, 'throw_blanket', 'A blanket from the market, with a tiger on it. Everybody\'s grandmother has that tiger.'], [52, 'cookbook', 'A cookbook with a page turned down and a note in pencil: "This one. Not the others."'], [52, 'plant_small', 'A plant in a coffee can. "You can\'t kill this one," says the card. That\'s a challenge.'],
  [66, 'skillet', 'A cast-iron skillet, black as a boot, older than the two of you together. "It was my mother\'s," says the card. "Don\'t you dare wash it with soap."'], [66, 'guitar', 'It\'s a guitar. You can tell before you open it. There\'s no way to wrap a guitar.'], [66, 'necklace', 'A small silver thing on a chain, in a box that\'s been used before. You close it, and you open it again.']];
export const DOOR = 'There\'s something by your door with your name on it, in {n}\'s handwriting.';
