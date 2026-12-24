# San Antonio 3D

One real San Antonio at full size, and two games in it:

- **Last Flight Out** (`lastflight/`): live through the weekend the city falls.
- **Two-One-Oh** (`twooneoh/`): a life in the same city, before that.

Built by five chats at once. Read the build plan first, all three tabs: https://claude.ai/artifact/Nygqce4S5Rj6jvNqdhSN9m
Designs: Last Flight Out 3D https://claude.ai/artifact/UngaTpWQNaswUuqiUYmR5a and Two-One-Oh https://claude.ai/artifact/WwBqsDrvJBrMqivq3jFKxw

| Folder | Owner | What is in it |
| --- | --- | --- |
| `engine/` `city/` `tools/` | Chat 1 | City, light, physics, walking, driving, map, saves, tests |
| `art/` | Chat 2 | Buildings, streets, vehicles, people, clothes, the dead, weapons, motion |
| `things/` | Chat 3 | Floor plans, furniture, every object and its use, cooking, building |
| `combat/` `lastflight/` | Chat 4 | Fighting and crowds, the zombie game |
| `people/` `twooneoh/` | Chat 5 | Who everybody is, talk, phone, the life game |
| `docs/` | everybody | `requests.md` and one notes file per chat |
| `reference/` | nobody | The top-down game all of this comes from. Read it, copy from it, don't change it |

Rules in short: stay in your own folders, never wait, `main` always runs, fetch before you push, push to `main` and `gh-pages` about every 30 minutes.

Run it: `python3 -m http.server 8123` in this folder, then open http://127.0.0.1:8123/

Map © OpenStreetMap contributors, Microsoft, City of San Antonio, Texas Geographic Information Office. See `city/LICENSE.md`.
