// Program costs are totals. A student who leaves can use completed years
// when they return. Their original tuition also stays on the books.
import { PAPERS } from '../people/data/papers.js';
import { CATALOG } from './careerCatalog.js';
import { change, clamp, log, money } from './kit.js';

const programs = [
  // Id, name (or original paper), years, cost, main skill, prerequisite.
  ['foodhandler', '', 0, null, 'plating'],
  ['driver', '', 0, null, 'cars'],
  ['foodmanager', '', 0, null, 'managing', 'foodhandler'],
  ['seller', '', 0, null, 'selling'],
  ['boatcard', '', 0, null, 'boats'],
  ['guard', '', 0, null, 'reading_people'],
  ['business', '', 0, null, 'managing'],
  ['contractor', '', 0, null, 'planning', 'trades'],
  ['realtor', '', 0, null, 'realestate'],
  ['truck', '', 0, null, 'trucks', 'driver'],
  ['trades', 'Skilled trades', 1, 800, 'engines'],
  ['plumber', 'Plumbing apprenticeship', 2, 1200, 'plumbing'],
  ['electrician', 'Electrical apprenticeship', 2, 1200, 'wiring'],
  ['flight', 'Flight dispatch', 1, 2600, 'weather'],
  ['rescue', 'Paramedic school', 2, 6200, 'firstaid'],
  ['nursing', 'Nursing school', 2, 8400, 'nursing'],
  ['peace', 'Police academy', 1, 0, 'law', 'driver'],
  ['fire', 'Fire academy', 1, 0, 'rescue'],
  ['pilot', 'Private pilot school', 1, null, 'planes'],
  ['commercial', 'Commercial pilot school', 1, null, 'planes', 'pilot'],
  ['instrument', 'Instrument rating', 1, null, 'weather', 'pilot'],
  ['humanities', 'BA in humanities', 4, 22800, 'writing'],
  ['businessBA', 'BA in business', 4, 25600, 'bookkeeping'],
  ['arts', 'BA in fine arts', 4, 21600, 'design'],
  ['science', 'BS in science', 4, 26000, 'research'],
  ['engineering', 'BS in engineering', 4, 30400, 'math'],
  ['computing', 'BS in computing', 4, 26400, 'computers'],
  ['teaching', 'Teacher training', 1, 1200, 'teaching', 'bachelor'],
  ['masters', 'Master’s degree', 2, 13800, 'research', 'bachelor'],
  ['therapy', 'Therapy & counseling', 3, 28600, 'counseling', 'bachelor'],
  ['law', 'Law school', 3, 56000, 'law', 'bachelor'],
  ['medicine', 'Medical school', 4, 96000, 'medicine', 'bachelor'],
].map(([id, name, years, cost, skill, prereq]) => ({
  id, name: name || PAPERS[id].n, years, cost: cost ?? PAPERS[id].cost, skill, prereq,
  group: !years ? 'Certificates' : years === 4 && !prereq ? 'College' :
    prereq === 'bachelor' ? 'Graduate school' : 'Career training',
}));
export const courses = Object.fromEntries(programs.map(p => [p.id, p]));
export const credential = id => id === 'bachelor' ? 'Any bachelor’s degree' : courses[id].name;
export const duration = n => n + (n === 1 ? ' year' : ' years');
export const maxHours = g => g.age < 18 ? 12 : g.career.training ? 20 : 50;
export function completed(g) {
  return programs.filter(p => g.papers[p.id]).map(p => p.name);
}

function grant(g, id) {
  if (g.papers[id]) return;
  g.papers[id] = 1;
  if (courses[id].years) g.career.diplomas++;
  if (courses[id].group === 'College') g.papers.bachelor = 1;
}
export function priorEducation(g) {
  if (g.age >= 18) g.papers.diploma = 1;
  if (g.bg === 'doctor') {
    grant(g, 'science');
    if (g.papers.medicine) g.career.diplomas++;
    else grant(g, 'medicine');
  } else if (g.bg === 'college') {
    const answers = Object.values(g.answers || {});
    if (answers.includes('none')) g.career.credit.humanities = 1;
    else grant(g, answers.includes('accounting') ? 'businessBA' : answers.includes('biology') ? 'science' : 'humanities');
  } else if (g.bg === 'airforce') {
    const answers = Object.values(g.answers || {});
    if (answers.includes('crew')) grant(g, 'trades');
    if (answers.includes('medic')) grant(g, 'rescue');
  } else if (g.bg === 'pilot') g.career.diplomas = 2;
  else if (g.bg === 'rookie') g.career.diplomas = 1;
}

export function schoolTitle(g) {
  const t = g.career.training;
  if (t) return courses[t.id].group === 'College' ? 'College student' : 'Student';
  if (g.age < 3) return g.age < 1 ? 'Newborn' : 'Toddler';
  if (g.age < 5) return 'Preschooler';
  if (g.age < 11) return 'Elementary school';
  if (g.age < 14) return 'Middle school';
  return g.age < 18 ? 'High school' : '';
}

export function tickSchool(g) {
  const c = g.career;
  if (g.age === 5) log(g, 'school', 'I learned my bus number by writing it on the back of my hand.', true);
  if (g.age === 11) log(g, 'school', 'I started middle school. I found my locker on the second try.', true);
  if (g.age === 14) log(g, 'school', 'I got my high school schedule and a map of all three floors.', true);
  if (g.age >= 6 && g.age <= 18) {
    const bonus = g.smarts >= 75 ? 2 : 0;
    c.grade = clamp(c.grade + bonus - (c.job ? 3 : 1), 50, 100);
    change(g, { smarts: 1, skills: { reading: 1, math: 1 } });
    if (g.age === 18) {
      g.papers.diploma = 1;
      c.aid = c.grade >= 90 ? 0.6 : c.grade >= 80 ? 0.35 : c.grade >= 70 ? 0.15 : 0;
      log(g, 'school', 'I finished high school with a ' + c.grade + ' average.' +
        (c.aid ? ' I won ' + Math.round(c.aid * 100) + '% off my first college degree.' : ''), true);
      if (c.job) c.hours = 40;
    }
  }
  const t = c.training;
  if (!t) return;
  change(g, { smarts: 2, skills: { [courses[t.id].skill]: 6 } });
  if (--t.left === 0) {
    grant(g, t.id);
    c.training = null;
    if (c.job) c.hours = t.returnHours;
    log(g, 'school', 'I finished my last class. My new qualification is ' + credential(t.id) + '.' +
      (c.job ? ' My new workweek is ' + c.hours + ' hours.' : ''), true);
  }
}

function activity(g, label, desc, text, deltas, grade = 0, group = 'School') {
  return { label, desc, group, disabled: g.career.used[label] === g.age ? 'Done this year' : '',
    apply() {
      g.career.used[label] = g.age;
      g.career.grade = clamp(g.career.grade + grade);
      change(g, deltas);
      log(g, 'school', text);
    } };
}

// A placement counts toward the second rung of one track. Required
// credentials still apply, and the player has to actually take the job.
export const internshipTargets = {
  trades: ['airframe', 'solar', 'arborist'], flight: ['dispatchair'],
  rescue: ['paramedic'], nursing: ['imaging'], therapy: ['physical', 'counselor'],
  humanities: ['socialwork', 'translator', 'television', 'archivist'],
  businessBA: ['accountant', 'personnel', 'advertising'],
  arts: ['animation', 'film', 'theater'], science: ['ranger', 'water', 'field', 'forecast', 'actuary'],
  engineering: ['aerospace', 'civil', 'transitplanner'], computing: ['gamedesign', 'data', 'tech'],
  masters: ['museum', 'nonprofit', 'cityhall'],
};
function internships(g, program) {
  const c = g.career;
  if (c.internships[program.id]) return [];
  return (internshipTargets[program.id] || []).map(id => {
    const job = CATALOG.find(j => j.id === id);
    const rank = job.ranks[1].n;
    return {
      label: job.n + ' internship', group: 'Internships', internshipFor: id,
      desc: 'Start as ' + rank + ' after graduation · Pick one per program',
      disabled: (c.history[id] ?? -1) >= 1 ? 'Already experienced' : '',
      apply() {
        c.internships[program.id] = id;
        change(g, { skills: { [job.skill || program.skill]: 6, contacts: 4 } });
        log(g, 'school', 'I spent my internship in ' + job.n + '. I can apply for ' + rank + ' when I graduate.', true);
      },
    };
  });
}

const clubs = [
  ['Track', 'running', 'I heard my own name from the bleachers.', { health: 4 }],
  ['Art room', 'design', 'I mixed a blue that looked like the sky after a storm.', { joy: 4 }],
  ['Garden club', 'gardening', 'I got the first tomato of the season. We split it six ways.', { health: 2, joy: 2 }],
  ['School paper', 'writing', 'I put the cafeteria workers on the front page.', { smarts: 3 }],
  ['Drama club', 'acting', 'I took a bow with wet paint on my hands.', { charm: 4 }],
  ['Robotics', 'computers', 'Our little machine made it clear across the gym floor.', { smarts: 3 }],
  ['Mariachi', 'guitar', 'The whole row of parents stood up to get a better look at us.', { joy: 3, charm: 1 }],
  ['Student council', 'leading', 'I asked the principal for more shade in the courtyard.', { charm: 3 }],
  ['Debate', 'speaking', 'I argued both sides of a later start to school.', { charm: 2, smarts: 2 }],
];
function joinClub(g, [name, skill, line, deltas]) {
  const c = g.career;
  const times = c.clubs[name] || 0;
  const action = activity(g, name, (times ? 'Season ' + (times + 1) + ' · ' : '') + 'Build ' + skill,
    line, { ...deltas, skills: { [skill]: 6 } }, 1, 'Clubs');
  return { ...action, disabled: c.used.club === g.age ? 'One club per year' : '',
    apply() {
      action.apply();
      c.used.club = g.age;
      c.clubs[name] = times + 1;
      if (times === 2) {
        c.awards++;
        change(g, { joy: 5, charm: 3 });
        log(g, 'school', 'After three seasons I won a leadership pin for ' + name + '.', true);
      }
    } };
}

function enroll(g, p) {
  const c = g.career;
  const returning = c.credit[p.id];
  const left = returning || p.years;
  const aid = !returning && p.group === 'College' ? Math.round(c.aid * p.cost) : 0;
  const total = returning ? 0 : p.cost - aid;
  const financed = p.years > 0;
  const cash = financed ? Math.min(total, Math.max(0, g.cash - 9000)) : total;
  const loan = total - cash;
  const price = total ? [cash && money(cash) + ' cash', loan && money(loan) + ' loan'].filter(Boolean).join(' + ') : 'Free';
  const disabled = p.prereq && !g.papers[p.prereq] ? 'Needs ' + credential(p.prereq) :
    !financed && cash > Math.max(0, g.cash) ? 'Need ' + money(total) : '';
  const cut = financed && c.job && c.hours > 20;
  return {
    label: (returning ? 'Resume ' : '') + p.name, group: p.group, courseId: p.id,
    desc: (left ? duration(left) + ' · ' : '') + price + (aid ? ' after scholarship' : '') + (cut ? ' · 20 h/week at work' : ''),
    disabled,
    confirm: financed ? 'Start ' + p.name + ' for ' + duration(left) + '? ' + price + ' in total. Work is limited to 20 hours a week while enrolled.' : undefined,
    apply() {
      change(g, { cash: -cash, debt: loan, skills: { [p.skill]: 4 } });
      if (aid) {
        c.scholarships += aid;
        c.aid = 0;
      }
      delete c.credit[p.id];
      if (financed) {
        c.training = { id: p.id, left, returnHours: c.job ? c.hours : 40 };
        c.hours = Math.min(c.hours, 20);
      } else grant(g, p.id);
      log(g, 'school', (financed ? 'I enrolled in ' + p.name : 'I got my ' + p.name.toLowerCase()) + '.' +
        (cash ? ' I paid ' + money(cash) + '.' : '') + (loan ? ' I borrowed ' + money(loan) + '.' : '') +
        (aid ? ' My scholarship covered ' + money(aid) + '.' : ''), financed);
    },
  };
}

export function educationActions(g) {
  const c = g.career;
  if (g.age < 5) return [
    activity(g, 'Picture books', 'Reading and smarts', 'I made them read the whole book again.', { smarts: 3, skills: { reading: 3 } }),
    activity(g, 'Stack blocks', 'Planning and design', 'I stacked every block I could find. The dog got the last one.', { joy: 2, skills: { planning: 3, design: 2 } }),
    activity(g, 'Play peekaboo', 'Charm and joy', 'I got a laugh every time the blanket came down.', { charm: 3, joy: 2 }),
  ];
  const out = [];
  if (g.age < 18) {
    out.push(
      activity(g, 'Study after school', '+7 grades · Reading and math', 'I went back over the pages with the red marks.', { smarts: 3, skills: { math: 3, reading: 2 } }, 7),
      activity(g, 'Ask for help', '+4 grades · Charm', 'I raised my hand. Half the class had the same question.', { charm: 3, skills: { speaking: 2 } }, 4),
      activity(g, 'Share my lunch table', 'Joy and friendship skills', 'I slid my lunch tray down so somebody else could sit with us.', { joy: 3, charm: 2, skills: { listening: 3 } }),
      ...clubs.slice(0, g.age < 11 ? 6 : clubs.length).map(club => joinClub(g, club)),
    );
    if (g.age < 16) return out;
  } else {
    const t = c.training;
    if (t) {
      const p = courses[t.id];
      out.push(activity(g, 'Join a study group', p.name + ' · Build ' + p.skill, 'I finally understood the chapter when I had to explain it out loud.', { smarts: 3, charm: 1, skills: { [p.skill]: 6 } }));
      out.push(...internships(g, p));
      out.push({
        label: 'Pause ' + p.name, group: 'School',
        desc: duration(t.left) + ' left · Keep tuition and credits on file',
        confirm: 'Pause the program? There’s no refund. You can return at no cost.',
        apply() {
          c.credit[p.id] = t.left;
          c.training = null;
          if (c.job) c.hours = t.returnHours;
          log(g, 'school', 'I put ' + p.name + ' on hold with ' + duration(t.left) + ' left.');
        },
      });
    }
    out.push(
      activity(g, 'Read at the library', 'Smarts and research', 'I lost a whole afternoon in the local history room.', { smarts: 3, skills: { reading: 3, research: 4 } }, 0, 'Independent study'),
      activity(g, 'Language exchange', 'Charm and languages', 'I learned how to tell a decent joke in another language.', { charm: 3, skills: { languages: 7 } }, 0, 'Independent study'),
      activity(g, 'Community workshop', 'Practical skills', 'I took home a little cedar stool I built myself.', { joy: 3, skills: { woodwork: 5, planning: 3 } }, 0, 'Independent study'),
    );
  }
  for (const p of programs) {
    if (g.papers[p.id] || (c.training && p.years)) continue;
    if (g.age < 18 && !['foodhandler', 'driver'].includes(p.id)) continue;
    out.push(enroll(g, p));
  }
  return out;
}
