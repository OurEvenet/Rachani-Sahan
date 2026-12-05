// Original line art and scenery for the card, drawn in SVG so it stays crisp at any size.

/* ---------- Filigree corner: one arm is drawn, the other is its mirror across the diagonal ---------- */
const ARM =
  "M14 14C30 9 44 22 64 17C82 12 92 4 108 10C118 14 120 24 112 27C106 29 102 23 107 20" +
  "M64 17C72 24 84 24 90 18M108 10C122 6 134 10 142 16" +
  "M142 16C148 10 156 10 160 14C154 18 148 19 142 16Z" +
  "M30 22C38 30 50 30 54 24C57 19 51 16 48 20";
const CURL = "M14 14C12 30 22 42 34 40C44 38 44 26 36 25C30 24 29 31 33 33";

export function Corner({ className = "", style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 170 170" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ARM} />
      <path d={ARM} transform="matrix(0 1 1 0 0 0)" />
      <path d={CURL} />
      <path d={CURL} transform="matrix(0 1 1 0 0 0)" />
      <circle cx="22" cy="22" r="2.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* ---------- Scroll for the middle of the long sides ---------- */
export function SideScroll({ className = "", style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 40 220" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <path d="M20 4C10 10 10 24 20 26C27 27 28 18 22 17M20 26C30 44 10 62 20 80C26 90 32 98 26 110" />
      <path d="M20 216C10 210 10 196 20 194C27 193 28 202 22 203M20 194C30 176 10 158 20 140C26 130 32 122 26 110" />
      <path d="M26 110C18 104 10 106 8 112C14 116 22 116 26 110ZM26 110C32 102 38 104 38 110C34 114 30 114 26 110Z" />
    </svg>
  );
}

/* ---------- Emblem at the head of the card: a leaf crown over a slender pendant ---------- */
export function Emblem({ className = "", style }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 120" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M50 36C40 28 34 16 38 4C44 14 49 24 50 36ZM50 36C60 28 66 16 62 4C56 14 51 24 50 36Z" />
      <path d="M48 38C36 36 20 32 10 20C24 22 38 28 48 38ZM52 38C64 36 80 32 90 20C76 22 62 28 52 38Z" />
      <path d="M44 40C34 46 26 46 20 42M56 40C66 46 74 46 80 42" />
      <path d="M50 40C60 54 62 74 50 114C38 74 40 54 50 40Z" />
      <path d="M50 52V100" />
      <path d="M50 66L53 72L50 78L47 72Z" fill="currentColor" />
      <circle cx="50" cy="38" r="2.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* ---------- Small divider for the section headings ---------- */
export function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <span />
      <svg viewBox="0 0 60 20" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round">
        <path d="M30 4L34 10L30 16L26 10Z" fill="currentColor" />
        <path d="M24 10C18 4 10 4 4 10C10 13 18 13 24 10ZM36 10C42 4 50 4 56 10C50 13 42 13 36 10Z" />
      </svg>
      <span />
    </div>
  );
}

/* ---------- The misty valley behind the type: cliffs, falling water, a far hall and pines ---------- */
function pines(seed, count, x0, x1, base, hMin, hMax) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  let d = "";
  for (let i = 0; i < count; i++) {
    const x = x0 + (x1 - x0) * (i / (count - 1)) + (rnd() - 0.5) * 30;
    const h = hMin + rnd() * (hMax - hMin), w = h * 0.26, y = base + rnd() * 40;
    // three stacked tiers
    for (let t = 0; t < 3; t++) {
      const top = y - h + t * h * 0.24, bot = y - h * 0.18 * (2 - t) + (t === 2 ? h * 0.18 : 0);
      const ww = w * (0.55 + t * 0.25);
      d += `M${x.toFixed(1)} ${top.toFixed(1)}L${(x + ww).toFixed(1)} ${bot.toFixed(1)}L${(x - ww).toFixed(1)} ${bot.toFixed(1)}Z`;
    }
    d += `M${(x - 2).toFixed(1)} ${y.toFixed(1)}h4v30h-4Z`;
  }
  return d;
}

const FAR_PINES = pines(7, 9, 20, 300, 1110, 120, 190) + pines(11, 8, 700, 990, 1090, 120, 200);
const NEAR_PINES = pines(3, 6, -20, 230, 1330, 220, 330) + pines(5, 6, 780, 1030, 1320, 220, 340);

function fall(x, y, w, h, seed) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const out = [];
  for (let i = 0; i < 4; i++) {
    const sx = x + rnd() * w, sw = 1.5 + rnd() * (w / 3), sh = h * (0.7 + rnd() * 0.3), sway = (rnd() - 0.5) * 10;
    out.push(
      <path key={i} d={`M${sx} ${y}C${sx + sway} ${y + sh * 0.3} ${sx - sway} ${y + sh * 0.6} ${sx + sway / 2} ${y + sh}h${sw}C${sx + sw - sway} ${y + sh * 0.6} ${sx + sw + sway} ${y + sh * 0.3} ${sx + sw} ${y}Z`}
        fill="url(#fall)" opacity={0.25 + rnd() * 0.35} />
    );
  }
  return out;
}
const FALLS = [fall(146, 330, 26, 740, 2), fall(838, 300, 30, 800, 9), fall(606, 500, 16, 500, 13), fall(184, 420, 10, 600, 21)];

export function Scene({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 1000 1400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7f8e67" />
          <stop offset=".38" stopColor="#5a6a42" />
          <stop offset="1" stopColor="#334025" />
        </linearGradient>
        <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4f6ea" stopOpacity=".9" />
          <stop offset=".7" stopColor="#f4f6ea" stopOpacity=".5" />
          <stop offset="1" stopColor="#f4f6ea" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="vig" cx=".5" cy=".46" r=".75">
          <stop offset=".5" stopColor="#1d2714" stopOpacity="0" />
          <stop offset="1" stopColor="#1d2714" stopOpacity=".75" />
        </radialGradient>
        <filter id="b2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2" /></filter>
        <filter id="b6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="b14" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14" /></filter>
        <filter id="b40" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40" /></filter>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0" />
        </filter>
      </defs>

      <rect width="1000" height="1400" fill="url(#sky)" />
      <ellipse cx="560" cy="430" rx="420" ry="300" fill="#d9e2c2" opacity=".28" filter="url(#b40)" />

      {/* far cliffs */}
      <g filter="url(#b14)" opacity=".75">
        <path d="M0 240C70 220 150 270 210 370C240 430 250 600 260 1400H0Z" fill="#4d5c37" />
        <path d="M1000 180C920 190 860 280 820 400C790 520 780 800 770 1400H1000Z" fill="#4a5934" />
        <path d="M430 560C500 500 620 470 720 500C760 520 780 560 790 620V1400H430Z" fill="#62714a" opacity=".6" />
      </g>

      {/* falling water: a few soft streaks each, with spray rising at the foot */}
      <g filter="url(#b6)">{FALLS}</g>
      <g fill="#eef2e2" filter="url(#b14)">
        <ellipse cx="160" cy="1060" rx="90" ry="40" opacity=".22" />
        <ellipse cx="852" cy="1100" rx="110" ry="46" opacity=".22" />
        <ellipse cx="615" cy="1000" rx="70" ry="30" opacity=".18" />
      </g>

      {/* a far hall and bridge, lost in the mist */}
      <g fill="#34422a" opacity=".5" filter="url(#b2)">
        <path d="M500 1020H1000V1046H500Z" />
        <path d="M520 1046H1000V1130H980C980 1090 950 1070 930 1070S880 1090 880 1130H840C840 1090 810 1070 790 1070S740 1090 740 1130H700C700 1090 670 1070 650 1070S600 1090 600 1130H560C560 1090 540 1076 520 1076Z" />
        <path d="M748 1020V860L766 800L784 860V1020Z" />
        <path d="M812 1020V900L826 850L840 900V1020Z" />
        <path d="M870 1020V760L892 690L914 760V1020Z" />
        <path d="M930 1020V880L944 836L958 880V1020Z" />
        <path d="M720 1020V940H990V1020Z" />
      </g>

      {/* pines */}
      <path d={FAR_PINES} fill="#3b4a2b" opacity=".55" filter="url(#b2)" />

      {/* mist */}
      <g fill="#eef2e2" filter="url(#b40)">
        <ellipse cx="500" cy="760" rx="560" ry="70" opacity=".16" />
        <ellipse cx="380" cy="1000" rx="520" ry="80" opacity=".2" />
        <ellipse cx="640" cy="1210" rx="600" ry="90" opacity=".18" />
      </g>

      <path d={NEAR_PINES} fill="#202b16" opacity=".75" />

      {/* soft olive wash so the white type reads like ink on card */}
      <rect width="1000" height="1400" fill="#46562f" opacity=".5" />
      <rect width="1000" height="1400" fill="url(#vig)" />
      <rect width="1000" height="1400" filter="url(#grain)" opacity=".07" />
    </svg>
  );
}
