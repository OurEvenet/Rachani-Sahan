// A hand-inked chart of the country around the venue, in the manner of the old
// maps at the front of fantasy books: sea hatching, coastal ripple lines, palms,
// paddy fields, rubber estates, forests, hills, rivers, roads, towns and temples.
// Geography follows the real coast and towns from Colombo to Kalutara and inland
// to Horana; positions are approximate, as on any hand-drawn map.
import { rng, smooth, poly, roughen, along, inside, distToPolyline, f } from "./lib.mjs";

export const W = 1200, H = 920;
const LON0 = 79.7, LON1 = 80.222, LAT0 = 6.96, LAT1 = 6.56;
const X = (lon) => ((lon - LON0) / (LON1 - LON0)) * W;
const Y = (lat) => ((LAT0 - lat) / (LAT0 - LAT1)) * H;
const P = ([lat, lon]) => [X(lon), Y(lat)];

const INK = "#3b2a17", INK2 = "#5a4228", RED = "#8e2a17", PAPER = "#efe1bd", SEA = "#e6d6ad";

export const TOWNS = {
  Colombo: [6.927, 79.857], Dehiwala: [6.851, 79.866], Moratuwa: [6.773, 79.882], Panadura: [6.713, 79.904],
  Wadduwa: [6.667, 79.926], Kalutara: [6.585, 79.96], Maharagama: [6.848, 79.926], Kottawa: [6.841, 79.965],
  Piliyandala: [6.801, 79.922], Kesbewa: [6.795, 79.944], Polgasowita: [6.775, 79.975], Kahathuduwa: [6.78, 80.0],
  Gonapola: [6.752, 80.028], Thalagala: [6.762, 80.044], Horana: [6.716, 80.062], Bandaragama: [6.714, 79.988],
  Millaniya: [6.672, 80.02], Ingiriya: [6.745, 80.155], Bulathsinhala: [6.668, 80.17], Padukka: [6.84, 80.09],
  Meegoda: [6.85, 80.05], Moragahahena: [6.73, 80.1], Dodangoda: [6.585, 80.03]
};
export const VENUE = [6.77, 80.055];

const COAST = [
  [6.97, 79.842], [6.95, 79.846], [6.935, 79.849], [6.92, 79.852], [6.9, 79.854], [6.875, 79.857], [6.85, 79.861], [6.83, 79.866],
  [6.8, 79.873], [6.775, 79.879], [6.75, 79.886], [6.725, 79.894], [6.705, 79.901], [6.68, 79.912], [6.655, 79.924],
  [6.63, 79.936], [6.605, 79.948], [6.585, 79.958], [6.565, 79.966], [6.545, 79.973]
].map(P);

// The route guests are most likely to take: Colombo, out along the Horana road, then up to the hill.
export const ROUTE = [
  TOWNS.Colombo, [6.9, 79.875], [6.875, 79.9], TOWNS.Maharagama, [6.83, 79.935], [6.81, 79.94], TOWNS.Kesbewa,
  [6.787, 79.96], TOWNS.Polgasowita, TOWNS.Kahathuduwa, [6.765, 80.012], TOWNS.Gonapola, [6.756, 80.036], TOWNS.Thalagala, [6.766, 80.05], VENUE
].map(P);

export function map() {
  const R = rng(2027);
  const coast = roughen(COAST, R, 4, 0.18);
  const sea = [...coast, [-80, H + 80], [-80, -80]];
  const land = [...coast, [W + 80, H + 80], [W + 80, -80]];
  const onLand = (p) => inside(p, land);
  const coastDist = (p) => distToPolyline(p, coast);
  const out = [];
  const push = (s) => out.push(s);

  /* ---------------- paper ---------------- */
  push(`<rect width="${W}" height="${H}" fill="${PAPER}"/>`);
  push(`<rect width="${W}" height="${H}" filter="url(#paper)" opacity=".55"/>`);
  for (let i = 0; i < 22; i++) {
    const x = R.range(0, W), y = R.range(0, H), r = R.range(40, 160);
    push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * R.range(0.6, 1))}" fill="url(#stain)" opacity="${f(R.range(0.08, 0.22))}" filter="url(#b6)"/>`);
  }
  // water rings from a careless cup
  for (const [cx, cy, r] of [[1040, 150, 46], [260, 840, 38]]) {
    push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#a5783c" stroke-width="2.2" opacity=".18" filter="url(#b1)"/>`);
    push(`<circle cx="${cx + 3}" cy="${cy - 2}" r="${r - 3}" fill="none" stroke="#a5783c" stroke-width=".8" opacity=".14"/>`);
  }
  let fib = "";
  for (let i = 0; i < 2600; i++) {
    const x = R.range(0, W), y = R.range(0, H), a = R.range(0, Math.PI), l = R.range(2, 9);
    fib += `M${f(x)} ${f(y)}l${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}`;
  }
  push(`<path d="${fib}" stroke="#8a6a3a" stroke-width=".35" opacity=".22" fill="none"/>`);
  let fox = "";
  for (let i = 0; i < 900; i++) { const r = R.range(0.3, 1.6); fox += `M${f(R.range(0, W))} ${f(R.range(0, H))}m-${f(r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(r * 2)} 0a${f(r)} ${f(r)} 0 1 0 -${f(r * 2)} 0`; }
  push(`<path d="${fox}" fill="#8a5a2a" opacity=".2"/>`);

  /* ---------------- sea ---------------- */
  const coastD = smooth(coast);
  push(`<clipPath id="seaClip"><path d="${poly(sea)}"/></clipPath><clipPath id="landClip"><path d="${poly(land)}"/></clipPath>`);
  push(`<path d="${poly(sea)}" fill="${SEA}" opacity=".55"/>`);
  // ripple lines that echo the coast, ever fainter out to sea
  let ripples = "";
  for (let k = 10; k >= 1; k--) {
    const w = k * 11 + (k > 5 ? (k - 5) * 9 : 0);
    ripples += `<path d="${coastD}" fill="none" stroke="${INK}" stroke-width="${f(w + 1.1)}" opacity="${f(0.8 - k * 0.06)}"/><path d="${coastD}" fill="none" stroke="${SEA}" stroke-width="${w}"/>`;
  }
  push(`<g clip-path="url(#seaClip)">${ripples}</g>`);
  push(`<path d="${coastD}" fill="none" stroke="${SEA}" stroke-width="7" clip-path="url(#seaClip)"/>`);
  // open-sea hatching and wave marks
  let hatch = "", waves = "";
  for (let i = 0; i < 1400; i++) {
    const x = R.range(30, 640), y = R.range(30, H - 30);
    if (onLand([x, y]) || coastDist([x, y]) < 150) continue;
    const l = R.range(6, 22);
    hatch += `M${f(x)} ${f(y)}c${f(l * 0.25)} -1.6 ${f(l * 0.5)} 1.6 ${f(l * 0.75)} 0s${f(l * 0.2)} 1.2 ${f(l * 0.25)} 0`;
  }
  for (let i = 0; i < 160; i++) {
    const x = R.range(30, 600), y = R.range(30, H - 30);
    if (onLand([x, y]) || coastDist([x, y]) < 170) continue;
    const s = R.range(4, 7);
    waves += `M${f(x)} ${f(y)}q${f(s)} -${f(s * 1.1)} ${f(s * 2)} 0q${f(s)} -${f(s * 1.1)} ${f(s * 2)} 0q${f(s)} -${f(s * 1.1)} ${f(s * 2)} 0`;
  }
  push(`<path d="${hatch}" fill="none" stroke="${INK2}" stroke-width=".55" opacity=".55"/>`);
  push(`<path d="${waves}" fill="none" stroke="${INK}" stroke-width=".9" opacity=".7"/>`);
  push(ship(205, 560, 1.15));
  push(ship(150, 140, 0.7, true));
  push(serpent(110, 760));
  // a lighthouse and breakwater at Colombo harbour
  const [cx, cy] = P(TOWNS.Colombo);
  push(`<path d="M${f(cx - 4)} ${f(cy - 34)}q-40 4 -54 26" fill="none" stroke="${INK}" stroke-width="3.2"/><path d="M${f(cx - 4)} ${f(cy - 34)}q-40 4 -54 26" fill="none" stroke="${PAPER}" stroke-width="1.4" stroke-dasharray="3 2"/>`);
  push(lighthouse(cx - 58, cy - 6));

  /* ---------------- shoreline ---------------- */
  push(`<path d="${coastD}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`);
  let sand = "";
  for (let i = 0; i < 2200; i++) {
    const p = [R.range(300, 680), R.range(0, H)];
    if (!onLand(p)) continue;
    const d = coastDist(p);
    if (d > 9 || R.chance(d / 12)) continue;
    sand += `M${f(p[0])} ${f(p[1])}h.8`;
  }
  push(`<path d="${sand}" stroke="${INK2}" stroke-width="1" stroke-linecap="round" opacity=".7"/>`);

  /* ---------------- rivers and lakes ---------------- */
  const rivers = [];
  const river = (pts, w, rough = 0.22, seed = 0) => {
    const r = roughen(pts.map(P), rng(seed || R.int(1, 1e6)), 5, rough);
    rivers.push(r);
    push(`<path d="${smooth(r)}" fill="none" stroke="${INK}" stroke-width="${w + 1.6}" stroke-linecap="round"/>`);
    push(`<path d="${smooth(r)}" fill="none" stroke="${SEA}" stroke-width="${w}" stroke-linecap="round"/>`);
    return r;
  };
  const kalu = river([[6.66, 80.24], [6.645, 80.19], [6.655, 80.15], [6.63, 80.11], [6.625, 80.07], [6.61, 80.04], [6.6, 80.0], [6.592, 79.975], [6.586, 79.959]], 6.5, 0.2, 11);
  river([[6.77, 80.03], [6.765, 80.0], [6.76, 79.975], [6.765, 79.95], [6.77, 79.93]], 2.2, 0.3, 12); // Gonapola stream to the lake
  river([[6.73, 80.06], [6.72, 80.02], [6.725, 79.99], [6.735, 79.955], [6.74, 79.94]], 2.4, 0.3, 13);
  river([[6.712, 79.932], [6.71, 79.915], [6.712, 79.903]], 3.6, 0.15, 14); // Panadura river to the sea
  river([[6.86, 80.12], [6.83, 80.08], [6.81, 80.05], [6.8, 80.02], [6.79, 79.99], [6.79, 79.96], [6.795, 79.935]], 2.6, 0.28, 15);
  river([[6.95, 80.22], [6.93, 80.16], [6.94, 80.1], [6.92, 80.04], [6.935, 79.98], [6.94, 79.93], [6.955, 79.89], [6.975, 79.86]], 5, 0.22, 16); // towards the Kelani
  // tributaries: a branching web of streams
  for (const base of [kalu, ...rivers.slice(1)]) {
    for (let i = 2; i < base.length - 2; i += R.int(5, 9)) {
      let [x, y] = base[i], a = R.range(-Math.PI, Math.PI);
      const pts = [[x, y]];
      for (let s = 0; s < R.int(4, 9); s++) { a += R.range(-0.6, 0.6); x += Math.cos(a) * 13; y += Math.sin(a) * 13; pts.push([x, y]); }
      if (!onLand([x, y])) continue;
      push(`<path d="${smooth(pts)}" fill="none" stroke="${INK}" stroke-width="${f(R.range(0.7, 1.3))}" stroke-linecap="round"/>`);
    }
  }
  // Bolgoda Lake, with its islands and ripple rings
  for (const [lat, lon, rx, ry, rot] of [[6.79, 79.918, 16, 46, -8], [6.738, 79.93, 26, 18, 20], [6.765, 79.93, 10, 20, 0]]) {
    const [lx, ly] = P([lat, lon]);
    const pts = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; pts.push([lx + Math.cos(a) * rx, ly + Math.sin(a) * ry]); }
    const lake = roughen(pts, R, 3, 0.18, true);
    const d = smooth(lake, true);
    push(`<g transform="rotate(${rot} ${f(lx)} ${f(ly)})"><path d="${d}" fill="${SEA}" stroke="${INK}" stroke-width="1.8"/>`);
    push(`<clipPath id="lk${f(lx)}"><path d="${d}"/></clipPath><g clip-path="url(#lk${f(lx)})">${[5, 10, 15].map((w) => `<path d="${d}" fill="none" stroke="${INK2}" stroke-width="${w + 0.7}" opacity=".5"/><path d="${d}" fill="none" stroke="${SEA}" stroke-width="${w}"/>`).reverse().join("")}</g>`);
    push(`<ellipse cx="${f(lx + 2)}" cy="${f(ly - 3)}" rx="3" ry="5" fill="${PAPER}" stroke="${INK}" stroke-width=".9"/></g>`);
  }

  /* ---------------- fields, estates and forests ---------------- */
  const noise = (x, y, s) => Math.sin(x * 0.011 + s) * Math.cos(y * 0.013 - s * 0.7) + 0.6 * Math.sin((x + y) * 0.021 + s * 2.1) + 0.35 * Math.cos(x * 0.043 - y * 0.037 + s);
  const busy = (p, r = 16) => Object.values(TOWNS).some((t) => Math.hypot(P(t)[0] - p[0], P(t)[1] - p[1]) < r) || Math.hypot(P(VENUE)[0] - p[0], P(VENUE)[1] - p[1]) < 30;
  const nearWater = (p, r) => rivers.some((rv) => distToPolyline(p, rv) < r);

  // paddy: hatched plots in the low wet land
  for (let i = 0; i < 70; i++) {
    const p = [R.range(420, 820), R.range(120, 820)];
    if (!onLand(p) || coastDist(p) < 40 || busy(p, 26) || !nearWater(p, 60)) continue;
    const w = R.range(16, 34), h = R.range(10, 22), a = R.range(-0.5, 0.5);
    const c = [[-w, -h], [w, -h * R.range(0.8, 1.1)], [w * R.range(0.85, 1.1), h], [-w * R.range(0.9, 1.1), h * R.range(0.8, 1.1)]]
      .map(([x, y]) => [p[0] + x * Math.cos(a) - y * Math.sin(a), p[1] + x * Math.sin(a) + y * Math.cos(a)]);
    let lines = "";
    const n = R.int(5, 10);
    for (let k = 1; k < n; k++) { const t = k / n; const L = [c[0][0] + (c[3][0] - c[0][0]) * t, c[0][1] + (c[3][1] - c[0][1]) * t], Rr = [c[1][0] + (c[2][0] - c[1][0]) * t, c[1][1] + (c[2][1] - c[1][1]) * t]; lines += `M${f(L[0])} ${f(L[1])}L${f(Rr[0])} ${f(Rr[1])}`; }
    push(`<path d="${poly(c)}" fill="#e3d6a4" stroke="${INK2}" stroke-width=".8"/><path d="${lines}" stroke="${INK2}" stroke-width=".45" opacity=".8"/>`);
    // little tufts of rice
    let tufts = ""; for (let k = 0; k < 10; k++) { const tx = p[0] + R.range(-w * 0.7, w * 0.7), ty = p[1] + R.range(-h * 0.6, h * 0.6); tufts += `M${f(tx)} ${f(ty)}l-1.2 -2.4M${f(tx)} ${f(ty)}v-2.8M${f(tx)} ${f(ty)}l1.2 -2.4`; }
    push(`<path d="${tufts}" stroke="${INK}" stroke-width=".45"/>`);
  }
  // rubber estates around Horana: neat rows of little trees
  for (let i = 0; i < 26; i++) {
    const p = [R.range(740, 1040), R.range(380, 760)];
    if (busy(p, 34) || nearWater(p, 14)) continue;
    const a = R.range(-0.4, 0.4), rows = R.int(3, 6), cols = R.int(5, 10);
    let d = "";
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = p[0] + (c - cols / 2) * 7 * Math.cos(a) - (r - rows / 2) * 8 * Math.sin(a), y = p[1] + (c - cols / 2) * 7 * Math.sin(a) + (r - rows / 2) * 8 * Math.cos(a);
      d += `M${f(x)} ${f(y)}v2.6M${f(x - 2.6)} ${f(y)}a2.6 2.6 0 1 1 5.2 0Z`;
    }
    push(`<path d="${d}" fill="${PAPER}" stroke="${INK}" stroke-width=".6"/>`);
  }
  // coconut palms along the shore
  const palms = [];
  for (let i = 0; i < 1400 && palms.length < 340; i++) {
    const p = [R.range(320, 700), R.range(10, H - 10)];
    if (!onLand(p)) continue;
    const d = coastDist(p);
    if (d < 10 || d > 70 || busy(p, 14)) continue;
    palms.push(p);
  }
  palms.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => push(palm(x, y, R.range(8, 12), R)));
  // forests: thousands of round-topped trees, drawn back to front
  const trees = [];
  for (let gy = 30; gy < H - 30; gy += 6.2) for (let gx = 620 + (Math.round(gy / 6.2) % 2) * 3.6; gx < W - 30; gx += 7.4) {
    const p = [gx + R.range(-1.8, 1.8), gy + R.range(-1.4, 1.4)];
    const n = noise(p[0], p[1], 3.3) + (p[0] - 760) / 500;
    if (n < 0.55 || busy(p, 20) || nearWater(p, 7) || distToPolyline(p, ROUTE) < 9 || R.chance(0.08)) continue;
    trees.push(p);
  }
  trees.sort((a, b) => a[1] - b[1]);
  let tfill = "", ttrunk = "";
  trees.forEach(([x, y]) => {
    const s = R.range(3.6, 4.6);
    tfill += `M${f(x - s)} ${f(y)}c${f(-s * 0.2)} -${f(s * 1.5)} ${f(s * 0.6)} -${f(s * 2.1)} ${f(s)} -${f(s * 1.7)}c${f(s * 0.4)} -${f(s * 0.7)} ${f(s * 1.4)} -${f(s * 0.4)} ${f(s * 1.2)} ${f(s * 0.3)}c${f(s * 0.7)} ${f(s * 0.1)} ${f(s * 0.8)} ${f(s)} ${f(s * 0.2)} ${f(s * 1.4)}Z`;
    ttrunk += `M${f(x)} ${f(y)}v${f(s * 0.7)}`;
  });
  push(`<path d="${tfill}" fill="${PAPER}" stroke="${INK}" stroke-width=".7" stroke-linejoin="round"/><path d="${ttrunk}" stroke="${INK}" stroke-width=".7"/>`);
  // shading dots on the shadow side of the woods
  let shade = ""; trees.forEach(([x, y], i) => { if (i % 2) shade += `M${f(x + 2.4)} ${f(y - 2.2)}h.6M${f(x + 1.4)} ${f(y - 1)}h.6`; });
  push(`<path d="${shade}" stroke="${INK}" stroke-width=".9" stroke-linecap="round" opacity=".6"/>`);

  /* ---------------- hills of the interior ---------------- */
  const hills = [];
  for (let i = 0; i < 3000 && hills.length < 230; i++) {
    const p = [R.range(860, W - 40), R.range(40, H - 40)];
    if (busy(p, 30) || nearWater(p, 12) || noise(p[0], p[1], 7.1) < 0.1) continue;
    hills.push([...p, R.range(12, 30)]);
  }
  // the hill the feast stands on, and its neighbours
  const [vx, vy] = P(VENUE);
  hills.push([vx - 30, vy + 18, 22], [vx + 36, vy + 10, 26], [vx + 8, vy - 22, 18]);
  hills.sort((a, b) => a[1] - b[1]).forEach(([x, y, w]) => push(hill(x, y, w, R)));
  // a range of high peaks to the far east
  const peaks = [];
  for (let i = 0; i < 26; i++) peaks.push([R.range(1010, 1170), R.range(60, 400), R.range(26, 46)]);
  peaks.sort((a, b) => a[1] - b[1]).forEach(([x, y, h]) => push(peak(x, y, h, R)));

  /* ---------------- roads and railway ---------------- */
  const road = (pts, major) => {
    const r = roughen(pts.map(P), R, 3, 0.12);
    const d = smooth(r);
    if (major) push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="4"/><path d="${d}" fill="none" stroke="${PAPER}" stroke-width="2.2"/>`);
    else push(`<path d="${d}" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="4 3"/>`);
    return r;
  };
  road([TOWNS.Colombo, TOWNS.Dehiwala, [6.81, 79.875], TOWNS.Moratuwa, [6.74, 79.895], TOWNS.Panadura, TOWNS.Wadduwa, [6.62, 79.945], TOWNS.Kalutara, [6.55, 79.98]], true); // Galle Road
  road([TOWNS.Colombo, [6.9, 79.875], [6.875, 79.9], TOWNS.Maharagama, [6.83, 79.935], TOWNS.Kesbewa, TOWNS.Polgasowita, TOWNS.Kahathuduwa, TOWNS.Gonapola, [6.735, 80.045], TOWNS.Horana], true); // Horana Road
  road([TOWNS.Panadura, [6.712, 79.95], TOWNS.Bandaragama, [6.715, 80.03], TOWNS.Horana], true);
  road([TOWNS.Horana, TOWNS.Moragahahena, [6.74, 80.13], TOWNS.Ingiriya], true);
  road([TOWNS.Horana, [6.69, 80.08], [6.62, 80.09], [6.58, 80.06], TOWNS.Kalutara], false);
  road([TOWNS.Horana, [6.69, 80.12], TOWNS.Bulathsinhala], false);
  road([TOWNS.Maharagama, [6.845, 80.0], TOWNS.Meegoda, TOWNS.Padukka], false);
  road([TOWNS.Padukka, [6.8, 80.08], TOWNS.Thalagala], false);
  road([TOWNS.Bandaragama, TOWNS.Millaniya, [6.64, 80.04], TOWNS.Dodangoda], false);
  road([TOWNS.Piliyandala, TOWNS.Moratuwa], false);
  road([TOWNS.Kesbewa, [6.75, 79.96], TOWNS.Bandaragama], false);
  // the expressway: a double line with ticks
  const ex = roughen([[6.86, 79.968], TOWNS.Kottawa, [6.8, 79.985], [6.78, 79.996], [6.74, 80.002], [6.7, 80.006], [6.64, 80.02], TOWNS.Dodangoda, [6.55, 80.04]].map(P), R, 2, 0.05);
  push(`<path d="${smooth(ex)}" fill="none" stroke="${INK}" stroke-width="5.6"/><path d="${smooth(ex)}" fill="none" stroke="${PAPER}" stroke-width="3.4"/><path d="${smooth(ex)}" fill="none" stroke="${INK}" stroke-width=".7"/>`);
  // the coastal railway: a line with sleepers
  const rail = roughen([TOWNS.Colombo, [6.88, 79.86], [6.83, 79.869], [6.775, 79.884], [6.72, 79.9], [6.67, 79.922], [6.62, 79.943], [6.585, 79.962], [6.55, 79.975]].map(([a, b]) => P([a, b + 0.004])), R, 2, 0.05);
  push(`<path d="${smooth(rail)}" fill="none" stroke="${INK}" stroke-width="1.1"/>`);
  let sleepers = ""; along(rail, 6).forEach(([x, y, a]) => { const c = Math.cos(a + Math.PI / 2) * 2.6, s = Math.sin(a + Math.PI / 2) * 2.6; sleepers += `M${f(x - c)} ${f(y - s)}L${f(x + c)} ${f(y + s)}`; });
  push(`<path d="${sleepers}" stroke="${INK}" stroke-width=".8"/>`);

  /* ---------------- towns, villages and temples ---------------- */
  for (const [name, ll] of Object.entries(TOWNS)) {
    const [x, y] = P(ll), big = name === "Colombo" ? 26 : ["Horana", "Panadura", "Kalutara", "Moratuwa", "Maharagama"].includes(name) ? 12 : 6;
    const hs = [];
    for (let i = 0; i < big; i++) hs.push([x + R.gauss() * (6 + big * 0.9), y + R.gauss() * (5 + big * 0.7)]);
    hs.filter(onLand).sort((a, b) => a[1] - b[1]).forEach(([hx, hy]) => push(house(hx, hy, R.range(3.2, 5), R)));
  }
  for (let i = 0; i < 420; i++) { // scattered farmsteads
    const p = [R.range(400, W - 40), R.range(30, H - 30)];
    if (!onLand(p) || coastDist(p) < 20 || nearWater(p, 6) || R.chance(0.5)) continue;
    push(house(p[0], p[1], R.range(2.4, 3.4), R));
  }
  for (const ll of [[6.758, 80.05], [6.72, 80.07], [6.79, 79.95], [6.6, 79.97], [6.86, 80.07], [6.69, 80.0], [6.745, 80.14], [6.83, 79.9]]) push(stupa(...P(ll), ll === 0 ? 1.4 : 1));

  /* ---------------- the venue ---------------- */
  push(venue(vx, vy));

  push(`<rect width="${W}" height="${H}" fill="url(#edge)"/>`);

  /* ---------------- lettering ---------------- */
  const label = (txt, x, y, cls, anchor = "middle", rot = 0) =>
    push(`<text x="${f(x)}" y="${f(y)}" class="${cls}" text-anchor="${anchor}"${rot ? ` transform="rotate(${rot} ${f(x)} ${f(y)})"` : ""}>${txt}</text>`);
  for (const [name, ll] of Object.entries(TOWNS)) {
    const [x, y] = P(ll);
    const right = ["Kalutara", "Wadduwa", "Panadura", "Moratuwa", "Dehiwala", "Colombo"].includes(name);
    const cls = name === "Colombo" ? "t-city" : ["Horana", "Panadura", "Kalutara", "Moratuwa", "Maharagama"].includes(name) ? "t-town" : "t-vill";
    if (name === "Thalagala" || name === "Gonapola") continue;
    label(name, x + (right ? 14 : 0), y + (right ? 4 : -12), cls, right ? "start" : "middle");
  }
  label("Gonapola", P(TOWNS.Gonapola)[0] - 6, P(TOWNS.Gonapola)[1] + 22, "t-key");
  label("Thalagala", P(TOWNS.Thalagala)[0] - 18, P(TOWNS.Thalagala)[1] - 14, "t-key", "end");
  label("Sawingir Hills", vx + 4, vy - 46, "t-venue");
  label("here the wedding feast", vx + 4, vy + 50, "t-note");
  label("THE GREAT SEA", 150, 420, "t-sea");
  label("Indian Ocean", 150, 446, "t-sea2");
  label("Kalu Ganga", 860, 728, "t-river", "middle", -6);
  label("Bolgoda Lake", P([6.81, 79.918])[0] - 16, P([6.81, 79.918])[1] - 46, "t-river", "middle");
  label("The Rubber Lands", 880, 668, "t-region", "middle");
  label("Paddy Fields", 590, 520, "t-region", "middle", -4);
  label("The Eastern Hills", 1090, 470, "t-region", "middle", -90);
  label("Southern Expressway", P([6.66, 80.014])[0] + 12, P([6.66, 80.014])[1], "t-road", "start", -78);
  label("Galle Road", P([6.645, 79.932])[0] + 14, P([6.645, 79.932])[1] + 6, "t-road", "start", -64);
  label("Horana Road", P([6.79, 79.955])[0] + 6, P([6.79, 79.955])[1] + 16, "t-road", "start", 22);

  return out.join("\n");
}

/* ---------------- glyphs ---------------- */
function ship(x, y, s, far) {
  const k = (n) => f(n * s);
  return `<g transform="translate(${f(x)} ${f(y)})" fill="none" stroke="${INK}" stroke-width="${f(1 * s + 0.2)}" stroke-linejoin="round">
    <path d="M${k(-46)} ${k(0)}C${k(-30)} ${k(16)} ${k(30)} ${k(16)} ${k(52)} ${k(-2)}L${k(40)} ${k(-4)}L${k(-40)} ${k(-4)}Z" fill="${PAPER}"/>
    <path d="M${k(-38)} ${k(3)}H${k(44)}M${k(-34)} ${k(7)}H${k(40)}" stroke-width="${f(0.5 * s)}"/>
    ${[-22, 0, 22].map((m, i) => `<path d="M${k(m)} ${k(-4)}V${k(-58 + i * 6 - (i === 1 ? 10 : 0))}"/>
      <path d="M${k(m - 15)} ${k(-50 + i * 6)}Q${k(m)} ${k(-44 + i * 6)} ${k(m + 15)} ${k(-50 + i * 6)}V${k(-30 + i * 6)}Q${k(m)} ${k(-22 + i * 6)} ${k(m - 15)} ${k(-30 + i * 6)}Z" fill="${PAPER}"/>
      <path d="M${k(m - 13)} ${k(-27 + i * 6)}Q${k(m)} ${k(-20 + i * 6)} ${k(m + 13)} ${k(-27 + i * 6)}V${k(-12)}Q${k(m)} ${k(-6)} ${k(m - 13)} ${k(-12)}Z" fill="${PAPER}"/>
      <path d="M${k(m)} ${k(-58 + i * 6 - (i === 1 ? 10 : 0))}l${k(10)} ${k(3)}l${k(-10)} ${k(3)}" fill="${RED}" stroke-width="${f(0.5 * s)}"/>`).join("")}
    <path d="M${k(-46)} ${k(-4)}L${k(-22)} ${k(-56)}L${k(0)} ${k(-66)}L${k(22)} ${k(-50)}L${k(52)} ${k(-4)}M${k(52)} ${k(-2)}L${k(70)} ${k(-14)}" stroke-width="${f(0.4 * s)}"/>
    ${far ? "" : `<path d="M${k(-60)} ${k(10)}q8 -3 16 0t16 0M${k(48)} ${k(10)}q8 -3 16 0t16 0" stroke-width="${f(0.6 * s)}"/>`}
  </g>`;
}
function serpent(x, y) {
  return `<g transform="translate(${x} ${y})" fill="${PAPER}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round">
    ${[0, 34, 64].map((dx, i) => `<path d="M${dx} 0c4 -${16 - i * 3} 22 -${16 - i * 3} 26 0" />`).join("")}
    <path d="M90 0c2 -18 10 -30 22 -30c8 0 12 6 10 10c-3 4 -10 2 -12 6c-2 6 -6 10 -8 14" />
    <circle cx="114" cy="-26" r="1.4" fill="${INK}"/>
    <path d="M-10 0c-6 -4 -12 -2 -16 -8c4 2 8 0 12 2" />
    <path d="M-30 6q14 -4 28 0t28 0t28 0t28 0t28 0" fill="none" stroke-width=".7"/>
    <path d="M3 -8l3 -5l3 5M37 -6l3 -5l3 5M67 -4l3 -4l3 4" stroke-width=".8"/>
  </g>`;
}
function lighthouse(x, y) {
  return `<g transform="translate(${f(x)} ${f(y)})" stroke="${INK}" stroke-width=".9" fill="${PAPER}">
    <path d="M-4 0L-2.6 -22H2.6L4 0Z"/><path d="M-3.4 -8H3.4M-2.9 -15H2.9" />
    <rect x="-3.2" y="-27" width="6.4" height="5"/><path d="M-3.6 -27L0 -31L3.6 -27Z" fill="${INK}"/>
    <path d="M4 -24.5l14 -5v10ZM-4 -24.5l-14 -5v10Z" fill="#e9c46a" stroke="none" opacity=".55"/></g>`;
}
function palm(x, y, h, R) {
  const lean = R.range(-3, 3), tx = x + lean, ty = y - h;
  let d = `M${f(x)} ${f(y)}Q${f(x + lean * 0.2)} ${f(y - h * 0.6)} ${f(tx)} ${f(ty)}`;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.55 + R.range(-0.1, 0.1), l = h * R.range(0.45, 0.6);
    const ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * 0.6 + l * 0.35;
    d += `M${f(tx)} ${f(ty)}Q${f(tx + Math.cos(a) * l * 0.6)} ${f(ty + Math.sin(a) * l * 0.6 - 2)} ${f(ex)} ${f(ey)}`;
  }
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width=".75" stroke-linecap="round"/><circle cx="${f(tx)}" cy="${f(ty + 0.8)}" r=".9" fill="${INK}"/>`;
}
function hill(x, y, w, R) {
  const h = w * R.range(0.45, 0.7);
  let hatch = "";
  for (let i = 1; i < 6; i++) { const t = 0.2 + i * 0.13; hatch += `M${f(x + w * t * 0.9)} ${f(y - h * (1 - t * t) * 0.92)}l${f(w * 0.05)} ${f(h * 0.32)}`; }
  return `<path d="M${f(x - w)} ${f(y)}C${f(x - w * 0.6)} ${f(y - h * 1.05)} ${f(x + w * 0.5)} ${f(y - h * 1.1)} ${f(x + w)} ${f(y)}" fill="${PAPER}" stroke="${INK}" stroke-width="1.1"/><path d="${hatch}" stroke="${INK}" stroke-width=".7"/>`;
}
function peak(x, y, h, R) {
  const w = h * R.range(0.55, 0.8), sx = x + R.range(-4, 4);
  let hatch = "";
  for (let i = 1; i < 9; i++) { const t = i / 9; hatch += `M${f(sx + w * t * 0.95)} ${f(y - h + h * t)}l${f(-w * 0.12)} ${f(h * 0.22)}`; }
  return `<path d="M${f(x - w)} ${f(y)}L${f(sx - w * 0.15)} ${f(y - h * 0.8)}L${f(sx)} ${f(y - h)}L${f(sx + w * 0.3)} ${f(y - h * 0.7)}L${f(x + w)} ${f(y)}" fill="${PAPER}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/><path d="M${f(sx)} ${f(y - h)}L${f(sx + 2)} ${f(y - h * 0.55)}L${f(sx - 3)} ${f(y - h * 0.3)}" stroke="${INK}" stroke-width=".7" fill="none"/><path d="${hatch}" stroke="${INK}" stroke-width=".6"/>`;
}
function house(x, y, s, R) {
  const roof = R.chance(0.7);
  return `<path d="M${f(x - s)} ${f(y)}V${f(y - s * 1.1)}${roof ? `L${f(x)} ${f(y - s * 1.9)}` : `H${f(x)}`}L${f(x + s)} ${f(y - s * 1.1)}V${f(y)}Z" fill="${PAPER}" stroke="${INK}" stroke-width=".7" stroke-linejoin="round"/><path d="M${f(x - s * 0.25)} ${f(y)}v${f(-s * 0.6)}" stroke="${INK}" stroke-width=".6"/>`;
}
function stupa(x, y) {
  return `<g transform="translate(${f(x)} ${f(y)})" fill="${PAPER}" stroke="${INK}" stroke-width=".8"><path d="M-8 0H8V-2H-8Z"/><path d="M-6.5 -2A6.5 6.5 0 0 1 6.5 -2Z"/><rect x="-1.8" y="-11" width="3.6" height="2.6"/><path d="M-1.2 -11L0 -19L1.2 -11Z" fill="${INK}"/><circle cy="-19.6" r=".9" fill="#c9a24a"/></g>`;
}
function venue(x, y) {
  return `<g transform="translate(${f(x)} ${f(y)})">
    <circle r="34" fill="none" stroke="${RED}" stroke-width="1" stroke-dasharray="2 3" opacity=".8"/>
    <path d="M-30 6C-24 -22 24 -24 30 6Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M-22 -4c6 -4 10 -2 14 -6M8 -10c6 2 10 -2 16 2" stroke="${INK}" stroke-width=".6" fill="none"/>
    <circle cy="-1" r="6.8" fill="#3d6b2c" stroke="${INK}" stroke-width="1.2"/><circle cx="1.6" cy="-1" r="1.1" fill="#d4a940"/>
    <path d="M-6.8 -1h13.6" stroke="#22401a" stroke-width=".5"/>
    <circle cx="-14" cy="-6" r="2.6" fill="#f6e3a8" stroke="${INK}" stroke-width=".7"/><circle cx="14" cy="-7" r="2.6" fill="#f6e3a8" stroke="${INK}" stroke-width=".7"/>
    <path d="M0 -20V-38" stroke="${INK}" stroke-width="1"/><path d="M0 -38l12 3.5l-12 3.5Z" fill="${RED}" stroke="${INK}" stroke-width=".6"/>
    <path d="M-18 -18q2 -6 0 -10q-2 -4 1 -8M17 -19q-2 -6 1 -10" stroke="${INK2}" stroke-width=".6" fill="none" opacity=".7"/>
    <path d="M0 -64l3.5 7.5 8.2 .9 -6.1 5.6 1.7 8 -7.3 -4.2 -7.3 4.2 1.7 -8 -6.1 -5.6 8.2 -.9Z" fill="#c9952e" stroke="#6b4a12" stroke-width=".8"/>
  </g>`;
}

/* ---------------- frame: border, compass, cartouche, scale ---------------- */
export function frame(runeBand) {
  const R = rng(77);
  let ticks = "";
  for (let x = 46; x < W - 46; x += 6) { const l = (x - 46) % 60 === 0 ? 9 : (x - 46) % 30 === 0 ? 6 : 3; ticks += `M${x} 46v${l}M${x} ${H - 46}v-${l}`; }
  for (let y = 46; y < H - 46; y += 6) { const l = (y - 46) % 60 === 0 ? 9 : (y - 46) % 30 === 0 ? 6 : 3; ticks += `M46 ${y}h${l}M${W - 46} ${y}h-${l}`; }
  let compassTicks = "";
  for (let i = 0; i < 360; i += 2) { const a = (i * Math.PI) / 180, r0 = i % 10 === 0 ? 50 : 54; compassTicks += `M${f(Math.cos(a) * r0)} ${f(Math.sin(a) * r0)}L${f(Math.cos(a) * 58)} ${f(Math.sin(a) * 58)}`; }
  let rays = "";
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, l = i % 8 === 0 ? 74 : i % 4 === 0 ? 52 : i % 2 === 0 ? 40 : 30, w = i % 8 === 0 ? 8 : i % 4 === 0 ? 6 : 3.5;
    const px = Math.cos(a + Math.PI / 2) * w, py = Math.sin(a + Math.PI / 2) * w;
    rays += `<path d="M0 0L${f(px)} ${f(py)}L${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}Z" fill="${INK}"/><path d="M0 0L${f(-px)} ${f(-py)}L${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}Z" fill="${PAPER}" stroke="${INK}" stroke-width=".7"/>`; }
  const band = runeBand.repeat(12);
  const cut = (n) => band.slice(0, n);
  return `
  <rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="none" stroke="${INK}" stroke-width="3"/>
  <rect x="17" y="17" width="${W - 34}" height="${H - 34}" fill="none" stroke="${INK}" stroke-width="1"/>
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="${INK}" stroke-width="1"/>
  <rect x="46" y="46" width="${W - 92}" height="${H - 92}" fill="none" stroke="${INK}" stroke-width="2.2"/>
  <path d="${ticks}" stroke="${INK}" stroke-width=".7"/>
  <g class="m-rune" fill="${INK}">
    <text x="${W / 2}" y="34" text-anchor="middle">${cut(118)}</text>
    <text x="${W / 2}" y="${H - 22}" text-anchor="middle">${cut(118)}</text>
    <text transform="translate(34 ${H / 2}) rotate(-90)" text-anchor="middle">${cut(86)}</text>
    <text transform="translate(${W - 34} ${H / 2}) rotate(90)" text-anchor="middle">${cut(86)}</text>
  </g>
  ${[[28, 28], [W - 28, 28], [28, H - 28], [W - 28, H - 28]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-12" y="-12" width="24" height="24" fill="${PAPER}" stroke="${INK}" stroke-width="1.4"/><path d="M-8 -8L8 8M8 -8L-8 8M0 -10V10M-10 0H10" stroke="${INK}" stroke-width=".8"/><circle r="4" fill="${PAPER}" stroke="${INK}"/><circle r="1.4" fill="${RED}"/></g>`).join("")}

  <g transform="translate(150 260)">
    <circle r="62" fill="${PAPER}" fill-opacity=".85" stroke="${INK}" stroke-width="1.4"/><circle r="58" fill="none" stroke="${INK}" stroke-width=".6"/>
    <path d="${compassTicks}" stroke="${INK}" stroke-width=".55"/><circle r="48" fill="none" stroke="${INK}" stroke-width=".9"/><circle r="22" fill="none" stroke="${INK}" stroke-width=".6"/>
    ${rays}
    <circle r="5" fill="${PAPER}" stroke="${INK}"/><circle r="2" fill="${RED}"/>
    <path d="M0 -76c-6 -4 -10 -12 -4 -18c2 4 4 4 4 10c0 -6 2 -6 4 -10c6 6 2 14 -4 18Z" fill="${RED}" stroke="${INK}" stroke-width=".7"/>
    <text y="-98" text-anchor="middle" class="m-cn">N</text><text y="96" text-anchor="middle" class="m-cn">S</text>
    <text x="90" y="6" text-anchor="middle" class="m-cn">E</text><text x="-90" y="6" text-anchor="middle" class="m-cn">W</text>
  </g>

  <g transform="translate(${W - 300} ${H - 150})">
    <path d="M-30 0C-30 -40 30 -52 220 -52C252 -52 256 -40 256 0C256 40 252 52 220 52C30 52 -30 40 -30 0Z" fill="${PAPER}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M-22 0C-22 -34 34 -45 218 -45C246 -45 248 -34 248 0C248 34 246 45 218 45C34 45 -22 34 -22 0Z" fill="none" stroke="${INK}" stroke-width=".7"/>
    <path d="M-30 0c-22 -6 -30 -20 -20 -32c4 12 12 12 20 8M256 0c22 -6 30 -20 20 -32c-4 12 -12 12 -20 8M-30 0c-22 6 -30 20 -20 32c4 -12 12 -12 20 -8M256 0c22 6 30 20 20 32c-4 -12 -12 -12 -20 -8" fill="none" stroke="${INK}" stroke-width=".9"/>
    <text x="113" y="-14" text-anchor="middle" class="m-title">The Road to</text>
    <text x="113" y="16" text-anchor="middle" class="m-title2">Sawingir Hills</text>
    <text x="113" y="36" text-anchor="middle" class="m-sub">drawn for the wedding of Sahan &amp; Rachani</text>
  </g>

  <g transform="translate(${W - 316} ${H - 74})">
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${i * 24}" y="0" width="24" height="5" fill="${i % 2 ? PAPER : INK}" stroke="${INK}" stroke-width=".7"/>`).join("")}
    <text x="0" y="-5" class="m-scale" text-anchor="middle">0</text><text x="120" y="-5" class="m-scale" text-anchor="middle">5 miles</text>
    <text x="60" y="18" class="m-note" text-anchor="middle">distances are a hobbit's guess</text>
  </g>`;
}

export const MAP_STYLE = `
  .t-city{font:700 22px 'IM Fell English SC',serif;fill:${INK};letter-spacing:2px}
  .t-town{font:400 17px 'IM Fell English',serif;fill:${INK}}
  .t-vill{font:italic 400 13.5px 'IM Fell English',serif;fill:${INK2}}
  .t-key{font:italic 400 19px 'IM Fell English',serif;fill:${RED};font-weight:600}
  .t-venue{font:700 25px 'Cinzel Decorative',serif;fill:${RED};letter-spacing:1px}
  .t-note{font:italic 400 16px 'IM Fell English',serif;fill:${RED}}
  .t-sea{font:600 26px 'Cinzel',serif;fill:${INK};letter-spacing:9px}
  .t-sea2{font:italic 400 18px 'IM Fell English',serif;fill:${INK2};letter-spacing:2px}
  .t-river{font:italic 400 16px 'IM Fell English',serif;fill:#2d4a63;letter-spacing:1px}
  .t-region{font:400 17px 'IM Fell English SC',serif;fill:${INK2};letter-spacing:5px}
  .t-road{font:italic 400 12.5px 'IM Fell English',serif;fill:${INK2};letter-spacing:.5px}
  text{paint-order:stroke;stroke:${PAPER};stroke-width:4px;stroke-linejoin:round}
  .m-rune text,.m-rune{font:400 13px 'Noto Sans Runic',sans-serif;letter-spacing:3px;stroke:none}
  .m-cn{font:700 18px 'Cinzel',serif;fill:${INK}}
  .m-title{font:italic 400 20px 'IM Fell English',serif;fill:${INK}}
  .m-title2{font:700 27px 'Cinzel Decorative',serif;fill:${RED}}
  .m-sub{font:italic 400 13px 'IM Fell English',serif;fill:${INK2}}
  .m-scale{font:400 12px 'IM Fell English',serif;fill:${INK}}
  .m-note{font:italic 400 11px 'IM Fell English',serif;fill:${INK2}}`;

export const MAP_DEFS = `
  <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="5" seed="8"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .4  0 0 0 0 .18  0 0 0 .9 -.25"/></filter>
  <radialGradient id="stain"><stop offset="0" stop-color="#a87a3c" stop-opacity=".35"/><stop offset=".7" stop-color="#a87a3c" stop-opacity=".22"/><stop offset="1" stop-color="#8a5a24" stop-opacity="0"/></radialGradient>
  <radialGradient id="edge" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#6b4a1e" stop-opacity="0"/><stop offset="1" stop-color="#6b4a1e" stop-opacity=".55"/></radialGradient>
  <filter id="b1"><feGaussianBlur stdDeviation="1"/></filter><filter id="b6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>`;

export const routePath = () => smooth(ROUTE);
