# Two-One-Oh Lifetimes

## Release 2.0

Open [Two-One-Oh](https://lingsch.github.io/San-Antonio-/twooneoh/) and choose **Lifetimes** for directed play with the full map, or use the [direct link](https://lingsch.github.io/San-Antonio-/lifetimes/?city=1). Free roam and Lifetimes keep their own saves. The [lighter start](https://lingsch.github.io/San-Antonio-/lifetimes/) also offers the city from age four.

Direct the original 3D characters from a close camera. City walk loads Two-One-Oh’s streamed map, sidewalks, shops, weather and lighting. The close camera uses eleven furnished and outdoor sets with animated props. A change of location cuts to the appropriate set. When the map is ready, a short walk can appear between locations at 1× and 3×. These are representative trips. The character does not route through every door or simulate every mile of travel.

## Playing

**Play in 3D** starts an employed adult in the morning. **Start a life** lets you begin at birth or choose a background. **Saved lives → Copy from Two-One-Oh** reads a local free-roam slot if this browser can access it. The copy brings over supported appearance, skills, needs, wallet, savings, current home, main job and identifiable family and friends. It begins its own journal. Inventory, other properties and jobs, map-only contacts, exact position, story progress and pending plans remain in the original.

Play, pause, or change speed with the buttons under the scene. Drag to turn the camera and double tap to zoom. **Add action** lists choices by category. Tap an activity to start it or use + to put it in the queue. Tap a queued item to start it next, ↑ to move it up, or × to remove it. The gold arrow finishes the current activity. **Free will** fills gaps with meals, hygiene, rest, school, work, outings, hobbies and visits. Switch it off to wait for orders.

**Daily routine** repeats activities after a selected time every day, on weekdays or at weekends. Your explicit queue comes first. Free will handles urgent needs and scheduled classes and shifts before looking for time for a routine. The drop-in setting lets you personally accept or decline visitors. Important story decisions pause the clock. Work, People, Activities, Money and Journal also pause it while open. A confirmed decision applies once. You can interrupt the animation that follows. Ordinary queued activities only take effect on completion.

Each year has 112 days across four seasons. There is no fixed number of actions. Shifts pay advances against annual earnings, with the balance settled at birthdays. **Next morning** simulates the remaining day, stopping for requested decisions. **Age up** skips to the next birthday and clears the immediate plan. The double arrow plays ahead by years, including making decisions for you. The curved arrow rewinds to your last major choice or jump. Duplicate a life from Menu to keep a permanent branch.

Keyboard users can use Space to pause or play, 1 through 5 to answer a card, Tab and Enter for menus and Escape to return. Menu contains a large text setting and optional stat hints. Confirmations, costs, prerequisites and probabilities stay visible with extra hints off.

- **Career paths** lists 132 fields with 542 ranks, including 48 fields added for Lifetimes. Follow a career to see the next practical action and the full progression. The planner uses the same education and promotion checks as the ordinary buttons. There are 32 school, training and licensing programs. Apprenticeships, paid placements, saved progress, loans, grants, part-time work, competing offers and retirement are supported.
- **People** includes family, friends, dating, partners, children, grandchildren, classmates and colleagues. People reach out first, remember shared activities, and have their own changes of circumstance. You can pause calls, resolve falling-outs, start traditions and finish shared projects. Open a portrait in Family album to see personal choices.
- **Activities** includes 16 hobbies, multi-year projects, contests, 146 recipes, 20 calendar celebrations with playable outings, 104 neighborhoods, trips, pets, routines and volunteering. Some choices open with age or skill. The recipe box can be inherited.
- **Money** handles bills, side jobs, savings, a variable-return fund, vehicles, housing, home equity, business ownership and a will. Values are constant game dollars and use fictional rules. Money shortages roll into personal debt. After debts settle, a will can split the estate, favor one child, or give a quarter to scholarships.
- **Journal** holds the timeline, pinned memories, personal notes, year-by-year snapshots, 35 milestones and a live report. The final report includes a portrait history, daily activity totals, shifts, visits, career record, family, shared memories, neighborhood activities, skills, wealth, inheritance, goals and key moments. Save report downloads a standalone HTML copy with the whole journal. Print / PDF uses the device’s print support.
- **Continue family** creates a fresh slot for the selected living child. They start at their current age and year with the inherited money, recipe book, a family skill, the parent’s letter if one exists, family contacts and any children they already have. Adult heirs make their own career decisions. Their parent’s full report stays in Saved lives. Completed lives compares records across finished saves on this browser.

## Content and rules

The annual story deck has 281 written events and 657 responses across 14 origin threads, ordinary age-specific events, local scenes and delayed consequences. That count excludes the separate contact, work and mentoring systems. One life only draws a subset. All living people and employers represented here are fictional. The player’s life ends from natural causes in old age. There is no manual death command.

## Maintenance

- `live/schedule.js` calculates choices, invitations, needs, pay, holidays and school routines. `live/director.js` manages queued activities, recurring plans, interruptions and replays of important choices. Its saved state is plain JSON at `g.day`. Existing annual saves initialize on opening.
- `live/cast.js`, `live/company.js` and `live/act*.js` use the original player mesh, clothing, animation clips and partner poses. `live/stage.js` and `live/places*.js` render the close view. `live/camera.js` shows this or a separately running Two-One-Oh renderer in directed mode. `live/streets.js` follows a local sidewalk using the actual street network. The embedded renderer skips free-roam load and save. `live/importLife.js` reads a selected local character on request.
- `life.js` initializes a plain JSON state, orchestrates the yearly ticks and event queue, records milestones and assembles the report. `kit.js` provides journal entries, skill and money changes and deterministic rolls. Resolve pending cards before any discretionary action.
- `stories.js` and `story*.js` contain the narrative deck. `relationships.js` and `kin*.js` handle social choices. `career*.js`, `mentors.js` and `planner.js` handle work.
- `household.js`, `activities.js`, `cityLife.js`, `legacy.js` and `challenges.js` contain optional systems. `ahead.js` uses the same choices and age-up operation as manual play.
- `app.js`, `portrait.js`, `icons.js`, `index.html` and `life.css` draw the interface. The River Walk illustration is original artwork. The mobile layout keeps navigation at the bottom.
- `files.js` stores each life separately under `two-one-oh.lifetimes.v1.`. Export a JSON save to move between browsers or devices. Local saves are subject to browser quotas and can disappear if site data is cleared. No server account or automatic synchronization is involved.
- `offline.js` and `worker.js` prepare the close camera, activities, clothing and other offline dependencies with the repository’s version list. The worker has a private cache and a scope limited to `lifetimes/`. Launch online first and check Menu for offline readiness. An added Home Screen shortcut may have separate storage. Updates switch after staging succeeds and appear on a later load. The full streaming map requires a connection. If WebGL fails, the schedule and choices still work in text.

## Test and publish

Serve the repository root over HTTP on localhost or HTTPS. In a modern Node environment run the following from the repository root.

```sh
node tools/check.mjs
for suite in schedule live importLife careers mentors planner stories kin city challenges variety run; do
  node lifetimes/test/$suite.mjs || exit 1
done
node tools/lifetimes-browser.cjs
```

The browser test needs Playwright and Chromium. It uses an isolated localhost server, a disposable profile and a temporary screenshot folder. Set LIFE_TEST_OUT to choose the output directory. The Node suites use only built-ins. The variety and run suites take an optional count. The challenges test demonstrates that all eight scenarios can be completed using normal game actions.

Follow the root regression checklist. Publish with `sh tools/publish.sh` so both branch heads and the offline version list reflect the same files.
