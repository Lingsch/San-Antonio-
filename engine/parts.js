// Brings in what the other chats have built, each behind its switch in flags.js. What fails to load is left out and said so in the console; the city goes on without it.
import { G, X, Bus } from './core.js';
import { FLAGS } from './flags.js';
export const Parts = {};
const LIST = [['art', '../art/index.js'], ['rooms', '../things/index.js'], ['people', '../people/index.js'], ['combat', '../combat/index.js']];
export async function loadParts() { await Promise.all(LIST.map(async ([f, url]) => { if (!FLAGS[f]) return; try { Parts[f] = await import(url); } catch (e) { console.warn('part left out:', f, e.message); G.left = [...(G.left || []), f]; } })); if (Parts.combat?.War && !X.warByGame) Bus.once('ready', () => { try { Parts.combat.War.start({ keys: true }); } catch (e) { console.error('combat did not start', e); } }); return Parts; }
