// Act IV. A single dock with twelve ways in. All clues and decisions live in
// the player's story flags. No generated answer changes when a save is loaded.
import { ROUTES } from './yardroutes.js';

export const YARD = { trade: 'warehouse', near: 'Denver Heights', name: 'the shed by the tracks' };
const cases = [
  ['West', '48', '5:16', '4:57', '5:26'],
  ['North', '62', '5:39', '4:53', '5:45'],
  ['East', '17', '5:28', '4:48', '5:33'],
  ['South', '83', '5:51', '4:56', '5:59']
];
const slips = i => {
  const [door, truck, time, early, other] = cases[i % cases.length];
  const wrong = cases[(i + 1) % cases.length];
  const tickets = [
    [door, truck, time, 'match'],
    [door, wrong[1], other, 'truck'],
    [door, truck, early, 'early']
  ];
  const q = i % 3;
  const rows = tickets.slice(q).concat(tickets.slice(0, q));
  return {
    door, truck, time,
    paper: { heading: 'Reyes Freight   /   Receipts', hint: door + ' door   ·   Truck ' + truck + '   ·   after 5:10 am',
      rows: rows.map(([d, n, t], j) => [String.fromCharCode(65 + j), d, 'Truck ' + n, t + ' am']) },
    answers: rows.map(([d, n, t, v], j) => ({
      t: 'Take slip ' + String.fromCharCode(65 + j) + ' at ' + t, v,
      fx: { f: { dSlip: v }, skill: { bookkeeping: v === 'match' ? 50 : 10 } },
      say: [['mama_joyce', v === 'match' ? 'That’s my truck. See the initials on the back? Four people helped me unload it.' :
        v === 'truck' ? 'Good hour. Wrong truck. Mine’s ' + truck + '. We’ll need somebody else to put us here.' :
          'That was my first trip, before they punched out. We need the second one. We’ll have to ask around.']]
    }))
  };
};
const prove = f => f.dSlip === 'match' || f.dProof === 'crew' || f.dProof === 'book';
const common = f => f.dLend === 'yes' && (f.dProof === 'crew' || f.dProof === 'book');
const result = (r, k, line, headline, body, fx) => ({
  ...fx, f: { act4: k }, yard: k, news: [headline, body],
  end: line + ' ' + r.tail
});
function fourth(id, r, i) {
  const a = r.who, log = slips(i), ask = 'd_ask', dock = 'd_dock', slip = 'd_slip', pick = 'd_pick';
  const away = { f: { act4: 'gone' }, yard: 'gone', end: 'Joyce hires a truck for the last of the freight. In a month the only thing left of the shed is a red stripe on the concrete. A truck turns wide to miss the corner where it used to stand.' };
  const intro = f => r.back[f.act3] || r.back.missed || 'You have a minute? I could use a hand.';
  const arrive = 'Denver Heights, at the shed by the tracks. Come on foot between 6 am and 9 pm.';
  const card = 'The crew’s time cards all stop at 5 am. Joyce’s second load reached the ' + log.door.toLowerCase() + ' door after 5:10 in truck ' + log.truck + '.';
  return { id, n: 'The last load', act: 'Act four', steps: [
    { id: ask, kind: 'text', who: a, title: 'A favor at the tracks', scene: f => [[a, intro(f)], [a, r.find]],
      opts: [
        { t: 'I’ll meet you there.', v: 'yes', fx: { like: { [a]: 5 } }, say: 'Look for the red stripe on the concrete.' },
        { t: 'I can spare a few minutes. What’s going on?', v: 'quick', fx: { f: { dQuick: 1 } }, say: 'Voss Land is buying the shed. They’ve marked everything inside it for sale.' },
        { t: 'I’ll sit this one out. Let the sale go ahead.', v: 'no', fx: away, say: 'All right. I’ll call Joyce.' }
      ] },
    { id: dock, after: [ask], kind: 'go', who: a, at: YARD, outside: 1, hour: [6, 21], title: 'Find the ' + r.item, d: arrive,
      scene: f => [
        f.dQuick ? 'Every tag on the dock says LOT 14. One tag hangs from the handle of the coffee pot.' : 'A Voss Land sign leans against the shed. A woman in a tow truck is peeling orange sale tags off the freight.',
        [a, r.proof],
        ['mama_joyce', 'We got till the sale to get everybody’s things back. Put your name by yours. Now tell me who’s going to get those four fellows their money.'],
        'She fans out a month of time cards. They all end at five in the morning.',
        ['mama_joyce', 'Reyes paid them till five. Most mornings I didn’t even pull in till a quarter after. Can I take your list of loans to the meeting? I can keep the names off it.']
      ],
      opts: [
        { t: 'Share our list with the crew. Leave off the names.', v: 'yes', fx: { f: { dLend: 'yes' }, stand: { [r.group]: 4 }, skill: { [r.skill]: 35 } }, say: [[a, 'I’ll call the other people on here. Somebody’s got to go first.']] },
        { t: 'Keep our claim private. I’ll check your receipts.', v: 'no', fx: { f: { dLend: 'no' }, trust: { [a]: 7 }, skill: { [r.skill]: 35 } }, say: [['mama_joyce', 'All right. The crew can make a claim for pay on its own.']] }
      ] },
    { id: slip, after: [dock], kind: 'go', who: 'mama_joyce', at: YARD, outside: 1, hour: [6, 21],
      title: 'Match Joyce’s second load', d: card + ' ' + arrive, paper: log.paper,
      scene: [['mama_joyce', 'Which receipt puts me here after the crew punched out? I made two trips. We need the second.']],
      opts: log.answers },
    { id: pick, after: [slip], wait: 1, kind: 'text', who: 'simone', title: 'One more witness',
      scene: f => [['simone', f.dSlip === 'match' ? 'Joyce sent a good receipt. That’s enough to ask for back pay.' : 'The receipt Joyce sent won’t do. Get me a time from the crew or a copy of the gate book.'],
        ['simone', f.dLend === 'yes' ? 'The neighbors want to lease the dock together. I’ll need one of those two witnesses to get the crew a seat at the table. Who do you want to see?' : 'Who should I call for you? You can leave the neighbors out of it.']],
      opts: [
        { t: 'Meet the night crew at the shed, 8 pm to 6 am.', v: 'night', fx: { f: { dVisit: 'night' } }, say: 'Joyce will wait at the door. You have five days.' },
        { t: 'Look through the gate book with Nell during the day.', v: 'desk', fx: { f: { dVisit: 'desk' } }, say: 'She has it at the paper. Get there in the next five days.' },
        { t: 'Go ahead with what we have.', v: 'pass', fx: { f: { dVisit: 'pass' } }, say: 'I’ll ask for a meeting at City Hall.' }
      ] },
    { id: 'd_crew', after: [pick], if: f => f.dVisit === 'night', kind: 'go', who: 'mama_joyce', at: YARD, outside: 1, hour: [20, 30], days: 5,
      title: 'The people on the late shift', d: 'The shed in Denver Heights. Meet Joyce on foot between 8 pm and 6 am.',
      scene: [
        'Four men sit on the bumper, passing a red pencil. The shortest one has a bus schedule folded down to a square.',
        ['mama_joyce', 'He marks the bus he catches home. See? The five-ten goes by without him every time I come in late.'],
        'He puts a finger on the next bus. Six twenty. He has penciled a little four beside it.',
        ['mama_joyce', 'All four of them. They’ll let Simone have it if it stays with her.']
      ],
      opts: [
        { t: 'Give Simone the schedule in confidence.', v: 'crew', fx: { f: { dProof: 'crew' }, trust: { mama_joyce: 9 }, skill: { listening: 45 } } },
        { t: 'Leave it with him. I won’t speak for them.', v: 'keep', fx: { f: { dProof: 'private' }, stand: { truckers: 5 } } }
      ], miss: { f: { dProof: 'late' }, text: ['mama_joyce', 'They moved those fellows to another shift. I had to let them go.'] } },
    { id: 'd_book', after: [pick], if: f => f.dVisit === 'desk', kind: 'go', who: 'nell', at: { work: 'nell' }, hour: [8, 19], days: 5,
      title: 'The gate book', d: 'Find Nell at the newspaper between 8 am and 7 pm.',
      scene: [
        'Every sheet in the gate book has a rectangle of clean paper in the same place. Nell fits her coffee mug over it.',
        ['nell', 'They kept a little clock there. The clerk wrote the hour down when the truck left, too.'],
        'Truck ' + log.truck + ' left empty at 6:08. Four sets of initials below the weight.',
        ['nell', 'I can give Simone a copy with the initials covered. I’d also like permission to run your account of the sale.']
      ],
      opts: [
        { t: 'Give Simone the copy. I’ll go on the record too.', v: 'public', fx: { f: { dProof: 'book', dPrint: 1 }, skill: { interviewing: 45 }, like: { nell: 8 } } },
        { t: 'Just the copy. Keep my name out of the paper.', v: 'copy', fx: { f: { dProof: 'book' }, skill: { research: 45 }, trust: { simone: 5 } } }
      ], miss: { f: { dProof: 'late' }, text: ['nell', 'Had to return the gate book this morning. Sorry I missed you.'] } },
    { id: 'd_offer', after: ['d_crew', 'd_book'], wait: 3, kind: 'text', who: 'simone', title: 'Terms of the sale',
      scene: f => [
        ['simone', (f.dProof === 'late' ? 'Time got away from us. ' : '') + (prove(f) ? 'Voss agreed to set money aside for the crew.' : 'I can’t get the men paid on this record. Joyce can still request a review.')],
        ['simone', (common(f) ? 'The neighbors have a lease ready too. ' : '') + 'Voss wants you to do their inventory for $240. We meet at City Hall. Can you be there within six days?']
      ],
      opts: [
        { t: 'I’ll be there. Save me a chair.', v: 'yes', say: 'Between eight and six, weekdays. Come to the front steps.' },
        { t: 'Ask Joyce to decide. I’m done.', v: 'hand', fx: { f: { dDelegate: 1 } }, say: 'I’ll tell her now.' }
      ], then: f => f.dDelegate ? delegate(f, r, away) : {} },
    { id: 'd_sale', after: ['d_offer'], kind: 'go', who: 'simone', at: { trade: 'cityhall', near: 'Downtown', name: 'City Hall' }, outside: 1,
      hour: [8, 18], weekday: 1, days: 6, title: 'The sale on the front steps', d: 'Meet Simone outside City Hall, weekdays from 8 am to 6 pm. The papers go out in six days.',
      scene: f => [
        'A freight key on a piece of baling wire holds the papers down. Marguerite slides it toward you.',
        ['marguerite_voss', 'Two hundred forty dollars to count what stays. If we do it my way we put in an office Monday. I’ll have work for you every week.'],
        ['simone', f.dProof === 'crew' ? 'Their schedule stays in my bag. Voss saw the totals and agreed to pay.' :
          f.dProof === 'book' ? 'Their own clerk has that truck leaving empty at six oh eight. They’ll pay.' :
          prove(f) ? 'One receipt got the crew their checks. The lease would have taken another witness and the neighbors’ list.' : 'The crew can ask for a second look. It’ll take a while.'],
        ['simone', (common(f) ? 'We can keep the dock as a tool exchange and pay the crew out of the sale. ' : '') +
          (f.dPrint ? 'Nell offered a weekly column if you want to tell this in public.' : 'Joyce is waiting on your word.')]
      ],
      opts: f => [
        { t: 'Pay the crew and open the tool exchange. I’ll help with supper.', v: 'co_op', if: common(f),
          fx: result(r, 'co_op', 'By the second week somebody has painted OPEN on both sides of the door. Nobody can figure out how to close the place at supper.', 'Neighbors lease freight shed', 'Four workers collected back pay Friday. The new tool exchange has forty hammers and would love to trade for a saw.', { stand: { blocks: 18, truckers: 10 }, need: { purpose: 28, company: 12 }, trust: { [a]: 10 } }) },
        { t: 'Secure the checks and keep the paid unloading shifts.', v: 'pay', if: prove(f),
          fx: result(r, 'pay', 'They leave the first four checks under the clock. At five the next morning the men punch out, wash up and catch the five-ten together.', 'Dock crew wins back pay', 'Reyes Freight workers have their checks. The new crew takes over at five sharp.', { stand: { truckers: 22 }, trust: { mama_joyce: 12 }, need: { purpose: 22 } }) },
        { t: 'Take the checks to the crew and write for Nell every week.', v: 'press', if: !!f.dPrint && prove(f),
          fx: result(r, 'press', 'Your first column runs below the weather. At six the phone rings. A man on the other end wants to tell you about washing dishes.', 'Who worked past five?', 'The gate book put a price on the last hour of every shift. Four checks went out. A new weekly column starts today.', { stand: { press: 20, vossland: -8 }, skill: { writing: 65 }, like: { nell: 10 } }) },
        { t: prove(f) ? 'Take the $240 inventory job. Keep the pay clause.' : 'Take $240 and work for Voss. The pay claim stays open.', v: 'office',
          fx: result(r, 'office', (prove(f) ? 'The checks clear before yours does. ' : 'The crew keeps a copy of the claim. ') + 'You spend the afternoon counting folding chairs. On Monday there’s a desk for you where the clock used to be.', 'Voss opens dispatch office', 'The rail shed will take freight again on Monday. ' + (prove(f) ? 'The old crew received their final checks.' : 'A dispute over hours remains open.'), { money: 240, stand: { vossland: 18, truckers: prove(f) ? 2 : -10 }, skill: { bookkeeping: 45 } }) },
        { t: 'Leave the key with Joyce. I won’t take a job.', v: 'hand', fx: delegate(f, r, away) }
      ],
      miss: { ...away, text: ['simone', 'They signed this morning. Joyce is taking the last load out now.'] } }
  ] };
}
function delegate(f, r, away) {
  return { ...away, trust: { mama_joyce: 6 }, end: (prove(f) ?
    'Joyce makes them cut four checks before she gives up the key. She keeps the baling wire. Says she’s always got a use for that.' :
    'Joyce files the crew’s claim and turns in the key. Weeks later you pass the shed. The only thing on the dock is a FOR RENT sign.') + ' ' + r.tail };
}
export const ACT4 = Object.fromEntries(Object.entries(ROUTES).map(([id, r], i) => [id, fourth(id, r, i)]));
