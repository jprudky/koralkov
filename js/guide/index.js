import cs from './cs.js';
import en from './en.js';
import es from './es.js';
import de from './de.js';
import uk from './uk.js';
import { shops } from '../robot/index.js';
export const guides = { cs, en, es, de, uk };
/** Která témata patří do kterého světa. */
export const TOPICS = { school: ['add', 'sub', 'mul', 'hand', 'write', 'tales', 'robot', 'sleuth', 'music', 'art', 'town', 'quest', 'mistakes'], pre: ['sounds', 'syll', 'build', 'read', 'trace', 'hand', 'listen', 'sleuth', 'music', 'art', 'town', 'quest'] };
/** Název tématu = stejný název, jaký má hra na obrazovce. */
export const topicName = (t, k) => t.games[k]?.name || ({ hand: t.w.levels[0], write: t.w.levels[1], tales: t.w.levels[2], town: t.m.title, quest: t.d.quest, mistakes: t.k.mistakes, music: t.y.music, sleuth: t.z.name, art: t.y.art, robot: shops[Object.keys(guides).find(id => t.locale.startsWith(id))].name, listen: t.p.games.tales }[k]) || t.p.games[k];
