// The 121 skills in 13 groups (Two-One-Oh, Lists tab). Everybody has them, you and everyone you meet. 0 to 100, better by doing. Every 25 points
// opens a choice of two perks. A perk is data: fx is read by whatever it changes (work.js, needs.js, talk.js, crime.js, combat).
//   fx words: speed (the same work in less time), good (better results), learn (the skill rises faster), pay, tip, price (what you pay), sell (what you
//   get), like (how fast people warm to you), trust, calm (work and trouble wear on you less), tire (less tiring), quiet (heard less far), find, luck, open.
const G = (id, n, list) => ({ id, n, list });
export const GROUPS = [
  G('body', 'Body', [
    ['strength', 'Strength', 'Lift, carry, push and shove.', ['Bent knees', 'Heavy things tire you a third less.', { tire: .33 }], ['Good shoulders', 'Carry a quarter more.', { carry: .25 }]],
    ['stamina', 'Stamina', 'Long days on your feet, long runs, long rides.', ['Second wind', 'Out of breath, you recover twice as fast.', { breath: 1 }], ['Early riser', 'Six hours of sleep do the work of eight.', { sleep: .25 }]],
    ['running', 'Running', 'Run.', ['Long stride', 'Run a tenth faster.', { run: .1 }], ['Light feet', 'Running is heard half as far.', { quiet: .5 }]],
    ['climbing', 'Climbing', 'Fences, ladders, roofs, rock walls.', ['Over the fence', 'Climb a fence without stopping.', { climb: .5 }], ['Sure grip', 'Never slip in the rain.', { slip: 1 }]],
    ['swimming', 'Swimming', 'Pools, rivers and lakes.', ['Easy breath', 'Stay under twice as long.', { under: 1 }], ['Strong kick', 'Swim a quarter faster.', { swim: .25 }]],
    ['cycling', 'Cycling', 'Ride a bicycle.', ['Hill legs', 'Hills cost nothing extra.', { hill: 1 }], ['City rider', 'Ride a sixth faster in traffic.', { ride: .16 }]],
    ['dancing', 'Dancing', 'Cumbia, two-step, or on your own in the kitchen.', ['On the beat', 'People you dance with warm to you faster.', { like: .2 }], ['Loose shoulders', 'A night of dancing takes twice the stress off.', { calm: .2 }]],
    ['boxing', 'Boxing', 'Hit bags, pads and people.', ['Quick jab', 'Punch a fifth faster.', { punch: .2 }], ['Chin down', 'Take a fifth less from fists.', { block: .2 }]],
    ['wrestling', 'Wrestling', 'Hold on, let go, take down.', ['Low center', 'Hard to shove or drag.', { stand: .4 }], ['Good hold', 'A hold lasts half again as long.', { hold: .5 }]],
    ['dodging', 'Dodging', 'Not being where it lands.', ['Side step', 'Step aside twice in a row.', { dodge: 1 }], ['Eyes open', 'You see a swing coming sooner.', { sight: .2 }]],
  ]),
  G('weapons', 'Weapons', [
    ['handguns', 'Handguns', 'Practice at a range.', ['Slow squeeze', 'The first shot goes where you point it.', { aim: .2 }], ['Smooth reload', 'Reload a quarter faster.', { reload: .25 }]],
    ['longguns', 'Long guns', 'Practice at a range or on a lease.', ['Steady rest', 'Leaning on something steadies you twice as much.', { aim: .25 }], ['Cheek weld', 'Less kick.', { kick: .25 }]],
    ['blades', 'Blades', 'Work with a knife, or fight with one.', ['Keep an edge', 'Blades dull half as fast.', { wear: .5 }], ['Close work', 'A quicker second cut.', { swing: .15 }]],
    ['clubs', 'Clubs', 'Bats, pipes, hammers, whatever is in the truck.', ['Follow through', 'Blows land harder.', { hit: .15 }], ['Choke up', 'Swing a sixth faster.', { swing: .16 }]],
    ['throwing', 'Throwing', 'Throw balls, ropes and bottles.', ['Good arm', 'Throw a third farther.', { far: .33 }], ['Soft hands', 'Catch what is thrown to you.', { catch: 1 }]],
    ['archery', 'Archery', 'Draw, hold, let go.', ['Still breath', 'Hold a drawn bow twice as long.', { draw: 1 }], ['Read the wind', 'Arrows drift half as much.', { aim: .2 }]],
  ]),
  G('wheels', 'Wheels, water and air', [
    ['cars', 'Cars', 'Drive.', ['Light foot', 'A fifth less gas.', { gas: .2 }], ['Good brakes', 'Stop shorter, even in the wet.', { brake: .15 }]],
    ['trucks', 'Trucks', 'Drive anything with a trailer or a load.', ['Wide turns', 'Trailers follow where you mean them to.', { turn: .2 }], ['Dock it once', 'Backing up goes a third faster.', { speed: .33 }]],
    ['motorcycles', 'Motorcycles', 'Two wheels and an engine.', ['Lean in', 'Corner a sixth faster.', { turn: .16 }], ['Heads up', 'Drivers who drift over do not surprise you.', { sight: .3 }]],
    ['towing', 'Towing', 'Hook up, winch, haul.', ['Clean hook', 'Hook up in half the time.', { speed: .5 }], ['No new dents', 'Cars arrive as you found them.', { good: .25 }]],
    ['offroad', 'Off-road', 'Mud, sand, creek beds.', ['Read the ground', 'You see where you would sink.', { sight: .4 }], ['Rock it out', 'Get unstuck on your own.', { stuck: .5 }]],
    ['racing', 'Racing', 'Drive fast on purpose.', ['Late braking', 'Brake later and hold the line.', { brake: .2 }], ['Clean launch', 'Off the line first.', { start: .25 }]],
    ['heavy', 'Heavy equipment', 'Backhoes, forklifts, loaders.', ['Soft bucket', 'Set a load down without a sound.', { good: .25 }], ['No wasted moves', 'Dig and stack a quarter faster.', { speed: .25 }]],
    ['boats', 'Boats', 'Barges, bass boats, kayaks.', ['Feel the current', 'The river pushes you half as much.', { drift: .5 }], ['Soft landing', 'Dock without a bump.', { good: .25 }]],
    ['planes', 'Planes', 'Lessons at Stinson, then hours.', ['By the numbers', 'Checks take half as long and miss nothing.', { speed: .5 }], ['Crosswind', 'Land straight in a side wind.', { good: .3 }]],
    ['helicopters', 'Helicopters', 'Lessons, then more lessons.', ['Hold still', 'Hover without drifting.', { good: .3 }], ['Tight spots', 'Set down on a parking lot.', { land: .4 }]],
  ]),
  G('kitchen', 'Kitchen', [
    ['knife', 'Knife work', 'Chop, slice, trim.', ['Claw grip', 'You stop cutting your fingers.', { safe: 1 }], ['Fast board', 'Prep a quarter faster.', { speed: .25 }]],
    ['grill', 'Grill and smoke', 'Fire, coals, wood and hours.', ['Two zones', 'Meat almost never burns.', { burn: .6 }], ['Clean smoke', 'Smoked meat tastes better.', { good: .2 }]],
    ['stove', 'Stove', 'Pans, pots and timing.', ['Three burners', 'Watch three pans at once.', { hands: 1 }], ['Hears it sizzle', 'You know by ear when it is ready.', { sight: .3 }]],
    ['baking', 'Baking', 'Flour, yeast and patience.', ['Good dough', 'Bread rises every time.', { good: .2 }], ['Morning batch', 'Bake double in the same oven time.', { speed: .5 }]],
    ['masa', 'Masa and tortillas', 'Press, pat, flip.', ['Light hand', 'Tortillas puff.', { good: .2 }], ['Stack of fifty', 'Twice as many an hour.', { speed: .5 }]],
    ['sauces', 'Sauces and salsa', 'Roast, grind, simmer, taste.', ['Toast the chiles', 'Deeper flavor from the same things.', { good: .2 }], ['Rescue it', 'Fix a pot that is too salty or too hot.', { fix: 1 }]],
    ['butchery', 'Butchery', 'Break down, bone, trim, tie.', ['No waste', 'A tenth more meat from the same animal.', { yield: .1 }], ['Clean cuts', 'What you cut sells and cooks better.', { good: .15 }]],
    ['coffee', 'Coffee and bar', 'Pull shots, pour beer, mix drinks.', ['Remember the order', 'Regulars tip more.', { tip: .2 }], ['Steady pour', 'Nothing spilled, nothing short.', { good: .2 }]],
    ['plating', 'Plating', 'Make it look like somebody cared.', ['Clean rim', 'The same food pleases people more.', { good: .1 }], ['Hot plates', 'Food stays hot to the table.', { warm: .5 }]],
    ['tasting', 'Tasting', 'Eat widely and pay attention.', ['What is missing', 'You taste what a dish still needs.', { sight: .5 }], ['Name it', 'Learn a recipe by eating it.', { learn: .3 }]],
  ]),
  G('trades', 'Trades', [
    ['framing', 'Framing', 'Walls, joists, rafters.', ['Square corners', 'What you frame stays straight.', { good: .2 }], ['Three hits a nail', 'Frame a quarter faster.', { speed: .25 }]],
    ['roofing', 'Roofing', 'Shingles, metal, tar.', ['Tied off', 'A slip does not become a fall.', { safe: 1 }], ['Dry underneath', 'Your roofs do not leak in a storm.', { good: .25 }]],
    ['masonry', 'Masonry', 'Brick, block, limestone, stucco.', ['Good mud', 'Mortar that does not crack.', { good: .2 }], ['String line', 'Lay a quarter faster.', { speed: .25 }]],
    ['plumbing', 'Plumbing', 'Supply, drain, gas.', ['Turn it off first', 'No floods on your jobs.', { safe: 1 }], ['Hears the leak', 'Find a leak behind a wall.', { sight: .5 }]],
    ['wiring', 'Wiring', 'Panels, outlets, lights.', ['Test it twice', 'You do not get shocked.', { safe: 1 }], ['Neat panel', 'The inspector signs the first time.', { good: .25 }]],
    ['painting', 'Painting', 'Walls, trim, houses.', ['Cut in clean', 'No tape needed.', { speed: .25 }], ['One coat', 'A third less paint.', { save: .33 }]],
    ['welding', 'Welding', 'Steel on steel.', ['Even bead', 'Welds that hold.', { good: .2 }], ['Cool hands', 'No burns.', { safe: 1 }]],
    ['engines', 'Engines', 'Cars, mowers, pumps.', ['Listen first', 'Hear what is wrong before you open it.', { sight: .4 }], ['Junkyard eye', 'Used parts last like new ones.', { save: .3 }]],
    ['bodywork', 'Bodywork', 'Dents, filler, paint.', ['Pull it out', 'Dents cost half as much to fix.', { save: .5 }], ['Matched paint', 'Nobody can tell which door is new.', { good: .25 }]],
    ['electronics', 'Electronics', 'Phones, radios, boards.', ['Steady solder', 'Small things survive your repairs.', { good: .25 }], ['Keep the parts', 'Broken things give parts.', { find: .3 }]],
    ['locks', 'Locks', 'Cylinders, keys, safes, as a trade.', ['Cut from sight', 'Copy a key you have seen up close.', { open: .2 }], ['Oil and patience', 'Stuck locks open for you.', { open: .2 }]],
    ['sewing', 'Sewing', 'Mend, hem, make.', ['Hidden stitch', 'Mended clothes look new.', { good: .2 }], ['Fits you', 'Clothes you alter suit you better.', { like: .05 }]],
    ['woodwork', 'Woodwork', 'Tables, doors, guitars.', ['Measure twice', 'A fifth less wood.', { save: .2 }], ['Hand finish', 'What you make sells for more.', { sell: .2 }]],
    ['appliance', 'Appliance repair', 'Washers, fridges, air conditioners.', ['The usual suspects', 'You guess the part right more often.', { sight: .35 }], ['Same-day fix', 'A quarter faster.', { speed: .25 }]],
  ]),
  G('land', 'Land', [
    ['gardening', 'Gardening', 'Beds, seeds, shade and water.', ['Deep watering', 'Plants need half the water.', { save: .5 }], ['Two crops', 'A fall garden as good as the spring one.', { yield: .3 }]],
    ['landscaping', 'Landscaping', 'Mow, edge, plant, haul.', ['Straight lines', 'Yards you finish bring more work.', { good: .2 }], ['Sharp blades', 'Mow a quarter faster.', { speed: .25 }]],
    ['ranching', 'Ranching', 'Fence, feed, doctor, haul.', ['Count them twice', 'You notice a sick animal early.', { sight: .4 }], ['Tight wire', 'Fences hold twice as long.', { good: .25 }]],
    ['fishing', 'Fishing', 'Lakes, rivers, bridges at dawn.', ['Where they sit', 'You can tell the good holes.', { find: .3 }], ['Patient hands', 'Fewer lost at the bank.', { good: .25 }]],
    ['hunting', 'Hunting', 'Season, license, wind.', ['Read a trail', 'Tracks tell you how long ago.', { sight: .4 }], ['Downwind', 'Animals let you come closer.', { quiet: .4 }]],
    ['riding', 'Riding', 'Horses.', ['Quiet hands', 'Horses settle under you.', { calm: .2 }], ['Good seat', 'You stay on.', { stand: .5 }]],
    ['animals', 'Animal care', 'Dogs, chickens, goats, whatever turns up.', ['They come to you', 'Strange dogs do not bark at you.', { quiet: .5 }], ['Old remedies', 'Small illnesses need no vet.', { save: .4 }]],
    ['weather', 'Reading the weather', 'Watch the sky and be wrong until you are not.', ['Smell of rain', 'You know a day ahead.', { sight: .5 }], ['Ahead of the heat', 'You plan around the hot hours and tire less.', { tire: .2 }]],
  ]),
  G('care', 'Care', [
    ['firstaid', 'First aid', 'Clean it, close it, cover it.', ['Pressure', 'You stop bleeding in half the time.', { speed: .5 }], ['Kit in the truck', 'Bandages go twice as far.', { save: .5 }]],
    ['nursing', 'Nursing', 'Rounds, charts, comfort.', ['Good hands', 'People heal faster in your care.', { good: .2 }], ['On your feet', 'A long shift tires you less.', { tire: .25 }]],
    ['medicine', 'Medicine', 'Find out what it is.', ['Ask again', 'Patients tell you what they left out.', { sight: .3 }], ['Rule it out', 'Fewer tests to the same answer.', { save: .3 }]],
    ['surgery', 'Surgery', 'Years of holding the retractor first.', ['Steady', 'Your hands do not shake when you are tired.', { good: .25 }], ['Small cuts', 'Patients go home a day sooner.', { good: .2 }]],
    ['pharmacy', 'Pharmacy', 'Doses, warnings, counts.', ['Read the label', 'You catch two medicines that fight.', { sight: .4 }], ['Generic', 'Medicine costs you a third less.', { price: .33 }]],
    ['counseling', 'Counseling', 'Sit, ask, wait.', ['Say nothing', 'People fill the silence.', { sight: .3 }], ['Leave it at the door', 'Other people\'s troubles stay out of your sleep.', { calm: .3 }]],
    ['rescue', 'Rescue', 'Water, wrecks, wreckage.', ['Quick look', 'You see the danger before you go in.', { safe: 1 }], ['Drag, do not lift', 'Move somebody twice your size.', { carry: .5 }]],
    ['firefighting', 'Firefighting', 'Hose, ladder, ax.', ['Low and left', 'Find your way through smoke.', { sight: .5 }], ['Hot side', 'Heat hurts you a third less.', { safe: .33 }]],
  ]),
  G('mind', 'Mind', [
    ['reading', 'Reading', 'Books, manuals, letters.', ['Skim', 'Read in half the time.', { speed: .5 }], ['Marginal notes', 'Books teach you a quarter more.', { learn: .25 }]],
    ['writing', 'Writing', 'Letters, reports, articles, books.', ['Plain words', 'What you write is believed more often.', { good: .2 }], ['Every morning', 'You write a quarter more a day.', { speed: .25 }]],
    ['math', 'Math', 'Count, measure, estimate.', ['In your head', 'You see a wrong total at once.', { sight: .5 }], ['Rule of thumb', 'You buy the right amount of material.', { save: .15 }]],
    ['bookkeeping', 'Bookkeeping', 'What came in, what went out.', ['To the penny', 'Drawers balance.', { good: .25 }], ['Follow the money', 'You find what somebody hid in the books.', { sight: .4 }]],
    ['law', 'Law', 'Statutes, filings, deadlines.', ['Read it all', 'Contracts hold no surprises.', { sight: .5 }], ['Know your rights', 'Police questions go better for you.', { calm: .3 }]],
    ['history', 'History', 'Old maps, old people, old papers.', ['Who built this', 'Old buildings tell you things.', { find: .25 }], ['Good stories', 'Older people warm to you faster.', { like: .2 }]],
    ['research', 'Research', 'Know where to look.', ['The right drawer', 'Look things up in half the time.', { speed: .5 }], ['Two sources', 'You notice when a story does not hold.', { sight: .25 }]],
    ['computers', 'Computers', 'Set up, fix, automate.', ['Turn it off and on', 'Most problems go away for you.', { fix: .4 }], ['Script it', 'Office work a quarter faster.', { speed: .25 }]],
    ['hacking', 'Hacking', 'Get in where you are not meant to.', ['Patient guess', 'A second try before anything notices.', { open: .3 }], ['Wipe the log', 'Trails fade sooner.', { trace: .3 }]],
    ['teaching', 'Teaching', 'Show it, say it, let them try.', ['Ask, do not tell', 'People learn faster from you.', { good: .25 }], ['Eyes in the back', 'A room settles when you walk in.', { calm: .25 }]],
    ['languages', 'Languages', 'Spanish, English, and whatever your neighbors speak.', ['Good ear', 'You follow most of what is said around you.', { sight: .3 }], ['In their words', 'People warm to you faster in their own language.', { like: .2 }]],
    ['games', 'Games and strategy', 'Chess, cards, dominoes.', ['Three moves ahead', 'Plans you make go wrong less.', { good: .2 }], ['Poker face', 'Your bluffs hold.', { bluff: .25 }]],
  ]),
  G('people', 'People', [
    ['talking', 'Talking', 'Talk to people, all kinds.', ['Easy opener', 'Strangers give you another minute.', { like: .15 }], ['Change the subject', 'Walk back something you should not have said.', { fix: .5 }]],
    ['listening', 'Listening', 'Let them finish.', ['Remember it', 'Your phone notes down what people like.', { sight: .3 }], ['Lean in', 'People tell you more sooner.', { trust: .2 }]],
    ['reading_people', 'Reading people', 'Faces, hands, pauses.', ['Tell', 'You notice when somebody lies.', { lie: .3 }], ['Room temperature', 'You see how a person feels before you speak.', { sight: .4 }]],
    ['charm', 'Charm', 'Be good company.', ['Good first minute', 'New people start out liking you more.', { like: .2 }], ['Forgiven', 'Small offenses are forgotten sooner.', { fix: .4 }]],
    ['haggling', 'Haggling', 'Ask for less, wait.', ['Walk away', 'A tenth off at markets, lots and yard sales.', { price: .1 }], ['Bundle', 'More off when you buy several.', { price: .08 }]],
    ['selling', 'Selling', 'Find out what they need.', ['Ask first', 'Customers buy more often.', { good: .2 }], ['Add one thing', 'Every sale is a little bigger.', { pay: .1 }]],
    ['speaking', 'Public speaking', 'Stand up and say it.', ['Look at the back row', 'Your voice carries.', { good: .2 }], ['Dry mouth', 'Nerves cost you nothing in front of a crowd.', { calm: .4 }]],
    ['debate', 'Debate', 'Answer the point.', ['Their best argument', 'You see it coming.', { sight: .4 }], ['Short answer', 'Lines of yours get quoted.', { good: .2 }]],
    ['leading', 'Leading', 'Go first, share credit.', ['By name', 'People who work for you stay longer.', { trust: .2 }], ['Clear orders', 'A crew works a tenth faster under you.', { speed: .1 }]],
    ['contacts', 'Making contacts', 'Know somebody who knows somebody.', ['Call you back', 'People return your calls.', { luck: .2 }], ['Introduced', 'A friend of a friend starts out friendly.', { like: .2 }]],
    ['interviewing', 'Interviewing', 'On either side of the desk.', ['Good question', 'You learn one more thing each time.', { sight: .3 }], ['Shined shoes', 'You are hired more often.', { luck: .15 }]],
  ]),
  G('arts', 'Arts', [
    ['guitar', 'Guitar', 'Six strings or twelve.', ['Calluses', 'Play twice as long.', { tire: .5 }], ['By ear', 'Learn a song by hearing it.', { learn: .3 }]],
    ['accordion', 'Accordion', 'Buttons, bellows, conjunto.', ['Full bellows', 'Fill a room without a speaker.', { good: .2 }], ['Old tunes', 'Older crowds tip more.', { tip: .3 }]],
    ['drums', 'Drums and keys', 'Hold it together.', ['Hold the tempo', 'Everyone you play with plays better.', { good: .2 }], ['Sit in', 'Any band will let you join a set.', { like: .15 }]],
    ['singing', 'Singing', 'In the car, at Mass, on a stage.', ['From the chest', 'You do not lose your voice.', { tire: .5 }], ['Second voice', 'Harmony that makes the other singer sound good.', { good: .2 }]],
    ['songwriting', 'Songwriting', 'One true line at a time.', ['Napkin', 'Ideas come while you do other things.', { luck: .25 }], ['The hook', 'People remember the chorus.', { good: .2 }]],
    ['acting', 'Acting', 'Say it as if you meant it.', ['Straight face', 'Your lies hold a little longer.', { bluff: .2 }], ['Another voice', 'Sound like somebody else on the phone.', { bluff: .2 }]],
    ['storytelling', 'Storytelling', 'Porches, bars, bedsides.', ['Pause', 'People listen to the end.', { like: .15 }], ['Told before', 'A story gets better every time you tell it.', { good: .2 }]],
    ['photography', 'Photography', 'Light, distance, waiting.', ['Golden hour', 'Pictures at dawn and dusk sell for more.', { sell: .25 }], ['Unnoticed', 'People forget the camera is there.', { quiet: .3 }]],
    ['painting_art', 'Painting and murals', 'Canvas or a whole wall.', ['Big brush', 'A mural goes a third faster.', { speed: .33 }], ['Good eye', 'Your pictures sell for more.', { sell: .25 }]],
    ['design', 'Design', 'Signs, rooms, menus.', ['Room to breathe', 'Rooms you furnish feel better to be in.', { good: .2 }], ['Good sign', 'A tenth more people come in.', { luck: .1 }]],
  ]),
  G('business', 'Business', [
    ['managing', 'Managing', 'Hours, stock, tempers.', ['Fair schedule', 'Fewer people call in sick.', { luck: .2 }], ['Walk the floor', 'You notice trouble before customers do.', { sight: .3 }]],
    ['hiring', 'Hiring', 'Pick people.', ['Call the references', 'You see who will steal and who will stay.', { sight: .4 }], ['Good word', 'Better people apply.', { luck: .2 }]],
    ['marketing', 'Marketing', 'Be known for something.', ['Word of mouth', 'Happy customers bring one more.', { luck: .2 }], ['Cheap and loud', 'Ads cost a third less.', { price: .33 }]],
    ['realestate', 'Real estate', 'Houses, lots, leases.', ['Good bones', 'You see a cracked slab at the first visit.', { sight: .5 }], ['First to hear', 'Some houses are offered to you before they are listed.', { find: .25 }]],
    ['investing', 'Investing', 'Wait.', ['Read the footnotes', 'You see a bad company coming.', { sight: .3 }], ['Sit on your hands', 'Bad weeks do not worry you.', { calm: .3 }]],
    ['negotiating', 'Negotiating', 'Contracts, raises, settlements.', ['Silence', 'The first number they say gets better.', { pay: .08 }], ['Both win', 'People still like you afterward.', { like: .15 }]],
    ['logistics', 'Logistics', 'The right thing in the right place.', ['Full truck', 'One trip in five saved.', { save: .2 }], ['Know the docks', 'Loading and unloading a quarter faster.', { speed: .25 }]],
  ]),
  G('politics', 'Politics', [
    ['campaigning', 'Campaigning', 'Doors, porches, parades.', ['Good shoes', 'A third more doors in a day.', { speed: .33 }], ['Their street', 'You remember what each block asked for.', { trust: .2 }]],
    ['fundraising', 'Fundraising', 'Ask for money and look them in the eye.', ['Say the number', 'People give a fifth more.', { pay: .2 }], ['Small checks', 'Many givers, few strings.', { like: .1 }]],
    ['policy', 'Policy', 'Read the budget.', ['Page ninety', 'You find where the money is.', { sight: .4 }], ['Plain summary', 'People understand what you want to do.', { good: .2 }]],
    ['coalitions', 'Coalitions', 'Get people who dislike each other into one room.', ['Coffee first', 'Rivals sit down together for you.', { trust: .2 }], ['Count the votes', 'You know before the vote is called.', { sight: .5 }]],
    ['press', 'Press', 'Reporters have a job to do.', ['On the record', 'You are quoted right.', { good: .2 }], ['Friday afternoon', 'Bad news about you runs smaller.', { calm: .3 }]],
  ]),
  G('street', 'Street', [
    ['sneaking', 'Sneaking', 'Shadows, soft shoes, patience.', ['Edge of the stair', 'Floors do not creak under you.', { quiet: .4 }], ['Standing still', 'People look past you.', { seen: .25 }]],
    ['pickpocketing', 'Pickpocketing', 'Crowds and light fingers.', ['Bump and sorry', 'They notice later.', { quiet: .4 }], ['Only the phone', 'You feel what is in a pocket first.', { sight: .4 }]],
    ['lockpicking', 'Lockpicking', 'Somebody else\'s door.', ['Feel for it', 'A slip does not start you over.', { open: .3 }], ['Two at a time', 'Cheap locks open a third faster.', { speed: .33 }]],
    ['hotwiring', 'Hot-wiring', 'Somebody else\'s car.', ['Older models', 'Cars over fifteen years old start quickly.', { speed: .4 }], ['Find the tracker', 'You know where they hide it.', { find: .4 }]],
    ['forgery', 'Forgery', 'Papers that look right.', ['Good stock', 'Papers pass a first look.', { good: .25 }], ['Practice hand', 'Signatures hold up.', { good: .2 }]],
    ['cons', 'Cons', 'Tell people what they hope is true.', ['Their idea', 'The mark brings it up first.', { bluff: .25 }], ['Clean exit', 'They need a day to notice.', { trace: .3 }]],
    ['fencing', 'Fencing goods', 'Sell what has no receipt.', ['Knows a guy', 'A tenth more for stolen things.', { sell: .1 }], ['Clean serials', 'Things are harder to trace.', { trace: .3 }]],
    ['gambling', 'Gambling', 'Cards, dice, dominoes.', ['Know the odds', 'You see a bad bet.', { sight: .4 }], ['Leave ahead', 'Losing hurts less.', { calm: .3 }]],
    ['planning', 'Planning jobs', 'Who, when, which door.', ['Twice around', 'Scouting shows you one more way in.', { find: .4 }], ['Second plan', 'One mistake does not end it.', { luck: .2 }]],
    ['covering', 'Covering tracks', 'Leave it as you found it.', ['Wipe the handle', 'No prints.', { trace: .4 }], ['Same clothes as everybody', 'Descriptions of you are vague.', { seen: .3 }]],
  ]),
];
export const SKILLS = {};
for (const g of GROUPS) g.list = g.list.map(([id, n, how, p1, p2]) => { SKILLS[id] = { id, n, how, group: g.id, perks: { 25: [p1, p2].map(([pn, d, fx], i) => ({ id: `${id}25${'ab'[i]}`, n: pn, d, fx })) } }; return id; });
export const SKILL_IDS = Object.keys(SKILLS);
// what every skill offers at 50, 75 and 100 until its own perks are written: made from the two it opens at 25, one step stronger, and one that
// works for the whole group.
const HIGHER = { 50: ['Practiced', 'What the first perk did, half again as strong.', 1.5], 75: ['Known for it', 'People in the trade have heard of you.', 1], 100: ['Second nature', 'It costs you half the time and none of the nerves.', 2] };
for (const g of GROUPS) for (const id of g.list) { const s = SKILLS[id], [a, b] = s.perks[25], up = (p, k) => Object.fromEntries(Object.entries(p.fx).map(([q, v]) => [q, Math.round(v * k * 100) / 100]));
  s.perks[50] = [{ id: id + '50a', n: `${a.n}, always`, d: `${a.d} Half again as strong.`, fx: up(a, 1.5), needs: a.id }, { id: id + '50b', n: `${b.n}, always`, d: `${b.d} Half again as strong.`, fx: up(b, 1.5), needs: b.id }];
  s.perks[75] = [{ id: id + '75a', n: 'Pass it on', d: `You can teach ${s.n.toLowerCase()} and get paid for it.`, fx: { teach: 1 } }, { id: id + '75b', n: 'Known for it', d: `People who care about ${s.n.toLowerCase()} have heard of you.`, fx: { name: 15 } }];
  s.perks[100] = [{ id: id + '100a', n: 'Second nature', d: 'Half the time, none of the nerves.', fx: { speed: .5, calm: .5 } }, { id: id + '100b', n: 'One of the best', d: 'The best work in the city, when you take your time.', fx: { good: .5 } }]; }
// how good a number is, in words
export const levelWord = v => v < 5 ? 'New to it' : v < 25 ? 'Learning' : v < 50 ? 'Capable' : v < 75 ? 'Good' : v < 95 ? 'Very good' : 'One of the best';
// doing a thing for `min` game minutes at difficulty d (0 to 100) teaches this much: fast at first, slowly near the top, and best when it stretches you
export const gain = (level, min, d = level + 10, k = 1) => { const stretch = d >= level ? 1 : Math.max(.15, 1 - (level - d) / 40); return min / 60 * .6 * k * stretch * (1 - Math.pow(level / 104, 1.6)); };
