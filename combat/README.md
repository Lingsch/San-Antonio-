# Combat and crowds (Chat 4)

Fighting, hordes and crowds for both games. Plain modules; three.js comes in as `three` through an import map.

| File | What it holds |
| --- | --- |
| `weapons.js` | Every weapon, the ammunition, what can be fitted, the seven kinds of dead, how parts take damage. Only numbers. `anyWeapon(kind)` makes a weapon of any object from its size, weight and material |
| `combat.js` | `Combat.strike(who, weapon)`, `Combat.fire(who, weapon, aim)`, `Combat.hurt({ to, by, dmg, type, part, dir })`, `shove`, `reload`, `quiet`, `struggle`, `throwAt`, `blast`, `runOver`, `assist`. Call `Combat.update(dt)` every frame |
| `crowd.js` | `Crowd.spawn(kind, n, x, z, r)`, `Crowd.goal(group, fn)`, `Crowd.count()`, `Crowd.noise(x, z, r)`, `Crowd.send(person, x, z)`, `Crowd.panic({ exits, x, z })`. Kinds: `walk run crawl scream bloat soldier brute`, `dead` for a mix, `person` for the living |
| `field.js` | The ground they think on: walls, doors and windows (`Gate`), low walls, water, stairs, distance fields, ways for one person, sight, bullets |
| `rig.js` | 15 bones, the same as Wayfarer, and every motion as code |
| `body.js` `looks.js` | Stand-in bodies and who wears what in San Antonio in April |
| `view.js` | Draws all of them: one call for each shape |
| `fighter.js` | You and your friends: legs from the way you move, arms from what the hands do |
| `arms.js` | Stand-in weapons and carried things |
| `fx.js` | Blood, dust, sparks, flames, streaks |
| `stand.js` `test.html` | A flat field to fight on without the engine. `look.html` shows bodies and motions |

Connect it: `Crowd.use({ field, view, players, height, night, emit })` and `Combat.use({ who, emit, noise, has, spend })`. `players()` gives records `{ id, x, y, z, yaw, lv, hp, sta, pitch, aiming, sneak, torch, car, hand }`; `hand` is `{ id, on, mag, cond }`.
