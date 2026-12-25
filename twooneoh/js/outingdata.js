// Every invitation is on the house. The host remembers which activity you
// did together. A missed appointment never advances these scenes.
const scene = (note, ask, ...choices) => ({ note, ask, choices });
const take = (t, skill, line, follow, memory) => ({ t, skill, line, follow, memory });

export const OUTINGS = {
  supper: {
    n: 'Supper', min: 80, place: 'home', icon: 'food', fill: 62, fx: { comfort: 14, fun: 12 },
    scenes: [
      scene('A stack of warm tortillas sits under a clean dish towel. A thumbprint in the dough has filled with butter.',
        'I keep making them oval. Think you can get a round one?',
        take('Try the tortilla press', 'masa', 'We made a tortilla almost as round as a dinner plate.', 'I saved your round one for last. It was a little tough, if you want the truth.', 'that tortilla the size of a dinner plate'),
        take('Make the next one in the shape of Texas', 'design', 'We ate the Panhandle first and dipped the rest of Texas in beans.', 'There’s a picture of that tortilla on my fridge now.', 'our Texas tortilla')),
      scene('A worn recipe card calls for “a little” of four different things. The pot smells like cumin.',
        'How much do you suppose a little is?',
        take('Taste it one spoonful at a time', 'tasting', 'We went back for so many tastes that we ate supper standing up.', 'Tried your way again. I set aside enough for a bowl first.', 'the night we ate supper standing up'),
        take('Write down what goes in', 'writing', 'We filled the back of the recipe card in pencil. A little turned out to be a lot.', 'Found a second copy of the recipe. Your measurements are close.', 'our penciled recipe card')),
      scene('Supper is on the table and two ripe peaches are rolling around in a pie tin.',
        'I was thinking cobbler. I got as far as getting the tin out.',
        take('Make a little skillet cobbler', 'baking', 'We split a peach cobbler down the middle and scraped the skillet clean.', 'The skillet’s clean. I’m already thinking about the next peach season.', 'that skillet of peach cobbler'),
        take('Slice the peaches over ice cream', 'plating', 'We put the best peach slices on top and drank the melted ice cream.', 'I could go for another one of those peach bowls right now.', 'the peaches and ice cream'))
    ]
  },
  picnic: {
    n: 'Picnic', min: 65, place: 'park', icon: 'food', fill: 48, fx: { calm: 14, fun: 16 },
    scenes: [
      scene('The cooler is full of sandwiches. A gust catches the edge of the tablecloth.',
        'I thought that was a nice breeze till we nearly lost lunch.',
        take('Make a windbreak with the cooler', 'planning', 'We ate behind the cooler while the tablecloth flapped like a flag.', 'Found a napkin in the hinge of that cooler. How far do you think the others got?', 'that picnic in the wind'),
        take('Look for a sheltered spot by the trees', 'weather', 'We found a pocket of still air by a stand of live oaks.', 'I marked our picnic spot. We can go straight there next time.', 'the shady spot under the oaks')),
      scene('Two different potato salads have arrived in identical tubs. Somebody wrote a tiny A on one lid.',
        'Want to help settle something? Which one has the dill?',
        take('Taste them with your eyes closed', 'tasting', 'We held a blind tasting of potato salad. Both tubs had dill.', 'Checked the recipes. We were right about the dill.', 'our blind potato salad tasting'),
        take('Make a score sheet on a paper plate', 'writing', 'We graded potato salads on a paper plate. The winner had twice the mustard.', 'The score sheet survived the trip. We ought to try pies next.', 'the mustard that won us over')),
      scene('The last sandwich is gone. A flat stone on the picnic table has a little painted door on it.',
        'Think somebody’s making a town? Look by the roots.',
        take('Paint a window on a loose stone', 'painting_art', 'We added a tiny blue window to a row of painted stone houses.', 'Somebody put a flowerpot under your window.', 'the little stone house with the blue window'),
        take('Photograph the tiny street at ground level', 'photography', 'We took a picture down a street of painted stones. A beetle filled the road.', 'That beetle looks about the size of a pickup. Send me a copy?', 'that beetle on the tiny stone street'))
    ]
  },
  catch: {
    n: 'Play catch', min: 45, place: 'park', icon: 'fun', moving: true, fx: { fun: 28, calm: 10 },
    scenes: [
      scene('A softball with a crooked red seam rolls out of an old canvas bag.',
        'How many throws before one of us drops it?',
        take('Start close and take one step back each time', 'throwing', 'We made it to seventeen throws before a bad bounce took the ball away.', 'Seventeen to beat. My shoulder says give me a day.', 'our seventeen catches'),
        take('Keep it easy and switch hands', 'dodging', 'We tried catching with our other hands. Our record was three.', 'I’ve been practicing with a rolled-up sock. I’m up to five.', 'that string of three catches with the wrong hand')),
      scene('Three empty paper cups stand in a row on the grass. A soft foam ball sits on the middle one.',
        'You get to set the rules. I want a rematch if I lose.',
        take('Roll it between the cups for points', 'games', 'We turned a row of cups into the narrowest bowling lane in town.', 'I saved the cups. I want another shot at the middle lane.', 'our paper cup bowling lane'),
        take('Call the cup before you throw', 'throwing', 'We knocked down all three cups and put them straight back up again.', 'You were right. That last one grazed the rim.', 'that last cup we knocked down')),
      scene('Somebody has drawn a big crooked chalk diamond on the pavement beside the field.',
        'We’ve got one ball. Can we play all the bases ourselves?',
        take('Race the ball to first', 'running', 'We ran short sprints to first base. The ball won every time.', 'I checked. We put first base a good ten feet too far out.', 'the ball beating us to first base'),
        take('Trade places after every catch', 'stamina', 'We changed positions after every catch and both forgot who was up to bat.', 'If we get another person we can have a real outfield.', 'our game with nobody up to bat'))
    ]
  },
  workshop: {
    n: 'Fix something together', min: 75, place: 'home', icon: 'work', fx: { purpose: 24, fun: 12 },
    scenes: [
      scene('An old kitchen chair rocks when you touch the back. Somebody has folded an envelope under one foot.',
        'I’ve been meaning to fix this since that envelope had a stamp on it.',
        take('Fit a little wooden foot', 'woodwork', 'We steadied a kitchen chair with a scrap of oak. The envelope went back in the drawer.', 'I keep putting my foot out to steady that chair. Holds just fine.', 'the little oak foot on the chair'),
        take('Make a set of felt pads', 'sewing', 'We cut four felt pads, one a little thicker. The chair slides without a squeak.', 'I sat down with a full cup of coffee. Didn’t spill a drop.', 'the chair we made quiet')),
      scene('A wooden seed box opens with a shower of little paper packets. The old labels have faded.',
        'You can still smell the basil. After that I’m lost.',
        take('Sort the seeds into planting trays', 'gardening', 'We sorted the mystery seeds into trays and left a row for surprises.', 'I marked the sunny end of that tray. We’ll see which ones come up first.', 'our tray of mystery seeds'),
        take('Build dividers for the seed box', 'woodwork', 'We gave every packet a slot. The largest one says “Anybody’s guess.”', 'Found two more packets in my coat. Straight into the guess slot.', 'that seed box full of guesses')),
      scene('A canvas grocery bag has come apart at the handle. There’s a pile of old jeans on the table.',
        'I got all the way to the car before the oranges went everywhere.',
        take('Stitch on two wide denim straps', 'sewing', 'We sewed denim handles on a grocery bag and tried it out with a sack of rice.', 'That bag took a whole load of groceries. I got brave and bought a melon.', 'the denim handles on the grocery bag'),
        take('Design a pocket for the loose fruit', 'design', 'We fitted a little fruit pocket inside the bag. An orange peeks over the top.', 'Guess where my keys ended up. Right beside the oranges.', 'the little pocket for oranges'))
    ]
  },
  stroll: {
    n: 'River walk', min: 55, place: 'river', icon: 'walk', moving: true, fx: { calm: 24, comfort: 8, fun: 10 },
    scenes: [
      scene('An egret takes a long, slow step on the far bank. A tour boat rounds the bend.',
        'I have a bet with myself about where that bird’s going.',
        take('Stay still and watch the water', 'animals', 'We watched an egret follow a little silver fish all the way under the bridge.', 'I saw the egret again. Same spot, same serious look.', 'that egret by the bridge'),
        take('Walk to the next bridge before the boat', 'running', 'We reached the next bridge in time to wave at everyone on the boat.', 'One of those people waved with both hands. Made my day.', 'the people waving from the boat')),
      scene('A blue tile is set crooked in a row of white ones. There’s another one a few steps down.',
        'I’ve walked past here a hundred times. Have those always been blue?',
        take('Look for the pattern around the bend', 'research', 'We followed the blue tiles until they made the outline of a fish.', 'I went back the other way. It’s two fish.', 'that fish we found in the blue tiles'),
        take('Make a quick sketch of the tiles', 'painting_art', 'We drew a crooked blue border on the back of a grocery list.', 'That little drawing would look good around a kitchen window.', 'our drawing on the back of a grocery list')),
      scene('A man on a bench studies a folded map and points in two directions at once.',
        'I did that my first time down here. Think he wants a hand?',
        take('Ask where he’s headed', 'talking', 'We helped a visitor get his bearings. He wanted the very bench he was sitting on.', 'I’m still laughing about that fellow and his bench.', 'the fellow looking for his own bench'),
        take('Walk with him to the nearest sign', 'leading', 'We walked a visitor to a map and found a staircase we had never noticed.', 'Tried those stairs. There’s a little courtyard up there.', 'the stairs we found off the river'))
    ]
  },
  breakfast: {
    n: 'Breakfast tacos', min: 50, place: 'home', icon: 'cup', fill: 50, fx: { comfort: 16, fun: 12 },
    scenes: [
      scene('There’s a skillet full of potatoes on the stove and a stack of warm tortillas beside it.',
        'You get first pick. Eggs or the crisp ones stuck to the pan?',
        take('Scramble eggs into the potatoes', 'stove', 'We made potato and egg tacos and ate the first ones over the sink.', 'I found another tortilla in the towel. There went my plan to save the filling.', 'those tacos we ate over the sink'),
        take('Fold the crispy bits into a taco', 'tasting', 'We split the crisp bottom of the skillet between two tortillas.', 'I’m going to need a bigger skillet if we both want the crispy part.', 'the crispy potatoes at the bottom of the pan')),
      scene('A bowl of green salsa sits next to a bowl of red. An unopened bag of limes lies between them.',
        'One of those needs something. I’ve tasted them too many times to tell.',
        take('Try a squeeze of lime in the green', 'sauces', 'We fixed the green salsa with half a lime and used up the rest on our tacos.', 'Half a lime. I wrote it right on the lid.', 'that half lime in the green salsa'),
        take('Roast a little more tomato for the red', 'grill', 'We stirred roasted tomato into the red salsa. The last spoonful went on a chip.', 'Made a little jar of that red salsa to take along next time.', 'the tomato we roasted for the red salsa')),
      scene('Tacos are ready. A dented coffee pot and a small jar of cinnamon sit on the counter.',
        'I’m giving the coffee another chance. Last time the spoon stood up in it.',
        take('Make a fresh pot with a pinch of cinnamon', 'coffee', 'We drank cinnamon coffee with our tacos and stayed for a second cup.', 'I can still smell cinnamon in the kitchen.', 'our cinnamon coffee'),
        take('Pour it over ice and add milk', 'plating', 'We made iced coffee in jelly jars. The last ice cube held out till the dishes were done.', 'Saved the jars. My good glasses can stay in the cupboard.', 'the iced coffee in jelly jars'))
    ]
  },
  game: {
    n: 'Game night', min: 70, place: 'home', icon: 'fun', fx: { fun: 26, calm: 10 },
    scenes: [
      scene('The dominoes are down to one open end. It shows a six. You have a double six and a six-three.',
        'I’d give a lot to know what’s in your hand.',
        take('Play the double six', 'games', 'I played the double six and got stuck with three points when the round ended.', 'That six-three would have won it. I only had fives left.', 'that double six'),
        take('Turn the open end into a three', 'math', 'I left a three at the end of the line. Everyone else had to pass.', 'Still thinking about that move. I was so sure you’d play the double.', 'the domino game that turned on a three')),
      scene('There’s a pencil, a kitchen timer and a stack of cards with local landmarks on them.',
        'I’m supposed to guess this in a minute? You can’t say the name.',
        take('Draw the outline of the Tower', 'design', 'My sketch of the Tower of the Americas looked enough like a water tower to fool everyone.', 'I kept your sketch. It makes me laugh every time I look at it.', 'that drawing of the Tower'),
        take('Act out the elevator ride', 'acting', 'One little elevator pantomime gave away the Tower of the Americas.', 'That little jump at the top was what gave it away.', 'that imaginary elevator ride')),
      scene('A jigsaw puzzle of the skyline covers half the table. Every piece left in the box is blue.',
        'I’m starting to think somebody took a piece home.',
        take('Group the sky by shade', 'painting_art', 'We sorted the sky into four shades of blue and finished the puzzle before the ice melted.', 'I looked up on my way home. You were right about that purple stripe.', 'the puzzle with four shades of blue'),
        take('Check the floor for the corner piece', 'research', 'We found the missing corner stuck to a slipper under the table.', 'I tapped both shoes out over the box before I put it away.', 'the puzzle piece on the slipper'))
    ]
  },
  photos: {
    n: 'Photo walk', min: 50, place: 'river', icon: 'camera', moving: true, fx: { purpose: 14, fun: 20 },
    scenes: [
      scene('The bridge casts a dark arch on the water. A little wind breaks it into stripes.',
        'Hold up a second. I want to remember how this looks.',
        take('Wait until the water settles', 'photography', 'We caught the bridge and its reflection making a perfect oval.', 'Turn that picture upside down. I bet you can’t tell which way is up.', 'the picture of the bridge in the water'),
        take('Frame just the moving stripes', 'design', 'We filled a frame with ripples. It looked like a bolt of striped cloth.', 'That water picture is my new phone background.', 'the picture of the ripples')),
      scene('An old postcard shows the river from somewhere close by. A tree hides half the view now.',
        'Think we can stand where the photographer stood?',
        take('Line up the arches in the old print', 'history', 'We matched the old postcard to the view and found the same iron rail under our hands.', 'I put the two views side by side. Look how big that tree got.', 'the view we found on that old postcard'),
        take('Take a picture through the branches', 'photography', 'We took our own version of the postcard through a frame of green leaves.', 'I like ours better. I’m getting a print made.', 'our postcard through the leaves')),
      scene('A sparrow lands on the rail. One foot is bright yellow with pollen.',
        'If I move an inch it’ll take off.',
        take('Try a close shot from right here', 'photography', 'We got a picture of a sparrow with one yellow foot just before it flew away.', 'Zoom in on the other foot. There’s a speck of yellow on that one too.', 'the picture of the sparrow with one yellow foot'),
        take('Watch where it flies next', 'animals', 'We watched the sparrow fly straight into a bed of yellow flowers.', 'I found another yellow footprint a little farther down the rail.', 'the sparrow we followed to the flower bed'))
    ]
  },
  music: {
    n: 'Dance hall stories', min: 40, place: 'river', icon: 'mic', fx: { fun: 22, calm: 12 },
    scenes: [
      scene('A folded dance hall ticket has turned up in an old wallet. The ink has rubbed off on the leather.',
        'You can still make out the price if you hold it up. Want to guess?',
        take('Guess a dollar and ask about the place', 'interviewing', 'We traded stories about a dance hall where a dollar got you in and bought a cold soda.', 'Looked again. The soda was a dime extra.', 'that dollar dance hall ticket'),
        take('Trace the faded letters on paper', 'reading', 'We worked out the name on an old ticket by tracing the letters against the light.', 'Found another stub with the name clear as day. You got every letter.', 'those faded letters we traced')),
      scene('A couple across the river practices a slow turn on the paving stones. Both keep looking down.',
        'I spent a whole summer watching my own feet like that.',
        take('Try the turn on the paving stones', 'dancing', 'We tried a turn on the river path and ended up facing the same direction.', 'I tried it in the kitchen. Got all the way around in one turn.', 'our turn by the river'),
        take('Ask who taught the first lesson', 'listening', 'I heard about a first dance lesson in a carport with chalk marks on the concrete.', 'I drew the footprints from memory. There’s one more than I remember needing.', 'the chalk footprints in the carport')),
      scene('A worn picture shows a row of adults lined up by a wall, holding their shoes.',
        'I’ve been trying to remember why everybody took their shoes off that night.',
        take('Ask what happened just before the photo', 'storytelling', 'We heard how a proud custodian kept everybody in socks on his freshly waxed floor.', 'It came back to me. The custodian danced in his socks too.', 'that story about the waxed floor'),
        take('Look for clues in the background', 'research', 'We spotted a sign asking people to leave muddy shoes at the door.', 'I needed a magnifying glass to read that little sign. Good eye.', 'that muddy shoes sign in the old photo'))
    ]
  }
};

// A question the host wants to ask when there is finally time to talk.
// People may value a laugh, a straight answer or a chance to be heard.
const reply = (t, say, skill, like, trust) => ({ t, say, skill, like, trust });
const talk = (ask, ...choices) => ({ ask, choices });
const topics = {
  parent: [
    talk('Do I still give you advice before you ask for it?',
      reply('“Sometimes. Ask me first and I’ll tell you.”', 'Fair enough. I had some all ready, too.', 'talking', 4, 8),
      reply('“You’ve got some for me right now, haven’t you?”', 'Just a little. Check your pockets before you wash your jeans.', 'reading_people', 8, 3)),
    talk('What do you think I wanted to be when I was twenty?',
      reply('Ask what a good day looked like back then', 'Outside by six, home by four. I thought I could do that and still have time to paint.', 'listening', 5, 8),
      reply('“Somebody who got to sleep in?”', 'I’d settle for that right now. I was thinking about painting signs.', 'charm', 9, 3)),
    talk('I keep finding old pictures. I know who everybody is, but when I turn them over the backs are blank.',
      reply('“Tell me the names. I’ll write them down.”', 'Start with the woman in the hat. You’re going to need the whole back of that one.', 'writing', 5, 9),
      reply('“Let’s hear about the funniest one.”', 'There’s a wedding picture where the groom is holding a live chicken. I was hoping you’d ask.', 'storytelling', 8, 4)),
    talk('I catch myself worrying when I go a while without hearing from you.',
      reply('“Even when it’s quiet I’m glad you call.”', 'Good. I keep picking up the phone and putting it back down.', 'listening', 5, 8),
      reply('“A picture of what I ate would do?”', 'Yes, please. I’ll try to keep my opinions on the vegetables to myself.', 'talking', 8, 5))
  ],
  sibling: [
    talk('Settle an argument for me. Who got blamed more often when we were younger?',
      reply('“You did. Sometimes I let you.”', 'Knew it. I’m going to enjoy hearing you say that again.', 'talking', 5, 8),
      reply('“We’re going to need an impartial witness.”', 'You find one. I’ve been working on my opening statement for years.', 'debate', 9, 3)),
    talk('Do I sound like anybody else in the family when I answer the phone?',
      reply('Try an impression', 'That little cough at the start. I hear it now.', 'acting', 9, 3),
      reply('Ask who called and got confused', 'A cousin spent ten minutes telling me something meant for you. I stopped taking notes.', 'listening', 5, 7)),
    talk('I got offered a little more responsibility. Exact same money. What would you say?',
      reply('“Ask for the pay to go with it.”', 'Will you let me practice on you first? You can be the cheap one.', 'negotiating', 5, 9),
      reply('“Do you actually want the job?”', 'You know, you’re the first person who asked me that.', 'listening', 6, 8)),
    talk('I think we ought to have a rule. Nobody has to explain being quiet for a few days.',
      reply('“Deal. Just say when you want company.”', 'Today was one of those days. I’m glad you came.', 'reading_people', 6, 8),
      reply('“Can I still send you bad jokes?”', 'If you find a good one, send that too.', 'charm', 9, 4))
  ],
  cousin: [
    talk('You know the folding table at the family parties? They still put me there with the kids.',
      reply('“Save me a seat.”', 'Bring dominoes. We’ll have the best table in the yard.', 'charm', 9, 4),
      reply('“Want me to say something?”', 'Maybe just pull up a chair. I hate making a fuss.', 'listening', 5, 8)),
    talk('I ran into a lady at the store who knew our whole family. Even the nickname I thought I’d buried.',
      reply('“I’m guessing she still calls you Little Boots.”', 'All because I wore those boots to bed one time.', 'storytelling', 8, 5),
      reply('“Did you ever figure out who she was?”', 'My old bus driver. She made me promise to tell you hello.', 'talking', 5, 7)),
    talk('I keep finding pictures from the family reunion. Somebody gave a nine-year-old the camera.',
      reply('“That was me.”', 'Well, you got a real good picture of my left ear.', 'acting', 8, 5),
      reply('“Did any of them come out?”', 'One of our folks laughing so hard they had to sit down. I’ll get you a copy.', 'listening', 5, 8)),
    talk('My aunt asked if you were eating enough. I said I’d check. You know how she is.',
      reply('“Tell her I’m wasting away.”', 'I’ll clear a shelf in the fridge. She’ll be here by six.', 'charm', 9, 4),
      reply('“Give her my number. She can ask me.”', 'I will. She misses hearing your voice.', 'talking', 5, 9))
  ],
  child: [
    talk('I asked you out because I wanted a little time together. I can pay my own bills, in case you were wondering.',
      reply('“I’m here for the company.”', 'Good. I like getting to be the one who asks.', 'listening', 6, 8),
      reply('“Fine. You can pay mine.”', 'I said I could pay mine. I do have limits.', 'charm', 9, 3)),
    talk('What was the first thing you bought with your own money?',
      reply('Tell the story as best you remember it', 'You should write that one down. I’d like to hear it from you again.', 'storytelling', 6, 7),
      reply('Ask what made that come to mind', 'I found my first pay stub. I thought I was rich for about six hours.', 'listening', 5, 8)),
    talk('I put in for something I might be terrible at. I almost talked myself out of it on the way over.',
      reply('“What made you want to try?”', 'I want to find out what happens when I get to make the decisions.', 'listening', 5, 9),
      reply('“Give me the pitch like I’m hiring.”', 'All right. Try to look a little less proud while I do this.', 'interviewing', 8, 5)),
    talk('I ran into someone who knew you years ago. Do you realize how many stories there are about you?',
      reply('“Which one did you hear?”', 'Something about a borrowed truck and a couch that didn’t fit. I want your version.', 'talking', 7, 6),
      reply('“I’m going to need a lawyer.”', 'It’s too late. I already like their version.', 'acting', 9, 3))
  ],
  partner: [
    talk('Can we go the rest of this visit without talking about what needs doing?',
      reply('“Sure. Tell me something good.”', 'I saw a man teach his dog to carry a little bag of oranges this morning.', 'listening', 6, 8),
      reply('Put your phone away and enjoy the quiet', 'That’s nice too. I was hoping we could just sit a minute.', 'reading_people', 5, 9)),
    talk('If we had a whole afternoon free and no errands, where would you go?',
      reply('Describe a drive out past the city', 'Windows down till we get to the part with the cows. Then we negotiate.', 'storytelling', 8, 5),
      reply('“I’d stay in. What would you pick?”', 'A long lunch somewhere I can watch people go by.', 'talking', 5, 8)),
    talk('I was going to ask you to make a decision for me. Then I realized I knew what I wanted.',
      reply('“Say it out loud anyway.”', 'I’m taking a day off just for me. That did feel good to say.', 'listening', 5, 9),
      reply('“Want me to guess?”', 'You get three guesses. The first two are free.', 'reading_people', 9, 4)),
    talk('You know what I miss? Getting a letter I actually want to open.',
      reply('Fold a little note and hand it over', 'Same-day delivery. I like the service around here.', 'writing', 8, 6),
      reply('Ask about the best letter that ever came', 'A postcard with a whole story in the space beside the stamp. I still have it.', 'listening', 5, 8))
  ],
  friend: [
    talk('I almost stayed home. I’m always a little afraid I’m bothering people when I ask.',
      reply('“Keep asking. I like hearing from you.”', 'I will. I spent ten minutes trying to make that text sound casual.', 'listening', 6, 9),
      reply('“Well, here I am. You’re stuck with me.”', 'That’s a relief. I had a good excuse ready in case you said no.', 'charm', 9, 4)),
    talk('Somebody offered me an old pickup for a song. I’ve got absolutely nowhere to put it.',
      reply('“What would you use it for?”', 'Helping everybody I know move. You may have just saved me a lot of Saturdays.', 'planning', 6, 8),
      reply('“That’s the beginning of a good story.”', 'Wait till you hear what’s growing in the bed.', 'storytelling', 9, 4)),
    talk('I get nervous introducing people. Half the time I forget a name I’ve known for years.',
      reply('“Try introducing me right now.”', 'All right. Here’s the person who got me into this mess.', 'speaking', 8, 5),
      reply('“I’ll say my name first next time.”', 'That would help. I was hoping you’d take the hint.', 'reading_people', 5, 9)),
    talk('I had a rough week. I can give you the short version or we can leave it alone.',
      reply('“I’ve got time for the long one.”', 'It started Monday. I was carrying a cup of coffee and a letter I really needed to keep dry.', 'listening', 5, 9),
      reply('“Let’s take the afternoon off from it.”', 'I like that. Just being out of the house helps.', 'talking', 8, 5))
  ]
};

// The invitation and later conversation refer to the same event, even if
// something else happens between answering the phone and arriving.
export const OCCASIONS = {
  hired: { text: 'You got the job! I want to hear about it.', topic: talk('What are you looking forward to at the new job?',
    reply('“Knowing when the next check comes.”', 'I remember figuring mine down to the last nickel before I’d even worked a day.', 'bookkeeping', 5, 7),
    reply('“Seeing who I’ll be working with.”', 'Learn the names of the people who make the coffee. That worked for me.', 'contacts', 7, 4)) },
  promoted: { text: 'I heard about the promotion. We ought to celebrate.', topic: talk('Does the new job come with a decent chair?',
    reply('“I’ll be lucky if I get to sit down.”', 'Then I’m glad I caught you while I could.', 'charm', 8, 5),
    reply('Tell them who helped you get there', 'Call that person. One of my old coworkers called me once and I still remember what she said.', 'storytelling', 6, 9)) },
  home: { text: 'How many boxes are left? Let’s take a break from unpacking.', topic: talk('Which room did you unpack first?',
    reply('“The kitchen. I needed a cup.”', 'I moved once with a coffee cup in each shoe. Both cups made it.', 'talking', 8, 5),
    reply('“I went straight for the bed.”', 'Good. There’s always one box you can leave for a month.', 'listening', 6, 7)) },
  retired: { text: 'How does it feel to be retired? I’d like to see you.', topic: talk('What did you do with your alarm clock?',
    reply('“I still wake up at the same time.”', 'Then I know who to call when I want breakfast before sunrise.', 'talking', 6, 7),
    reply('“It’s staying in a drawer.”', 'You’ve earned a few late mornings. I’ll call after lunch.', 'charm', 8, 4)) },
  fired: { private: true, text: 'I heard about work. I can come listen if you feel like talking.', topic: talk('Do you want to talk about what happened at work?',
    reply('Tell them how the last day went', 'I’m glad you told me. I’ll keep that between us.', 'talking', 6, 10),
    reply('“Can we leave work out of it today?”', 'Sure. Did I tell you about the rooster that’s taken over the bus stop?', 'listening', 7, 6)) },
  parted: { private: true, text: 'I was thinking of you. Would some company help?', topic: talk('Do you want advice or would you rather I just listen?',
    reply('“Just listen for a little while.”', 'All right. Take your time. I’ve got the afternoon free.', 'talking', 5, 10),
    reply('Ask what got them through a breakup', 'I went to see people who knew me before we met. It felt good to be myself around them.', 'listening', 6, 9)) },
  hospital: { private: true, text: 'Glad you’re back. Feel up to a short visit?', topic: talk('What would make the next few days a little easier?',
    reply('“I could use a friendly face.”', 'You’ve got one right here. I’ll stick around.', 'talking', 7, 9),
    reply('“Tell me something funny.”', 'I spent ten minutes trying to get into the wrong car this morning. The dog in the back was my first clue.', 'listening', 8, 5)) }
};

// The saved line comes from this person's own history. Never invent an
// earlier visit when a legacy record or an invitation is all we have.
// These gatherings keep the park picnic's costs and duration. They have
// their own choices, callbacks and stories, separate from a regular lunch.
const specials = {
  mine: [
    scene('There’s a bakery box tied shut with green yarn. Your name barely fits on the lid.',
      'The icing got a little warm on the way over. Want to see what it says?',
      take('Open it in front of everyone', 'charm', 'My birthday cake wished me a happy bird day.', 'I showed the baker the picture. She asked if I wanted the same thing next year.', 'the bird day cake'),
      take('Write a new message with the spare icing', 'design', 'We put a great big question mark where my age should have been.', 'I kept a picture of that question mark for my birthday.', 'the icing question mark')),
    scene('Someone has tucked a tiny disposable camera under your napkin.',
      'You get the whole roll today. Where do we start?',
      take('Take a picture of the person who planned all this', 'photography', 'I caught my birthday host trying to get a smear of icing off one sleeve.', 'You could have told me about my sleeve before you took it.', 'the icing on your sleeve'),
      take('Hand the camera around the table', 'talking', 'Everyone took a picture of the birthday picnic from their own seat.', 'I had an extra set made. You get the ones with my thumb in them too.', 'the pictures from our seats'))
  ],
  birthday: [
    scene('Two paper plates keep lifting in the breeze. A single candle sticks out of a slice of tres leches.',
      'Give me a hand before the wind makes my wish for me?',
      take('Cup your hands around the candle', 'listening', 'I kept the wind off the birthday candle long enough for a wish.', 'The wish might be working. I’ll tell you next week.', 'the candle in the wind'),
      take('Make a windbreak with the cake box', 'design', 'We built a little fort around a birthday candle.', 'That box is going in my picnic basket for good.', 'our cake box fort')),
    scene('A bright paper bag sits in the middle of the table. Inside are marbles, an old whistle and a blue spinning top.',
      'These were my birthday presents one year. Guess which one I played with the most.',
      take('Try to spin the top', 'talking', 'I spun the birthday top right into a plate of beans.', 'The top still works. It just smells like lunch.', 'the blue top in the beans'),
      take('Ask about the marbles', 'listening', 'I heard how a single green marble used to be worth a whole bag of the others.', 'Found another green one. That makes me rich twice over.', 'the lucky green marble'))
  ],
  reunion: [
    scene('The oldest picture in the album has a strip of masking tape across the bottom. The names have faded.',
      'We’ve got three versions of who that is in the middle. Want to hear them?',
      take('Write all three versions on the back', 'writing', 'I put three different names on the same family photograph.', 'Called around. We were wrong all three times.', 'the relative with three names'),
      take('Recreate the picture at the picnic table', 'photography', 'We posed like the people in the old reunion photograph, down to the crooked hat.', 'Look at the two pictures side by side. You’ve got that same grin.', 'the old photograph and the crooked hat')),
    scene('Six little bowls of potato salad line the table. Somebody has numbered them with a marker.',
      'Nobody will admit which one has the apples in it. Want to be the judge?',
      take('Taste each one and announce a winner', 'tasting', 'I gave the blue ribbon to the potato salad with apples.', 'We finally got the recipe. The secret was a little juice out of the pickle jar.', 'the blue ribbon potato salad'),
      take('Give every bowl a different prize', 'charm', 'Our family reunion had a prize for the most adventurous use of mustard.', 'They’re asking you to judge again. I warned them you’d run out of prizes.', 'the mustard prize'))
  ],
  block: [
    scene('There’s a stack of mismatched dominoes on the picnic table. One of them has six dots drawn on in pen.',
      'That’s our traveling set. Think you can spot the ones that belong together?',
      take('Sort them by the marks on the backs', 'reading_people', 'We sorted three sets of dominoes before the ice in my tea melted.', 'I found the missing double six in the cooler.', 'the three sets of dominoes'),
      take('Make up a rule for the odd pieces', 'talking', 'We made the hand-drawn double six worth a second helping.', 'Someone drew six dots on a napkin and got away with it.', 'the double six rule')),
    scene('A hand-drawn map of the neighborhood is spread across two coolers.',
      'I’m marking the best places to sit outdoors when it’s hot. What should I put on it?',
      take('Mark the shady side of the pavilion', 'design', 'We drew a sun on the neighborhood map and crossed it out wherever we found shade.', 'That shady spot stayed cool all afternoon.', 'our map of the shade'),
      take('Ask for the story behind the big oak', 'listening', 'I learned why everybody in the neighborhood calls the oak the meeting tree.', 'See you under the meeting tree next time.', 'the story of the meeting tree'))
  ],
  meet: [
    scene('A folded paper football lands between the cups before anyone can finish making introductions.',
      'I told you two you’d get along. Will you show us how you fold one?',
      take('Fold a couple more from spare napkins', 'design', 'We made a whole team of paper footballs at the picnic.', 'I just found one in my pocket. Want a rematch?', 'our paper football team'),
      take('Ask the newcomer to demonstrate', 'listening', 'I learned a paper football trick from someone I’d just met.', 'Now you know why I never win at that game.', 'the paper football trick')),
    scene('Everybody brought a bag of the same brand of chips. It takes a moment for all three of you to notice.',
      'Looks like I picked the right people for lunch. Anybody bring dip?',
      take('Mash the avocado with a fork', 'tasting', 'Three bags of chips met one very small avocado.', 'I’m bringing two avocados next time.', 'the tiny avocado and all those chips'),
      take('Propose a blind taste test', 'charm', 'We ranked three identical bags of chips and somehow agreed on a winner.', 'We’re still arguing about the runner-up.', 'the three identical bags of chips'))
  ]
};
const specialTalk = {
  mine: talk('What’s one thing you’d like to do before the next one?',
    reply('“See more of the people I miss.”', 'We could start with another lunch. I don’t need a reason.', 'talking', 6, 9),
    reply('“Learn something I’m terrible at.”', 'You ought to see me try to dance. We could look foolish together.', 'charm', 8, 5)),
  birthday: talk('I used to think I’d have everything figured out by this age.',
    reply('“What surprised you most?”', 'How much I’d like a quiet afternoon with somebody I know.', 'listening', 6, 9),
    reply('“Let me know if you ever do.”', 'You’ll be the first to hear. Don’t wait up.', 'charm', 9, 4)),
  reunion: talk('Who’s going to hang on to all these family stories?',
    reply('“I’d like a copy of the album.”', 'I’ll start with the ones that have dates on them. That ought to take five minutes.', 'writing', 6, 9),
    reply('“Tell me one I haven’t heard.”', 'Have I ever told you how we came home from the lake with the wrong dog?', 'storytelling', 8, 6)),
  block: talk('How’s the neighborhood treating you so far?',
    reply('“I could use a few more familiar faces.”', 'I’ll say hello next time I see you out.', 'talking', 7, 8),
    reply('“I like having a quiet place to come home to.”', 'Me too. I’m usually out early before it gets busy.', 'listening', 6, 6)),
  meet: talk('You both do that thing where you start telling a story and laugh before you get to the end.',
    reply('“Have you been comparing notes?”', 'Only the good ones. There are plenty.', 'charm', 9, 5),
    reply('“Go on, tell us the one about the bus.”', 'All right. First you need to know that my glasses were still on the kitchen table.', 'storytelling', 7, 7))
};
const moments = new Map();
for (const scenes of Object.values(specials)) for (const s of scenes) for (const c of s.choices) moments.set(c.line, c.memory);
for (const d of Object.values(OUTINGS)) {
  for (const s of d.scenes) for (const c of s.choices) moments.set(c.line, c.memory);
}
function remember(role, memory, n) {
  if (n % 2) return talk('Can I tell people about ' + memory + '? I keep wanting to tell that story.',
    reply('“Only if you tell it right.”', 'Then you’d better stick close. I’m going to need somebody to fill in the details.', 'storytelling', 8, 5),
    reply('“Let’s keep that one between us.”', 'Of course. I like having one that’s just ours.', 'talking', 5, 9));
  if (role === 'parent') return talk('I thought about ' + memory + ' on my way over. What do you suppose you’ll remember about us in twenty years?',
    reply('“That you always made time for me.”', 'I worried it wasn’t enough sometimes. I’m glad you felt that way.', 'listening', 6, 9),
    reply('“How much trouble we still get into.”', 'I’ve got a few good years of trouble left in me.', 'charm', 9, 4));
  if (role === 'sibling') return talk('I caught myself laughing about ' + memory + ' in line at the store. Ever get the giggles at the worst possible time?',
    reply('Remind each other of the last time', 'Quit making that face. You’ll get me started again.', 'acting', 9, 4),
    reply('“I can tell when you’re about to lose it.”', 'You always could. All I have to do is look at you.', 'reading_people', 6, 8));
  if (role === 'child') return talk('I was thinking about ' + memory + '. Did you ever get to do things like this with your folks?',
    reply('Tell a story about growing up', 'I’ve heard bits and pieces, but I never knew how that ended.', 'storytelling', 7, 8),
    reply('“I’m glad we get to do this now.”', 'Me too. I want to keep doing it.', 'talking', 5, 9));
  if (role === 'partner') return talk('Remember ' + memory + '? That was my favorite part of that whole week. What was yours?',
    reply('“The way you smiled when you saw me.”', 'Well, look up. I’m doing it again.', 'storytelling', 8, 5),
    reply('“Getting a little time with you.”', 'I like that we can still find time for each other.', 'talking', 6, 9));
  return talk('I had a long day yesterday. Then I remembered ' + memory + '. You ever have one of those days?',
    reply('“What happened yesterday?”', 'I thought you might ask. I could use an ear for a minute.', 'listening', 5, 9),
    reply('“More than I’d care to count.”', 'Well, we’re here now. I’m glad I asked you to come.', 'talking', 8, 5));
}

export function outingFor(k, social, lastLine) {
  if (!Object.hasOwn(OUTINGS, k) || !social) return null;
  const activity = OUTINGS[k], questions = Object.hasOwn(topics, social.role) ? topics[social.role] : topics.friend;
  const visits = Number.isSafeInteger(social.visits) && social.visits > 0 ? social.visits : 0;
  const round = Number.isSafeInteger(social.round) && social.round >= 0 ? social.round : visits;
  const key = social.event === 'birthday' && social.mine ? 'mine' : social.event;
  if (k === 'picnic' && Object.hasOwn(specials, key)) {
    const scenes = specials[key];
    return { activity: { ...activity, n: visitName({ do: k, social }) }, scene: scenes[round % scenes.length], talk: specialTalk[key] };
  }
  const occasion = OCCASIONS[social.occasion];
  const memory = social.regular && visits % 3 === 2 && moments.get(lastLine);
  return {
    activity,
    scene: activity.scenes[round % activity.scenes.length],
    talk: occasion?.topic || (memory ? remember(social.role, memory, Math.floor(visits / 3)) : questions[visits % questions.length])
  };
}

export const visitName = q => ({ birthday: 'Birthday picnic', reunion: 'Family reunion', block: 'Neighborhood picnic', meet: 'Meet a friend' }[q.social?.event] || OUTINGS[q.do].n);
