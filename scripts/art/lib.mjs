// Shared helpers for the artwork generators. Every piece is drawn from a fixed
// seed, so re-running `npm run art` produces exactly the same pictures.

export function rng(seed) {
  let s = seed >>> 0 || 1;
  const next = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  next.range = (a, b) => a + next() * (b - a);
  next.int = (a, b) => Math.floor(next.range(a, b + 1));
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];
  next.chance = (p) => next() < p;
  next.gauss = () => (next() + next() + next() - 1.5) / 1.5;
  return next;
}

export const f = (n) => (Math.round(n * 10) / 10).toString();

// Smooth path through points (Catmull-Rom to cubic Bézier)
export function smooth(pts, closed = false) {
  if (pts.length < 2) return "";
  const P = closed ? [pts[pts.length - 1], ...pts, pts[0], pts[1]] : [pts[0], ...pts, pts[pts.length - 1]];
  let d = `M${f(P[1][0])} ${f(P[1][1])}`;
  for (let i = 1; i < P.length - 2; i++) {
    const [x0, y0] = P[i - 1], [x1, y1] = P[i], [x2, y2] = P[i + 1], [x3, y3] = P[i + 2];
    d += `C${f(x1 + (x2 - x0) / 6)} ${f(y1 + (y2 - y0) / 6)} ${f(x2 - (x3 - x1) / 6)} ${f(y2 - (y3 - y1) / 6)} ${f(x2)} ${f(y2)}`;
  }
  return closed ? d + "Z" : d;
}

export const poly = (pts, close = true) => "M" + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join("L") + (close ? "Z" : "");

// Roughen a polyline by midpoint displacement, for natural coasts, ridges and rivers
export function roughen(pts, R, depth = 4, amount = 0.25, closed = false) {
  let out = pts;
  for (let d = 0; d < depth; d++) {
    const next = [];
    const n = closed ? out.length : out.length - 1;
    for (let i = 0; i < n; i++) {
      const a = out[i], b = out[(i + 1) % out.length];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      const off = R.gauss() * len * amount;
      next.push(a, [(a[0] + b[0]) / 2 - (dy / (len || 1)) * off, (a[1] + b[1]) / 2 + (dx / (len || 1)) * off]);
    }
    if (!closed) next.push(out[out.length - 1]);
    out = next;
    amount *= 0.62;
  }
  return out;
}

// Points along a polyline at even spacing
export function along(pts, step) {
  const out = [];
  let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const len = Math.hypot(x1 - x0, y1 - y0);
    let t = carry;
    while (t <= len) { const k = t / len; out.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, Math.atan2(y1 - y0, x1 - x0)]); t += step; }
    carry = t - len;
  }
  return out;
}

export function inside(pt, polygon) {
  let c = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i], [xj, yj] = polygon[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export const distToPolyline = (p, pts) => {
  let m = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - x0) * dx + (p[1] - y0) * dy) / l2));
    m = Math.min(m, Math.hypot(p[0] - x0 - t * dx, p[1] - y0 - t * dy));
  }
  return m;
};

// A conifer: trunk plus jagged tiers of branches, as one path
export function pine(x, y, h, R) {
  const w = h * R.range(0.22, 0.3), tiers = Math.max(4, Math.round(h / 9));
  const left = [], right = [];
  for (let t = 0; t <= tiers; t++) {
    const k = t / tiers, yy = y - h + k * h * 0.92, ww = w * (0.08 + k * 0.92);
    left.push([x - ww * R.range(0.85, 1.1), yy + h * 0.035], [x - ww * 0.45, yy + h * 0.01]);
    right.push([x + ww * R.range(0.85, 1.1), yy + h * 0.035], [x + ww * 0.45, yy + h * 0.01]);
  }
  return poly([[x, y - h - h * 0.04], ...right, [x + w * 0.08, y], [x - w * 0.08, y], ...left.reverse()]);
}

// A broadleaf tree: a trunk and a cloud of leaf clumps
export function broadleaf(x, y, h, R) {
  let d = `M${f(x)} ${f(y)}L${f(x + R.range(-2, 2))} ${f(y - h * 0.45)}`;
  const n = Math.round(h / 3) + 6;
  for (let i = 0; i < n; i++) {
    const a = R.range(0, Math.PI * 2), r = R.range(0, h * 0.32);
    const cx = x + Math.cos(a) * r, cy = y - h * 0.62 + Math.sin(a) * r * 0.75, rr = R.range(h * 0.07, h * 0.14);
    d += `M${f(cx - rr)} ${f(cy)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0`;
  }
  return d;
}

export const FONTS =
  "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cinzel+Decorative:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Noto+Sans+Runic&display=swap";
