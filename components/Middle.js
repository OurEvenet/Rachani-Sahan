"use client";
// Middle-earth flavoured pieces: the round door you open to enter, a gold ring
// carrying the couple's names in runes, the map to the feast, and fireflies.
import { useEffect, useRef, useState } from "react";
import cfg from "@/data/invitation.json";
import route from "./mapRoute.json";
import { art } from "@/lib/art";

/* ---------- The round door ---------- */
// A painted round door in a hillside at dusk. Tapping it swings the view in
// through the doorway, into warm lamplight, and on to the invitation.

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
    setTimeout(() => setState("gone"), quick ? 300 : 2600);
  }
  if (state === "gone") return null;

  return (
    <div className={`door-intro ${state}`}>
      <div className="door-view" aria-hidden="true">
        <img className="door-img" src={art("door.webp")} alt="" width="1080" height="1920" fetchPriority="high" decoding="async" />
        <span className="door-glow" />
        <span className="door-lamp l" /><span className="door-lamp r" />
        <span className="door-flies">
          {Array.from({ length: 22 }, (_, i) => (
            <i key={i} style={{
              left: `${(i * 41 + 7) % 94 + 3}%`, top: `${(i * 29 + 13) % 70 + 22}%`,
              animationDuration: `${8 + (i % 5) * 1.6}s, ${2 + (i % 4) * 0.8}s`, animationDelay: `-${i * 0.7}s, -${i * 0.3}s`
            }} />
          ))}
        </span>
      </div>
      <span className="door-shade" aria-hidden="true" />
      <div className="door-top">
        <p className="door-hello">Mae govannen</p>
        <p className="door-sub">You are invited to the wedding of<br /><b>{cfg.couple.first} &amp; {cfg.couple.second}</b></p>
      </div>
      <button ref={btn} type="button" className="door-btn" onClick={open} aria-label="Open the door to the invitation">
        <span className="door-ring" aria-hidden="true" />
      </button>
      <p className="door-hint" aria-hidden="true">Tap the door to enter</p>
      <span className="door-light" aria-hidden="true" />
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
// A hand-inked map of the real road from Colombo to the hills, with the route
// drawn in as it scrolls into view. Tap it to open the full-size map.
export function MapView() {
  const [big, setBig] = useState(false);
  const pane = useRef(null);
  const [vx, vy] = route.venue;

  useEffect(() => {
    if (!big) return;
    const el = pane.current, img = el.querySelector("img");
    const centre = () => { el.scrollLeft = (vx / route.w) * img.offsetWidth - el.clientWidth / 2; el.scrollTop = (vy / route.h) * img.offsetHeight - el.clientHeight / 2; };
    img.complete ? centre() : img.addEventListener("load", centre, { once: true });
    const esc = (e) => e.key === "Escape" && setBig(false);
    document.documentElement.classList.add("lock");
    addEventListener("keydown", esc);
    return () => { removeEventListener("keydown", esc); document.documentElement.classList.remove("lock"); };
  }, [big, vx, vy]);

  return (
    <>
      <button type="button" className="map" onClick={() => setBig(true)} aria-label="Open the full-size map of the road to the venue">
        <img src={art("map.webp")} alt="" width="1800" height="1380" loading="lazy" decoding="async" />
        <svg className="map-over" viewBox={`0 0 ${route.w} ${route.h}`} aria-hidden="true">
          <path d={route.d} className="road-glow" />
          <path d={route.d} className="road-draw" pathLength="1" />
          <g transform={`translate(${vx} ${vy})`}>
            <circle r="16" className="map-pulse" />
            <circle r="16" className="map-pulse p2" />
            <path className="map-pin" d="M0 0C-4-8-12-14-12-22a12 12 0 0124 0C12-14 4-8 0 0Z" />
            <circle cy="-22" r="4.5" fill="#f6e7bf" />
          </g>
        </svg>
        <span className="map-zoom" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5" /></svg>
          Tap to explore
        </span>
      </button>
      {big && (
        <div className="map-full" role="dialog" aria-modal="true" aria-label="Full-size map">
          <div className="map-pane" ref={pane}>
            <img src={art("map-full.webp")} alt="Hand-drawn map of the road from Colombo through Horana and Gonapola to Sawingir Hills at Thalagala" width="2880" height="2208" />
          </div>
          <button type="button" className="map-close" onClick={() => setBig(false)} autoFocus>Close map</button>
        </div>
      )}
    </>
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
