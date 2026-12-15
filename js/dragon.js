// Drak Korálek. Hlava se používá doma i při krmení.
/** Dárky za naletěné metry. slot: na jednom místě může být jen jeden. */
export const GIFTS = [
  { id: 'nose', at: 1, slot: 'nose', art: '<circle cx="198" cy="83" r="15" fill="#e2382f"/><circle cx="193" cy="77" r="4" fill="#fff" opacity=".8"/>' },
  { id: 'glasses', at: 5, slot: 'eye', art: '<g fill="#8fd0f5" fill-opacity=".35" stroke="#2a1b4a" stroke-width="6"><circle cx="146" cy="60" r="20"/><circle cx="98" cy="59" r="28"/></g><path d="M70 55L24 46" stroke="#2a1b4a" stroke-width="6" stroke-linecap="round"/>' },
  { id: 'hat', at: 12, slot: 'top', art: '<path d="M22 34C24-34 138-38 142 26Z" fill="#22409a"/><path d="M18 36Q80 10 146 26" stroke="#8fd0f5" stroke-width="17" stroke-linecap="round" fill="none"/><circle cx="82" cy="-28" r="15" fill="#fff"/>' },
  { id: 'moustache', at: 22, slot: 'lip', art: '<path d="M172 108c-8-15-34-12-44 1-5 7-14 8-20 3 2 16 20 22 36 18 13-3 22-10 28-15 7 6 15 10 25 9 12-1 20-8 21-19-6 5-12 4-17-1-9-9-24-8-29 4z" fill="#6b3f20"/>' },
  { id: 'phones', at: 35, slot: 'top', art: '<path d="M40 66C22-34 130-34 134 18" stroke="#2faa4c" stroke-width="11" fill="none" stroke-linecap="round"/><ellipse cx="42" cy="76" rx="17" ry="24" fill="#2faa4c"/><ellipse cx="46" cy="76" rx="8" ry="14" fill="#16803f"/>' },
  { id: 'crown', at: 50, slot: 'top', art: '<path d="M36 26L28-28 58-6 82-44 106-8 134-32 130 20Q82 4 36 26Z" fill="#ffc629" stroke="#b37a00" stroke-width="3" stroke-linejoin="round"/><circle cx="82" cy="-4" r="7" fill="#e2382f"/><circle cx="54" cy="4" r="5" fill="#22409a"/><circle cx="110" cy="1" r="5" fill="#2faa4c"/>' },
];
const headShapes = (worn = []) => `<g class="wob">
 <path d="M58 34C40 20 38 4 44-10c14 4 28 18 32 34zM98 20C92 4 98-12 110-20c8 12 10 28 2 42z" fill="#ffc629"/>
 <path d="M22 70C0 60-12 66-20 78c10 2 14 8 14 16 12-2 22-4 32-2z" fill="#a82052"/>
 <g class="jaw"><ellipse cx="128" cy="124" rx="58" ry="21" fill="#a82052"/></g>
 <ellipse class="inside" cx="138" cy="122" rx="48" ry="17" fill="#4a0f2b"/>
 <circle cx="84" cy="78" r="66" fill="#d5376b"/>
 <ellipse cx="144" cy="96" rx="60" ry="33" fill="#d5376b"/>
 <ellipse cx="182" cy="82" rx="6" ry="4.5" fill="#7c1740"/>
 <circle cx="98" cy="58" r="21" fill="#fff"/><circle cx="105" cy="60" r="11" fill="#2a1b4a"/><circle cx="109" cy="55" r="4" fill="#fff"/>
 <circle class="lid" cx="98" cy="58" r="22.5" fill="#b9285a"/><path class="lash" d="M78 62q20 17 40 0" fill="none" stroke="#2a1b4a" stroke-width="5" stroke-linecap="round"/>
 <circle cx="82" cy="106" r="12" fill="#ff9cc0" opacity=".75"/>
 ${GIFTS.filter(g => worn.includes(g.id)).map(g => g.art).join('')}</g>`;

export const headSVG = (worn = []) => `<svg class="dragon" viewBox="-24 -48 240 204" aria-hidden="true">${headShapes(worn)}</svg>`;

/** Malý letící drak, letí doprava. */
export const flyerSVG = (worn = []) => `<svg class="dragon" viewBox="0 -14 250 190" aria-hidden="true">
 <path d="M4 78c-6-14 2-24 14-26 0 10 8 16 16 18-4 10-12 16-22 18z" fill="#ffc629"/><path d="M12 76C30 124 56 92 84 104L96 142C50 152 16 126 12 76Z" fill="#d5376b"/>
 <path class="wing far" d="M104 106C92 50 112 22 132 10c0 16 8 24 16 28-4 10-2 18 4 26-12 6-20 18-26 42z" fill="#a82052"/>
 <ellipse cx="112" cy="126" rx="50" ry="33" fill="#d5376b"/><ellipse cx="118" cy="137" rx="38" ry="20" fill="#ffb3cb"/>
 <ellipse cx="88" cy="156" rx="13" ry="9" fill="#d5376b"/><ellipse cx="134" cy="158" rx="13" ry="9" fill="#d5376b"/>
 <g transform="translate(122 26) scale(.58)">${headShapes(worn)}</g>
 <path class="wing" d="M106 114C78 62 48 44 18 44c12 12 12 22 8 34 14-2 22 4 26 14 12-4 26 6 40 26z" fill="#ff7aa5"/></svg>`;

/** Celý drak. done[i] = je osten s i+1 korálky už získaný? */
export function dragonSVG(done, label, worn) {
  const bars = done.map((on, i) => {
    let s = '';
    for (let j = 0; j <= i; j++) {
      const cy = 247 - j * 18.4, cx = 222 + i * 51;
      s += on
        ? `<circle cx="${cx}" cy="${cy}" r="9.6" fill="var(--c${i + 1})" stroke="#2a1b4a" stroke-opacity=".4"/><circle cx="${cx - 3}" cy="${cy - 3.4}" r="2.4" fill="#fff" opacity=".85"/>`
        : `<circle cx="${cx}" cy="${cy}" r="8.6" fill="#fff" fill-opacity=".28" stroke="#2a1b4a" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    }
    return `<g data-bar="${i + 1}">${s}</g>`;
  }).join('');
  return `<svg class="dragon" viewBox="0 -18 1000 428" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${label}">
  <path d="M24 196c-14-26-4-44 16-52 4 18 18 26 34 28-4 18-20 30-34 34z" fill="#ffc629"/>
  <ellipse cx="300" cy="384" rx="52" ry="20" fill="#a82052"/><ellipse cx="640" cy="384" rx="52" ry="20" fill="#a82052"/>
  ${bars}
  <path d="M34 186C66 300 120 282 190 268 340 252 540 252 668 268 742 262 738 190 752 130L872 150C872 270 836 388 716 388L246 388C110 388 40 300 34 186Z" fill="#d5376b"/>
  <path d="M244 388C200 386 160 370 136 346 300 366 560 366 700 346 780 330 826 250 832 168L870 160C868 276 832 388 716 388Z" fill="#ffb3cb"/>
  <ellipse cx="372" cy="388" rx="58" ry="20" fill="#d5376b"/><ellipse cx="716" cy="388" rx="58" ry="20" fill="#d5376b"/>
  <g transform="translate(728 42) scale(1.12)" data-head>${headShapes(worn)}</g></svg>`;
}
