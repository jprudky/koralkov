// Zkušební režim pro rodiče: proužek s tlačítky na úvodní obrazovce a v městečku.
import { save, earn, trial, setTrial } from './store.js';
import { GIFTS } from './dragon.js';
import { hush, tone } from './audio.js';
import { t } from './i18n/index.js';

export const startTrial = () => setTrial(true, GIFTS);
export const trialBar = () => trial.on ? `<div class="trialbar"><b>${t.x.on}</b><button data-trial="beads">${t.x.beads}</button><button data-trial="day">${t.x.day}</button><button data-trial="end">${t.x.stop}</button></div>` : '';
/** Vrací true, když klik patřil proužku. */
export function trialClick(e) {
  const x = e.target.closest('[data-trial]')?.dataset.trial;
  if (!x) return '';
  hush(); tone(4, .12);
  if (x === 'beads') earn(100); else if (x === 'day') trial.days++; else setTrial(false);
  save();
  return x;
}
