// Household activities follow the age of the younger person. A choice records
// the actual outcome so a later conversation can refer to the same afternoon.
const moment = (title, invite, a, b) => ({ title, invite, options: [a, b] });
const doIt = (label, skill, line, memory) => ({ label, skill, line, memory });

export const small = [
  moment('The good spoon', 'taps a spoon against a cup and waits for you.',
    doIt('Tap the tray', 'drums', 'I kept time with one hand until I needed it for breakfast.', 'our breakfast concert'),
    doIt('Ask for the spoon', 'charm', 'I held the spoon out like a microphone. Everybody had to say something.', 'the spoon we passed around')),
  moment('Peekaboo', 'holds up a dish towel. You can still see a forehead.',
    doIt('Pull it down', 'talking', 'I pulled the towel down and got a face full of smiles.', 'the face behind the dish towel'),
    doIt('Hide too', 'acting', 'I hid behind my hands. One eye kept slipping out.', 'the way I used to hide')),
  moment('A book of buses', 'opens up a big picture book and points at the bus stop.',
    doIt('Turn the page', 'reading', 'I turned two pages at once. We had to go back for the passengers.', 'the passengers we left at the stop'),
    doIt('Be the bus', 'storytelling', 'I made a terrific bus noise. We did that page five times.', 'my bus noise')),
  moment('A blue ball', 'sits on the rug and rolls a soft ball your way.',
    doIt('Roll it back', 'throwing', 'I rolled a ball back and forth till it went under the couch.', 'our ball under the couch'),
    doIt('Give it a hug', 'charm', 'I held on to the ball while we read a whole book.', 'that soft blue ball'))
];

export const early = [
  moment('Our own city bus', 'lines up the kitchen chairs. “Where should the bus go first?”',
    doIt('Stop at the zoo', 'animals', 'We took the kitchen bus to the zoo. I sat next to a stuffed bear.', 'the bear on the bus'),
    doIt('Pick up everyone', 'talking', 'We stopped at every chair. Even the driver had to stand.', 'our very full bus')),
  moment('A chalk garden', 'opens a box of sidewalk chalk. “Let’s plant something.”',
    doIt('Draw tall flowers', 'painting_art', 'Our chalk flowers grew all the way to the front step.', 'our sidewalk flowers'),
    doIt('Draw a watermelon', 'design', 'We made a watermelon so big that everybody could stand on a seed.', 'the giant watermelon')),
  moment('What fell out?', 'brings over a shopping bag full of odd socks. “Can you help me find the pairs?”',
    doIt('Match the colors', 'research', 'We had two socks left over. They matched if you shut one eye.', 'our almost matching socks'),
    doIt('Put on a play', 'acting', 'We put on a play about two socks who missed each other.', 'the great sock reunion')),
  moment('A sunny spot', 'puts an old sheet out on the grass. “Want to see what the clouds are doing?”',
    doIt('Look for animals', 'weather', 'We watched a rabbit stretch out into a long, slow dog.', 'the rabbit in the clouds'),
    doIt('Make shadow birds', 'acting', 'I flapped my hands over the sheet. My birds had a lot of wings.', 'my birds on the sheet'))
];

export const youngsters = [
  moment('The summer sale', 'pours a pitcher of lemonade. “You want to run the stand with me? We can set it up in the yard.”',
    doIt('Make the sign', 'design', 'We had three customers before we got the last letter on the sign.', 'our lemonade sign'),
    doIt('Go get the neighbors', 'talking', 'I invited everyone next door. We had to make a second pitcher.', 'the second pitcher of lemonade')),
  moment('Box seats', 'brings over a big empty box. “Think we could make a theater?”',
    doIt('Make the puppets', 'sewing', 'We gave our puppets matching mustaches and very different voices.', 'the puppets with mustaches'),
    doIt('Sell tickets', 'writing', 'We wrote out tickets for every seat in the living room. The floor sold out first.', 'our sold out show')),
  moment('One good branch', 'tugs your sleeve. “There’s a whole family of little birds outside. Come see.”',
    doIt('Sit still and count', 'animals', 'We counted five nestlings. Then a sixth little beak popped up.', 'the sixth little bird'),
    doIt('Sketch the nest', 'painting_art', 'I drew a nest lined with bits of blue string from our yard.', 'the blue string in the nest')),
  moment('The library challenge', 'has a reading card with twelve empty spaces. “Want to fill one in today?”',
    doIt('Read a mystery together', 'reading', 'We finished a mystery on the library steps. I was wrong about the cook.', 'the mystery with the cook'),
    doIt('Look up our street', 'research', 'We found our street in an old book. It ended at a field.', 'the map with a field where we live')),
  moment('Two kites', 'waves a paper bag full of ribbon. “Can we get a kite up at the park?”',
    doIt('Tie on a long tail', 'design', 'Our kite flew once it had a tail twice as long as either of us.', 'our kite with the long tail'),
    doIt('Look for a breeze', 'weather', 'We found the wind by watching which trees were moving.', 'the day our kite flew')),
  moment('Who gets the corner?', 'turns a puzzle box upside down. “Want to help me get this done before supper?”',
    doIt('Start with the border', 'planning', 'We built a frame and ate our supper in the middle of it.', 'the puzzle around our plates'),
    doIt('Sort the colors', 'research', 'We sorted all the blue pieces. Most of the picture was sky.', 'a whole afternoon of sky'))
];

export const teens = [
  moment('A new route', 'has a folded bus map. “Want to ride out to the library sale with me?”',
    doIt('Plan the transfers', 'planning', 'We made both connections with time for a paleta on the way back.', 'the paleta between buses'),
    doIt('Pick a book for each other', 'reading', 'We chose books for each other at the sale. Both turned out to be about boats.', 'the two boat books')),
  moment('A roll of film', 'has a camera on loan for the afternoon. “Want to help me find something worth a picture?”',
    doIt('Walk the neighborhood', 'photography', 'We found seven front doors the same shade of green.', 'those seven green doors'),
    doIt('Ask the family to pose', 'talking', 'We took the family picture on the steps. Someone blinked in every one.', 'our family of blinkers')),
  moment('Cabinet doors', 'has all the ingredients for cookies and half a recipe. “Want to try it with me?”',
    doIt('Ask a neighbor for the rest', 'talking', 'We got the rest of the recipe and an order for a dozen.', 'the neighbor’s order for a dozen'),
    doIt('Try a small batch first', 'baking', 'The first batch ran together. We cut the cookies into squares.', 'our square cookies')),
  moment('One last inning', 'has a couple of free seats for a night game. “Want to come? My treat.”',
    doIt('Keep the scorecard', 'writing', 'I got the last play down on paper before the crowd was on its feet.', 'the play on my scorecard'),
    doIt('Start a cheer', 'leading', 'Our whole row cheered until we ran out of breath. Even the people in the wrong colors joined in.', 'a cheer from our whole row')),
  moment('The big mural', 'asks if you can come by on Saturday. “They’re letting us help paint the community center.”',
    doIt('Fill in the sky', 'painting_art', 'I put a line of birds across the sky on the community center wall.', 'my painted birds'),
    doIt('Interview the artist', 'listening', 'I learned that the man in the mural was the artist’s first teacher.', 'the teacher in the mural'))
];

// An infant relative can start a visit with a gesture. Never give a toddler
// adult dialogue just because the player has grown up.
export const baby = [
  moment('Just one more', 'points to the basket of picture books and bounces a little.',
    doIt('Read the favorite', 'reading', 'We read the same story four times. I knew every word by the third.', 'the book we read four times'),
    doIt('Make up a story', 'storytelling', 'I made up a story about a sleepy armadillo. We both took a nap.', 'the sleepy armadillo')),
  moment('Another tower', 'holds out a big red block. There’s a whole pile on the rug.',
    doIt('Build a tower', 'design', 'We made it to five blocks before a small hand brought the whole thing down.', 'our tower of five blocks'),
    doIt('Make a train', 'acting', 'I made a train of wooden blocks. We stopped at every leg of the coffee table.', 'the train around the table')),
  moment('Two little hands', 'reaches up with both hands and a grin.',
    doIt('Play patty cake', 'talking', 'We clapped along together. I kept getting the timing wrong on purpose.', 'the game with the clapping'),
    doIt('Have a slow dance', 'dancing', 'We did a slow turn around the kitchen and a little dip at the end.', 'our dance in the kitchen'))
];

export const plans = [
  moment('A weekend away', 'spreads a road map on the table. “Could we pack a lunch and take the long way up into the Hill Country?”',
    doIt('Pack the cooler', 'planning', 'We took the long way out and the very longest way home. The ice held up.', 'our long way home'),
    doIt('Pick a town we’ve never seen', 'research', 'We found a town small enough to walk across before lunch. We stayed till dark.', 'our little town in the hills')),
  moment('A drawer of envelopes', 'has an idea. “Want to start a little travel fund together? There’s a jar in the pantry.”',
    doIt('Plan a day trip', 'planning', 'We drew up a day at the river for the price of two bus fares.', 'our two bus fares'),
    doIt('Make a list for someday', 'writing', 'I wrote down every place we wanted to go. The list covered both sides of the envelope.', 'our list on the envelope')),
  moment('Time for the two of us', 'holds out a spare apron. “Can I talk you into taking a cooking class with me?”',
    doIt('Learn to fold tamales', 'masa', 'I got the folds right. We took home a dozen for the freezer.', 'the dozen we took home'),
    doIt('Try the dessert class', 'baking', 'We split a warm empanada outside the classroom door.', 'that warm empanada')),
  moment('A better Sunday', 'says, “I miss having Sundays together. Can we keep one morning free every week?”',
    doIt('Make it a breakfast date', 'stove', 'We set aside Sunday mornings for pancakes and the long part of the paper.', 'our Sunday pancakes'),
    doIt('Take a morning walk', 'stamina', 'Sunday walks became our time to catch up. We knew every dog on the block.', 'the dogs on our Sunday walk')),
  moment('Our steady hands', 'comes in with a stack of paint cards. “Help me give the kitchen a little color?”',
    doIt('Paint the chairs', 'design', 'We painted the kitchen chairs the color of a ripe mango.', 'our mango chairs'),
    doIt('Try one small wall', 'painting_art', 'We tried a deep blue in the kitchen. The white plates seemed to float.', 'the little blue wall')),
  moment('First impressions', 'finds an old photo booth at the arcade. “Want to see if we still fit?”',
    doIt('Look serious', 'acting', 'We tried to keep straight faces. The camera caught the exact moment we gave up.', 'our serious faces'),
    doIt('Squeeze in for a picture', 'photography', 'We split the strip down the middle. We each put one picture in a wallet.', 'the pictures in our wallets'))
];

export const favors = [
  moment('Moving day', 'calls from a room full of boxes. “Could you spare an hour? The kitchen alone might take all day.”',
    doIt('Label the boxes', 'planning', 'I marked the box with the coffee pot on all four sides.', 'the very important coffee box'),
    doIt('Get a crew together', 'leading', 'I found six people willing to help for a slice of pizza.', 'our moving crew')),
  moment('A nervous morning', 'calls early. “I have to get up in front of a roomful of people. Could I practice on you first?”',
    doIt('Sit in the front row', 'listening', 'I listened to the talk twice and laughed in slightly different places.', 'the talk I heard twice'),
    doIt('Help with the opening', 'writing', 'We cut the first page down to one good sentence.', 'the first page we cut')),
  moment('A favor for a neighbor', 'knocks. “The neighbors are away. Will you help me look after their garden?”',
    doIt('Do the morning watering', 'gardening', 'We watered the plants at dawn. The neighbors sent us home with a bag of tomatoes.', 'that bag of tomatoes'),
    doIt('Look after the porch plants', 'animals', 'I found a toad in the fern and left out a saucer of water.', 'the toad in the fern')),
  moment('Saturday volunteers', 'calls from the pantry. “We had two people call out. Could you help us get these bags together?”',
    doIt('Sort the donated cans', 'logistics', 'I sorted cans until I could tell beans from peaches by the rattle.', 'the rattle of the cans'),
    doIt('Work the welcome table', 'talking', 'I learned three ways to make a pot of beans while I worked the front table.', 'my three recipes for beans'))
];

export const disagreements = [
  ['The story got around', '“I told you that story in confidence. How did it get back to me at the market?”', 'I apologized for passing on a story that belonged to somebody else.', 'I called the people I’d told and asked them to leave it there.'],
  ['A missed lunch', '“I sat there till they started setting up for supper. I wish you’d called.”', 'I apologized for missing lunch. I put the next one on my calendar.', 'I brought over supper and took care of the dishes.'],
  ['A long silence', '“I hear about you from other people before I hear from you. Do you still want to do this?”', 'I said I’d missed our talks. We sat on the steps for the rest of the evening.', 'I made a standing date for the first Saturday of the month.'],
  ['The borrowed pan', '“I hate to keep asking. I need my good pan back before the weekend.”', 'I found the pan on the highest shelf and carried it right over.', 'I returned the pan full of warm cornbread.'],
  ['One too many jokes', '“Everyone laughed at that story you told. I didn’t think it was very funny.”', 'I listened and apologized. That story stays out of circulation.', 'I told the others I’d gone too far. We found something else to talk about.']
];

// A favorite activity is also a dependable way to learn from each person.
export const interests = {
  fishing: ['Fishing', 'We watched the corks bob on the lake and split a bag of oranges.'],
  garden: ['Gardening', 'We planted two rows of peppers and saved a spot for tomatoes.'],
  grilling: ['Barbecue', 'We got the beans ready before the first plate came off the pit.'],
  cooking: ['Cooking', 'We measured the flour the old way, in handfuls.'],
  music: ['Guitar', 'We sat on the porch and practiced until the light went out.'],
  conjunto: ['Dancing', 'We learned a new turn and immediately tried it going the other way.'],
  football: ['Football', 'We watched a game and disagreed about the last call all the way home.'],
  basketball: ['Basketball', 'We counted ten clean shots between us before calling it a day.'],
  dominoes: ['Dominoes', 'We played three hands and kept the score on an old receipt.'],
  chess: ['Chess', 'We studied the same chessboard till the library lights blinked.'],
  cars: ['Old cars', 'We got a truck radio working again and found a dime behind it.'],
  lowriders: ['Lowriders', 'We walked the car show twice to get a better look at the pinstripes.'],
  reading: ['Reading', 'We traded paperbacks and agreed to leave the corners folded.'],
  sewing: ['Sewing', 'We pieced a row of quilt squares from old shirts.'],
  birds: ['Birdwatching', 'We added a little green heron to the list we keep in the car.'],
  running: ['Running', 'We took a lap through the park and walked a second one to cool down.'],
  gym: ['The gym', 'We tried the early class and stayed for breakfast after.'],
  church: ['Choir', 'We helped set out chairs and got to hear the choir rehearse.'],
  photos: ['Photography', 'We photographed old shop signs before the morning glare hit the glass.'],
  painting: ['Painting', 'We painted the same front porch. I liked the other picture better.'],
  games: ['Video games', 'We played a racing game until we both made the turn by the lake.'],
  dogs: ['Dogs', 'We walked the shelter dogs and came back with treats in every pocket.'],
  soaps: ['Daytime dramas', 'We made a chart to keep up with who was related to whom on the show.'],
  fiesta: ['Fiesta medals', 'We traded two medals for one that spun like a pinwheel.'],
  trains: ['Model trains', 'We put a station on the model railroad right where the house used to be.'],
  ranch: ['Horses', 'We brushed down a little brown pony with one white sock.'],
  writing: ['Writing', 'We filled a page apiece and read the best parts out loud.'],
  volunteer: ['Volunteering', 'We sorted grocery bags at the pantry and made a stack for the next shift.'],
  tv: ['Old movies', 'We watched a movie at the library and sat through all the credits.'],
  hiking: ['Trail walks', 'We took the shady trail and found a new crossing at the creek.']
};

// Alternate with the picnic invitations on landmark birthdays.
export const birthdayIdeas = [
  moment('A whole row of candles', 'sets down a sheet cake. “I counted the candles twice. Where should we put them?”',
    doIt('Make a big circle', 'design', 'My birthday candles went all the way around the edge. Everybody got a corner of icing.', 'the circle of candles'),
    doIt('Give everybody one', 'leading', 'We all got a candle and a wish at my birthday party.', 'the year we all made a wish')),
  moment('A parade in the yard', 'hands you a paper crown. “The birthday parade starts at the gate. Want to lead?”',
    doIt('Lead the way', 'leading', 'I led my birthday parade past the tomato plants and back through the kitchen.', 'my parade through the kitchen'),
    doIt('Wave from the porch', 'acting', 'I waved like royalty while my birthday parade made three trips around the yard.', 'the crown I wore on the porch')),
  moment('A roll of quarters', 'calls. “I saved up some quarters. Want to spend your birthday down at the arcade?”',
    doIt('Play a racing game', 'games', 'I got the high score on my birthday and signed it with my initials.', 'my name on the scoreboard'),
    doIt('Find the photo booth', 'photography', 'I came home with a strip of birthday pictures and a pocketful of change.', 'the change from the arcade')),
  moment('First light', 'calls the night before your birthday. “Want to be up at the lake when the sun comes up?”',
    doIt('Bring a camera', 'photography', 'My birthday started with a pink sky. I took a picture before the sun was all the way up.', 'my pink birthday sky'),
    doIt('Pack breakfast', 'planning', 'We ate warm breakfast tacos at the edge of the lake on my birthday.', 'breakfast at the lake')),
  moment('A cake by committee', 'asks, “Everybody wants to bake you something. How about a birthday potluck?”',
    doIt('Invite the neighbors', 'talking', 'The neighbors brought folding chairs and enough cake for a second birthday.', 'the neighborhood birthday cakes'),
    doIt('Make a recipe book', 'writing', 'I went home with a stack of handwritten recipes tied up with a birthday ribbon.', 'the recipes tied with a ribbon')),
  moment('The old places', 'calls. “How about a birthday tour of your old haunts? You pick the first stop.”',
    doIt('Start with the park', 'research', 'On my birthday I found the tree that used to be the finish line for all our races.', 'the tree at the finish line'),
    doIt('Look for the old bakery', 'tasting', 'The bakery had changed hands. The birthday cookies still had the same pink sugar.', 'the pink birthday cookies')),
  moment('A birthday book', 'has a stack of postcards. “A few people wrote things down for your birthday. Want to see?”',
    doIt('Read them out loud', 'reading', 'I read my birthday cards out loud. I recognized one writer before I got to the second word.', 'that familiar handwriting'),
    doIt('Turn them into an album', 'design', 'I spent my birthday fitting postcards into an old album and dating each one.', 'the birthday album'))
];

export const milestones = [
  ['puts a wedding picture on the table.', 'We both remembered the vows.', 'We talked till the candles burned down.'],
  ['brings home two slices of wedding cake from the bakery.', 'We cut a second wedding cake and saved a slice for tomorrow.', 'We ate dessert first, right out of the box.'],
  ['starts telling the story of the day you met, then pauses for your half.', 'We told our story together. We even agreed about the weather this time.', 'We spent half the night laughing about the first time we went out.'],
  ['finds an envelope of wedding pictures that never made it into the album.', 'We took a new family photograph with everybody in it this time.', 'We stayed up late putting names and dates on the backs of old pictures.'],
  ['sets a small vase of flowers beside your breakfast plate.', 'We each brought a flower for the other to wear.', 'We took our flowers with us and gave them to the cook.'],
  ['sets out a pair of dancing shoes.', 'We danced in the kitchen while the others pushed the table back.', 'We danced the length of the porch on our way out.'],
  ['holds out a little box with two matching pins in it.', 'We wore matching pins in the family picture.', 'We put on our pins and let the waiter guess how long we’d been married.']
];

// Concrete choices for an invitation based on this person's long-term hobby.
// A new life can inherit the same interest and a memory of learning it.
export const habitCall = {
  fishing: 'The lake’s like glass this morning. Come spend a little time by the water?',
  garden: 'Can you come help me in the garden? You can take home half the peppers.',
  grilling: 'I’m starting the pit early. Come help me get ready for the crowd?',
  cooking: 'I’ve got a bag of flour and a free morning. Come make something with me?',
  music: 'The porch is finally cool enough for a chair and a guitar. Want to come over?',
  conjunto: 'The hall’s open early for free dance lessons. Want to go?',
  football: 'The game starts in ten minutes. I’ve got the good chair saved for you.',
  basketball: 'There’s a free court at the park. Want to shoot a few baskets?',
  dominoes: 'I’ve got a fresh score sheet. Up for a few hands of dominoes?',
  chess: 'Want to meet me at the library? I’ve got a new opening to try.',
  cars: 'I’ve got the hood up. Come keep me company in the driveway?',
  lowriders: 'There’s a car show on Sunday. Want to walk it with me?',
  reading: 'I’ve got a paperback you’d like. Want to meet me at the library?',
  sewing: 'Want to turn a pile of old shirts into something good?',
  birds: 'I’ve got an extra pair of binoculars. Want to go down to the creek?',
  running: 'I’m going out before it gets hot. Meet me at the park?',
  gym: 'A friend gave me a guest pass. Want to try the morning class?',
  church: 'Can you come help me set up before choir practice?',
  photos: 'I want one last picture of the old signs before they take them down. Come with me?',
  painting: 'I’ve got extra brushes. How about a painting lesson out on the porch?',
  games: 'I finally passed that turn by the lake. Want a race?',
  dogs: 'The shelter could use a couple of dog walkers today. You free?',
  soaps: 'The big family secret comes out today. Want to watch with me?',
  fiesta: 'There’s a Fiesta medal swap a few streets over. Want to look around?',
  trains: 'Want to help me with the model railroad? I’m working on the old neighborhood.',
  ranch: 'Want to come by the stables? The little pony’s back.',
  writing: 'Meet me at the café with a notebook. We can trade stories.',
  volunteer: 'The pantry could use us both today. Can you spare a morning?',
  tv: 'They’re showing an old movie at the library. Can I save you a seat?',
  hiking: 'Want to walk the creek trail with me? The shade’s good this time of day.'
};
