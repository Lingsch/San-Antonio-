// A workplace has two recurring people. The player can follow a mentor,
// build a partnership or compete with a peer. Each route gets a follow-up,
// an assignment and an ending. A move keeps that track's history intact.
import { randomName } from '../people/names.js';
import { CATALOG } from './careerCatalog.js';
import { change, clamp, log, money, roll } from './kit.js';

const jobs = Object.fromEntries(CATALOG.map(j => [j.id, j]));
export function newCircle() {
  return { tracks: {}, leads: 0, changes: 0, bonus: 0, last: -100, request: '' };
}
const routeName = { mentor: 'Mentor', partner: 'Partner at work', rival: 'Rival' };

// The two resolutions matter to the next conversation. The first builds
// trust, the second gives you a stronger review and immediate experience.
const assignments = {
  'Shops & service': [
    ['The last customer', 'A regular who takes two buses to reach us arrives right at closing.',
      'Stay a little longer', 'I waited by the door until I saw the bus come around the corner.',
      'Arrange a pickup closer to home', 'I found another stop on our route, a block from the customer’s place.'],
    ['Market day', 'The merchants on the block have one folding table left for the Saturday market.',
      'Share the table', 'We made room for three businesses under one little striped umbrella.',
      'Take orders in the line', 'I filled a legal pad with orders before the first table opened.'],
  ],
  'Food & hospitality': [
    ['A busload from Laredo', 'The grand opening brings in an entire youth orchestra and their families at once.',
      'Work the welcome table', 'I found a safe place for the instruments and a seat for every parent.',
      'Organize a second line', 'I got the last family in before the director finished the roll call.'],
    ['The late crowd', 'The parade lets out an hour later than anybody expected. People are still arriving in costume.',
      'Cover the tired crew', 'I traded places with the crew that had been here since daylight.',
      'Run a short final service', 'I pulled together one last round of service and we got out on time.'],
  ],
  'Trades & industry': [
    ['The empty bay', 'There’s one open work area. An apprentice needs practice and the crew wants more room for supplies.',
      'Set aside a practice bench', 'The apprentice built a bench for the next person coming through.',
      'Reorganize the whole bay', 'I found a full row of space hiding behind old cartons.'],
    ['A handwritten estimate', 'An old estimate turns up in a drawer. The project is still waiting and the price of supplies has gone up.',
      'Talk it over in person', 'We kept the original quote for the first phase and agreed on a later start for the rest.',
      'Find a better bid', 'I found a supplier nearby who could give us last season’s price.'],
  ],
  'Transport & flight': [
    ['One gate down', 'A storm sends a crowd of travelers into a waiting room with twenty folding chairs.',
      'Find another waiting room', 'I got the old conference room opened and brought in water for everyone.',
      'Rework the connections', 'I matched every ticket with a later departure and got the list up on the wall.'],
    ['The first run', 'The earliest run of the day leaves before the first city bus gets to the terminal.',
      'Start a crew carpool', 'I put four names on a pickup list and took the first turn driving.',
      'Pitch a schedule change', 'I brought the timetable to the meeting. We moved the start back fifteen minutes.'],
  ],
  'Outdoors & science': [
    ['The shade map', 'A neighborhood group wants to know which streets get the worst of the afternoon sun.',
      'Walk the route with residents', 'People showed us exactly where they stopped to rest with their grocery bags.',
      'Make a map for the library', 'I put the bus stops and shade trees on one big sheet of paper.'],
    ['The creek trail', 'Volunteers have a free morning and ten different ideas for the old trail along the creek.',
      'Get the neighbors talking', 'We walked the whole trail and agreed on a shady place to start.',
      'Draw up a work order', 'I drew up a list the parks crew could actually use.'],
  ],
  'Health & care': [
    ['The missing entrance', 'Three families have arrived late this morning. The map on their appointment letters shows the old front door.',
      'Meet the families outside', 'I walked with them from the bus stop to the right waiting room.',
      'Fix the letters', 'I drew a route from each parking lot and got it onto the next mailing.'],
    ['A wall full of notices', 'A visitor has been standing in front of the bulletin board looking for the shuttle schedule.',
      'Bring a chair and help', 'We sat together until the driver came around.',
      'Make a new display', 'I gave the shuttle times a whole panel by the front desk.'],
  ],
  'Education & culture': [
    ['The family archive', 'A family brings in a box of photographs and a program from a theater that closed fifty years ago.',
      'Invite them to tell the story', 'I wrote names on the backs of the photographs as the family remembered them.',
      'Put together a display', 'I arranged the photographs in the lobby beside a map of the old theater district.'],
    ['The courtyard', 'A rain shower shuts down the courtyard ten minutes before the free evening program.',
      'Welcome the guests inside', 'I found a dry seat for everybody and started a round of introductions.',
      'Turn the hallway into a stage', 'I lined up chairs along the wall and gave the performers a whole new entrance.'],
  ],
  'Public service': [
    ['The microphone', 'The meeting room is full. The only working microphone is bolted to the front desk.',
      'Carry questions to the desk', 'I read every question on the stack, including the ones in Spanish.',
      'Open a second session', 'We got a second room for the evening crowd and put the hours on the door.'],
    ['The line at noon', 'The busiest window in the building closes for lunch just as people arrive on their own breaks.',
      'Trade lunch hours', 'I moved my lunch an hour later so the window could stay open.',
      'Try appointment cards', 'I handed out cards with return times and the crowd in the hallway thinned out.'],
  ],
  'Business & law': [
    ['Fine print', 'A family business has a deadline tomorrow and an application that runs to thirty pages.',
      'Sit down with the owners', 'We put a tab on each page they still needed to fill in.',
      'Build a checklist', 'The office kept copies of my checklist right beside the forms.'],
    ['An old storefront', 'The neighborhood association has found a tenant for an empty store. The new owners are nervous about the first month.',
      'Introduce the neighbors', 'I made the rounds with the owners. They had three invitations to lunch by noon.',
      'Plan a soft opening', 'I put the first week on a calendar and arranged a small preview for the block.'],
  ],
  'Technology & media': [
    ['The public preview', 'The preview is ready. The library has a room full of people who would like to try it before the release.',
      'Listen to the first audience', 'The quietest person in the room had the most useful suggestion of the night.',
      'Make a second version', 'I put together a shorter edition for people on the bus ride home.'],
    ['A box of tapes', 'The station across town is clearing out an archive of interviews with local musicians.',
      'Call the families', 'I got permission from the families to share their favorite stories at the library.',
      'Catalog the collection', 'I made a list from the handwritten labels and found three missing interviews.'],
  ],
};

function crew(g, job) {
  const r = roll({ seed: g.seed, age: 0 }, 'crew-' + job.id);
  const used = new Set([g.first]);
  function name() {
    for (let i = 0; i < 30; i++) {
      const p = randomName(r, r.pick(['f', 'm']));
      if (!used.has(p.first)) {
        used.add(p.first);
        return p.first + ' ' + p.last;
      }
    }
    const fallback = ['Robin', 'Terry', 'Kai'].find(x => !used.has(x));
    used.add(fallback);
    return fallback + ' Vera';
  }
  return { guide: name(), peer: name(), scenario: r.int(assignments[job.group].length), opening: r.int(4) };
}
const first = name => name.split(' ')[0];
const active = g => g.career.circle.tracks[g.career.job];
const jobKey = id => ({ kind: 'mentor', job: id });

// Called in the normal career draw. A specific referral requested at work
// is instead delivered on the next birthday, without a second random gate.
export function pickMentor(g, offers, requested = false) {
  const c = g.career;
  if (!c.job || g.age < 18 || !c.years) return null;
  const job = jobs[c.job];
  const r = roll(g, 'mentor');
  const record = active(g);
  const key = jobKey(job.id);
  if (requested || (c.years >= 2 && c.perf >= 70 && g.age - c.circle.last >= 5 && r.is(record?.stage === 3 ? .25 : .13))) {
    const list = offers();
    if (list.length) {
      const offer = r.pick(list);
      return { ...key, scene: 'offer', source: record?.name || '', offer };
    }
    if (requested) return { ...key, scene: 'stay' };
  }
  if (requested) return null;
  if (!record && (c.years >= 3 || r.is(.72))) return { ...key, scene: 'meet', ...crew(g, job) };
  if (record?.stage === 1 && g.age > record.at) return { ...key, scene: 'assignment' };
  if (record?.stage === 2 && g.age > record.at) return { ...key, scene: 'ending', won: c.perf + 4 * record.trust >= r.among(76, 112) };
  return null;
}

function improve(g, points, deltas) {
  g.career.perf = clamp(g.career.perf + points);
  change(g, deltas);
}
function windfall(g, amount) {
  g.career.earnings += amount;
  g.career.circle.bonus += amount;
  change(g, { cash: amount });
}
function meeting(g, d, skill) {
  const guide = first(d.guide), peer = first(d.peer);
  const enroll = route => {
    const name = route === 'mentor' ? d.guide : d.peer;
    g.career.circle.tracks[d.job] = { name, route, at: g.age, stage: 1, trust: 1, scenario: d.scenario };
  };
  const [title, text] = [
    ['Two places at lunch', d.guide + ' has trained most of the crew. ' + d.peer + ' started around the same time I did. They both ask me to join them at lunch.'],
    ['The new schedule', 'I get to pick my hours this month. I could work alongside ' + d.guide + ', who knows this job inside out, or ' + d.peer + ', who has plans to move up fast.'],
    ['Saturday workshop', d.guide + ' is teaching a workshop. ' + d.peer + ' has a different idea. We could spend the weekend trying out a few tricks of our own.'],
    ['A chance to stand out', 'The boss wants to know how I plan to improve. ' + d.guide + ' offers to train me. ' + d.peer + ', another recent hire, wants to show what we can do on our own.'],
  ][d.opening];
  return {
    title, text,
    choices: [
      { label: 'Learn from ' + guide, desc: 'Gain a mentor · Build your trade',
        apply() {
          enroll('mentor');
          improve(g, 6, { skills: { [skill]: 7 } });
          log(g, 'work', 'I asked ' + d.guide + ' to show me the parts of the job nobody writes down.', true);
        } },
      { label: 'Team up with ' + peer, desc: 'Gain a partner · Build contacts',
        apply() {
          enroll('partner');
          improve(g, 4, { charm: 3, joy: 2, skills: { contacts: 5 } });
          log(g, 'work', d.peer + ' and I made a deal to back each other up on the busy days.', true);
        } },
      { label: 'Challenge ' + peer, desc: 'Start a rivalry · Compete for a bonus',
        apply() {
          enroll('rival');
          improve(g, 10, { joy: -1, skills: { negotiating: 5 } });
          log(g, 'work', 'I challenged ' + d.peer + ' to see who could get the better review this year.', true);
        } },
    ],
  };
}

function assignment(g, record, job, skill) {
  const [title, setup, help, shared, lead, solo] = assignments[job.group][record.scenario];
  const n = first(record.name);
  const invitation = {
    mentor: n + ' says it’s my turn to decide how we handle it.',
    partner: n + ' has my back. We just need to pick a plan.',
    rival: n + ' has already gone to see the boss. I can still suggest a different plan.',
  };
  function finish(together) {
    record.stage = 2;
    record.at = g.age;
    record.trust = Math.min(5, record.trust + (together ? 2 : 1));
    if (together) improve(g, 4, { charm: 3, skills: { leading: 5 } });
    else improve(g, 12, { skills: { [skill]: 7 }, joy: -1 });
    log(g, 'work', together ? shared : solo);
  }
  return {
    title, text: setup + ' ' + invitation[record.route],
    choices: [
      { label: help, desc: '+2 trust · +4 performance', apply() { finish(true); } },
      { label: lead, desc: '+1 trust · +12 performance', apply() { finish(false); } },
    ],
  };
}

function ending(g, record, d, skill, salary) {
  const n = first(record.name);
  const bonus = Math.max(650, Math.round(salary / 16));
  function close(outcome) {
    record.stage = 3;
    record.at = g.age;
    record.outcome = outcome;
  }
  if (record.route === 'mentor') return {
    title: 'The spare key',
    text: n + ' is moving to another team. I can take over training the new hires or spend one last month working alongside my mentor.',
    choices: [
      { label: 'Take the training post', desc: money(bonus) + ' stipend · Leadership',
        apply() {
          close('Crew trainer');
          windfall(g, bonus);
          improve(g, 8, { skills: { teaching: 10, leading: 6 } });
          log(g, 'work', n + ' handed me the keys on Friday. I earned ' + money(bonus) + ' for training my first group.', true);
        } },
      { label: 'Ask for one last lesson', desc: 'Master your craft · Earn a referral',
        apply() {
          close('Apprentice');
          record.trust = 5;
          improve(g, 10, { smarts: 4, skills: { [skill]: 16 } });
          log(g, 'work', 'I kept a notebook of everything ' + n + ' taught me that last month. The final page was a list of people looking to hire.', true);
        } },
    ],
  };
  if (record.route === 'partner') return {
    title: 'Two names on the door',
    text: 'Our last assignment got noticed. ' + n + ' calls to tell me there’s money for a new team. We could run it together or take on separate projects.',
    choices: [
      { label: 'Run it together', desc: 'Earn a referral · Leadership and joy',
        apply() {
          close('Team lead');
          record.trust = 5;
          improve(g, 12, { joy: 6, skills: { managing: 9, leading: 7 } });
          log(g, 'work', n + ' and I took charge together. We got a standing invitation to the hiring breakfast.', true);
        } },
      { label: 'Take separate assignments', desc: money(bonus) + ' project fee · Independence',
        apply() {
          close('Project lead');
          windfall(g, bonus);
          improve(g, 9, { skills: { planning: 7, [skill]: 7 } });
          log(g, 'work', 'I took a project of my own and earned ' + money(bonus) + '. ' + n + ' still saves me a seat at lunch.', true);
        } },
    ],
  };
  return {
    title: 'The final review',
    text: n + ' is waiting at the office door. There’s a prize for the best review. We can compete for it or split a smaller award for teamwork.',
    choices: [
      { label: 'Compare our reviews', desc: 'Compete for ' + money(bonus * 2) + ' · Trust and performance count',
        apply() {
          close(d.won ? 'Review winner' : 'Runner-up');
          if (d.won) {
            windfall(g, bonus * 2);
            improve(g, 6, { joy: 5, charm: 3 });
            log(g, 'work', 'I edged out ' + n + ' in the reviews and won ' + money(bonus * 2) + '.', true);
          } else {
            improve(g, 4, { joy: -3, skills: { [skill]: 9 } });
            log(g, 'work', n + ' won by a hair. I took home a list of things I could do better.', true);
          }
        } },
      { label: 'Call it a tie', desc: money(bonus) + ' each · Turn a rival into an ally',
        apply() {
          close('Teamwork award');
          record.route = 'partner';
          record.trust = 5;
          windfall(g, bonus);
          improve(g, 4, { joy: 4, charm: 3 });
          log(g, 'work', 'I shook hands with ' + n + '. We split the teamwork award and I got ' + money(bonus) + '.', true);
        } },
    ],
  };
}

function offerEvent(g, d, accept, salary) {
  const c = g.career;
  const offer = d.offer;
  const counter = Math.max(400, Math.round(salary * .03));
  function close() {
    c.circle.leads++;
    c.circle.last = g.age;
    c.circle.request = '';
  }
  const choices = [
    { label: 'Stay for a bonus', desc: money(counter) + ' · Keep my job and schedule',
      apply() {
        close();
        windfall(g, counter);
        log(g, 'work', 'I agreed to stay on with the crew. I got a ' + money(counter) + ' retention bonus.', true);
      } },
    { label: 'Ask for a better review', desc: 'Keep my job · +15 performance',
      apply() {
        close();
        improve(g, 15, { charm: 2, skills: { negotiating: 6 } });
        log(g, 'work', 'I got the team to take a second look at my work. They put my name up for a better review.');
      } },
  ];
  if (!offer) return {
    title: 'A reason to stay',
    text: 'Word got around that I was looking for a change. The manager wants to talk about what would keep me here.',
    choices,
  };
  const title = jobs[offer.id].ranks[offer.rank].n;
  choices.unshift({
    label: 'Take the offer', desc: money(offer.pay) + '/year · ' + offer.hours + ' h/week · ' + money(offer.bonus) + ' to sign',
    confirm: 'Leave ' + jobs[c.job].n + ' for ' + jobs[offer.id].n + '? Your pension and earned rank stay on file.',
    apply() {
      close();
      c.circle.changes++;
      accept(offer);
      windfall(g, offer.bonus);
      log(g, 'work', 'I took the offer in ' + jobs[offer.id].n + '. I started as ' + title + ' with a ' + money(offer.bonus) + ' signing bonus.', true);
    },
  });
  return {
    title: 'A call after hours',
    text: (d.source ? first(d.source) + ' passed my name along.' : 'Somebody at the hiring breakfast remembered my name.') +
      ' There’s an opening in ' + jobs[offer.id].n + ' for ' + title + '. It pays ' + money(offer.pay) + ' a year. I make ' + money(salary) + ' now.',
    choices,
  };
}

export function mentorEvent(g, d, skill, salary, accept) {
  const record = active(g);
  const card = d.scene === 'meet' ? meeting(g, d, skill)
    : d.scene === 'assignment' ? assignment(g, record, jobs[d.job], skill)
    : d.scene === 'ending' ? ending(g, record, d, skill, salary)
    : offerEvent(g, d, accept, salary);
  return { ...card, category: 'work' };
}

export function mentorActions(g, skill) {
  const c = g.career;
  const record = active(g);
  if (!record) return [];
  const n = first(record.name);
  const out = [];
  if (record.trust < 5) {
    const label = { mentor: 'Shadow ', partner: 'Trade shifts with ', rival: 'Practice with ' }[record.route];
    out.push({
      label: label + n, desc: '+1 trust · Training and performance',
      disabled: c.used.coach === g.age ? 'Done this year' : '',
      apply() {
        c.used.coach = g.age;
        record.trust++;
        improve(g, 6, { skills: { [skill]: 5 } });
        log(g, 'work', 'I spent an afternoon learning how ' + n + ' does the job.');
      },
    });
  }
  if (record.stage === 3 && !record.referred) {
    out.push({
      label: 'Ask ' + n + ' for a referral', desc: 'Get a job lead or a counteroffer next year',
      disabled: record.trust < 4 ? 'Needs 4 trust' : '',
      apply() {
        record.referred = true;
        c.circle.request = c.job;
        log(g, 'work', n + ' offered to put my name in front of the hiring committee.');
      },
    });
  }
  return out;
}
export function mentorInfo(g) {
  const record = active(g);
  if (!record) return [];
  return [routeName[record.route] + ' · ' + record.name + ' · Trust ' + record.trust + '/5'];
}
export function mentorSummary(g) {
  const circle = g.career.circle;
  const records = Object.values(circle.tracks);
  const out = [];
  const favorite = records.sort((a, b) => b.stage - a.stage || b.trust - a.trust)[0];
  if (favorite) out.push(routeName[favorite.route] + ' · ' + favorite.name + (favorite.outcome ? ' · ' + favorite.outcome : ''));
  if (circle.changes) out.push('Job offers accepted · ' + circle.changes);
  if (circle.bonus) out.push('Included in career earnings · ' + money(circle.bonus) + ' in awards and bonuses');
  return out;
}
