// Each story is shared by two particular people across three birthdays.
// Earlier choices supply the setting of the next call and the final keepsake.
// The simulation stores only the project key, host, due age and picked indices.
const choice = (label, skill, text, item, fee = 0) => ({ label, skill, text, item, fee });
const stage = (title, ask, ...choices) => ({ title, ask, choices });
const run = (title, opening, ...steps) => ({ title, opening, steps });
const adult = (g, p) => g.age >= 18 && p.age >= 18;

export const joint = {
  science: run('A science fair project', 'We made a pact to enter the next school science fair.',
    stage('A question after school', () => '“There’s a place at the science fair for a long experiment. Can we grow something together?”',
      choice('Grow beans in jars', 'gardening', 'We put bean seeds beside the glass where we could watch the roots grow.', 'our bean plants'),
      choice('Try native flowers', 'research', 'We planted a row of wildflowers by the back steps and counted what came up.', 'our wildflowers')),
    stage('A new discovery', ([a]) => '“Come see what happened to ' + a + '! There’s something little and green on the leaves.”',
      choice('Keep an insect diary', 'animals', 'We drew the caterpillars we found under the leaves and dated every page.', 'our notebook of drawings'),
      choice('Take a picture every week', 'photography', 'We made a row of pictures showing a caterpillar turning into a butterfly.', 'our photographs')),
    stage('The science fair', ([, b]) => '“I get a whole table for ' + b + '. Will you come early and help me set up?”',
      choice('Make room for questions', 'teaching', 'We had a line of kids waiting to ask questions. Our little scientist answered every one.', 'the questions at the science fair'),
      choice('Set up a display', 'design', 'We pinned the display to a board. A teacher asked to keep it in the classroom.', 'the science fair display'))
  ),
  stall: run('A first market stall', 'We set a goal of opening a booth together at the neighborhood market.',
    stage('First customers', () => '“I’d like to earn a little money on Saturdays. Can we get a booth at the market together?”',
      choice('Try hand-painted cards', 'painting_art', 'We painted little scenes of the neighborhood on folded cards and sold three that morning.', 'our painted cards'),
      choice('Learn to make bunting', 'sewing', 'We made strings of little flags from a bag of fabric scraps. The next booth bought the first string.', 'our strings of flags')),
    stage('A regular order', ([a]) => '“A shop wants to sell ' + a + '. Could you look at the numbers with me?”',
      choice('Count the hours too', 'planning', 'We counted the hours along with the supplies and came up with a fair price.', 'a steady job for the shop'),
      choice('Try a small order', 'talking', 'We talked the owner into trying a few pieces in the front window.', 'a spot in the shop window')),
    stage('One set of keys', ([, b]) => '“We got ' + b + '. I think I’m ready to take over the booth. Can we go through everything once?”',
      choice('Hand over the cash box', 'leading', 'I made sure the change was right and handed over the keys. I got a receipt for my first purchase.', 'the little receipt from the market'),
      choice('Serve one last customer', 'listening', 'We worked the booth side by side one last time. A customer from our very first Saturday stopped in.', 'our last Saturday at the booth'))
  ),
  archive: run('A family recording', 'We picked out a quiet corner of the house for a family history project.',
    stage('While I can still remember', () => '“I’ve been thinking of all the things I wish I’d asked my folks. Want to make a recording with me?”',
      choice('Ask about childhood', 'listening', 'I recorded a story about the first three houses on a street I could barely recognize.', 'the old neighborhood'),
      choice('Ask about a first paycheck', 'talking', 'I heard about a first summer job and a pair of school shoes bought with the first check.', 'that first summer job')),
    stage('The missing names', ([a]) => '“I listened to the part about ' + a + '. I left a name out. Can we go look it up?”',
      choice('Read the old directories', 'research', 'We found the name in a city directory and copied down the address.', 'the street address'),
      choice('Call a relative', 'contacts', 'A relative remembered the name and sent along a picture from a family picnic.', 'the picnic picture')),
    stage('A place for the recording', ([, b]) => '“I put the tape with ' + b + '. Come help me figure out who gets the first copy.”',
      choice('Offer it to the local archive', 'writing', 'We wrote the names out carefully. A librarian put our recording in a box marked Local History.', 'the recording at the library'),
      choice('Make a family gift', 'storytelling', 'We played the recording for the family. Everybody had something to add by the end.', 'the family recording'))
  ),
  cookbook: run('A family cookbook', 'We agreed to track down our favorite family recipes.',
    stage('The recipe drawer', () => '“I’m tired of calling six people every time I want to make supper. Will you help me put a family cookbook together?”',
      choice('Begin with a favorite soup', 'stove', 'We watched a pot of soup all afternoon and finally got the recipe down on paper.', 'our soup recipe'),
      choice('Find the old cookie tin', 'baking', 'I found a cookie recipe folded inside a tin. We made enough to take some to the neighbors.', 'the cookie recipe')),
    stage('A little handwriting', ([a]) => '“I got twelve more recipes after I asked around about ' + a + '. Can you make sense of these notes?”',
      choice('Test the biggest mystery', 'tasting', 'We tried the salsa three ways. The version with the roasted garlic went in the book.', 'the roasted garlic salsa'),
      choice('Ask each cook for a story', 'listening', 'We asked about every hard-to-read note. I wrote down a story about a cake that went to the wrong wedding.', 'the wedding cake story')),
    stage('One more page', ([, b]) => '“I have one blank page after ' + b + '. Come help me finish our book.”',
      choice('Leave room for the next cook', 'writing', 'We wrote a note to the next cook and left room for another recipe.', 'the last page of our cookbook'),
      choice('Add a picture of everyone', 'photography', 'We got the cooks and the dishwashers into one picture and put it in every copy.', 'the picture in our cookbook'))
  ),
  trip: run('A trip for two', 'We set out a map and started planning a trip we could take together.',
    stage('A map on the fridge', () => '“I’ve been circling places on the map. How about taking a few days for ourselves?”',
      choice('Head for the hills', 'weather', 'We picked a stretch of the Hill Country with a cool spot to swim.', 'the hills'),
      choice('Plan for the coast', 'planning', 'We picked a little place on the coast where we could walk to breakfast.', 'the coast')),
    stage('Getting ready', ([a]) => '“A friend just came back from ' + a + '. Want to come over and see the pictures?”',
      choice('Borrow some gear', 'contacts', 'We came home with a picnic basket, a good pair of binoculars and a list of places to stop.', 'our borrowed picnic basket'),
      choice('Save a special dinner for two', 'planning', 'I put $90 toward a nice meal on our trip and tucked the reservation in the map.', 'our dinner reservation', 90)),
    stage('A few days away', ([a, b]) => '“I remembered ' + b + '. We’re off to ' + a + ' in the morning. What do you want to do first?”',
      choice('Get a picture at sunrise', 'photography', 'We were up before anybody else. We framed a picture of the two of us with our long shadows behind us.', 'the sunrise picture from our trip'),
      choice('Find a place to dance', 'dancing', 'We found a little dance floor and stayed for the last turn of the evening.', 'our last dance on the trip'))
  ),
  orchard: run('A little orchard', 'We made plans for a little orchard on an empty corner lot.',
    stage('A corner lot', () => '“The neighbors got permission to plant some fruit trees on that empty lot. Help me get it started?”',
      choice('Ask around for fig trees', 'contacts', 'A neighbor gave us cuttings from a big fig tree. We planted the first row on Saturday.', 'our fig trees'),
      choice('Pitch in for peach trees', 'gardening', 'We bought two young peach trees and brought the neighborhood out for planting day.', 'our peach trees', 40)),
    stage('Watering day', ([a]) => '“We’ve got new leaves on ' + a + '. Could you come by and help work out how to water them this summer?”',
      choice('Start a neighborhood rotation', 'leading', 'I drew up a watering schedule with the neighbors. The last person on the list filled the spare bucket.', 'our watering crew'),
      choice('Set out rain barrels', 'planning', 'We set up covered barrels to catch the rain and marked the water level every week.', 'our rain barrels')),
    stage('The first fruit', ([, b]) => '“Looks like ' + b + ' did the trick. Come help me pick before the birds get everything.”',
      choice('Share the fruit on the block', 'talking', 'We carried a little basket from door to door until everyone had a piece of fruit.', 'the first fruit from our orchard'),
      choice('Make a jar of preserves', 'stove', 'We filled one jar with preserves and passed it down the table at breakfast.', 'our one jar of preserves'))
  ),
  books: run('A traveling library', 'We made plans to start a little library on wheels.',
    stage('One cart of books', () => '“I’ve got a cart we could fix up for a traveling library. Would you help me get the first load together?”',
      choice('Ask the neighbors', 'talking', 'We asked for books on every street. We got a whole box from one house.', 'the books from the neighbors'),
      choice('Try the library sale', 'reading', 'We found a stack of old paperbacks on the free table at the library sale.', 'our free paperbacks')),
    stage('First stop', ([a]) => '“The cart’s ready for ' + a + '. Will you draw up a route with me?”',
      choice('Start at the senior center', 'planning', 'We started at the senior center. A volunteer drew a map of all the shady places to stop.', 'the senior center'),
      choice('Try the farmers market', 'logistics', 'We found a corner of the market and set the cart up beside a flower stand.', 'the market')),
    stage('A regular crowd', ([, b]) => '“They’re asking us back at ' + b + '. Think we could put on a reading?”',
      choice('Read a short story', 'storytelling', 'I read a story to a ring of people sitting in folding chairs beside the book cart.', 'our reading by the book cart'),
      choice('Gather some local writers', 'contacts', 'I found two neighborhood writers for the first reading. A third one showed up early for the next.', 'our traveling library'))
  )
};

export function jointIdea(g, p) {
  if (g.people.project || p.dead || p.rift || p.quiet || p.bond < 54 || g.age < 18) return null;
  const relative = ['child', 'grandchild', 'nibling', 'sibling'].includes(p.kind);
  let key;
  if (p.age >= 6 && p.age <= 11 && relative) key = 'science';
  else if (p.age >= 12 && p.age <= 16 && relative) key = 'stall';
  else if (adult(g, p)) {
    if (p.kind === 'partner') key = 'trip';
    else if (['grandparent', 'parent', 'aunt'].includes(p.kind)) key = 'archive';
    else if (p.kind === 'cousin' || p.kind === 'sibling') key = 'cookbook';
    else if (['child', 'grandchild', 'nibling'].includes(p.kind)) key = 'orchard';
    else if (['neighbor', 'mentor', 'friend'].includes(p.kind)) key = 'books';
  }
  if (!key || g.people.jointDone?.[key] || g.age < (p.takeBreak || 0)) return null;
  return key;
}

export function projectScene(g, d) {
  const steps = joint[d.project].steps;
  const step = steps[d.step];
  const prior = (g.people.project?.choices || []).map((index, i) => steps[i].choices[index].item);
  return { title: step.title, ask: step.ask(prior), choices: step.choices, final: d.step === steps.length - 1 };
}
