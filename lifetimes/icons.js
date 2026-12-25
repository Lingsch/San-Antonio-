const paths = {
  life: 'M12 21C9 19 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-7 11-10 13Z',
  work: 'M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2ZM8 7V4q0-1 1-1h6q1 0 1 1v3M2 11q10 5 20 0M12 12v3',
  people: 'M12 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM1 20a7 6 0 0 1 14 0M16 5a4 4 0 0 1 0 7m1 3q5 0 5 5',
  family: 'M3 10l9-8 9 8v11H3ZM8 13c0-3 4-3 4-1 0-2 4-2 4 1 0 2-4 4-4 4s-4-2-4-4Z',
  activities: 'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z',
  money: 'M21 9V7H5a2 2 0 0 1 0-4h13v4M3 5v14q0 2 2 2h16v-5m0-5h-5q-3 0-3 2.5t3 2.5h5Z',
  book: 'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M6 6l12 12M18 6 6 18',
  year: 'M5 12h14m-6-6 6 6-6 6',
  back: 'M19 12H5m6 6-6-6 6-6',
  next: 'm9 5 7 7-7 7',
  star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
  plus: 'M4 12h16M12 4v16',
  dice: 'M8 2 2 8q-1 2 0 4l10 10q2 1 4-1l6-6q1-2 0-4L12 2q-2-2-4 0ZM10 7h.1M7 10h.1M17 14h.1M14 17h.1M12 12h.1',
  school: 'M1 9l11-6 11 6-11 6ZM5 12v6q7 5 14 0v-6M22 9v7',
  home: 'M2 10 12 2l10 8M5 9v12h5v-7h4v7h5V9',
  city: 'M3 22V8h6v14m0-10h6v10m0-17h6v17M1 22h22M6 12v2m12-5v2M18 3V1',
  health: 'M2 12h5l3-8 4 16 3-8h5',
  check: 'm4 12 5 5L20 6',
  joy: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 14q4 6 8 0M8 9v1M16 9v1',
  charm: 'm10 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm9-2v6m-3-3h6m-3 12v4m-2-2h4',
  place: 'M12 22S4 14 4 9A8 8 0 0 1 20 9c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  fast: 'm3 5 9 7-9 7Zm10 0 9 7-9 7Z',
  undo: 'M9 4 3 10l6 6M3 10h11q7 0 7 7v2',
  save: 'M5 2h11l5 5v14H3V2ZM7 2v7h9V2M7 21v-7h10v7',
  info: 'M12 11v6m0-10v.2M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z',
  report: 'M5 3h14v18H5ZM9 16v-3m3 3V8m3 8v-6',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  flag: 'M5 22V3q4-2 8 0t7 0v10q-4 2-7 0t-8 0',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v7l4 2',
  art: 'M13 16q-1-3 3-3 6 0 6-3C21 3 12 0 6 4c-8 6-3 18 4 18q6 0 3-6ZM7 10v.1M11 7v.1M16 8v.1M7 15v.1',
  download: 'M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6',
  search: 'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0Zm-2 5 6 6',
};
export const icon = (type, size = 20) =>
  '<svg class="ico" width="' +
  size +
  '" height="' +
  size +
  '" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  (paths[type] || paths.life) +
  '"/></svg>';
export const sun =
  '<svg aria-hidden="true" viewBox="0 0 50 36" class="sun" stroke="currentColor" fill="none" stroke-width="2.5" stroke-linecap="round"><path d="M4 25h42M10 30h30M19 35h12M14 25a11 11 0 0 1 22 0" fill="currentColor"/><path d="M25 3v6M12 7l4 5M5 16l5 2M38 7l-4 5M45 16l-5 2"/></svg>';
