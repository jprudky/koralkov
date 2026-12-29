// Stroje z dílny: každý má pět dílů, dítě jim podle návodu vybírá barvu. Rám 120 × 120.
export const PAINT = { red: '#e2382f', blue: '#1d66ad', green: '#2faa4c', yellow: '#ffc629' };
export const COLOURS = Object.keys(PAINT);
const K = '#2a1b4a', G = '#dff4fc';
const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
// Pořadí = vrstvy kreslení odspodu.
export const MACHINES = {
  racer: {
    spoiler: c => `<path d="M2 44h28v9H2zM12 52h8v20h-8z" fill="${c}"/>`,
    cabin: c => `<path d="M34 66l12-26h26l16 26z" fill="${c}"/><path d="M44 62l7-15h8v15zM64 47h6l9 15H64z" fill="${G}"/>`,
    chassis: c => `<path d="M8 88V72c0-8 8-10 20-10h60c16 2 28 8 28 18v8z" fill="${c}"/>`,
    light: c => `<circle cx="106" cy="75" r="7" fill="${c}" stroke="${K}" stroke-width="3"/>`,
    wheels: c => `<g fill="${c}" stroke="${K}" stroke-width="6">${wheel(32, 90, 14)}${wheel(88, 90, 14)}</g>`,
  },
  digger: {
    arm: c => `<path d="M62 72L84 28l22 26" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`,
    scoop: c => `<path d="M92 54h26l-3 24c-16 6-25-6-23-24z" fill="${c}"/><path d="M94 74l-3 8M102 80l-2 8M110 80l1 8" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
    cabin: c => `<path d="M22 26h32l6 38H22z" fill="${c}"/><path d="M29 33h20l4 20H29z" fill="${G}"/>`,
    engine: c => `<path d="M10 62h62v26H10z" fill="${c}"/><path d="M16 70h14M16 78h14" stroke="${K}" stroke-width="4"/>`,
    tracks: c => `<rect x="8" y="88" width="72" height="24" rx="12" fill="${c}" stroke="${K}" stroke-width="5"/><g fill="${K}">${wheel(22, 100, 5)}${wheel(44, 100, 5)}${wheel(66, 100, 5)}</g>`,
  },
  rocket: {
    wings: c => `<path d="M46 58L20 98h28zM74 58l26 40H72z" fill="${c}"/>`,
    engine: c => `<path d="M48 92h24l8 16H40z" fill="${c}"/><path d="M50 110l4 9 6-7 6 7 4-9z" fill="#ff9c3a"/>`,
    hull: c => `<path d="M42 38h36v56H42z" fill="${c}"/>`,
    nose: c => `<path d="M42 40C43 22 52 10 60 3c8 7 17 19 18 37z" fill="${c}"/>`,
    window: c => `<circle cx="60" cy="58" r="11" fill="${c}" stroke="#fff" stroke-width="5"/>`,
  },
  robot: {
    antenna: c => `<path d="M60 22V8" stroke="${K}" stroke-width="5"/><circle cx="60" cy="8" r="7" fill="${c}"/>`,
    hands: c => `<path d="M36 60L16 78M84 60l20 18" stroke="${c}" stroke-width="11" stroke-linecap="round"/><circle cx="14" cy="80" r="7" fill="${K}"/><circle cx="106" cy="80" r="7" fill="${K}"/>`,
    legs: c => `<path d="M48 92v18M72 92v18" stroke="${c}" stroke-width="13"/><path d="M36 114h20M64 114h20" stroke="${K}" stroke-width="8" stroke-linecap="round"/>`,
    trunk: c => `<rect x="34" y="54" width="52" height="42" rx="8" fill="${c}"/><path d="M46 68h28M46 80h16" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    head: c => `<rect x="38" y="20" width="44" height="32" rx="9" fill="${c}"/><g fill="#fff">${wheel(50, 34, 7)}${wheel(70, 34, 7)}</g><g fill="${K}">${wheel(51, 35, 3.5)}${wheel(71, 35, 3.5)}</g><path d="M52 46h16" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
  },
  train: {
    chimney: c => `<path d="M80 26h22l-4 10v18H84V36z" fill="${c}"/>`,
    cabin: c => `<path d="M10 24h42v66H10z" fill="${c}"/><path d="M4 18h54v9H4z" fill="${K}"/><path d="M18 36h26v20H18z" fill="${G}"/>`,
    boiler: c => `<path d="M50 52h48a19 19 0 010 38H50z" fill="${c}"/><path d="M66 52v38M82 52v38" stroke="${K}" stroke-width="3" opacity=".5"/>`,
    light: c => `<circle cx="112" cy="70" r="7" fill="${c}" stroke="${K}" stroke-width="3"/>`,
    wheels: c => `<g fill="${c}" stroke="${K}" stroke-width="5">${wheel(26, 98, 14)}${wheel(62, 101, 11)}${wheel(92, 101, 11)}</g>`,
  },
  copter: {
    tail: c => `<path d="M70 56l42-4V36h8v34l-46 8z" fill="${c}"/>`,
    rotor: c => `<path d="M50 24v14" stroke="${K}" stroke-width="6"/><path d="M4 22h94" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`,
    skids: c => `<path d="M34 90v14M66 90v14" stroke="${K}" stroke-width="5"/><path d="M14 106h68q8 0 10-6" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`,
    hull: c => `<ellipse cx="50" cy="66" rx="40" ry="29" fill="${c}"/>`,
    window: c => `<path d="M14 62c4-14 14-20 28-20v24H14z" fill="${c}" stroke="#fff" stroke-width="4"/>`,
  },
};
export const IDS = Object.keys(MACHINES);
/** colours: { díl: barva }; chybějící díl se nenakreslí. */
export const machineSVG = (id, colours) => `<svg class="art" viewBox="0 0 120 120" aria-hidden="true">${Object.entries(MACHINES[id]).filter(([p]) => colours[p]).map(([p, f]) => f(PAINT[colours[p]])).join('')}</svg>`;
export const DEMO = { racer: { spoiler: 'blue', cabin: 'red', chassis: 'red', light: 'yellow', wheels: 'blue' }, robot: { antenna: 'red', hands: 'blue', legs: 'blue', trunk: 'yellow', head: 'green' } };
