// The first 84 ladders keep the original city's hourly rates, titles, tips,
// skills and papers. Each line below adds a project unique to that workplace.
import { JOB_LIST } from '../people/data/jobs.js';

const sectors = {
  'Shops & service': {
    grocery: 'open a produce stand near the checkout lanes',
    retail: 'set up a window display for Fiesta',
    gasclerk: 'start a breakfast counter for the early shift',
    pawnclerk: 'catalog a collection of antique watches',
    florist: 'decorate the river barges for a wedding party',
    barber: 'run a free haircut day before classes start',
    laundry: 'offer pickup for the nearby hotels',
    storageclerk: 'tag the units before the office moves',
    cleaner: 'restore the ballroom after a quinceañera',
    janitor: 'organize the evening shift in a new building',
    seamstress: 'fit the entire dance company before opening night',
    funeral: 'put together an album of family tributes'
  },
  'Food & hospitality': {
    kitchen: 'serve the first supper in a new courtyard',
    server: 'plan table service for a family of forty',
    fastfood: 'open a second drive-through lane',
    barista: 'test a new cold brew at the morning market',
    bartender: 'design a round of drinks with no alcohol',
    baker: 'make three hundred conchas for a neighborhood breakfast',
    hotel: 'host an out-of-town marching band',
    cinema: 'bring back the Saturday matinee',
    fun: 'organize a pinball tournament',
    golf: 'prepare the clubhouse for an amateur tournament',
    tourguide: 'trace the old streetcar line on a walking tour',
    barge: 'try a quiet morning trip along the river',
    rides: 'bring a traveling fair to the midway'
  },
  'Transport & flight': {
    delivery: 'combine two routes on opposite sides of town',
    rideshare: 'coordinate pickups after a sold-out concert',
    tow: 'offer roadside help at a charity road race',
    trucker: 'arrange a regular run between the port and the rail yard',
    busdriver: 'pilot a new route to the hospital district',
    mail: 'organize the holiday parcel drive',
    ramp: 'coordinate arrivals for a college bowl game',
    pilot: 'bring a restored plane to an air show at Stinson'
  },
  'Trades & industry': {
    mechanic: 'get an old touring car ready for the parade',
    bodyshop: 'match the original paint on a fifty-year-old pickup',
    carwash: 'run a fundraiser with the local band boosters',
    builder: 'turn an empty warehouse into a dance hall',
    plumber: 'survey old fountains in the park',
    electrician: 'plan the lighting for a new courtyard',
    hvac: 'set up a summer cooling center',
    welder: 'prepare steel arches for a public garden',
    lineman: 'map requests for new service outside the loop',
    factory: 'work out a better handoff between shifts',
    warehouse: 'organize a regional food drive',
    locksmith: 'restore the hardware on an old hotel entrance'
  },
  'Outdoors & science': {
    landscaper: 'plant a garden that can survive August',
    ranchhand: 'raise a new show herd for the stock show',
    citycrew: 'restore a walking trail along the creek',
    zookeeper: 'plan a shaded viewing area for the new enclosure'
  },
  'Health & care': {
    nurse: 'make the overnight handoff easier for new nurses',
    doctor: 'organize a clinic for people who work nights',
    medoffice: 'shorten the wait for first appointments',
    dentist: 'put on a day of free checkups',
    pharmacy: 'set up a home delivery service',
    vet: 'staff a mobile clinic for working dogs',
    homeaide: 'organize a neighborhood lunch club for seniors'
  },
  'Public service': {
    police: 'plan safe crossings for the river parade',
    deputy: 'organize a countywide lost-property fair',
    fire: 'run an open house at the station',
    security: 'coordinate entrances for a sold-out show',
    airman: 'welcome incoming airmen at a base picnic',
    soldier: 'plan a homecoming for returning families',
    basecivil: 'set up a hiring fair for retiring service members',
    court: 'open a waiting room for families',
    cityhall: 'bring permit hours to the neighborhood libraries',
    politicalstaff: 'organize a town hall on the bus schedule'
  },
  'Business & law': {
    office: 'bring a satellite office to the West Side',
    callcenter: 'try a new schedule for the bilingual team',
    bank: 'open a branch at the public market',
    lawyer: 'arrange a free evening of housing consultations',
    realtor: 'find a new storefront for a family bakery'
  },
  'Technology & media': {
    tech: 'build a scheduling app for a volunteer crew',
    press: 'document a week on the overnight bus route',
    radio: 'record an oral history of the old dance halls'
  },
  'Education & culture': {
    childcare: 'start an outdoor story hour',
    teacher: 'publish an anthology of student stories',
    college: 'set up a mentoring program for new students',
    library: 'take a bookmobile to the far side of the county',
    museum: 'mount an exhibit of old Fiesta medals',
    priest: 'open a neighborhood food pantry',
    gym: 'start a low-cost class for beginners',
    musician: 'settle the lineup for a riverfront show',
    artist: 'lead a community mural project',
    photographer: 'photograph three generations in one afternoon'
  }
};

const extra = [];
function add(group, id, n, skill, degree, titles, wages, project) {
  const ranks = titles.split('|').map((n, i) => ({ n, pay: wages[i] }));
  extra.push({ id, n, group, skill, degree, ranks, project, tips: 0, papers: {}, added: true });
}
let group = 'Transport & flight';
add(group, 'dispatchair', 'Flight dispatch', 'weather', 'flight', 'Dispatch aide|Flight dispatcher|Operations chief|Director of flight operations', [23, 37, 55, 82], 'find new routes for a week of summer storms');
add(group, 'airframe', 'Aircraft maintenance', 'engines', 'trades', 'Hangar assistant|Airframe mechanic|Lead mechanic|Hangar superintendent', [21, 33, 46, 62], 'reopen an old hangar at Kelly');
add(group, 'rail', 'Rail operations', 'logistics', '', 'Yard clerk|Conductor|Engineer|Terminal manager', [19, 32, 43, 58], 'bring the vintage passenger train back for a weekend');
add(group, 'transitplanner', 'Transit planning', 'planning', 'engineering', 'Route analyst|Service planner|Network planner|Transit director', [26, 37, 49, 65], 'plan an express bus from downtown to the airport');
add(group, 'aerospace', 'Aerospace engineering', 'planes', 'engineering', 'Junior engineer|Flight engineer|Test director|Chief engineer', [34, 52, 72, 98], 'put together a flight simulator for new crews');

group = 'Shops & service';
add(group, 'books', 'Bookshop', 'reading', '', 'Shelver|Bookseller|Book buyer|Shop owner', [13, 17, 24, 33], 'organize a book fair featuring local writers');
add(group, 'watch', 'Watch repair', 'electronics', '', 'Bench helper|Watchmaker|Restoration specialist|Shop owner', [16, 24, 32, 44], 'restore a case of pocket watches from the rail yard');
add(group, 'saddle', 'Saddlery', 'sewing', '', 'Leather apprentice|Saddle maker|Master saddler|Workshop owner', [15, 22, 30, 43], 'craft a prize saddle for the rodeo');
add(group, 'groom', 'Pet grooming', 'animals', '', 'Bather|Pet groomer|Salon lead|Salon owner', [14, 21, 28, 38], 'open a quiet salon for shy dogs');

group = 'Food & hospitality';
add(group, 'truckfood', 'Food trucks', 'masa', 'foodhandler', 'Counter hand|Griddle cook|Truck operator|Fleet owner', [14, 19, 27, 42], 'take the breakfast taco truck to a night market');
add(group, 'catering', 'Event catering', 'plating', 'foodhandler', 'Banquet aide|Catering cook|Event chef|Catering director', [15, 21, 33, 48], 'cater an outdoor supper beneath the pecan trees');
add(group, 'events', 'Event planning', 'planning', '', 'Venue assistant|Event planner|Festival producer|Festival director', [16, 26, 37, 58], 'move a rain-soaked wedding into an old theater');
add(group, 'coffee', 'Coffee roasting', 'coffee', '', 'Roasting aide|Roaster|Coffee buyer|Roastery owner', [15, 22, 30, 41], 'organize a tasting at a restored mill');

group = 'Trades & industry';
add(group, 'solar', 'Solar installation', 'wiring', 'trades', 'Panel apprentice|Solar installer|Field supervisor|Regional manager', [19, 29, 39, 55], 'plan a solar canopy for a public parking lot');
add(group, 'woodshop', 'Cabinetmaking', 'woodwork', '', 'Shop helper|Cabinetmaker|Master joiner|Furniture designer', [16, 24, 33, 47], 'build a reading nook for a children’s library');
add(group, 'stone', 'Historic masonry', 'masonry', '', 'Stone yard helper|Mason|Restoration lead|Preservation contractor', [17, 26, 36, 51], 'restore the arch of a former carriage house');
add(group, 'printshop', 'Printmaking', 'design', '', 'Press assistant|Printer|Press supervisor|Print shop owner', [16, 22, 31, 42], 'print the first run of a local history book');
add(group, 'civil', 'Civil engineering', 'math', 'engineering', 'Design engineer|Civil engineer|Project engineer|Engineering partner', [30, 44, 61, 84], 'design a footbridge across a seasonal creek');

group = 'Outdoors & science';
add(group, 'orchard', 'Fruit growing', 'gardening', '', 'Orchard hand|Grower|Orchard supervisor|Co-op manager', [14, 20, 27, 37], 'organize a peach harvest weekend');
add(group, 'arborist', 'Urban forestry', 'landscaping', 'trades', 'Tree surveyor|Arborist|Urban forester|Forestry director', [19, 27, 37, 52], 'find streets that need new shade trees');
add(group, 'ranger', 'Park service', 'animals', 'science', 'Park interpreter|Park ranger|District ranger|Park superintendent', [21, 30, 43, 56], 'reopen a trail for birdwatchers');
add(group, 'water', 'Water conservation', 'weather', 'science', 'Water surveyor|Watershed analyst|Aquifer specialist|Water planner', [23, 33, 45, 63], 'prepare a neighborhood exhibit on the Edwards Aquifer');
add(group, 'field', 'Archaeology', 'history', 'science', 'Field assistant|Archaeologist|Site director|Research chair', [22, 30, 40, 59], 'catalog pottery found near an old acequia');
add(group, 'forecast', 'Meteorology', 'weather', 'science', 'Forecast aide|Meteorologist|Lead forecaster|Chief meteorologist', [25, 37, 49, 70], 'prepare a history of Hill Country weather');

group = 'Health & care';
add(group, 'paramedic', 'Emergency medicine', 'firstaid', 'rescue', 'Emergency technician|Paramedic|Crew chief|Field director', [19, 27, 35, 48], 'organize an ambulance tour on career day');
add(group, 'imaging', 'Medical imaging', 'medicine', 'nursing', 'Imaging aide|Radiographer|Imaging supervisor|Imaging director', [22, 34, 45, 65], 'coordinate weekend appointments across two clinics');
add(group, 'physical', 'Physical therapy', 'medicine', 'therapy', 'Physical therapist|Senior therapist|Rehab supervisor|Clinic director', [38, 48, 62, 82], 'coach an adaptive sports team');
add(group, 'counselor', 'Family counseling', 'counseling', 'therapy', 'Counselor intern|Family counselor|Clinical supervisor|Practice director', [26, 35, 49, 69], 'launch a support group for family caregivers');
add(group, 'socialwork', 'Social work', 'listening', 'humanities', 'Case aide|Social worker|Case supervisor|Agency director', [21, 29, 38, 53], 'design a shared referral desk for three neighborhoods');

group = 'Public service';
add(group, 'emergency', 'Emergency dispatch', 'listening', '', 'Call taker|Dispatcher|Watch supervisor|Dispatch director', [18, 24, 32, 44], 'organize a bilingual service desk');
add(group, 'nonprofit', 'Community organizing', 'fundraising', '', 'Outreach aide|Organizer|Program lead|Executive director', [16, 23, 32, 55], 'bring a fresh produce market to the East Side');
add(group, 'translator', 'Court interpreting', 'languages', 'humanities', 'Translation aide|Court interpreter|Senior interpreter|Language coordinator', [21, 32, 42, 55], 'create a phrase guide for the courthouse reception desk');
add(group, 'parks', 'Recreation services', 'teaching', '', 'Program aide|Recreation leader|Center manager|District director', [15, 22, 31, 44], 'organize a citywide domino tournament');

group = 'Business & law';
add(group, 'accountant', 'Accounting', 'bookkeeping', 'businessBA', 'Junior accountant|Accountant|Controller|Finance director', [25, 36, 56, 95], 'set up a shared ledger for a family grocery chain');
add(group, 'actuary', 'Actuarial science', 'math', 'science', 'Actuarial analyst|Actuary|Senior actuary|Chief actuary', [34, 50, 76, 110], 'compare the cost of hail damage across the county');
add(group, 'personnel', 'Human resources', 'hiring', 'businessBA', 'Recruiter|HR specialist|HR manager|People director', [22, 33, 48, 73], 'set up paid apprenticeships at a machine shop');
add(group, 'insurance', 'Insurance', 'negotiating', '', 'Claims clerk|Adjuster|Claims supervisor|Regional director', [18, 27, 39, 63], 'find temporary offices for storm-displaced customers');
add(group, 'advertising', 'Advertising', 'marketing', 'businessBA', 'Account assistant|Copywriter|Creative lead|Agency partner', [21, 30, 48, 78], 'design a campaign for the city’s independent bakeries');

group = 'Technology & media';
add(group, 'gamedesign', 'Game development', 'games', 'computing', 'Game tester|Gameplay programmer|Game designer|Studio director', [23, 39, 55, 81], 'stage a public playtest for a new city simulator');
add(group, 'animation', 'Animation', 'design', 'arts', 'Storyboard artist|Animator|Animation supervisor|Art director', [21, 31, 45, 68], 'pitch a cartoon about a lost armadillo');
add(group, 'data', 'Data science', 'computers', 'computing', 'Data analyst|Data scientist|Analytics manager|Data director', [30, 48, 68, 93], 'forecast traffic on the first night of Fiesta');
add(group, 'television', 'Television news', 'speaking', 'humanities', 'Field producer|Correspondent|News anchor|News director', [22, 31, 52, 84], 'broadcast a town hall from the South Side');
add(group, 'film', 'Film production', 'photography', '', 'Set runner|Camera assistant|Cinematographer|Film director', [15, 26, 41, 73], 'film a sunrise scene on the River Walk');

group = 'Education & culture';
add(group, 'novelist', 'Publishing', 'writing', '', 'Editorial aide|Story editor|Author|Publisher', [16, 25, 34, 56], 'launch a collection of Texas ghost stories');
add(group, 'theater', 'Theater', 'acting', '', 'Stagehand|Actor|Stage manager|Artistic director', [14, 21, 30, 49], 'revive an old comedy at an outdoor theater');
add(group, 'dance', 'Dance', 'dancing', '', 'Dance assistant|Dancer|Choreographer|Company director', [14, 22, 35, 52], 'arrange a spring performance in the plaza');
add(group, 'archivist', 'Archives', 'research', 'humanities', 'Archives aide|Archivist|Preservation specialist|Head archivist', [20, 28, 38, 53], 'rescue the collection of a neighborhood newspaper');
add(group, 'coach', 'Athletics', 'leading', '', 'Assistant coach|Team coach|Head coach|Athletics director', [16, 23, 38, 65], 'bring together rival teams for a charity match');

const grouped = Object.entries(sectors);
export const CATALOG = [...JOB_LIST.map(j => {
  const [group, projects] = grouped.find(([, items]) => Object.hasOwn(items, j.id));
  return { ...j, group, project: projects[j.id] };
}), ...extra];
