// Switches. Anything half done sits behind one of these, so that main always runs.
// A page can turn one on for a try-out: ...?on=traffic,hills&off=art
const q = typeof location === 'undefined' ? new URLSearchParams() : new URLSearchParams(location.search);
export const FLAGS = {
  art: true,          // Chat 2: real models from art/ (a box of the right size where one is missing)
  rooms: true,        // Chat 3: floor plans, upper floors and objects from things/
  combat: false,      // Chat 4: weapons, hordes and crowds from combat/
  people: true,       // Chat 5: who lives and works where, talk, phone from people/
  shells: true,       // Chat 1 with 2: outsides from art/shell.js on every building
  landmarks: false,   // Chat 2: art/landmarks.js, true to size, instead of the maker's small ones
  hills: true,        // Chat 1: real ground heights
  traffic: true,      // Chat 1: moving cars
  far: true,          // Chat 1: the city beyond the near squares
  weather: true,      // Chat 1
  physics: true       // Chat 1: loose objects with weight (Rapier)
};
for (const k of (q.get('on') || '').split(',')) if (k) FLAGS[k] = true; for (const k of (q.get('off') || '').split(',')) if (k) FLAGS[k] = false;
