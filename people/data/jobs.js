// Every job as one entry of data: the ranks and their pay an hour, the tasks it is a mix of, the hours, the papers it needs, what you wear.
// Pay starts from the government's averages for San Antonio, May 2025 (Two-One-Oh, "Work"): all jobs $29.39, food service $15.02, transport $21.23,
// building $25.94, health care $47.00, law $56.76.
//   J(id, name, pattern of hours, [[rank, pay an hour, group of people it draws from: 0 anyone, 1 learned the work, 2 years of school or service]], {task: share}, more)
//   more: wear (outfit key, look.js), papers {rank index from which: [papers]}, tips (a shift, average), skills (what counts for a raise), out (works away from the building),
//         gig (no boss, no building), career (one of the careers in the design). What people say about their work is in jobsay.js
const J = (id, n, hours, ranks, tasks, o = {}) => ({ id, n, hours, ranks: ranks.map(([n2, pay, tier]) => ({ n: n2, pay, tier })), tasks, wear: 'plain', papers: {}, tips: 0, ...o });
export const JOB_LIST = [
  // ---- stores ----
  J('grocery', 'Grocery store', 'store', [['Bagger', 14, 0], ['Checker', 15.5, 0], ['Stocker', 16.5, 0], ['Department lead', 21, 1], ['Assistant manager', 29, 1], ['Store manager', 48, 2]], { scan: 4, stock: 3, carry: 1, clean: 1, sort: 1 }, { career: 1, wear: 'grocer' }),
  J('retail', 'Shop', 'retail', [['Sales associate', 13.5, 0], ['Key holder', 16, 0], ['Department manager', 20, 1], ['Store manager', 31, 1]], { sell: 4, stock: 3, scan: 2, clean: 1 }, { wear: 'casual' }),
  J('gasclerk', 'Gas station', 'round', [['Clerk', 13.5, 0], ['Shift lead', 16, 0], ['Station manager', 24, 1]], { scan: 5, stock: 2, clean: 2, file: 1 }, { wear: 'polo', papers: { 0: ['seller'] } }),
  J('pawnclerk', 'Pawn shop', 'retail', [['Clerk', 15, 0], ['Appraiser', 21, 1], ['Owner', 38, 1]], { sell: 4, question: 2, file: 3, stock: 1 }, { wear: 'polo' }),
  J('florist', 'Flower shop', 'retail', [['Helper', 13, 0], ['Florist', 17, 1], ['Owner', 27, 1]], { sort: 3, sell: 3, prep: 1, drive: 2, plan: 1 }, { wear: 'apron' }),
  // ---- food ----
  J('kitchen', 'Kitchen', 'kitchen', [['Dishwasher', 13, 0], ['Prep cook', 15, 0], ['Line cook', 17.5, 0], ['Sous chef', 24, 1], ['Chef', 32, 1], ['Chef-owner', 40, 1]], { clean: 2, prep: 3, cook: 4, serve: 1 }, { career: 1, wear: 'cook', papers: { 0: ['foodhandler'], 4: ['foodmanager'] } }),
  J('server', 'Restaurant floor', 'kitchen', [['Host', 12, 0], ['Server', 9, 0], ['Head server', 12, 0], ['Floor manager', 24, 1]], { serve: 6, sell: 2, scan: 1, clean: 1 }, { wear: 'server', papers: { 1: ['foodhandler', 'seller'] }, tips: 95 }),
  J('fastfood', 'Fast food', 'round', [['Crew', 13, 0], ['Shift lead', 15.5, 0], ['Assistant manager', 19, 0], ['General manager', 28, 1]], { cook: 3, scan: 3, prep: 2, clean: 2 }, { wear: 'crew', papers: { 0: ['foodhandler'] } }),
  J('barista', 'Coffee shop', 'cafe', [['Barista', 13, 0], ['Lead barista', 15.5, 0], ['Shop manager', 22, 1]], { serve: 3, prep: 3, scan: 2, clean: 2 }, { wear: 'apron', papers: { 0: ['foodhandler'] }, tips: 40 }),
  J('bartender', 'Bar', 'bar', [['Barback', 11, 0], ['Bartender', 11, 0], ['Lead bartender', 14, 1], ['Bar manager', 25, 1], ['Owner', 36, 1]], { serve: 5, sell: 1, carry: 2, clean: 1, question: 1 }, { wear: 'bar', papers: { 0: ['seller'], 3: ['foodmanager'] }, tips: 130 }),
  J('baker', 'Bakery', 'baker', [['Helper', 13, 0], ['Baker', 17, 1], ['Head baker', 23, 1], ['Owner', 34, 1]], { prep: 3, cook: 4, sell: 2, clean: 1 }, { wear: 'apron', papers: { 0: ['foodhandler'] } }),
  // ---- cars and roads ----
  J('mechanic', 'Garage', 'shop', [['Lube tech', 17, 0], ['Tire tech', 18.5, 0], ['Mechanic', 27, 1], ['Master mechanic', 36, 1], ['Shop owner', 45, 1]], { fix: 6, carry: 1, clean: 1, sell: 1, file: 1 }, { career: 1, wear: 'mechanic' }),
  J('bodyshop', 'Body shop', 'shop', [['Prep helper', 16, 0], ['Body tech', 26, 1], ['Painter', 31, 1], ['Shop owner', 43, 1]], { fix: 3, paint: 4, clean: 1, file: 1, sell: 1 }, { wear: 'mechanic' }),
  J('carwash', 'Car wash', 'retail', [['Attendant', 13, 0], ['Detailer', 16, 0], ['Manager', 24, 1]], { clean: 7, scan: 2, sell: 1 }, { wear: 'crew', tips: 25 }),
  J('delivery', 'Delivery', 'day', [['Part-timer', 15, 0], ['Driver', 20, 0], ['Route lead', 25, 0], ['Dispatcher', 28, 1], ['Fleet owner', 40, 1]], { drive: 5, carry: 3, sort: 2 }, { career: 1, wear: 'polo', out: 1, papers: { 0: ['driver'] } }),
  J('rideshare', 'Ride driver', 'gig', [['Driver', 17, 0]], { drive: 8, sell: 1, plan: 1 }, { gig: 1, out: 1, papers: { 0: ['driver'] }, tips: 30 }),
  J('tow', 'Towing', 'round', [['Helper', 15, 0], ['Tow driver', 21, 0], ['Lead driver', 26, 1], ['Yard owner', 40, 1]], { drive: 5, carry: 2, file: 1, question: 2 }, { wear: 'hivis', out: 1, papers: { 1: ['driver'] } }),
  J('trucker', 'Trucking', 'early', [['Yard hand', 20, 0], ['Local driver', 26, 0], ['Long-haul driver', 33, 1], ['Lead driver', 40, 1], ['Owner-driver', 55, 1]], { drive: 7, carry: 2, file: 1 }, { career: 1, wear: 'work', out: 1, papers: { 1: ['truck'] } }),
  J('busdriver', 'City bus', 'transit', [['Trainee', 19, 0], ['Bus driver', 24.5, 0], ['Line trainer', 29, 1], ['Route supervisor', 35, 1]], { drive: 8, question: 1, file: 1 }, { wear: 'transit', out: 1, papers: { 1: ['truck'] } }),
  J('mail', 'Mail', 'day', [['Sorter', 20, 0], ['Mail carrier', 27, 0], ['Station supervisor', 38, 1]], { carry: 4, sort: 4, drive: 2 }, { wear: 'mail', out: 1, papers: { 1: ['driver'] } }),
  // ---- building and yards ----
  J('builder', 'Building crew', 'early', [['Helper', 17, 0], ['Framer', 22, 0], ['Carpenter', 27, 1], ['Crew lead', 33, 1], ['Superintendent', 44, 2], ['Contractor', 55, 1]], { build: 6, carry: 2, paint: 1, plan: 1 }, { career: 1, wear: 'hivis', out: 1, papers: { 5: ['contractor'] } }),
  J('plumber', 'Plumbing', 'early', [['Helper', 17, 0], ['Apprentice', 21, 0], ['Plumber', 31, 1], ['Master plumber', 41, 1], ['Owner', 52, 1]], { wire: 6, fix: 3, drive: 1 }, { wear: 'work', out: 1, papers: { 2: ['plumber'], 4: ['business'] } }),
  J('electrician', 'Electric work', 'early', [['Helper', 17, 0], ['Apprentice', 21, 0], ['Electrician', 32, 1], ['Master electrician', 42, 1], ['Owner', 52, 1]], { wire: 7, fix: 2, drive: 1 }, { wear: 'work', out: 1, papers: { 2: ['electrician'], 4: ['business'] } }),
  J('hvac', 'Air conditioning', 'early', [['Helper', 17, 0], ['Installer', 22, 0], ['Technician', 30, 1], ['Lead technician', 38, 1], ['Owner', 50, 1]], { fix: 6, wire: 2, carry: 1, drive: 1 }, { wear: 'work', out: 1, papers: { 4: ['business'] } }),
  J('welder', 'Welding shop', 'early', [['Grinder', 17, 0], ['Welder', 25, 1], ['Fabricator', 32, 1], ['Shop owner', 46, 1]], { build: 6, carry: 2, plan: 1, sell: 1 }, { wear: 'welder' }),
  J('landscaper', 'Yards and trees', 'early', [['Hand', 14, 0], ['Crew member', 16, 0], ['Crew lead', 21, 0], ['Foreman', 28, 1], ['Owner', 35, 1]], { dig: 6, carry: 2, drive: 1, plan: 1 }, { career: 1, wear: 'yard', out: 1 }),
  J('ranchhand', 'Ranch', 'ranch', [['Hand', 14, 0], ['Fence crew', 16, 0], ['Foreman', 26, 1], ['Rancher', 35, 1]], { dig: 3, carry: 3, treat: 2, fix: 1, drive: 1 }, { career: 1, wear: 'ranch' }),
  J('citycrew', 'City crews', 'early', [['Laborer', 17.5, 0], ['Equipment operator', 22, 0], ['Crew lead', 27, 1], ['Supervisor', 36, 1]], { dig: 3, carry: 3, drive: 3, plan: 1 }, { wear: 'hivis', out: 1, papers: { 1: ['truck'] } }),
  J('lineman', 'Power and water', 'round', [['Groundhand', 21, 0], ['Line worker', 34, 1], ['Crew chief', 44, 1], ['Superintendent', 58, 2]], { wire: 6, carry: 1, drive: 2, rescue: 1 }, { wear: 'hivis', out: 1 }),
  J('factory', 'Plant', 'round', [['Line worker', 17, 0], ['Machine operator', 21, 0], ['Line lead', 25, 1], ['Shift supervisor', 33, 1], ['Plant manager', 58, 2]], { sort: 4, fix: 2, build: 3, file: 1 }, { wear: 'work' }),
  J('warehouse', 'Warehouse', 'round', [['Picker', 16.5, 0], ['Forklift driver', 19, 0], ['Lead', 23, 0], ['Dock supervisor', 29, 1], ['Warehouse manager', 42, 2]], { carry: 5, sort: 4, file: 1 }, { wear: 'hivis' }),
  // ---- care ----
  J('nurse', 'Nursing', 'ward', [['Aide', 16, 0], ['Practical nurse', 26, 1], ['Nurse', 40, 2], ['Charge nurse', 48, 2], ['Nurse practitioner', 62, 2]], { treat: 6, clean: 1, file: 2, carry: 1 }, { career: 1, wear: 'scrubs', papers: { 1: ['nursing'] } }),
  J('doctor', 'Medicine', 'ward', [['Resident', 32, 2], ['Doctor', 98, 2], ['Senior doctor', 118, 2], ['Surgeon', 150, 2]], { treat: 7, question: 1, file: 1, plan: 1 }, { career: 1, wear: 'doctor', papers: { 0: ['medicine'] } }),
  J('medoffice', 'Clinic', 'day', [['Front desk', 16.5, 0], ['Medical assistant', 19, 0], ['Billing', 21, 1], ['Office manager', 30, 1]], { file: 4, treat: 2, scan: 2, question: 2 }, { wear: 'scrubs' }),
  J('dentist', 'Dentist', 'day', [['Dental assistant', 20, 1], ['Hygienist', 42, 1], ['Dentist', 85, 2]], { treat: 7, file: 2, sell: 1 }, { wear: 'scrubs', papers: { 2: ['medicine'] } }),
  J('pharmacy', 'Pharmacy', 'retail', [['Cashier', 14, 0], ['Technician', 19, 1], ['Pharmacist', 64, 2], ['Pharmacy manager', 72, 2]], { sort: 4, scan: 3, question: 2, file: 1 }, { wear: 'pharm' }),
  J('vet', 'Animal clinic', 'day', [['Kennel helper', 13.5, 0], ['Vet tech', 19, 1], ['Veterinarian', 58, 2]], { treat: 6, clean: 2, question: 1, file: 1 }, { wear: 'scrubs', papers: { 2: ['medicine'] } }),
  J('homeaide', 'Home care', 'day', [['Home aide', 13.5, 0], ['Lead aide', 16, 0], ['Care coordinator', 25, 1]], { treat: 4, clean: 2, cook: 2, drive: 1, question: 1 }, { wear: 'scrubs', out: 1, papers: { 0: ['driver'] } }),
  J('childcare', 'Daycare', 'school', [['Helper', 13, 0], ['Lead teacher', 17, 0], ['Director', 27, 1]], { teach: 5, clean: 2, serve: 2, plan: 1 }, { wear: 'casual' }),
  // ---- order and rescue ----
  J('police', 'City Police', 'watch', [['Cadet', 27, 1], ['Patrol officer', 34, 1], ['Senior officer', 41, 1], ['Detective', 47, 1], ['Sergeant', 52, 1], ['Lieutenant', 60, 2], ['Chief', 70, 2]], { patrol: 4, question: 3, write: 1, drive: 2 }, { career: 1, wear: 'police', out: 1, papers: { 1: ['peace', 'driver'] } }),
  J('deputy', "Sheriff's office", 'watch', [['Detention officer', 24, 1], ['Deputy', 31, 1], ['Senior deputy', 38, 1], ['Sergeant', 47, 1], ['Captain', 58, 2]], { patrol: 4, question: 2, file: 2, drive: 2 }, { wear: 'sheriff', out: 1, papers: { 1: ['peace', 'driver'] } }),
  J('fire', 'Fire Department', 'fire', [['Recruit', 24, 1], ['Firefighter', 29, 1], ['Firefighter-paramedic', 35, 1], ['Engineer', 42, 1], ['Lieutenant', 48, 1], ['Captain', 55, 1]], { rescue: 4, treat: 3, clean: 1, drive: 1, plan: 1 }, { career: 1, wear: 'fire', papers: { 1: ['fire'] } }),
  J('security', 'Security', 'round', [['Guard', 15, 0], ['Site lead', 18, 0], ['Supervisor', 23, 1], ['Security manager', 34, 1]], { patrol: 7, question: 1, file: 1, plan: 1 }, { wear: 'guard', papers: { 0: ['guard'] } }),
  J('airman', 'Air Force', 'base', [['Airman', 19, 0], ['Senior airman', 23, 0], ['Staff sergeant', 29, 1], ['Technical sergeant', 35, 1], ['Master sergeant', 42, 1], ['Captain', 48, 2], ['Colonel', 78, 2]], { fix: 3, patrol: 2, file: 2, teach: 1, carry: 1, plan: 1 }, { wear: 'airforce' }),
  J('soldier', 'Army', 'base', [['Private', 18, 0], ['Specialist', 22, 0], ['Sergeant', 28, 1], ['Staff sergeant', 34, 1], ['Captain', 48, 2], ['Colonel', 78, 2]], { treat: 3, teach: 2, file: 2, patrol: 1, carry: 1, plan: 1 }, { wear: 'army' }),
  J('basecivil', 'Base office', 'day', [['Clerk', 20, 0], ['Specialist', 28, 1], ['Program manager', 45, 2]], { file: 5, plan: 2, question: 1, write: 2 }, { wear: 'office' }),
  // ---- desks ----
  J('office', 'Office', 'day', [['Clerk', 17, 0], ['Coordinator', 21, 0], ['Analyst', 31, 1], ['Manager', 44, 2], ['Director', 72, 2], ['Executive', 120, 2]], { file: 4, write: 2, plan: 2, question: 1, sell: 1 }, { career: 1, wear: 'office' }),
  J('callcenter', 'Phone floor', 'day', [['Agent', 17, 0], ['Senior agent', 20, 0], ['Team lead', 26, 1], ['Floor manager', 38, 1]], { question: 5, file: 3, sell: 2 }, { wear: 'office' }),
  J('bank', 'Bank', 'bank', [['Teller', 17, 0], ['Banker', 24, 1], ['Loan officer', 36, 1], ['Branch manager', 48, 2], ['Vice president', 78, 2], ['Executive', 120, 2]], { file: 4, question: 2, sell: 3, scan: 1 }, { career: 1, wear: 'office' }),
  J('tech', 'Computers', 'day', [['Help desk', 21, 1], ['Technician', 29, 1], ['Programmer', 47, 2], ['Senior programmer', 63, 2], ['Technical lead', 80, 2]], { fix: 4, write: 3, plan: 2, question: 1 }, { wear: 'casual' }),
  J('lawyer', 'Law office', 'day', [['Clerk', 18, 0], ['Paralegal', 27, 1], ['Associate', 48, 2], ['Attorney', 72, 2], ['Partner', 105, 2], ['Judge', 120, 2]], { write: 4, question: 3, file: 2, sell: 1 }, { career: 1, wear: 'suit', papers: { 2: ['law'] } }),
  J('court', 'Courthouse', 'day', [['File clerk', 18, 0], ['Court clerk', 23, 1], ['Bailiff', 27, 1], ['Court manager', 41, 2]], { file: 6, question: 2, patrol: 1, plan: 1 }, { wear: 'office' }),
  J('cityhall', 'City office', 'day', [['Clerk', 18, 0], ['Inspector', 27, 1], ['Planner', 34, 2], ['Department head', 62, 2]], { file: 4, question: 2, patrol: 2, plan: 2 }, { wear: 'office' }),
  J('realtor', 'Real estate', 'flex', [['Assistant', 16, 0], ['Agent', 24, 1], ['Senior agent', 40, 1], ['Broker', 60, 1]], { sell: 5, drive: 2, file: 2, plan: 1 }, { career: 1, wear: 'suit', out: 1, papers: { 1: ['realtor', 'driver'] }, commission: 1 }),
  J('press', 'Newsroom', 'flex', [['Freelancer', 18, 1], ['Reporter', 25, 1], ['Senior reporter', 33, 2], ['Editor', 45, 2], ['Publisher', 70, 2]], { write: 5, question: 4, plan: 1 }, { career: 1, wear: 'casual' }),
  J('radio', 'Radio', 'radio', [['Board operator', 15, 0], ['Producer', 21, 1], ['Host', 31, 1], ['Program director', 42, 2]], { perform: 5, write: 2, question: 2, plan: 1 }, { wear: 'casual' }),
  J('politicalstaff', 'Council office', 'flex', [['Volunteer', 0, 0], ['Field staff', 18, 0], ['Aide', 26, 1], ['Chief of staff', 44, 2]], { question: 3, write: 2, plan: 2, sell: 2, patrol: 1 }, { career: 1, wear: 'office' }),
  // ---- schools, books, faith ----
  J('teacher', 'School', 'school', [['Substitute', 18, 1], ['Classroom aide', 18.5, 0], ['Teacher', 34, 2], ['Senior teacher', 40, 2], ['Assistant principal', 48, 2], ['Principal', 55, 2]], { teach: 6, write: 1, file: 2, plan: 1 }, { career: 1, wear: 'teacher', papers: { 2: ['teaching'] } }),
  J('college', 'College', 'day', [['Office clerk', 17, 0], ['Adjunct', 24, 2], ['Lecturer', 34, 2], ['Professor', 52, 2], ['Dean', 78, 2]], { teach: 5, write: 3, file: 1, question: 1 }, { wear: 'teacher' }),
  J('library', 'Library', 'library', [['Page', 13.5, 0], ['Assistant', 18, 0], ['Librarian', 29, 2], ['Branch manager', 38, 2]], { sort: 3, question: 3, file: 2, teach: 1, stock: 1 }, { wear: 'teacher' }),
  J('museum', 'Museum', 'retail', [['Gallery attendant', 14, 0], ['Guide', 17, 0], ['Collections', 25, 1], ['Curator', 37, 2]], { patrol: 3, teach: 3, scan: 2, file: 1, write: 1 }, { wear: 'office' }),
  J('priest', 'Church', 'church', [['Lay helper', 0, 0], ['Church secretary', 16, 0], ['Deacon', 20, 1], ['Pastor', 28, 2]], { perform: 3, question: 3, write: 2, plan: 2 }, { wear: 'church' }),
  // ---- comfort and fun ----
  J('barber', 'Barber and salon', 'retail', [['Shampoo hand', 12, 0], ['Barber', 18, 1], ['Master barber', 24, 1], ['Shop owner', 36, 1]], { sell: 2, clean: 2, treat: 5, scan: 1 }, { wear: 'barber', tips: 60 }),
  J('hotel', 'Hotel', 'hotel', [['Housekeeper', 14, 0], ['Front desk', 15.5, 0], ['Concierge', 19, 0], ['Shift manager', 24, 1], ['General manager', 46, 2]], { clean: 4, scan: 2, question: 1, carry: 2, sell: 1 }, { wear: 'hotel', tips: 18 }),
  J('gym', 'Gym', 'gymday', [['Front desk', 13, 0], ['Trainer', 24, 1], ['Gym manager', 30, 1]], { teach: 5, sell: 2, clean: 2, scan: 1 }, { wear: 'sport' }),
  J('cinema', 'Movie theater', 'evening', [['Usher', 12.5, 0], ['Concessions', 13, 0], ['Projection', 17, 1], ['Theater manager', 27, 1]], { scan: 4, clean: 3, serve: 2, fix: 1 }, { wear: 'crew' }),
  J('fun', 'Lanes and arcades', 'evening', [['Attendant', 13, 0], ['Shift lead', 16, 0], ['Manager', 27, 1]], { scan: 3, fix: 2, clean: 3, serve: 2 }, { wear: 'crew' }),
  J('golf', 'Golf and club grounds', 'early', [['Cart attendant', 12.5, 0], ['Greenskeeper', 17, 0], ['Head greenskeeper', 28, 1], ['Club manager', 44, 2]], { dig: 5, clean: 2, drive: 1, serve: 2 }, { wear: 'polo' }),
  J('laundry', 'Washateria', 'retail', [['Attendant', 12.5, 0], ['Presser', 14, 0], ['Owner', 27, 1]], { clean: 5, sort: 4, scan: 1 }, { wear: 'apron' }),
  J('storageclerk', 'Self storage', 'day', [['Site attendant', 14, 0], ['Site manager', 19, 0]], { patrol: 3, file: 4, clean: 2, sell: 1 }, { wear: 'polo' }),
  J('zookeeper', 'Zoo', 'day', [['Helper', 14, 0], ['Keeper', 19, 1], ['Senior keeper', 24, 1], ['Curator', 38, 2]], { treat: 3, clean: 3, prep: 2, teach: 2 }, { wear: 'yard' }),
  J('tourguide', 'Tours', 'retail', [['Greeter', 13, 0], ['Guide', 16, 0], ['Lead guide', 20, 1], ['Tour owner', 32, 1]], { teach: 5, patrol: 2, sell: 2, write: 1 }, { wear: 'polo', tips: 45 }),
  J('barge', 'River barges', 'evening', [['Dock hand', 13.5, 0], ['Barge pilot', 17, 0], ['Senior pilot', 20, 1], ['Dock manager', 29, 1]], { drive: 5, perform: 3, question: 1, clean: 1 }, { wear: 'polo', tips: 55, papers: { 1: ['boatcard'] } }),
  J('rides', 'Theme park', 'retail', [['Ride operator', 13.5, 0], ['Lead operator', 16.5, 0], ['Ride mechanic', 26, 1], ['Area manager', 36, 1]], { patrol: 3, question: 2, fix: 2, clean: 2, scan: 1 }, { wear: 'crew' }),
  J('ramp', 'Airport ramp', 'round', [['Ramp worker', 17, 0], ['Lead', 21, 0], ['Gate agent', 20, 0], ['Station manager', 38, 1]], { carry: 5, drive: 2, sort: 2, plan: 1 }, { wear: 'hivis' }),
  J('pilot', 'Charter flying', 'flex', [['Line hand', 15, 0], ['Instructor', 34, 1], ['Charter pilot', 62, 1], ['Charter captain', 110, 2]], { drive: 7, plan: 2, question: 1 }, { career: 1, wear: 'pilot', out: 1, papers: { 1: ['pilot', 'commercial'], 3: ['instrument'] } }),
  // ---- on their own ----
  J('musician', 'Music', 'night', [['Busker', 9, 0], ['Bar player', 16, 0], ['Band leader', 27, 1], ['Recording artist', 48, 1]], { perform: 6, write: 2, drive: 1, sell: 1 }, { career: 1, gig: 1, wear: 'stage', tips: 55 }),
  J('artist', 'Art and signs', 'flex', [['Sign painter', 15, 0], ['Muralist', 23, 1], ['Studio owner', 38, 1]], { paint: 7, plan: 1, sell: 2 }, { gig: 1, wear: 'painter' }),
  J('photographer', 'Photography', 'flex', [['Second shooter', 15, 0], ['Photographer', 26, 1], ['Studio owner', 40, 1]], { perform: 2, plan: 2, question: 2, write: 1, sell: 3 }, { gig: 1, wear: 'casual' }),
  J('cleaner', 'House cleaning', 'day', [['Helper', 13, 0], ['House cleaner', 18, 0], ['Crew owner', 28, 0]], { clean: 8, drive: 1, plan: 1 }, { gig: 1, out: 1, wear: 'casual' }),
  J('janitor', 'Cleaning crew', 'latecrew', [['Janitor', 13.5, 0], ['Lead janitor', 17, 0], ['Building manager', 27, 1]], { clean: 7, fix: 2, carry: 1 }, { wear: 'work' }),
  J('seamstress', 'Tailoring', 'retail', [['Hemmer', 13, 0], ['Seamstress', 18, 1], ['Shop owner', 27, 1]], { sort: 1, build: 6, sell: 2, treat: 1 }, { wear: 'apron' }),
  J('locksmith', 'Locksmith', 'round', [['Helper', 16, 0], ['Locksmith', 24, 1], ['Owner', 36, 1]], { fix: 7, drive: 2, sell: 1 }, { wear: 'work', out: 1, papers: { 0: ['driver'] } }),
  J('funeral', 'Funeral home', 'day', [['Attendant', 15, 0], ['Embalmer', 26, 1], ['Funeral director', 34, 1]], { question: 3, plan: 3, perform: 1, drive: 1, file: 2 }, { wear: 'suit' }),
];
export const JOBS = Object.fromEntries(JOB_LIST.map(j => [j.id, j]));
// ---------- hours ----------
// a pattern of hours: shifts [start, end] (end past 24 runs into the next day) with how common each is, days a week, and which days it can be
const ALL = [0, 1, 2, 3, 4, 5, 6], WK = [0, 1, 2, 3, 4];
export const HOURS = {
  day: { s: [[8, 17, 6], [9, 18, 2], [7, 16, 2]], days: 5, of: WK }, early: { s: [[6, 14.5, 5], [7, 15.5, 4]], days: 5, of: [0, 1, 2, 3, 4, 5], bias: WK }, ranch: { s: [[5.5, 14, 1]], days: 6, of: ALL }, shop: { s: [[8, 17, 5], [9, 18, 2]], days: 5, of: [0, 1, 2, 3, 4, 5] },
  store: { s: [[6, 14, 4], [10, 18, 3], [14, 22, 4]], days: 5, of: ALL }, retail: { s: [[9, 17, 4], [12, 20, 4]], days: 5, of: ALL }, round: { s: [[6, 14, 4], [14, 22, 4], [22, 30, 2]], days: 5, of: ALL }, cafe: { s: [[5.5, 13, 5], [12, 19, 3]], days: 5, of: ALL }, baker: { s: [[3, 11, 5], [6, 14, 3]], days: 6, of: ALL },
  kitchen: { s: [[6, 14, 3], [10, 17, 3], [15, 23, 5]], days: 5, of: ALL }, bar: { s: [[16, 24, 3], [18, 26, 5]], days: 5, of: ALL }, evening: { s: [[11, 19, 3], [15, 23, 5]], days: 5, of: ALL }, night: { s: [[19, 24, 1]], days: 4, of: [2, 3, 4, 5, 6] }, latecrew: { s: [[18, 26, 5], [5, 13, 3]], days: 5, of: [0, 1, 2, 3, 4, 5] },
  ward: { s: [[7, 19.5, 6], [19, 31.5, 4]], days: 3, of: ALL }, fire: { s: [[7, 31, 1]], every: 3, days: 0, of: ALL }, watch: { s: [[6, 16, 4], [14, 24, 4], [21, 31, 3]], days: 4, of: ALL }, base: { s: [[7, 16, 6], [15, 23, 1], [23, 31, 1]], days: 5, of: ALL, bias: WK },
  school: { s: [[7.5, 16, 1]], days: 5, of: WK }, bank: { s: [[9, 17, 1]], days: 5, of: [0, 1, 2, 3, 4, 5], bias: WK }, library: { s: [[10, 18, 3], [12, 20, 2]], days: 5, of: [0, 1, 2, 3, 4, 5] }, church: { s: [[9, 15, 1]], days: 5, of: [6, 1, 2, 3, 4], must: [6] }, hotel: { s: [[7, 15, 5], [15, 23, 3], [23, 31, 1]], days: 5, of: ALL }, gymday: { s: [[5, 13, 3], [13, 21, 3]], days: 5, of: ALL },
  transit: { s: [[5, 13.5, 4], [13, 21.5, 4]], days: 5, of: ALL }, flex: { s: [[9, 16, 3], [10, 18, 3], [12, 20, 1]], days: 5, of: ALL }, radio: { s: [[5, 11, 2], [10, 16, 2], [15, 21, 2]], days: 5, of: WK }, gig: { s: [[6, 13, 3], [11, 18, 3], [17, 25, 4]], days: 5, of: ALL },
};
