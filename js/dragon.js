// Drak Korálek. Hlava se používá doma i při krmení.
const headShapes = `
 <path d="M58 34C40 20 38 4 44-10c14 4 28 18 32 34zM98 20C92 4 98-12 110-20c8 12 10 28 2 42z" fill="#ffc629"/>
 <path d="M22 70C0 60-12 66-20 78c10 2 14 8 14 16 12-2 22-4 32-2z" fill="#a82052"/>
 <g class="jaw"><ellipse cx="128" cy="124" rx="58" ry="21" fill="#a82052"/></g>
 <ellipse class="inside" cx="138" cy="122" rx="48" ry="17" fill="#4a0f2b"/>
 <circle cx="84" cy="78" r="66" fill="#d5376b"/>
 <ellipse cx="144" cy="96" rx="60" ry="33" fill="#d5376b"/>
 <ellipse cx="182" cy="82" rx="6" ry="4.5" fill="#7c1740"/>
 <circle cx="98" cy="58" r="21" fill="#fff"/><circle cx="105" cy="60" r="11" fill="#2a1b4a"/><circle cx="109" cy="55" r="4" fill="#fff"/>
 <circle cx="82" cy="106" r="12" fill="#ff9cc0" opacity=".75"/>`;

export const headSVG = () => `<svg viewBox="-24 -26 236 182" aria-hidden="true">${headShapes}</svg>`;

/** Celý drak. done[i] = je osten s i+1 korálky už získaný? */
export function dragonSVG(done) {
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
  return `<svg viewBox="0 10 1000 400" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Drak Korálek, má ${done.filter(Boolean).length} z 9 korálkových ostnů">
  <path d="M24 196c-14-26-4-44 16-52 4 18 18 26 34 28-4 18-20 30-34 34z" fill="#ffc629"/>
  <ellipse cx="300" cy="384" rx="52" ry="20" fill="#a82052"/><ellipse cx="640" cy="384" rx="52" ry="20" fill="#a82052"/>
  ${bars}
  <path d="M34 186C66 300 120 282 190 268 340 252 540 252 668 268 742 262 738 190 752 130L872 150C872 270 836 388 716 388L246 388C110 388 40 300 34 186Z" fill="#d5376b"/>
  <path d="M244 388C200 386 160 370 136 346 300 366 560 366 700 346 780 330 826 250 832 168L870 160C868 276 832 388 716 388Z" fill="#ffb3cb"/>
  <ellipse cx="372" cy="388" rx="58" ry="20" fill="#d5376b"/><ellipse cx="716" cy="388" rx="58" ry="20" fill="#d5376b"/>
  <g transform="translate(728 42) scale(1.12)">${headShapes}</g></svg>`;
}
