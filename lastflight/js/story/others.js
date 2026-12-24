// The other people who are still here: who they are, where they live, what they say and what they need. Only words and numbers; others.js makes them happen.
// {n} whoever is talking, {you} your first name, {place} {street} where something is. Everybody here is invented; the places are real.
export const PEOPLE = [
  {
    id: 'cathedral', n: 'San Fernando', ic: 'candle', from: 5, land: 'sanfernando', u: 3, v: 35, color: '#e8e2d0',
    hear: 'The doors of San Fernando are open. All day, all night. Nobody asks you anything there. If you\'re tired, that\'s where I\'d go.',
    boss: { n: 'Sister Pilar Duarte', first: 'Sister Pilar', g: 'f', body: 'f_long', L: { top: 0x2a2a30, hair: 0xb8b2a8, skin: 0xb67c54, age: .7 }, outfit: { top: { k: 'wear_uniformdress', c: 0x2f3038, c2: 0xf2efe8 }, shoes: { k: 'wear_flats', c: 0x22242a }, hat: { k: 'wear_bandana', c: 0x33343c } }, act: 'crossed' },
    folk: [['m_old', 'sitground', -3, 1.5], ['f_shirt', 'talk', 4, 2.4], ['m_tee', 'pray', 6.5, -1], ['f_old', 'sitground', -6, 3], ['m_flannel', 'work', 8, 3.4], ['f_curly', 'talk', 5, 3.6]], guards: 1, arms: 'bat',
    first: 'Come up the steps, they\'re swept. I\'m Sister Pilar. We have soup, blankets and forty-one people who snore. What can we do for you?',
    again: ['You\'re still walking around. Good. Sit a minute.', 'There\'s soup. There is always soup. Some days that\'s all I know for certain.', 'We rang the bells yesterday. Did you hear them out where you are?'],
    friend: ['There you are. Two people asked me about you this week. I told them you eat.', 'Sit. You don\'t have to be useful for five minutes.'],
    cold: ['The door is open. It\'s open for you too, even after that. Think about why.'],
    news: ['Two families came in from the south side on foot. They walked at noon, when it\'s hottest. They say the dead don\'t lift their heads in the heat.', 'Somebody leaves bread on the side steps before light. We\'ve stopped trying to catch them at it.', 'A man came in who hadn\'t spoken in nine days. He asked for salt. We all pretended it was ordinary.'],
    sells: ['candle', 'blanket', 'beans', 'bread', 'water', 'bandage'],
    jobs: [
      { id: 'candles', k: 'bring', need: { candle: 6 }, rep: 14, give: { soup: 4, blanket: 1 }, t: 'We go through candles the way other people go through water. People light one for each name. If you can find six, that\'s six names.', done: 'Six. We\'ll light the first one for whoever made them.' },
      { id: 'meds', k: 'bring', need: { antibio: 2, bandage: 4 }, rep: 22, give: { medkit: 1, water: 6 }, t: 'There\'s a fever going round the cots. I need two courses of antibiotics and clean bandages, and I need them before Sunday.', done: 'You found them. Mr. Olivares has been bargaining with God since Thursday. I\'ll tell him who it was.' },
      { id: 'walk', k: 'clear', n: 22, r: 120, rep: 20, give: { beans: 5, candle: 4 }, t: 'They\'ve started standing in the plaza at night. People are afraid to go out for water. Could you make it quiet out there?', done: 'I went out this morning and I heard pigeons. Just pigeons.' },
      { id: 'letter', k: 'letter', to: 'quad', rep: 16, give: { ration: 3 }, t: 'There\'s a soldier at Fort Sam whose mother is on our third row of cots. She wrote to him. It\'s one page. Would you carry it?', done: 'He read it twice and asked for a pencil. Tell Sister Pilar the answer is coming.' },
      { id: 'more', k: 'bring', need: { rice: 2, beans: 4 }, rep: 10, give: { bandage: 3, candle: 2 }, t: 'Fifty-three now. I\'d take rice and beans, whatever you can spare.', done: 'That\'s two suppers. Thank you. That\'s two whole suppers.', again: 1 }
    ]
  },
  {
    id: 'quad', n: 'Fort Sam, the Quadrangle', ic: 'star', from: 7, land: 'quadrangle', u: 4, v: 30, color: '#7fe08a', deer: 1,
    hear: 'There are soldiers at Fort Sam who never left. They closed the old stone gate at the Quadrangle and they\'re holding it. They want names for a list. They say the list matters.',
    boss: { n: 'First Sergeant Lorraine Pickett', first: 'Sergeant Pickett', g: 'f', body: 'f_army', L: { skin: 0x6a4028, hair: 0x1a1410 }, act: 'hips' },
    folk: [['m_army', 'talk', -5, 1.4], ['f_army', 'talk', -5.9, 2.4], ['m_army', 'work', 7, -2], ['m_tee', 'sitground', 9, 2.5], ['f_scrub', 'work', -9, -3]], guards: 4, arms: 'carbine',
    first: 'Stop there. Hands where the tower can see them. Good. Name, and how many are with you? It goes on the list. When they ask who was here, there will be a list.',
    again: ['Name\'s already on the list. Go ahead.', 'We had thirty-one through the gate this week. Eleven stayed. The deer are up two.', 'If you came for ammunition, say so. I like people who say so.'],
    friend: ['Open it up, it\'s {you}.', 'You ever want a uniform, I have six and nobody to put in them.'],
    cold: ['I wrote down what you did, too. Same list.'],
    news: ['The one herd we\'ve been tracking splits every time it hits the river. Bridges are the place to be on the wrong side of.', 'There\'s a checkpoint of ours that stopped answering. The crates are still there. I\'d rather you had them than the Tow Yard.', 'Randolph still flies. Once a month. Colonel over there is counting seats and I\'m counting people. We don\'t come out even.'],
    sells: ['a556', 'a9', 'a12', 'ration', 'bandage', 'battery', 'medkit'],
    jobs: [
      { id: 'gate', k: 'clear', n: 30, r: 170, rep: 20, give: { a556: 60, ration: 4 }, t: 'They stack up on the south wall every night. My people are tired and I\'m short of rounds. Thin them out. Any way you like.', done: 'We slept in shifts of six instead of three. That\'s you. Take these.' },
      { id: 'batt', k: 'bring', need: { battery: 6, parts: 3 }, rep: 18, give: { a9: 40, grenade: 2 }, t: 'Radio\'s dying. Six batteries and some parts and we can talk to Randolph again.', done: 'Randolph says hello. Randolph says how many. I said ask me tomorrow.' },
      { id: 'letter2', k: 'letter', to: 'market', rep: 14, give: { a12: 20 }, t: 'Take this to the woman who runs the market. It says we\'ll walk her people to the river and back on Saturdays. It says it politely. I wrote it four times.', done: 'She read it, folded it, and said: tell that woman I accept. And tell her to come and eat something.' },
      { id: 'more', k: 'bring', need: { fuel: 4 }, rep: 12, give: { a556: 40, ration: 2 }, t: 'Fuel. Always fuel. Four cans keeps the lights on the wall for a week.', done: 'That\'s a week of being able to see them coming.', again: 1 }
    ]
  },
  {
    id: 'market', n: 'The market', ic: 'swap', from: 10, land: 'marketsquare', u: 6, v: 24, color: '#f4b61f',
    hear: 'Somebody opened the market downtown again. El Mercado. It\'s six tables and a rope, and it\'s the best news I\'ve read all week. Bring something, take something. Mornings until dark.',
    boss: { n: 'Amparo Quiroga', first: 'Amparo', g: 'f', body: 'f_apron', L: { top: 0xb0302a, acc: 0xf0e6d0, hair: 0x8a8278, skin: 0xb67c54, age: .6 }, act: 'hold' },
    folk: [['m_cow', 'talk', -4, 2], ['f_shirt', 'talk', -4.9, 3], ['m_old', 'sitground', 6, 3], ['f_track', 'work', 9, -1], ['m_charro', 'cheer', -8, -1.5], ['m_courier', 'talk', 11, 2], ['f_overall', 'talk', 11.8, 3]], guards: 2, arms: 'shotgun', stalls: 4,
    first: 'You came in on your own feet. Good. The coffee is mostly chicory. I sold candles on this square for thirty-one years and I am not going to stop because of this. What did you bring?',
    again: ['Look around. If it\'s on a table, it\'s for trade. If it\'s on a person, ask.', 'Eggs today. Don\'t tell everybody at once.', 'You\'re thinner. Everybody\'s thinner. Eat something while you look.'],
    friend: ['For you I have something under the table.', 'My good customer. Don\'t make a face, you are.'],
    cold: ['You can look. Your hands stay out of the boxes.'],
    news: ['The Tow Yard wants a cut of my tables. I told them what I told the city in 1998.', 'A boy from Pleasanton brought forty pounds of peaches on a bicycle trailer. He says the orchards are all like that. Nobody\'s picking.', 'People are saying somebody\'s baking at the old brewery. If it\'s true I want to know about it before anybody else does.'],
    sells: ['beans', 'rice', 'peaches', 'eggs', 'tomato', 'greens', 'seeds', 'cloth', 'candle', 'parts', 'scrap', 'fuel', 'soup', 'wood', 'machete'],
    jobs: [
      { id: 'seeds', k: 'bring', need: { seeds: 4 }, rep: 15, give: { eggs: 2, tomato: 4, fuel: 2 }, t: 'Everybody wants tomatoes and nobody wants to wait for them. Bring me seeds. Four packets. I know a woman with a roof.', done: 'In sixty days you come back and you eat one of these. With salt. That\'s part of the price.' },
      { id: 'cart', k: 'bring', need: { scrap: 6, wood: 4 }, rep: 14, give: { parts: 4, peaches: 3 }, t: 'My tables are doors on sawhorses. I need lumber and metal, and then it\'s a market and not a yard sale.', done: 'Look at that. Shelves. I had forgotten about shelves.' },
      { id: 'nephew', k: 'find', rep: 26, give: { fuel: 4, beans: 6, soup: 4 }, t: 'My nephew went out on Tuesday with a bag of batteries. He isn\'t stupid, so something is standing in front of his door. He\'d be near {street}. Bring him home and I\'ll owe you, and I don\'t like owing.', done: 'He\'s asleep under the candle table. He ate for an hour. Take this, and don\'t argue with me.' },
      { id: 'letter3', k: 'letter', to: 'pearl', rep: 14, give: { seeds: 2, eggs: 2 }, t: 'There\'s somebody baking at the brewery. Take them this. It\'s sourdough starter, from my mother\'s mother. Carry it like a baby.', done: 'He held the jar up to the light and didn\'t say anything for a while. Then he said: tell her I\'ll feed it.' },
      { id: 'more', k: 'bring', need: { cloth: 6 }, rep: 10, give: { rice: 2, tomato: 3 }, t: 'Cloth. Any kind. People are wearing through at the knees.', done: 'That\'s nine pairs of pants, if I cut it right.', again: 1 }
    ]
  },
  {
    id: 'pearl', n: 'The brewery', ic: 'bread', from: 24, land: 'pearl', u: 4, v: 33, color: '#ff9d5c',
    hear: 'I smelled bread. I want to be careful about this, because I don\'t want to start anything. But I was north of downtown this morning, by the old brewery, and I smelled bread.',
    boss: { n: 'Ellis Moreau', first: 'Ellis', g: 'm', body: 'm_chef', L: { top: 0xe9e4d6, acc: 0xeee8da, hair: 0x2a1c14, skin: 0x8a5636 }, act: 'crossed' },
    folk: [['f_apron', 'work', -4, 1], ['m_apron', 'work', -6, 1.6], ['f_shirt', 'talk', 5, 3], ['m_vest', 'talk', 5.9, 4], ['m_old', 'sitground', 8, -1.4], ['f_curly', 'cheer', -9, 3]], guards: 2, arms: 'rifle',
    first: 'You smelled it. Everybody smells it. I\'m Ellis. There\'s one oven, nine of us, and a line. The rule is nobody buys two. What are you good at?',
    again: ['It\'s out in ten minutes. It\'s always out in ten minutes.', 'We\'re on the roof now. Beans, squash, okra. The okra is winning.', 'Friday there\'s music. Bring a chair if you own one.'],
    friend: ['Heel\'s yours. I saved it.', 'If the world had gone differently you\'d have hated my prices.'],
    cold: ['We\'re out. For you we\'re out.'],
    news: ['Somebody\'s got the pumps going at the springs. Or they\'re about to. I heard hammering.', 'The river\'s so clear now you can count the bicycles in it.', 'There are deer sleeping in the parking garage. Second level. We take the stairs very quietly.'],
    sells: ['bread', 'coffee', 'greens', 'tomato', 'eggs', 'water', 'soup', 'whiskey', 'candle'],
    jobs: [
      { id: 'flour', k: 'bring', need: { masa: 3 }, rep: 16, give: { bread: 5, greens: 4 }, t: 'I can bake with anything that was ever a grain. Masa, meal, cereal, I don\'t care. Three bags and nobody in that line goes home without.', done: 'That\'s a hundred and twenty loaves. You don\'t know what you just did. Go stand by the oven a minute.' },
      { id: 'wood', k: 'bring', need: { wood: 12 }, rep: 12, give: { bread: 4, coffee: 3 }, t: 'The oven eats more than we do. A dozen boards, dry ones.', done: 'Pecan. Somebody\'s old fence was pecan. You\'ll taste it.' },
      { id: 'roof', k: 'clear', n: 26, r: 150, rep: 20, give: { bread: 6, eggs: 3, fuel: 2 }, t: 'They follow the smell, too. Not the bread, the people. Clean up around the place and I\'ll bake you something with your name on it.', done: 'It says {you}. The Y came out a little burned.' },
      { id: 'more', k: 'bring', need: { greens: 3, eggs: 1 }, rep: 10, give: { bread: 4 }, t: 'Greens and eggs. I\'m making a thing. Don\'t ask me what until it\'s done.', done: 'It\'s a pie. I didn\'t know either.', again: 1 }
    ]
  }
];
// a crew that takes what it wants. they cleared the highways with tow trucks and now they charge for it
export const TOW = {
  n: 'The Tow Yard', from: 15, boss: 'Royce Tackett', hear: 'If you\'re driving: there\'s a crew on the big roads with tow trucks. They call themselves the Tow Yard. They cleared the lanes, I\'ll give them that. Now they stand in them.',
  toll: ['Morning. This road used to be four hundred cars deep. We moved them. You\'re welcome. It\'s two cans of gas, or four of anything you can eat.', 'You know how this goes. Two of gas or four of food. Then you have a nice day.'], known: ['It\'s {you}. Same as last time.', 'Window down. Oh. It\'s you. You going to be reasonable again?'],
  paid: ['See? Roads cost money.', 'Tie this on your antenna. Anybody stops you before Thursday, they\'ll see it.'], half: ['Half. Because you asked like a person. Next time bring the rest.', 'No. Whole or nothing.'], angry: ['Okay. Okay. That\'s how you want to be remembered.', 'Boys. This one says no.'],
  friend: 'Amparo\'s? All right. My mother buys candles from her. Go on.', night: 'We\'re not here to hurt anybody. We\'re here for the gas and whatever\'s in that chest. Four minutes and you never see us again.', stole: 'The lock on the chest is cut. There is a yellow ribbon tied to the hasp.'
};
// somebody who preaches the end. they walk at dusk, with candles, and they would like company
export const VIGIL = {
  n: 'The Vigil', from: 12, boss: { n: 'Brother Amos Leland', first: 'Brother Amos', g: 'm', body: 'm_robe', L: { pants: 0xd8cfba, shoes: 0x8a7a64, top: 0xe6e0d0, hair: 0xd8d2c6, beard: 0xd8d2c6, skin: 0xd9a47c, age: .8 } },
  first: 'Good evening. We\'re walking to the river. We walk every night it doesn\'t rain. You don\'t have to believe anything. You only have to walk.', again: ['You again. The road\'s the same. Come along or don\'t, it\'s good to see a face.', 'We lost one on Tuesday. He sat down on a curb and wouldn\'t get up. We sat with him until he would.'],
  why: 'Because it ended. I know everybody\'s busy pretending it\'s paused. It ended, and we\'re still here, and I find that very interesting. So we walk around in it.', walked: 'That\'s the river. Listen to it. It has no idea.', no: 'Then sleep well. Leave a light in a window if you think of it. We count them.', offer: 'My knees are going. I\'d like to be somewhere with a wall, if somebody asked me.'
};
// people on the road, one or two at a time
export const DRIFT = {
  hello: ['Hey. We\'re only walking. We\'re not anybody.', 'Don\'t get up on our account. You\'re alive, right? Say something.', 'I\'ve got nothing you want. I checked. What are you looking at me like that for?', 'Is this still San Antonio? I\'ve been following the train tracks since Luling.'],
  where: ['North. Everybody says north. I never met anybody who came back from there and said it, though.', 'My sister\'s in Corpus. I know. I know. But I have to go and see.', 'Nowhere. It\'s better than sitting still. Things find you when you sit still.', 'I heard there\'s a market. With tables. I want to see a table with things on it.'],
  news: ['There\'s a place back there on {street}. {what}. I didn\'t go in. I\'m alone, I don\'t go in.', 'If you\'re desperate, {street}. {what}. I counted six of them standing around it and kept walking.', 'I\'ll tell you for a drink of water: {street}. {what}. Nobody\'s been at it yet.'],
  what: { check: 'An army checkpoint, and the crates are still shut', bus: 'A bus with everybody\'s luggage in front of it', truck: 'A truck on its side, food all over the road', camp: 'Tents. Nobody home for a long time', clinic: 'One of those field hospitals. White tents', drop: 'A parachute, with the pallet still under it', pile: 'A pile-up. Trunks nobody ever opened', block: 'A barricade, and boxes behind it', graves: 'Graves. Somebody dug them well', word: 'Somebody painted the road' },
  house: ['A house. With other people in it. ...Do you mean it?', 'What do I have to do? ...Nothing? There\'s always something.'], one: 'One night. I\'ll be gone before anybody\'s up. I can fix things, if there are things.', no: ['Okay. Good luck. Shut your gate.', 'That\'s fair. I wouldn\'t either.'], gone: 'The blanket is folded on the step. On top of it: {gift}.', took: 'The blanket is gone. So is {gift}.'
};
// how word gets around
export const WORD = {
  bring: ['Somebody brought {what} to {place}. They didn\'t leave a name. {place} left one for them. It starts with {init}.'], clear: ['It\'s quiet around {place} tonight. Somebody made it quiet. I saw the brass in the street.'], find: ['A boy who was missing is home. I\'m not going to say more than that. I just wanted to say that much.'],
  tow: ['The Tow Yard had a bad day. I\'m not going to pretend I\'m sorry.'], help: ['Somebody came', 'They walked over from {place} when they heard. They brought their own chairs.']
};
