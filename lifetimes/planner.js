// A plan is rebuilt on every visit. Its single suggested action is always
// one of the normal menu choices, with the same cost, limits and confirmation.
import { CATALOG } from './careerCatalog.js';
import { courses, credential, duration, internshipTargets } from './careerSchool.js';
import { educationActions, jobList, requirements, workActions } from './careers.js';
import { money } from './kit.js';

function suggestedMajor(g, job) {
  const c = g.career;
  // Some occupations need a particular field as well as graduate study.
  if (courses[job.degree]?.group === 'College') return job.degree;
  const degrees = Object.keys(courses).filter(id => courses[id].group === 'College');
  const done = degrees.find(id => g.papers[id]);
  if (done || g.papers.bachelor) return done || 'bachelor';
  if (degrees.includes(c.training?.id)) return c.training.id;
  const paused = degrees.filter(id => c.credit[id]).sort((a, b) => c.credit[a] - c.credit[b]);
  if (paused.length) return paused[0];
  if (['airman', 'soldier'].includes(job.id)) return 'engineering';
  if (['doctor', 'dentist', 'pharmacy', 'vet', 'nurse', 'physical'].includes(job.id)) return 'science';
  return 'humanities';
}

export function plan(g, jobId) {
  const job = CATALOG.find(j => j.id === jobId);
  if (!job) return { name: '', role: '', steps: [], action: null };
  const c = g.career;
  const { ranks, entry: available, placement } = requirements(g, job);
  const current = c.job === job.id;
  const achieved = c.history[job.id] ?? -1;
  const reached = achieved === ranks.length - 1;
  // Some programs are required before the first paid role. If a
  // placement is booked, show the actual job available on graduation.
  const pending = !current && !available && job.degree && c.internships[job.degree] === job.id && !g.papers[job.degree];
  const entry = pending ? 1 : available;
  const next = current ? c.rank + 1 : entry;
  const working = workActions(g);
  const school = educationActions(g);
  const offer = current ? null : jobList(g).find(a => a.id === job.id);
  const major = suggestedMajor(g, job);
  const steps = [];
  function step(title, detail, done = false) {
    steps.push({ title, detail, done: Boolean(done) });
  }
  const choice = label => working.find(a => a.label === label && !a.disabled);
  const direct = current ? choice('Seek promotion') : !offer.disabled ? offer : null;
  const practice = current && c.perf < 70 && choice('Improve at work');
  const internship = !reached && achieved < 1 && school.find(a => a.internshipFor === job.id && !a.disabled);
  const checked = new Set();
  let required, later, funding, ageGate = 0, internshipShown = false;

  // The one placement per program can disappear at graduation. Point it
  // out while it is still available, even on a track open without college.
  function placementStep(id) {
    if (internshipShown || !internshipTargets[id]?.includes(job.id)) return;
    const chosen = c.internships[id];
    if ((chosen && chosen !== job.id) || (!chosen && (g.papers[id] || achieved >= 1 || entry >= 1))) return;
    internshipShown = true;
    step(job.n + ' internship', 'Optional during ' + credential(id) + '. Start at ' + ranks[1].title +
      ' after graduation. One placement per program.', chosen === job.id);
  }
  if (c.training) placementStep(c.training.id);
  const recorded = Object.keys(c.internships).find(id => c.internships[id] === job.id);
  if (recorded) placementStep(recorded);

  function course(key, rank) {
    const id = key === 'bachelor' ? major : key;
    if (checked.has(id)) return;
    checked.add(id);
    const p = courses[id];
    const done = Boolean(g.papers[id]);
    const any = key === 'bachelor';
    if (p?.prereq && (!done || g.papers[p.prereq])) course(p.prereq, rank);
    const name = credential(id);
    if (done) {
      step(name, 'Qualification earned', true);
      return;
    }
    const enrolled = c.training?.id === id;
    const action = school.find(a => a.courseId === id);
    const notes = [];
    if (any) notes.push('Any bachelor’s degree qualifies.');
    if (enrolled) {
      notes.push('In progress · ' + duration(c.training.left) + ' left. Advance a year to continue.');
    } else if (action) {
      notes.push(p.group + ' · ' + action.desc);
      if (action.disabled) {
        if (!p.years && g.cash < p.cost && (!p.prereq || g.papers[p.prereq])) {
          const shortage = p.cost - g.cash;
          const jobs = working.filter(a => a.group === 'Seasonal jobs' && !a.disabled).sort((a, b) => a.pay - b.pay);
          funding ||= jobs.find(a => a.pay >= shortage) || jobs.at(-1);
          notes.push('Earn ' + money(shortage) + ' more.');
        } else notes.push(action.disabled);
      } else if (rank <= next) required ||= action;
      else later ||= action;
    } else {
      const length = c.credit[id] || p.years;
      notes.push(p.group + (length ? ' · ' + duration(length) : '') + (c.credit[id] ? ' · Tuition paid' : ' · ' + money(p.cost)));
      if (p.years && c.training) notes.push('Finish or pause ' + credential(c.training.id) + ' first.');
      else if (g.age < 18) notes.push('Opens at ' + (['driver', 'foodhandler'].includes(id) ? 16 : 18) + '.');
    }
    step((c.credit[id] ? 'Resume ' : '') + name, notes.join(' '));
    placementStep(id);
  }

  for (const [index, rank] of ranks.entries()) {
    if (rank.age > g.age && rank.age > ageGate) {
      ageGate = rank.age;
      const guidance = rank.age === 16 ? 'Part-time hiring begins at 16.' :
        'Full-time work and college open at 18. A final school average of 70 or higher earns tuition aid.';
      step('Reach age ' + rank.age, duration(rank.age - g.age) + ' to go. ' + guidance);
    }
    for (const key of rank.papers) course(key, index);
    if (pending && !index) continue;
    if (index < entry || (current && index === c.rank) || reached) {
      step(rank.title, index === c.rank && current ? 'Current role' :
        index < entry ? 'Covered by experience or advanced entry' : 'Highest role reached', true);
    } else if (!current && index === entry) {
      const detail = [];
      if (pending) detail.push('Your internship qualifies you for this role at graduation.');
      if (!offer.disabled) detail.push(offer.pay ? money(offer.pay) + '/year' : 'Volunteer role');
      if (placement > index) detail.push('With ' + ranks[placement].papers.map(credential).join(' and ') +
        ' you can start as ' + ranks[placement].title + '.');
      if (!detail.length) detail.push('Apply when you meet the entry requirements.');
      step((achieved === index ? 'Return as ' : 'Apply as ') + rank.title, detail.join(' '));
    } else {
      const active = current && index === next;
      const left = rank.years - c.inRank;
      const detail = active ?
        (left > 0 ? 'Advance ' + duration(left) + ' in this role' : 'Time in role met') +
          ' · Performance ' + c.perf + ' (need 70)' :
        duration(rank.years) + ' in the prior role · 70 performance';
      step('Promotion to ' + rank.title, detail);
    }
  }

  const action = g.ended || reached ? null : internship || direct || required || practice || funding || later || null;
  return { name: job.n, role: ranks.at(-1).title, steps, action };
}
