# Two-One-Oh Lifetimes

## Release 1.0

Play at [Lifetimes](https://lingsch.github.io/San-Antonio-/lifetimes/). The game selector also links to it. The other games keep their original URLs, files, service worker and save keys.

This is a separate, year-by-year life simulator. It reuses the original player initializer, character and neighborhood data, job ladders, skill names, recurring characters, outing scenes, calendar, recipes, engine helpers and seeded randomness. A turn represents one year. Walking, live driving, combat, individual buildings, hour-by-hour needs and the city’s continuous population simulation stay in the 3D game. There is no conversion between its saves and these saves.

## Playing

Start from birth in 2026, pick one of the original 13 backgrounds or choose an optional challenge. Background answers affect money, education, skills, relationships and later scenes. A random start chooses an origin, name and circumstances. The custom adult start offers ages 18 to 80 and four levels of starting cash.

Handle incoming stories on Life. Decisions cost no actions. You then have three optional activities before the next birthday. Skipping unused actions is fine. The childhood School tab changes to Work at sixteen. The curved arrow undoes the last move in the current session. The double arrow is Play ahead. It can play one year, five, ten, to the next stage or through old age using a selected priority. These options really make decisions, including job changes and family choices. Duplicate a life in Menu to keep a permanent branch.

Keyboard users can use 1 through 5 to answer a card, Tab and Enter for menus and Escape to return. Menu contains a large text setting and optional stat hints. Confirmations, costs, prerequisites and probabilities stay visible with extra hints off.

- **Career paths** lists 132 fields with 542 ranks, including 48 fields added for Lifetimes. Follow a career to see the next practical action and the full progression. The planner uses the same education and promotion checks as the ordinary buttons. There are 32 school, training and licensing programs. Apprenticeships, paid placements, saved progress, loans, grants, part-time work, competing offers and retirement are supported.
- **People** includes family, friends, dating, partners, children, grandchildren, classmates and colleagues. People reach out first, remember shared activities, and have their own changes of circumstance. You can pause calls, resolve falling-outs, start traditions and finish shared projects. Open a portrait in Family album to see personal choices.
- **Activities** includes 16 hobbies, multi-year projects, contests, 146 recipes, 20 calendar celebrations with playable outings, 104 neighborhoods, trips, pets, routines and volunteering. Some choices open with age or skill. The recipe box can be inherited.
- **Money** handles bills, side jobs, savings, a variable-return fund, vehicles, housing, home equity, business ownership and a will. Values are constant game dollars and use fictional rules. Money shortages roll into personal debt. After debts settle, a will can split the estate, favor one child, or give a quarter to scholarships.
- **Journal** holds the timeline, pinned memories, personal notes, year-by-year snapshots, 35 milestones and a live report. The final report includes a portrait history, career record, family, shared memories, neighborhood activities, skills, wealth, inheritance, goals and key moments. Save report downloads a standalone HTML copy with the whole journal. Print / PDF uses the device’s print support.
- **Continue family** creates a fresh slot for the selected living child. They start at their current age and year with the inherited money, recipe book, a family skill, the parent’s letter if one exists, family contacts and any children they already have. Adult heirs make their own career decisions. Their parent’s full report stays in Saved lives. Completed lives compares records across finished saves on this browser.

## Content and rules

The annual story deck has 281 written events and 657 responses across 14 origin threads, ordinary age-specific events, local scenes and delayed consequences. That count excludes the separate contact, work and mentoring systems. One life only draws a subset. All living people and employers represented here are fictional. The player’s life ends from natural causes in old age. There is no manual death command.

## Maintenance

- `life.js` initializes a plain JSON state, orchestrates the yearly ticks and event queue, records milestones and assembles the report. `kit.js` provides journal entries, skill and money changes and deterministic rolls. Resolve pending cards before any discretionary action.
- `stories.js` and `story*.js` contain the narrative deck. `relationships.js` and `kin*.js` handle social choices. `career*.js`, `mentors.js` and `planner.js` handle work.
- `household.js`, `activities.js`, `cityLife.js`, `legacy.js` and `challenges.js` contain optional systems. `ahead.js` uses the same choices and age-up operation as manual play.
- `app.js`, `portrait.js`, `icons.js`, `index.html` and `life.css` draw the interface. The River Walk illustration is original artwork. The mobile layout keeps navigation at the bottom.
- `files.js` stores each life separately under `two-one-oh.lifetimes.v1.`. Export a JSON save to move between browsers or devices. Local saves are subject to browser quotas and can disappear if site data is cleared. No server account or automatic synchronization is involved.
- `offline.js` and `worker.js` prepare the complete client dependency set with the repository’s version list. The worker has a private cache and a scope limited to `lifetimes/`. Launch online first and check Menu for offline readiness. An added Home Screen shortcut may have separate storage. Updates switch after staging succeeds and appear on a later load.

## Test and publish

Serve the repository root over HTTP on localhost or HTTPS. In a modern Node environment run the following from the repository root.

```sh
node tools/check.mjs
for suite in careers mentors planner stories kin city challenges variety run; do
  node lifetimes/test/$suite.mjs || exit 1
done
node tools/lifetimes-browser.cjs
```

The browser test needs Playwright and Chromium. It uses an isolated localhost server, a disposable profile and a temporary screenshot folder. Set LIFE_TEST_OUT to choose the output directory. The Node suites use only built-ins. The variety and run suites take an optional count. The challenges test demonstrates that all eight scenarios can be completed using normal game actions.

Follow the root regression checklist. Publish with `sh tools/publish.sh` so both branch heads and the offline version list reflect the same files.
