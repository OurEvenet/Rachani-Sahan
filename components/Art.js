// Original line art for the card, drawn in SVG so it stays crisp at any size.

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
