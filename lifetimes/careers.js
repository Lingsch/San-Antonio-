import { BACKGROUNDS } from '../people/data/backgrounds.js';
import { SKILLS } from '../people/data/skills.js';
import { skillsOf } from '../people/data/tasks.js';
import { change, clamp, log, money, roll } from './kit.js';
import { CATALOG } from './careerCatalog.js';
import { newCircle, pickMentor, mentorEvent, mentorActions, mentorInfo, mentorSummary } from './mentors.js';
import { completed, credential, duration, maxHours, priorEducation, schoolTitle, tickSchool } from './careerSchool.js';
export { educationActions } from './careerSchool.js';

const jobs = Object.fromEntries(CATALOG.map(job => [job.id, job]));
const teenJobs = new Set(['grocery', 'retail', 'florist', 'fastfood', 'barista', 'cinema', 'library', 'books', 'parks', 'golf', 'artist', 'photographer', 'novelist']);
const starts = { rookie: 1, pilot: 2, organizer: 1, musician: 1, driver: 1 };
// These tracks also accept credentials in lieu of the entry-level job.
const placement = { nurse: 2, lawyer: 2, teacher: 2, vet: 2, dentist: 2, pharmacy: 2,
  fire: 1, pilot: 1, realtor: 1, trucker: 1, busdriver: 1, police: 1, deputy: 1,
  plumber: 2, electrician: 2, college: 1, library: 2, barge: 1 };
const advanced = {
  pharmacy: { 2: ['medicine'] }, library: { 2: ['bachelor'] },
  college: { 1: ['bachelor'], 3: ['masters'] }, teacher: { 4: ['masters'] },
  airman: { 5: ['bachelor'] }, soldier: { 4: ['bachelor'] },
  truckfood: { 3: ['business'] }, catering: { 3: ['foodmanager'] },
  woodshop: { 3: ['business'] }, archivist: { 3: ['masters'] },
  nurse: { 4: ['masters'] },
};
function needs(job, rank) {
  const ids = new Set(job.degree ? [job.degree] : []);
  for (let i = 0; i <= rank; i++) {
    for (const id of job.papers[i] || []) ids.add(id);
    for (const id of advanced[job.id]?.[i] || []) ids.add(id);
  }
  return [...ids];
}
function skill(job) {
  return job.skill || skillsOf(job.id, Object.keys(job.tasks)[0])[0];
}
const minimumAge = (job, rank) => teenJobs.has(job.id) && rank === 0 ? 16 : 18;
const promotionYears = rank => rank === 1 ? 1 : 2;
function eligible(g, job, rank) {
  const age = minimumAge(job, rank);
  if (g.age < age) return 'Age ' + age + '+';
  const missing = needs(job, rank).filter(id => !g.papers[id]);
  return missing.length ? 'Needs ' + missing.map(credential).join(' + ') : '';
}
function entry(g, job) {
  if (g.career.job === job.id) return g.career.rank;
  const internship = Object.entries(g.career.internships).some(([key, id]) => job.id === id && g.papers[key]);
  const place = placement[job.id] || (internship && job.ranks.length > 1 ? 1 : 0);
  const earned = place && !eligible(g, job, place) ? place : 0;
  return Math.max(earned, g.career.history[job.id] ?? 0);
}
// The career planner uses these exact gates and the regular menu choices.
export function requirements(g, job) {
  return {
    entry: entry(g, job), placement: placement[job.id] || 0,
    ranks: job.ranks.map(({ n }, rank) => ({
      title: n, age: minimumAge(job, rank), papers: needs(job, rank), years: rank ? promotionYears(rank) : 0,
    })),
  };
}
const baseHours = g => Math.min(40, maxHours(g));
function payAt(job, rank, hours, raise = 0) {
  const paid = hours + Math.max(0, hours - 40) * 0.5;
  const hourly = job.ranks[rank].pay * (1 + raise / 100);
  return Math.round(50 * (paid * hourly + hours / 8 * job.tips));
}
export function salary(g) {
  const c = g.career;
  if (c.retired) return c.pension;
  return c.job ? payAt(jobs[c.job], c.rank, c.hours, c.raise) : 0;
}
export function occupation(g) {
  const c = g.career;
  if (c.job) return jobs[c.job].ranks[c.rank].n;
  if (c.retired) return 'Retired';
  return schoolTitle(g) || 'Between jobs';
}

function hire(g, job, rank) {
  const c = g.career;
  c.history[job.id] = rank;
  c.circle.request = '';
  Object.assign(c, {
    job: job.id, rank, hours: baseHours(g), raise: 0, years: 0, inRank: 0, retired: false,
    perf: Math.min(82, 52 + Math.floor((g.skills[skill(job)] || 0) / 3) + (c.prepared ? 14 : 0)),
    prepared: false,
  });
  if (c.training) c.training.returnHours = 40;
}
export function initCareer(g) {
  g.career = {
    job: '', rank: 0, hours: 40, years: 0, inRank: 0, totalYears: 0, perf: 0,
    promotions: 0, projects: 0, raise: 0, prepared: false, retired: false, pension: 0,
    earnings: 0, pensionPaid: 0, gigPay: 0, peakPay: 0, peakRole: '', history: {},
    training: null, credit: {}, diplomas: 0, grade: 74, scholarships: 0, aid: 0,
    clubs: {}, awards: 0, used: {}, seen: {}, internships: {}, honors: [], circle: newCircle(),
  };
  priorEducation(g);
  const job = BACKGROUNDS[g.bg]?.start?.job;
  if (job) hire(g, jobs[job], starts[g.bg] || 0);
}

export function tickCareer(g) {
  const c = g.career;
  // Close the previous year's books before graduation changes weekly hours.
  const gross = salary(g);
  if (c.retired) {
    c.pensionPaid += gross;
    change(g, { cash: gross, joy: 1 });
    log(g, 'work', 'I collected ' + money(gross) + ' from my pension.');
  } else if (c.job) {
    const job = jobs[c.job];
    const k = skill(job);
    c.years++;
    c.inRank++;
    c.totalYears++;
    c.earnings += gross;
    // Up to 40 years of accrual. Returning to work suspends checks.
    if (c.totalYears <= 40) c.pension += Math.round(gross * 0.017);
    if (gross > c.peakPay || !c.peakRole) {
      c.peakPay = gross;
      c.peakRole = occupation(g) + ' (' + job.n + ')';
    }
    const overtime = c.hours > 40;
    c.perf = clamp(c.perf + (g.health < 25 ? -3 : 6) + (overtime ? 2 : 0));
    change(g, { cash: gross, health: overtime ? -3 : 0, joy: overtime ? -3 : c.hours < 40 ? 1 : 0,
      skills: { [k]: c.hours < 40 ? 2 : 4 } });
    const role = occupation(g).toLowerCase();
    const title = (/^[aeiou]/i.test(role) ? 'an ' : 'a ') + role;
    const amount = money(gross);
    const line = gross ? roll(g, 'paycheck').pick([
      'I made ' + amount + ' this year as ' + title + '.',
      'My pay as ' + title + ' came to ' + amount + '.',
      'I earned ' + amount + ' working ' + c.hours + ' hours a week.',
      'I put in ' + c.hours + ' hours a week as ' + title + ' and made ' + amount + '.',
    ]) : 'I spent the year working as ' + title + ' without pay.';
    log(g, 'work', line);
  }
  const enrolled = c.training;
  tickSchool(g);
  // A placement at the player's current employer should work without
  // quitting and reapplying. Last year's pay stays at the old rate.
  if (enrolled && !c.training && c.job && c.internships[enrolled.id] === c.job &&
      !c.rank && !eligible(g, jobs[c.job], 1)) {
    c.history[c.job] = c.rank = 1;
    c.promotions++;
    c.inRank = 0;
    log(g, 'school', 'My internship turned into a promotion to ' + occupation(g) + '.', true);
  }
}

export function careerPath(g, id) {
  const job = jobs[id];
  if (!job) return [];
  const c = g.career;
  const current = c.job === id;
  const start = entry(g, job);
  return job.ranks.map(({ n }, rank) => {
    const reqs = needs(job, rank).map(credential);
    if (rank > start) reqs.unshift('Promotion · ' + duration(promotionYears(rank)) + ' · 70 performance');
    if (g.age < 18) reqs.push(teenJobs.has(id) && rank === 0 ? '16+' : '18+');
    return {
      title: n, pay: payAt(job, rank, current ? c.hours : baseHours(g), current ? c.raise : 0),
      requirement: reqs.join(' · ') || 'Open entry',
      active: current && rank === c.rank,
    };
  });
}
export function jobList(g) {
  const c = g.career;
  return CATALOG.map(job => {
    const rank = entry(g, job);
    const current = c.job === job.id;
    const pay = current ? salary(g) : payAt(job, rank, baseHours(g));
    const role = job.ranks[rank].n;
    const hours = current ? c.hours : baseHours(g);
    return {
      id: job.id, name: job.n, group: job.group, pay,
      label: role, desc: (rank && !current ? 'Advanced entry · ' : '') + hours + ' h/week · ' + SKILLS[skill(job)].n + (job.tips ? ' · Includes tips' : ''),
      disabled: current ? 'Current job' : eligible(g, job, rank),
      confirm: (c.job ? 'Leave ' + jobs[c.job].n + ' and start ' : c.retired ? 'Suspend your pension and start ' : 'Start ') +
        job.n + ' as ' + role + '? ' + (pay ? money(pay) + ' a year' : 'Unpaid') + ' at ' + hours + ' hours a week.',
      apply() {
        const old = c.job ? jobs[c.job].n : '';
        const back = c.retired;
        hire(g, job, rank);
        change(g, { joy: 2 });
        log(g, 'work', (old ? 'I left ' + old + ' and started' : back ? 'I put my pension on hold and started' : 'I started') +
          ' at ' + job.n + '. My title is ' + role + (pay ? ' and my annual pay is ' + money(pay) + '.' : '. It’s volunteer work.'), true);
      },
    };
  });
}

function gig(g, label, amount, k, text) {
  const c = g.career;
  return { label, group: 'Seasonal jobs', pay: amount, desc: money(amount) + ' · ' + SKILLS[k].n, disabled: c.used.gig === g.age ? 'One seasonal job per year' : '',
    apply() {
      c.gigPay += amount;
      c.used.gig = g.age;
      change(g, { cash: amount, skills: { [k]: 5 } });
      log(g, 'work', text + ' I made ' + money(amount) + '.');
    } };
}
function sideJobs(g) {
  if (g.age < 8) return [];
  const out = [
    gig(g, 'Sort donated books', g.age < 14 ? 35 : 220, 'reading', 'I sorted a mountain of books for the library sale.'),
    gig(g, 'Sell handmade cards', 15 + (g.skills.design || 0) * 3, 'design', 'I sold the last hand-painted card before lunch.'),
  ];
  if (g.age >= 14) out.push(
    gig(g, 'Tutor after school', 350 + g.smarts * 9, 'teaching', 'I tutored two kids at the library after school.'),
    gig(g, 'Take family portraits', 420 + (g.skills.photography || 0) * 16, 'photography', 'I brought a tripod to a string of family reunions.'),
  );
  if (g.age >= 18) out.push(
    gig(g, 'Staff convention weekends', 1350 + g.charm * 8, 'speaking', 'I handed out badges and directions at the convention center.'),
    gig(g, 'Keep books for a shop', 1200 + (g.skills.bookkeeping || 0) * 22, 'bookkeeping', 'I put a whole year of receipts in order.'),
  );
  if (g.career.retired && g.career.peakPay) {
    out.unshift(gig(g, 'Consult for a former employer', Math.round(g.career.peakPay * 0.05), 'teaching',
      'I spent a few mornings helping the new crew find their feet.'));
  }
  return out;
}
function retire(g) {
  const c = g.career;
  if (c.retired || g.age < 58 || !c.pension) return [];
  return [{
    label: 'Retire', desc: money(c.pension) + ' pension per year',
    confirm: 'Retire and collect ' + money(c.pension) + ' a year? You can return to work later.',
    apply() {
      c.circle.request = '';
      c.retired = true;
      c.job = '';
      change(g, { joy: 6 });
      log(g, 'work', 'I retired after ' + duration(c.totalYears) + ' on the clock. My pension pays ' + money(c.pension) + ' a year.', true);
    },
  }];
}
function oneYear(g, key, label, desc, fn, blocked = '') {
  const c = g.career;
  return { label, desc, disabled: blocked || (c.used[key] === g.age ? 'Done this year' : ''),
    apply() { c.used[key] = g.age; fn(); } };
}
function review(g, job) {
  const c = g.career;
  const next = c.rank + 1;
  const out = [];
  if (job.ranks[next]) {
    const role = job.ranks[next].n;
    const tenure = promotionYears(next);
    const blocked = eligible(g, job, next) || (c.inRank < tenure ? duration(tenure - c.inRank) + ' more in this role' :
      c.perf < 70 ? 'Needs 70 performance' : '');
    out.push(oneYear(g, 'promote', 'Seek promotion', role + ' · ' + money(payAt(job, next, c.hours, c.raise)) + '/year', () => {
      c.history[c.job] = c.rank = next;
      c.inRank = 0;
      c.promotions++;
      c.perf = Math.max(50, c.perf - 18);
      change(g, { joy: 5, skills: { leading: 3 } });
      log(g, 'work', 'I got the promotion to ' + role + '. I’m making ' + money(salary(g)) + ' a year.', true);
    }, blocked));
  }
  if (job.ranks[c.rank].pay && c.raise < 30) {
    out.push(oneYear(g, 'raise', 'Negotiate a raise', '+5% of base pay · Up to 30%', () => {
      c.raise += 5;
      c.perf -= 8;
      change(g, { joy: 3, skills: { negotiating: 5 } });
      log(g, 'work', 'I walked out of my review with a raise. My annual pay is now ' + money(salary(g)) + '.');
    }, !c.years ? 'Finish your first year' : c.perf < 75 ? 'Needs 75 performance' : ''));
  }
  out.push(oneYear(g, 'practice', 'Improve at work', '+15 performance · ' + SKILLS[skill(job)].n, () => {
    c.perf = clamp(c.perf + 15);
    change(g, { skills: { [skill(job)]: 6 } });
    log(g, 'work', 'I asked a coworker to check my work. We figured out what was slowing me down.');
  }));
  if (!c.seen[c.job]) out.push(projectChoice(g, job, false));
  if (c.years >= 8 && !c.honors.includes(c.job)) {
    out.push({
      label: 'Mentor an apprentice', desc: 'Train a successor · Earn a service award',
      disabled: c.perf < 85 ? 'Needs 85 performance' : '',
      apply() {
        c.honors.push(c.job);
        change(g, { joy: 5, charm: 3, skills: { teaching: 7, leading: 5 } });
        log(g, 'work', 'I trained an apprentice from the first day to the first solo shift. I got a service award for it.', true);
      },
    });
  }
  return out;
}

export function workActions(g) {
  const c = g.career;
  const out = [];
  if (c.job) {
    const job = jobs[c.job];
    out.push(...review(g, job), ...mentorActions(g, skill(job)));
    for (const [h, label, cost] of [[20, 'Go part time', 'More free time'], [40, 'Work full time', 'Standard schedule'], [50, 'Work overtime', 'Costs health and joy']]) {
      if (h === c.hours || h > maxHours(g)) continue;
      out.push({
        label, desc: h + 'h · ' + money(payAt(job, c.rank, h, c.raise)) + '/year · ' + cost,
        apply() {
          c.hours = h;
          log(g, 'work', 'I switched to a ' + h + '-hour week at ' + job.n + '.');
        },
      });
    }
    out.push({
      label: 'Quit this job', desc: 'Keep experience and accrued pension',
      confirm: 'Leave ' + job.n + '? Pay ends now. You can apply again later at the same rank.',
      apply() {
        c.job = '';
        c.circle.request = '';
        log(g, 'work', 'I turned in my notice at ' + job.n + '.', true);
      },
    });
  }
  out.push(...retire(g));
  if (g.age >= 15) out.push(oneYear(g, 'interview', 'Practice interviewing', '+14 starting performance on your next hire', () => {
    c.prepared = true;
    change(g, { charm: 3, skills: { interviewing: 7 } });
    log(g, 'work', 'I practiced telling someone why they should hire me. I’m ready for the next interview.');
  }, c.prepared ? 'Already prepared' : ''));
  return [...out, ...sideJobs(g)];
}

export function careerInfo(g) {
  const c = g.career;
  const out = [];
  if (c.job) out.push(jobs[c.job].n + ' · ' + c.hours + ' h/week', 'Performance ' + c.perf + '/100 · ' + duration(c.years));
  if (c.job) out.push(...mentorInfo(g));
  if (g.age >= 5 && g.age < 18) out.push(schoolTitle(g) + ' · Grades ' + c.grade + '/100');
  if (g.age < 18 && c.awards) out.push('Leadership pins · ' + c.awards);
  if (c.training) out.push(credential(c.training.id) + ' · ' + duration(c.training.left) + ' left');
  const placements = Object.values(c.internships);
  if (placements.length) out.push('Internships · ' + placements.map(id => jobs[id].n).join(', '));
  if (c.aid) out.push('College scholarship · ' + Math.round(c.aid * 100) + '%');
  if (c.pension && !c.retired) out.push('Pension at 58+ · ' + money(c.pension) + '/yr');
  const list = completed(g);
  if (list.length) out.push(list.join(' · '));
  return out;
}
export function careerSummary(g) {
  const c = g.career;
  const out = [];
  const creds = completed(g);
  if (creds.length) out.push('Qualifications · ' + creds.join(', '));
  else if (g.papers.diploma) out.push('High school graduate');
  else if (g.age >= 5) out.push(schoolTitle(g) + ' · ' + c.grade + ' average');
  if (c.training) out.push('Studying ' + credential(c.training.id));
  if (c.scholarships) out.push(money(c.scholarships) + ' in scholarships');
  if (c.awards) out.push('School honors · ' + Object.keys(c.clubs).filter(k => c.clubs[k] >= 3).join(', '));
  if (Object.keys(c.history).length) {
    out.push(duration(c.totalYears) + ' employed · ' + c.promotions + (c.promotions === 1 ? ' promotion' : ' promotions') + ' · ' + c.projects + (c.projects === 1 ? ' project' : ' projects'));
    if (c.peakRole) out.push('Best year · ' + c.peakRole + ' · ' + money(c.peakPay));
    out.push('Career earnings · ' + money(c.earnings));
  }
  out.push(...mentorSummary(g));
  if (c.honors.length) out.push('Service awards · ' + c.honors.map(id => jobs[id].n).join(', '));
  if (c.gigPay) out.push('Seasonal and extra pay · ' + money(c.gigPay));
  if (c.pensionPaid) out.push('Pension income · ' + money(c.pensionPaid));
  return out;
}

function projectChoice(g, job, share) {
  const c = g.career;
  const title = job.project[0].toUpperCase() + job.project.slice(1);
  const bonus = Math.max(120, Math.round(salary(g) * 0.02));
  return {
    group: 'At work', label: share ? 'Bring in the whole crew' : title,
    desc: share ? 'Leadership and charm · +10 performance' : money(bonus) + ' bonus · +16 performance · Less free time',
    apply() {
      c.seen[job.id] = true;
      c.projects++;
      c.perf = clamp(c.perf + (share ? 10 : 16));
      if (share) {
        change(g, { charm: 4, joy: 3, skills: { leading: 6 } });
        log(g, 'work', 'I got everyone together to ' + job.project + '. We put the whole crew’s names on it.', true);
      } else {
        c.earnings += bonus;
        change(g, { cash: bonus, joy: -2, skills: { [skill(job)]: 6 } });
        log(g, 'work', 'I stayed late to ' + job.project + '. The extra time earned me ' + money(bonus) + '.', true);
      }
    },
  };
}

// A card is [title, setup, answers]. Grade and performance are kept in
// the career save. Shared stats and small windfalls go through the kit.
const cards = {
  elementary: [
    ['The spare seat', 'A kid gets on the bus with a poster board as big as the seat. The driver waits for somebody to move.',
      [['Make room', 'I held one corner all the way to school. It was a map of Texas made of beans.', { charm: 3, joy: 2 }],
        ['Help find a bigger seat', 'I asked the kids in back to scoot over. Three people got up.', { skills: { leading: 6 }, charm: 2 }]]],
    ['The library slip', 'The librarian says I can pick one more book before the bell. There are two on the counter.',
      [['Book of animal tracks', 'The raccoon tracks in the book matched the ones by our cans.', { smarts: 3, skills: { animals: 4 } }],
        ['Book of riddles', 'I stumped my teacher with the very first riddle.', { joy: 4, skills: { storytelling: 4 } }]]],
    ['A wide sheet of paper', 'My teacher puts a roll of paper down the middle of the room. She wants a picture of the city.',
      [['Draw the river', 'I made the river go under every desk in the room.', { joy: 3, skills: { design: 5 } }],
        ['Write all the street names', 'I found out how to spell Nacogdoches.', { smarts: 3, grade: 3 }]]],
  ],
  secondary: [
    ['The late bus', 'The last bus leaves twenty minutes after practice. The library and the gym are both still open.',
      [['Get ahead in algebra', 'I did the hard problems with the answer key folded shut.', { grade: 6, skills: { math: 4 } }],
        ['Shoot around', 'I hit the backboard three times before I made one from the corner.', { health: 4, joy: 3 }]]],
    ['Yearbook deadline', 'A whole page of the yearbook is blank. The editor needs something by Friday.',
      [['Photograph the bus drivers', 'I got a whole page of smiling drivers leaning out their windows.', { charm: 3, skills: { photography: 6 } }],
        ['Tell the story of the old gym', 'I dug through the archives until I found the first team picture.', { grade: 5, skills: { research: 5 } }]]],
    ['The class trip', 'There’s one seat left on the trip to the missions. The teacher also needs somebody to record interviews back here.',
      [['Take the trip', 'I brought home a sketch of the arches at Mission San José.', { joy: 3, skills: { history: 5 } }],
        ['Interview the neighbors', 'I filled both sides of a notebook before we got off the block.', { grade: 4, skills: { interviewing: 6 } }]]],
    ['Two names on the cover', 'My partner wants to put both names on our project. I’ve written every word so far.',
      [['Ask them to present it', 'I got a front-row seat to my partner’s best work.', { charm: 3, grade: 2 }],
        ['Meet with the teacher', 'I showed my teacher the drafts. We each got our own grade.', { grade: 5, skills: { negotiating: 5 } }]]],
  ],
  study: [
    ['An envelope from campus', 'A paid shift at the student desk opens up. It overlaps with the weekly faculty lunch.',
      [['Take the desk job', 'I earned $850 helping late arrivals find their classrooms.', { cash: 850, skills: { planning: 4 } }],
        ['Meet the faculty', 'I left lunch with two phone numbers and a reading list.', { smarts: 4, skills: { contacts: 6 } }]]],
    ['Office hours', 'A visitor from out of town has agreed to look over the class projects. My draft is all pencil marks.',
      [['Show the rough draft', 'I filled three pages with notes about what to try next.', { smarts: 4, skills: { research: 6 } }],
        ['Invite a classmate instead', 'I sat in the hall with my classmate afterward. We compared notes for an hour.', { charm: 4, joy: 2 }]]],
    ['The spring showcase', 'The other students want a public exhibit downtown. We have a room and forty folding chairs.',
      [['Run the show', 'I kept the chairs full right up to closing.', { skills: { managing: 6 }, charm: 4 }],
        ['Build the exhibit', 'I got all our work up on the walls with an hour to spare.', { smarts: 3, skills: { design: 5 } }]]],
  ],
  work: [
    ['An empty chair', 'The new hire has eaten lunch alone every day this week. My break starts in five minutes.',
      [['Share my table', 'I learned a few good stories about the new hire’s last job.', { charm: 3, perf: 4 }],
        ['Take a walk together', 'We found a shaded shortcut through the neighborhood.', { joy: 3, health: 3 }]]],
    ['Fiesta week', 'Half the crew has asked for the same Friday off. Somebody has to draw up the schedule.',
      [['Trade my day off', 'I worked Friday and got a quiet Monday to myself.', { perf: 8, skills: { negotiating: 4 } }],
        ['Split the day into short shifts', 'I put a fresh schedule on the wall. Everybody got a few hours at the parade.', { perf: 5, charm: 3, skills: { managing: 5 } }]]],
    ['The wrong name', 'Someone else got credit for my idea at the staff meeting. A coworker leans over to ask what happened.',
      [['Speak up in the room', 'I stood up and explained how I came up with the idea.', { perf: 9, skills: { speaking: 5 } }],
        ['Talk in private', 'I waited until the room cleared. The next email had my name at the top.', { joy: 3, charm: 3, perf: 3 }]]],
    ['Saturday phone call', 'It’s eight in the morning. The office needs somebody at a neighborhood fair today.',
      [['Pick up the extra pay', 'I spent the morning answering questions under a canvas tent. I earned $220.', { cash: 220, perf: 5, joy: -2 }],
        ['Keep my Saturday', 'I turned the phone over and went back to my breakfast.', { health: 2, joy: 4 }]]],
    ['An old notebook', 'A veteran coworker is leaving. All the little tricks of the job are written down in one battered notebook.',
      [['Ask to copy it', 'I stayed for an hour while my coworker explained the penciled notes.', { smarts: 3, perf: 7 }],
        ['Plan a send-off', 'I passed around a card. We ran out of room on the front and back.', { joy: 4, charm: 3 }]]],
    ['An easier commute', 'A few coworkers want to start a carpool. It means leaving home early and getting back before rush hour.',
      [['Join the carpool', 'I saved $460 on the commute and heard every story twice.', { cash: 460, charm: 2 }],
        ['Keep my own hours', 'I kept that quiet stretch of morning to myself.', { joy: 4, health: 1 }]]],
    ['Career day', 'A counselor wants somebody to visit a class and talk about a regular day on the job.',
      [['Bring a demonstration', 'I got through half my talk before the first ten hands went up.', { skills: { teaching: 6 }, charm: 3, perf: 3 }],
        ['Offer to mentor one student', 'I helped a student put together a first résumé.', { joy: 3, skills: { leading: 5 }, perf: 4 }]]],
    ['A long week', 'Friday rolls around. We’re still behind and there’s a stack of work nobody has claimed.',
      [['Finish it myself', 'I got home late. The last folder was finally off my desk.', { perf: 12, joy: -3, health: -2 }],
        ['Ask for another day', 'I made a case for more time. We picked it up again on Monday.', { skills: { negotiating: 5 }, health: 3 }]]],
    ['Two good applicants', 'One applicant has done this work for years. The other took three buses just to get here.',
      [['Recommend experience', 'I spent my first break with the new hire learning a better way to start the day.', { perf: 8, smarts: 2 }],
        ['Offer to train the newcomer', 'I wrote out a little guide and we went over it together.', { skills: { hiring: 6, teaching: 4 }, charm: 3 }]]],
    ['The extra ticket', 'Somebody drops off two tickets for a night at the theater. The office has to decide who gets them.',
      [['Draw names', 'I shook up the slips in a coffee tin and let the newest hire pick.', { perf: 5, charm: 3 }],
        ['Give them to the night shift', 'I left an envelope with a note for the crew we hardly ever see.', { joy: 4, skills: { leading: 5 } }]]],
  ],
  retirement: [
    ['Back for lunch', 'An old coworker calls. There’s a new bunch of people at work and they want to hear how it used to be.',
      [['Bring my old photos', 'I passed around a stack of photographs. We stayed until the tables were cleared.', { joy: 5, charm: 3 }],
        ['Offer a paid workshop', 'I picked up $750 for an afternoon of telling old stories and answering questions.', { cash: 750, skills: { teaching: 5 } }]]],
    ['The school across the street', 'A teacher wants help with a class project about people’s first jobs.',
      [['Write mine down', 'I started with my first paycheck and ended up filling a notebook.', { joy: 3, smarts: 3 }],
        ['Invite some former coworkers', 'I filled the front row with people I used to see every day.', { charm: 4, joy: 3 }]]],
    ['Time on my hands', 'The community center has two spaces left in its morning classes.',
      [['Walk with the early crowd', 'I made it around the park before the heat set in.', { health: 5 }],
        ['Learn to paint', 'I went home with a picture of a cypress tree and paint on both sleeves.', { joy: 4, skills: { painting_art: 6 } }]]],
  ],
};

// Recruiters credit transferable experience. A specialty license or
// credential required by the destination is never waived. Screen out
// big pay cuts and compare offers on actual hours, including study caps.
function referralOffers(g) {
  const c = g.career;
  const previous = jobs[c.job];
  const hours = baseHours(g);
  const offers = [];
  for (const job of CATALOG) {
    if (job === previous || eligible(g, job, 0)) continue;
    const related = job.group === previous.group || skill(job) === skill(previous);
    const step = related ? Math.min(2, 1 + Math.floor(c.years / 5)) : c.years >= 5 ? 1 : 0;
    const minimum = entry(g, job);
    let rank = Math.max(minimum, Math.min(step, job.ranks.length - 1));
    while (rank > minimum && eligible(g, job, rank)) rank--;
    if (eligible(g, job, rank)) continue;
    const raise = related ? 15 : 10;
    const pay = payAt(job, rank, hours, raise);
    if (!pay || pay < salary(g) * .9) continue;
    const bonus = Math.round(pay * .06);
    offers.push({ id: job.id, rank, hours, raise, pay, bonus, related });
  }
  const competitive = offers.filter(o => o.pay > salary(g));
  const pool = competitive.length ? competitive : offers;
  const related = pool.filter(o => o.related);
  return related.length && roll(g, 'same-field').is(.8) ? related : pool;
}

export function pickCareer(g) {
  if (g.age < 5) return null;
  const c = g.career;
  if (c.job && c.circle.request === c.job) return pickMentor(g, () => referralOffers(g), true);
  const r = roll(g, 'career');
  if (!r.is(c.retired ? 0.23 : 0.4)) return null;
  if (c.job && !c.seen[c.job] && !c.seen['passed-' + c.job]) return { kind: 'project', id: c.job };
  const kind = g.age < 11 ? 'elementary' : g.age < 18 ? 'secondary' :
    c.training && (!c.job || r.is(0.6)) ? 'study' : c.retired ? 'retirement' : c.job ? 'work' : 'fair';
  if (kind === 'work') {
    const scene = pickMentor(g, () => referralOffers(g));
    if (scene) return scene;
  }
  if (kind === 'fair') {
    const all = CATALOG.filter(j => !eligible(g, j, entry(g, j)) && j.ranks[entry(g, j)].pay > 0);
    const special = all.filter(j => needs(j, entry(g, j)).length || (g.skills[skill(j)] || 0) >= 20);
    return { kind, id: r.pick(special.length && r.is(0.75) ? special : all).id };
  }
  const length = cards[kind].length;
  const order = roll({ seed: g.seed, age: 0 }, 'career-' + kind).shuffle(cards[kind].map((_, i) => i));
  return { kind, index: order[(c.seen['deck-' + kind] || 0) % length] };
}
export function careerEvent(g, descriptor) {
  const c = g.career;
  const { kind, id, index } = descriptor;
  if (kind === 'mentor') {
    return mentorEvent(g, descriptor, skill(jobs[c.job]), salary(g), offer => {
      hire(g, jobs[offer.id], offer.rank);
      c.raise = offer.raise;
    });
  }
  if (kind === 'project') {
    const job = jobs[id];
    return {
      category: 'work', title: 'A first for ' + job.n,
      text: 'We’ve got a chance to ' + job.project + '. Somebody has to take the lead.',
      choices: [{ ...projectChoice(g, job, false), label: 'Take the lead myself' }, projectChoice(g, job, true), {
        label: 'Pass this time', desc: 'Keep the project available for later',
        apply() { c.seen['passed-' + id] = true; change(g, { joy: 2 }); log(g, 'work', 'I asked for a little more time to think over the project.'); },
      }],
    };
  }
  if (kind === 'fair') {
    const offer = jobList(g).find(j => j.id === id);
    return {
      category: 'work', title: 'A spot just opened',
      text: 'I got a call about a job in ' + offer.name + '. They’re offering ' + money(offer.pay) + ' a year to start as ' + offer.label + '.',
      choices: [{ ...offer, label: 'Accept the offer' }, {
        label: 'Ask for another lead', desc: 'Prepare for the next interview',
        apply() {
          c.prepared = true;
          change(g, { skills: { interviewing: 4 }, charm: 2 });
          log(g, 'work', 'I passed on the opening in ' + offer.name + ' and got a few names to call.');
        },
      }],
    };
  }
  const [title, text, answers] = cards[kind][index];
  const category = ['work', 'retirement'].includes(kind) ? 'work' : 'school';
  return { category, title, text, choices: answers.map(([label, line, deltas]) => ({
    label,
    apply() {
      const { grade = 0, perf = 0, ...rest } = deltas;
      c.seen['deck-' + kind] = (c.seen['deck-' + kind] || 0) + 1;
      c.grade = clamp(c.grade + grade);
      c.perf = clamp(c.perf + perf);
      if (rest.cash) c.gigPay += rest.cash;
      change(g, rest);
      log(g, category, line);
    },
  })) };
}
