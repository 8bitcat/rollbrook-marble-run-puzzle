// Delning: inbjudan med kompiskoden i texten och appens RIKTIGA App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { T } from './sprak.js';
import { APP_STORE_ID } from './config.js';

export async function shareInvite(code) {
  const msg = T(['Build marble runs with me in Rollbrook! Add my friend code {0} and see who solves the daily level with the fewest parts.', 'Bygg kulbanor med mig i Rollbrook! Lägg till min kompiskod {0} och se vem som löser dagens bana med minst delar.'], code);
  try { const r = await window.flerspel8.dela({ id: APP_STORE_ID, text: msg, titel: 'Rollbrook' }); return r !== 'avbruten'; } catch { return false; }
}
export async function shareResult(delar) {
  const msg = T(['I solved today\'s Rollbrook level with {0} parts. Can you use fewer?', 'Jag löste dagens bana i Rollbrook med {0} delar. Klarar du det med färre?'], delar);
  try { const r = await window.flerspel8.dela({ id: APP_STORE_ID, text: msg, titel: 'Rollbrook' }); return r !== 'avbruten'; } catch { return false; }
}
