// Delning: inbjudan med kompiskoden i texten och appens RIKTIGA App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { T } from './sprak.js';
import { APP_STORE_ID } from './config.js';

export async function shareInvite(code) {
  const msg = T(['Dig with me in Rollbrook! Add my friend code {0} and see who gets deepest in the daily dive.', 'Gräv med mig i Rollbrook! Lägg till min kompiskod {0} och se vem som kommer djupast i dagens dykning.'], code);
  try { const r = await window.flerspel8.dela({ id: APP_STORE_ID, text: msg, titel: 'Rollbrook' }); return r !== 'avbruten'; } catch { return false; }
}
export async function shareResult(lager, poang) {
  const msg = T(['I reached layer {0} in today\'s Rollbrook dive ({1} points). Can you dig deeper?', 'Jag nådde lager {0} i dagens dykning i Rollbrook ({1} poäng). Kommer du djupare?'], lager, poang);
  try { const r = await window.flerspel8.dela({ id: APP_STORE_ID, text: msg, titel: 'Rollbrook' }); return r !== 'avbruten'; } catch { return false; }
}
