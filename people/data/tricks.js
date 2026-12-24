// Things that are done with a story, with a screen, or with a trunk. What they cost the people at the other end is written next to what they pay. How any of it is really done isn't in here.
import { hashOf } from '../../engine/core.js';
// ---------- stories people want to be true ----------
// hope: what it leans on. lv: how practiced you have to be before you'd dare. take: how much, for an ordinary wallet. late: days until they know. open: how you begin. after: what somebody says when they find out
export const HOPES = { luck: 'They\'d like something good to happen for once', needed: 'They\'d like to help somebody', safe: 'They\'d like to be told that it\'s going to be all right', heard: 'They\'d like somebody to listen' };
export const STORIES = [
  { id: 'envelope', n: 'An envelope that somebody lost', hope: 'luck', lv: 0, take: [30, 120], late: 1, open: 'You\'ve just found it. You\'re both standing there, looking at it.', after: 'She checked the bus stop three days in a row. She thought that you might have come back.' },
  { id: 'gas', n: 'A tank of gas, and a sick aunt in Laredo', hope: 'needed', lv: 0, take: [15, 60], late: 2, open: 'You\'ve got a gas can in your hand. It\'s a very clean gas can.', after: 'He asks everybody at work if they know somebody with an aunt in Laredo. He wants to know how she is.' },
  { id: 'raffle', n: 'A raffle for a boy who doesn\'t exist', hope: 'needed', lv: 14, take: [20, 110], late: 4, open: 'You have a roll of tickets, and a can with a photograph on it.', after: 'She lit a candle for him. She wants to know which hospital.' },
  { id: 'ring', n: 'A ring off the sidewalk', hope: 'luck', lv: 18, take: [80, 260], late: 2, open: 'You both see it at the same time. You make sure of that.', after: 'He asked her to marry him with it. It turned her finger green at the restaurant.' },
  { id: 'roof', n: 'A roof that won\'t make it through the spring', hope: 'safe', lv: 28, take: [240, 780], late: 6, open: 'You happened to be on the street. You happened to look up.', after: 'It was a good roof. A man she knows went up there, and he told her so. She sat down on the steps.' },
  { id: 'account', n: 'A call from the bank', hope: 'safe', lv: 38, take: [300, 1100], late: 1, open: 'You\'re calling about something that she didn\'t do. She\'s so glad that you called.', after: 'She doesn\'t pick up the phone any more. Her daughter has to come by.' },
  { id: 'rent', n: 'A house that isn\'t yours to rent', hope: 'luck', lv: 46, take: [600, 1400], late: 5, open: 'It\'s a nice house. It has a pecan tree. The people who live there are at the coast until Sunday.', after: 'They came on Saturday, with a truck, and a lamp, and her mother. Somebody else opened the door.' },
  { id: 'letter', n: 'A few letters from a man overseas', hope: 'heard', lv: 56, take: [500, 2200], late: 12, open: 'You\'ve been writing to her for five weeks. She writes back at night.', after: 'She\'s kept them. She says that she knows. She says that somebody did write them.' }
];
// what you can see of somebody while they talk, by what they are like. each points to a hope
export const TELLS = {
  luck: ['There\'s a scratch ticket behind his ear, or a corner of one in her wallet.', 'They look at the price of everything, and then at the door.', 'They tell you about somebody they went to school with who won a boat.', 'The shoes were good, two years ago.'],
  needed: ['They hold the door for a stroller, and then for three more people.', 'They\'ve asked you twice if you\'re warm enough.', 'There\'s a bag of somebody else\'s groceries on their arm.', 'They know the name of the man who sells the paper.'],
  safe: ['They count the change, and then they count it again.', 'They\'ve checked the car door three times.', 'There\'s a list in their hand, and most of it is crossed out.', 'They step back from the curb a long time before the bus comes.'],
  heard: ['You said good morning, and they\'ve told you about their knee.', 'They laugh a little too early.', 'They look at the phone. Nobody has called.', 'They\'re not in a hurry. Nobody\'s waiting for them.']
};
// the middle of it. ok: for somebody careful (c), for somebody bold (b), for anybody (0)
export const BEATS = [['Slow down, and look at your shoes', 'c'], ['Say that they should think about it', 'c'], ['Look at the time', 'b'], ['Say that somebody else is interested', 'b'], ['Let them say the number', 0], ['Tell them that you can\'t let them do that', 'c'], ['Laugh, and put out your hand', 'b']];
// ---------- a screen ----------
export const DOORS = [
  { id: 'cams', n: 'The cameras on this side of town', d: 'Eleven stores send their pictures to the same box in a closet. The box has a name. It\'s the name of a dog.', slots: 4, heat: 6, lv: 0 },
  { id: 'account', n: 'Somebody\'s account', d: 'You don\'t pick who. It\'s only a number, until you\'re in.', slots: 4, heat: 12, lv: 12 },
  { id: 'bill', n: 'Your own light bill', d: 'There\'s a box that says PAID. Somebody has to put a check in it.', slots: 4, heat: 8, lv: 20 },
  { id: 'landlord', n: 'Your landlord\'s books', d: 'Forty-one houses, and one password.', slots: 5, heat: 7, lv: 26 },
  { id: 'sign', n: 'The sign over 410', d: 'It says ROAD WORK NIGHTS. It\'s said that since April.', slots: 5, heat: 5, lv: 30 },
  { id: 'voss', n: 'Voss Land\'s mail', d: 'Nine thousand letters. People say things in a letter when they think it\'s only going down the hall.', slots: 5, heat: 14, lv: 42 },
  { id: 'file', n: 'Your own file at the county', d: 'It\'s shorter than you thought. It has your worst day in it, spelled wrong.', slots: 6, heat: 18, lv: 55 }
];
// what is on the screen when you're in somebody's account. who: whose it is
export const LIVES = [
  { who: 'Teresa O., 71', sum: 640, rows: [['Social Security', 1184], ['Rent, Casa Verde Apartments', -790], ['Pharmacy', -61.4], ['Pharmacy', -88.2], ['Flowers, San Fernando Cemetery', -14], ['Cat food', -22.5]] },
  { who: 'Marcus W., 26', sum: 310, rows: [['Pay, the car wash', 402], ['Bus pass', -38], ['Night school, 3 of 8', -150], ['Tacos', -6.5], ['To: Mom', -100], ['Tacos', -6.5]] },
  { who: 'Mr. and Mrs. Falcone', sum: 2900, rows: [['Pay', 3110], ['Pay', 2740], ['Adoption agency, 6 of 10', -1200], ['Paint, yellow', -44], ['Crib', -289], ['Gas', -41]] },
  { who: 'R. Whitfield, 58', sum: 5200, rows: [['Rent received, 11 units', 9900], ['Late fees received', 640], ['Boat slip', -480], ['Steakhouse', -212], ['Repairs', -35], ['Steakhouse', -188]] },
  { who: 'Delfina R., 34', sum: 880, rows: [['Pay, Santa Rosa Hospital', 1490], ['Day care', -720], ['Shoes, size 11 kids', -24], ['Lawyer, 4 of 12', -200], ['Rent', -960], ['Pizza, Friday', -19]] },
  { who: 'Dennis K., 45', sum: 90, rows: [['Unemployment', 412], ['Online poker', -100], ['Online poker', -100], ['Online poker', -100], ['Transfer from savings', 300], ['Online poker', -100]] },
  { who: 'Yellow Rose Pest Control', sum: 3700, rows: [['Card payments', 2210], ['Payroll', -3890], ['Payroll, late', -1200], ['Truck, 31 of 60', -540], ['Card payments', 1840], ['Loan from: Dad', 2500]] },
  { who: 'Ruth A., 83', sum: 11400, rows: [['Pension', 2210], ['Church', -221], ['Check 2281, "for books, Ana"', -500], ['Check 2282, "for books, Luis"', -500], ['Groceries', -31], ['Check 2283, "for books, Pete"', -500]] }
];
export const SIGNS = ['CALL YOUR MOTHER', 'YOU ARE DOING FINE', 'NOBODY IS WORKING ON THIS ROAD', 'THE TACO TRUCK IS OPEN', 'GO DROVERS', 'TURN AROUND, YOU LEFT THE STOVE ON'];
export const VOSS = ['"Tell the family that it\'s about the pipes," one of them says. "Don\'t tell them that it\'s about the train station."', 'There\'s a list of forty houses. Next to each of them there\'s a number, and next to each number there\'s the word "tired" or the word "stubborn."', '"We don\'t need the whole council," somebody writes. "We need six, and lunch."'];
// ---------- a trunk ----------
// buy: what it costs at the lot. sell: what it brings, low and high. to: which trades take it. big: how much room one takes. heat: how much the law minds, for ten of them
export const GOODS = {
  smokes: { n: 'Cartons with no stamps on them', one: 'carton', ic: 'box', buy: 31, sell: [42, 56], to: ['corner', 'gas', 'bar'], big: 1, heat: 5, d: 'The stamp is a dollar forty-one a pack. That\'s all it is. It\'s a stamp.', say: 'I\'ve got cartons. They don\'t have a stamp on them.' },
  cheese: { n: 'Wheels of Chihuahua cheese', one: 'wheel', ic: 'cheese', buy: 26, sell: [38, 54], to: ['restaurant', 'grocery', 'corner', 'cafe'], big: 2, heat: 1, d: 'It isn\'t legal, and nobody\'s been able to tell you why. It has something to do with a cow.', say: 'I\'ve got cheese. The real one. Don\'t ask me how it got here.' },
  tires: { n: 'Tires that nobody asks about', one: 'tire', ic: 'tire', buy: 38, sell: [56, 82], to: ['garage', 'bodyshop', 'towyard'], big: 4, heat: 6, d: 'Some of them still have the other car\'s street on them.', say: 'I\'ve got tires. They\'re nearly new. They were on something until Tuesday.' },
  phones: { n: 'Phones with somebody\'s pictures in them', one: 'phone', ic: 'call', buy: 55, sell: [84, 130], to: ['pawn', 'shop', 'computershop'], big: .3, heat: 9, d: 'One of them rings while you\'re holding it. It says "Mom."', say: 'I\'ve got phones. They\'ve been wiped. Most of them.' },
  insulin: { n: 'Insulin from across the river', one: 'box', ic: 'pills', buy: 24, sell: [30, 110], to: [], big: .2, heat: 3, d: 'It\'s the same box, from the same factory. It costs eleven times as much on this side.', say: '' },
  irons: { n: 'A case that\'s heavier than it looks', one: 'case', ic: 'lock', buy: 420, sell: [900, 1300], to: [], big: 3, heat: 30, d: 'He doesn\'t tell you what\'s in it. He watches you know what\'s in it.', say: '' }
};
export const LOT = { near: 'Southwest', days: [4, 5, 6], hours: [22, 26], say: ['There are nine trucks with their lights off. Somebody has a flashlight with a sock on it.', '"You\'re a friend of somebody\'s," a man says. It isn\'t a question, but he waits.', 'A woman is selling tamales out of the back of a hatchback. Those are legal.'] };
// people who need the box with the needle in it. what they write, and what happened to them by the way it went: [you gave it, a fair price, you made money on it, you said no]
export const NEEDS = [
  { n: 'Rosalind', say: 'Somebody at the laundry gave me your number. My husband has two days left of his insulin. The card says that they\'ll cover it on the first. It\'s the eighteenth.', then: ['She\'s sent you a photograph of him, asleep in front of the game.', 'She paid you in fives. She\'d ironed them.', 'She paid you. She sold the television. You know that, because you carried it down for her.', 'She found somebody else, on the second day. She doesn\'t say who.'] },
  { n: 'Otis', say: 'I drive a truck. I make forty dollars too much to get any help with it. I can meet you anywhere that has a parking lot.', then: ['He leaves a crate of grapefruit at your door. You never told him where you live. He asked around.', 'He shakes your hand for a long time, and tells you which scales are closed on Sundays.', 'He counts it out. "You\'re cheaper than the store," he says. It isn\'t a compliment.', 'He pulled over near Cotulla, and he lay down in the cab. Somebody knocked on the window in time.'] },
  { n: 'Mrs. Abeyta', say: 'I don\'t like to ask. My sister\'s been cutting hers in half to make it last. She doesn\'t know that I know.', then: ['There\'s a plate on your steps, with foil on it. There\'s going to be one every Sunday.', 'She wrote you a receipt. She wrote "for vitamins."', 'She paid what you asked. She looked at you as if she were trying to remember where she had seen you.', 'Her sister is in the hospital. She writes to tell you so. That\'s all that it says.'] },
  { n: 'Jamal', say: 'It\'s for me. I\'m nineteen, and I got too old for my mom\'s plan on Saturday. Happy birthday to me, right?', then: ['He\'s got a job with a plan now. He says that he\'s keeping your number, and he hopes that he never uses it.', 'He asks if you need anybody to carry things.', 'He paid it. He skipped two classes to do it.', 'His roommate found him. He\'s all right. He moved home.'] }
];
// a guess against a password: how many are right and in their place, and how many are in it somewhere else
export const judge = (code, g) => { let full = 0, part = 0; const c = {}, d = {}; code.forEach((s, i) => { if (g[i] === s) full++; else { c[s] = (c[s] || 0) + 1; d[g[i]] = (d[g[i]] || 0) + 1; } }); for (const k in d) part += Math.min(d[k], c[k] || 0); return [full, part]; };
// what somebody hopes for, from what they are like
export function hopeOf(p) { const t = p.temper || {}, L = { luck: (t.bold ?? .5) * .62 + (1 - (t.honest ?? .5)) * .46, needed: (t.warm ?? .5) * 1.12, safe: (t.careful ?? .5) * 1.08 + (p.age > 62 ? .2 : 0), heard: (t.chatty ?? .5) * .8 + (p.age > 62 ? .24 : 0) + (p.kin?.spouse ? 0 : .2) }; return Object.keys(L).sort((a, b) => L[b] + hashOf(p.id, b) % 100 / 900 - L[a] - hashOf(p.id, a) % 100 / 900)[0]; }
