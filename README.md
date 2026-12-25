# San Antonio 3D

One real San Antonio at full size, and three games in it. Play them here: https://lingsch.github.io/San-Antonio-/

- **Last Flight Out** (`lastflight/`): live through the weekend the city falls.
- **Two-One-Oh** (`twooneoh/`): a life in the same city, before that.
- **[Two-One-Oh Lifetimes](https://lingsch.github.io/San-Antonio-/lifetimes/)** (`lifetimes/`) lets you live one year at a time and carry on as a child.

The original two games were built by five chats at once, from the evening of December 23 to the morning of December 24, 2026.

## Where things are

| Folder | What is in it | Notes |
| --- | --- | --- |
| `engine/` `city/` `tools/` | City, light, physics, walking, driving, map, saves, tests | `engine/README.md`, `docs/notes-1.md` |
| `art/` | Buildings, streets, vehicles, people, clothes, the dead, weapons, motion | `docs/notes-2.md` |
| `things/` | Floor plans, furniture, every object and its use, cooking, building | `docs/notes-3.md` |
| `combat/` `lastflight/` | Fighting and crowds, the zombie game | `docs/notes-4.md` |
| `people/` `twooneoh/` | Who everybody is, talk, phone, the life game | `docs/notes-5.md` |
| `lifetimes/` | Annual choices, career and family simulation, reports and offline saves | `docs/notes-6.md` |
| `docs/hooks.md` | Every function one part gives to the others, and every message they send | written by `node tools/hooks.mjs` |
| `docs/requests.md` | What the five chats asked of each other, in order | history |
| `reference/` | The top-down game all of this comes from. Read it, copy from it, don't change it | |

## Going on from here

1. Read `engine/README.md` first, then the notes of the part you want to change. Each has what is done, how it hangs together, how to test it, what is open, and questions for Rod.
2. Run it: `python3 -m http.server 8123` in this folder, then open http://127.0.0.1:8123/
3. Before you publish: `node tools/check.mjs` (all scripts), `node tools/pack-maker.mjs` after a change in `engine/maker/`, `node twooneoh/test/run.mjs`, `node people/test/run.mjs quick`, `node lastflight/js/story/check.mjs 300`, and a look at both games with `tools/shot.mjs`.
4. Put it live with `sh tools/publish.sh`, never by hand: it writes `files.json`, which tells every phone what is new, and fills the `gh-pages` branch.

`main` always runs. Whatever costs speed has a slider, and the phone has settings of its own: the PC is never cut back for it. All art, sound and music is made here; only code libraries come from outside.

Plan: https://claude.ai/artifact/Nygqce4S5Rj6jvNqdhSN9m Designs: Last Flight Out 3D https://claude.ai/artifact/UngaTpWQNaswUuqiUYmR5a and Two-One-Oh https://claude.ai/artifact/WwBqsDrvJBrMqivq3jFKxw

Map © OpenStreetMap contributors, Microsoft, City of San Antonio, Texas Geographic Information Office. Elevation: U.S. Geological Survey. See `city/LICENSE.md`.
