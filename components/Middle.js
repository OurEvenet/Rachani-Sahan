"use client";
// Middle-earth flavoured pieces: the round door you open to enter, a gold ring
// carrying the couple's names in runes, a hand-drawn map, and fireflies.
import { useEffect, useRef, useState } from "react";
import cfg from "@/data/invitation.json";

/* ---------- The round door ---------- */
export function Door() {
  const [state, setState] = useState("closed"); // closed -> opening -> gone
  const btn = useRef(null);

  useEffect(() => {
    if (state === "closed") { document.documentElement.classList.add("lock"); btn.current?.focus({ preventScroll: true }); }
    else if (state === "gone") document.documentElement.classList.remove("lock");
  }, [state]);

  function open() {
    if (state !== "closed") return;
    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setState("opening");
    document.documentElement.classList.remove("lock");
    setTimeout(() => setState("gone"), quick ? 300 : 2300);
  }
  if (state === "gone") return null;

  return (
    <div className={`door-intro ${state}`}>
      <div className="door-sky" aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 55}%`, animationDelay: `${(i % 7) * 0.6}s` }} />
        ))}
      </div>
      <p className="door-hello">Mae govannen</p>
      <p className="door-sub">You are invited to the wedding of<br /><b>{cfg.couple.first} &amp; {cfg.couple.second}</b></p>

      <button ref={btn} type="button" className="door-btn" onClick={open} aria-label="Open the door to the invitation">
        <span className="door-light" aria-hidden="true" />
        <svg className="door-frame" viewBox="0 0 300 300" aria-hidden="true">
          <defs>
            <radialGradient id="stone" cx=".5" cy=".45" r=".6"><stop offset=".7" stopColor="#7b6a4c" /><stop offset="1" stopColor="#4a3e2a" /></radialGradient>
          </defs>
          <circle cx="150" cy="150" r="146" fill="url(#stone)" />
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return <line key={i} x1={150 + Math.cos(a) * 126} y1={150 + Math.sin(a) * 126} x2={150 + Math.cos(a) * 146} y2={150 + Math.sin(a) * 146} stroke="#3a3020" strokeWidth="2.5" />;
          })}
        </svg>
        <svg className="door-leaf" viewBox="0 0 252 252" aria-hidden="true">
          <defs>
            <radialGradient id="paint" cx=".42" cy=".38" r=".75"><stop offset="0" stopColor="#4f8a3a" /><stop offset=".7" stopColor="#2f5e26" /><stop offset="1" stopColor="#1f4219" /></radialGradient>
            <radialGradient id="brass" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fff0b8" /><stop offset=".35" stopColor="#e2b850" /><stop offset="1" stopColor="#7a5414" /></radialGradient>
            <clipPath id="round"><circle cx="126" cy="126" r="124" /></clipPath>
          </defs>
          <circle cx="126" cy="126" r="124" fill="url(#paint)" />
          <g clipPath="url(#round)" stroke="#17330f" strokeWidth="2" opacity=".75">
            {Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 28 + 14} y1="0" x2={i * 28 + 14} y2="252" />)}
          </g>
          <circle cx="126" cy="126" r="118" fill="none" stroke="#17330f" strokeWidth="3" opacity=".6" />
          {[40, 212].map((y) => <rect key={y} x="10" y={y - 5} width="232" height="10" rx="2" fill="#1d3a15" opacity=".55" />)}
          {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <circle key={i} cx={126 + Math.cos(a) * 108} cy={126 + Math.sin(a) * 108} r="3" fill="#c9a24a" />; })}
          <circle cx="126" cy="126" r="15" fill="url(#brass)" stroke="#5c3f10" strokeWidth="1.5" />
          <circle cx="121" cy="121" r="4" fill="#fff6d0" opacity=".7" />
        </svg>
      </button>
      <p className="door-hint" aria-hidden="true">Tap the door to enter</p>
    </div>
  );
}

/* ---------- The ring ---------- */
// The couple's names in Anglo-Saxon runes, the alphabet used on the old maps.
const RUNE = { A: "ᚪ", B: "ᛒ", C: "ᚳ", D: "ᛞ", E: "ᛖ", F: "ᚠ", G: "ᚷ", H: "ᚻ", I: "ᛁ", J: "ᛄ", K: "ᚳ", L: "ᛚ", M: "ᛗ", N: "ᚾ", O: "ᚩ", P: "ᛈ", Q: "ᚳ", R: "ᚱ", S: "ᛋ", T: "ᛏ", U: "ᚢ", V: "ᚠ", W: "ᚹ", X: "ᛉ", Y: "ᚣ", Z: "ᛉ" };
export const runes = (s) => s.toUpperCase().replace(/[A-Z]/g, (c) => RUNE[c]).replace(/[^ᚠ-ᛪ]+/g, " ᛫ ");

export function Ring() {
  const band = runes(`${cfg.couple.first} and ${cfg.couple.second} `).repeat(2);
  return (
    <div className="ring" aria-hidden="true">
      <svg viewBox="0 0 240 240">
        <defs>
          <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff1b8" /><stop offset=".3" stopColor="#e0b64e" /><stop offset=".55" stopColor="#8f6418" />
            <stop offset=".75" stopColor="#f0cf72" /><stop offset="1" stopColor="#a9781f" />
          </linearGradient>
          <filter id="fire" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <path id="band" d="M120 34a86 86 0 1 1 -0.01 0" />
        </defs>
        <circle className="ring-halo" cx="120" cy="120" r="104" />
        <circle cx="120" cy="120" r="86" fill="none" stroke="url(#gold)" strokeWidth="24" />
        <circle cx="120" cy="120" r="97" fill="none" stroke="#fff3c4" strokeOpacity=".55" strokeWidth="1.2" />
        <circle cx="120" cy="120" r="75" fill="none" stroke="#5e420e" strokeOpacity=".6" strokeWidth="1.2" />
        <g className="ring-spin">
          <text className="ring-runes" filter="url(#fire)" dy="5">
            <textPath href="#band" textLength="536" lengthAdjust="spacing">{band}</textPath>
          </text>
        </g>
        <ellipse className="ring-glint" cx="78" cy="62" rx="16" ry="5" transform="rotate(-38 78 62)" />
      </svg>
    </div>
  );
}

/* ---------- The map to the feast ---------- */
function peaks() {
  let d = "", h = "";
  const P = [[34, 132, 30], [66, 112, 40], [104, 124, 34], [140, 104, 44], [182, 120, 36], [214, 136, 26]];
  P.forEach(([x, top, w]) => {
    const base = 160;
    d += `M${x - w} ${base}L${x} ${top}L${x + w} ${base}`;
    for (let i = 1; i < 5; i++) { const t = i / 5; h += `M${x + w * t * 0.9} ${top + (base - top) * t}l${-6} ${10}`; }
  });
  return { d, h };
}
function trees() {
  let d = "";
  const T = [[60, 270], [78, 262], [96, 276], [52, 296], [74, 300], [96, 304], [118, 288], [40, 318], [64, 326], [88, 330], [112, 318], [134, 306], [140, 330], [120, 344], [70, 350], [96, 356]];
  T.forEach(([x, y]) => { d += `M${x} ${y}v10M${x - 6} ${y + 2}L${x} ${y - 12}L${x + 6} ${y + 2}Z`; });
  return d;
}
const PK = peaks(), TR = trees();
const ROAD = "M60 424C90 396 150 400 190 372C240 338 236 300 280 280C330 258 360 300 410 272C450 250 440 214 478 194";

export function MapArt() {
  return (
    <svg className="map" viewBox="0 0 600 460" role="img" aria-label={`Illustrated map: the road from ${cfg.venue.address.split(",").pop().trim()} to ${cfg.venue.name}`}>
      <defs>
        <mask id="drawRoad"><path className="road-draw" d={ROAD} fill="none" stroke="#fff" strokeWidth="8" /></mask>
      </defs>
      <rect x="8" y="8" width="584" height="444" fill="none" stroke="currentColor" strokeWidth="2" />
      <rect x="16" y="16" width="568" height="428" fill="none" stroke="currentColor" strokeWidth=".8" />
      {/* mountains, forest, river, hills */}
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d={PK.d} /><path d={PK.h} strokeWidth=".9" /></g>
      <path d={TR} fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
      <g fill="none" stroke="currentColor" strokeWidth="1.3">
        <path d="M300 16C290 80 342 118 322 180S262 262 300 330S372 400 400 444" />
        <path d="M310 16C300 80 352 118 332 180S272 262 310 330S382 400 410 444" />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M430 210C450 170 500 160 530 190" /><path d="M470 214C490 186 530 184 556 208" /><path d="M300 300C320 280 350 280 366 300" />
      </g>
      {/* the road, drawn in as it comes into view */}
      <path d={ROAD} fill="none" stroke="#8a2c1a" strokeWidth="2.6" strokeDasharray="7 7" strokeLinecap="round" mask="url(#drawRoad)" />
      {/* the destination: a hill with a round door */}
      <g className="map-home">
        <path d="M452 196C460 166 506 162 516 196Z" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="484" cy="188" r="7" fill="#2f5e26" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="484" cy="188" r="1.4" fill="#d9b45a" />
        <path className="map-star" d="M484 140l4 9 10 1-8 6 3 10-9-5-9 5 3-10-8-6 10-1Z" fill="#b8862a" stroke="#6b4a12" strokeWidth=".8" />
      </g>
      {/* compass */}
      <g transform="translate(528 388)" fill="none" stroke="currentColor" strokeWidth="1.1">
        <circle r="30" /><circle r="22" strokeWidth=".6" />
        <path d="M0-40L6-6L40 0L6 6L0 40L-6 6L-40 0L-6-6Z" fill="currentColor" fillOpacity=".12" />
        <path d="M0-40L6-6L0 0Z" fill="currentColor" />
        <text y="-45" textAnchor="middle" fill="currentColor" stroke="none" className="map-n">N</text>
      </g>
      {/* labels */}
      <g fill="currentColor" className="map-label">
        <text x="128" y="64" textAnchor="middle" className="map-big">The Misty Hills</text>
        <text x="92" y="438">{cfg.venue.address.split(",").pop().trim()}</text>
        <text x="200" y="300" textAnchor="middle">{cfg.venue.address.split(",")[0].trim()}</text>
        <text x="570" y="122" textAnchor="end" className="map-big">{cfg.venue.name}</text>
        <text x="484" y="232" textAnchor="middle" className="map-small">here be the feast</text>
      </g>
    </svg>
  );
}

/* ---------- Fireflies over the card ---------- */
export function Fireflies({ count = 16 }) {
  return (
    <div className="fireflies" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i key={i} style={{
          left: `${(i * 53 + 11) % 92 + 4}%`, top: `${(i * 31 + 17) % 80 + 10}%`,
          animationDuration: `${7 + (i % 5) * 1.7}s, ${2.2 + (i % 4) * 0.9}s`, animationDelay: `-${i * 0.9}s, -${i * 0.4}s`
        }} />
      ))}
    </div>
  );
}
