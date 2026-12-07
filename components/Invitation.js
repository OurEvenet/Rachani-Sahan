"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import cfg from "@/data/invitation.json";
import { start, end, fmt, fmtTime, where, mapsURL, dirURL, gcal, ocal, ics, validPhone, fmtPhone } from "@/lib/event";
import { download } from "@/lib/store";
import { Divider, Corner } from "./Art";
import { Door, Ring, MapView, Fireflies, runes } from "./Middle";
import { art } from "@/lib/art";
import Rsvp from "./Rsvp";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
};

/* ---------- small pieces ---------- */
const Tick = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m5 12 5 5 9-10" /></svg>;
const PhoneIc = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M5.5 4h3.5l2 5-2.4 1.5a11 11 0 0 0 5 5L15 13l5 2v3.5a2 2 0 0 1-2 2A15.5 15.5 0 0 1 3.5 6a2 2 0 0 1 2-2Z" /></svg>;
const WaIc = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Z" /></svg>;

function Heading({ children, sub }) {
  return <><h2 className="h-title">{children}</h2>{sub && <p className="h-sub">{sub}</p>}<Divider /></>;
}

/* ---------- countdown ---------- */
function Num({ v }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current; if (!el) return; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }, [v]);
  return <div className="num" ref={ref}>{v}</div>;
}
function Countdown() {
  const [ms, setMs] = useState(null);
  useEffect(() => { const t = () => setMs(start - Date.now()); t(); const id = setInterval(t, 1000); return () => clearInterval(id); }, []);
  let label = cfg.wording.countdown, parts = ["–", "–", "–", "–"];
  if (ms != null) {
    if (ms <= 0) label = Date.now() < end ? "Today is the day" : "Thank you for celebrating with us";
    else {
      let r = ms; const d = Math.floor(r / 864e5); r -= d * 864e5; const h = Math.floor(r / 36e5); r -= h * 36e5; const m = Math.floor(r / 6e4); r -= m * 6e4;
      parts = [String(d), String(h).padStart(2, "0"), String(m).padStart(2, "0"), String(Math.floor(r / 1e3)).padStart(2, "0")];
    }
  }
  return (
    <section className="sec" aria-label="Countdown">
      <Ring />
      <p className="tag center" style={{ margin: "1.2rem 0 .8rem" }}>{label}</p>
      {!(ms != null && ms <= 0) && (
        <div className="band" style={{ gridTemplateColumns: "repeat(4,1fr)" }} role="timer">
          {["Days", "Hours", "Mins", "Secs"].map((l, i) => (
            <div key={l}><Num v={parts[i]} /><div className="tag" style={{ fontSize: ".6rem", marginTop: ".2rem" }}>{l}</div></div>
          ))}
        </div>
      )}
      <p className="center blessing" style={{ margin: "2rem auto 0", fontSize: "1.3rem", lineHeight: 1.55, maxWidth: "28ch", color: "var(--brown-2)" }}>{cfg.wording.blessing}</p>
    </section>
  );
}

/* ---------- save the date ---------- */
function SaveDate() {
  const [done, setDone] = useState({});
  const [now, setNow] = useState(null);
  useEffect(() => { setNow(Date.now()); const d = {}; cfg.reminders.forEach((r) => { if (store.get("rem:" + r.id)) d[r.id] = 1; }); setDone(d); }, []);
  const title = cfg.event.title;
  return (
    <section className="sec" id="save">
      <Heading sub="Mark it well, lest it be forgotten">Save the Date</Heading>
      <p className="lead">Add our day to your calendar, then choose the reminders you&apos;d like.</p>
      <div className="grid2">
        <a className="btn btn-solid" href={gcal(title, start, end)} target="_blank" rel="noopener">Google Calendar</a>
        <a className="btn btn-line" href={ocal(title, start, end)} target="_blank" rel="noopener">Outlook</a>
      </div>
      <button type="button" className="btn btn-ghost w-full" style={{ marginTop: ".4rem" }} onClick={() => download("sahan-rachani-wedding.ics", ics(), "text/calendar")}>
        Apple &amp; other calendars (.ics)
      </button>

      <p className="tag" style={{ margin: "2.2rem 0 .5rem" }}>Remind me</p>
      <div>
        {cfg.reminders.map((r) => {
          const at = new Date(r.at), past = now != null && at < now;
          return (
            <a key={r.id} className={`row-link${done[r.id] ? " done" : ""}${past ? " past" : ""}`} aria-disabled={past || undefined}
              href={gcal(r.text, at, new Date(+at + 15 * 6e4))} target="_blank" rel="noopener"
              onClick={() => { store.set("rem:" + r.id, "1"); setDone((d) => ({ ...d, [r.id]: 1 })); }}>
              <span className="mark"><Tick /></span>
              <span className="grow"><span className="when">{r.label}</span>
                <span className="sub">{fmt(at, { weekday: "long", day: "numeric", month: "long" })}, {fmtTime(at)}</span></span>
              <span className="tag" style={{ fontSize: ".6rem" }}>{done[r.id] ? "Added" : "Add"}</span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- venue ---------- */
function Venue({ toast }) {
  async function copy() {
    try { await navigator.clipboard.writeText(where); toast("Address copied"); }
    catch {
      const t = document.createElement("textarea"); t.value = where; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); toast("Address copied"); } catch { toast(where); } t.remove();
    }
  }
  return (
    <section className="sec" id="venue">
      <Heading sub="Follow the road to the feast">The Venue</Heading>
      <div className="center">
        <p className="spaced" style={{ fontSize: "1.3rem", color: "var(--forest)" }}>{cfg.venue.name}</p>
        <p className="spaced" style={{ fontSize: ".85rem", marginTop: ".4rem", color: "var(--brown-2)" }}>{cfg.venue.address}</p>
      </div>
      <div className="map-wrap"><MapView /></div>
      <div className="band" style={{ gridTemplateColumns: "1fr 1fr", marginTop: "1.8rem" }}>
        <div><div className="tag" style={{ fontSize: ".6rem" }}>Wedding</div><div style={{ fontSize: "1.3rem", marginTop: ".2rem" }}>{cfg.event.timeWords}</div></div>
        <div><div className="tag" style={{ fontSize: ".6rem" }}>Date</div><div style={{ fontSize: "1.3rem", marginTop: ".2rem" }}>{fmt(start, { weekday: "long", day: "numeric", month: "long" })}</div></div>
      </div>
      <div className="grid2" style={{ marginTop: "1.8rem" }}>
        <a className="btn btn-solid" href={dirURL} target="_blank" rel="noopener">Directions</a>
        <a className="btn btn-line" href={mapsURL} target="_blank" rel="noopener">View map</a>
      </div>
      <button type="button" className="btn btn-ghost w-full" style={{ marginTop: ".4rem" }} onClick={copy}>Copy address</button>
    </section>
  );
}

/* ---------- contacts ---------- */
function Contacts() {
  return (
    <section className="sec" id="contact">
      <Heading sub="Send word, by raven or by phone">Get in Touch</Heading>
      <p className="lead">For questions about the day or finding the venue, call or message us.</p>
      <div>
        {cfg.contacts.map((c) => {
          const ok = validPhone(c.phone);
          return (
            <div className="row-link" key={c.name}>
              <span className="grow"><span className="when">{c.name}</span>
                <span className="tag" style={{ fontSize: ".6rem", display: "block" }}>{c.role}</span>
                <span className="sub">{fmtPhone(c.phone)}</span></span>
              <a className="icon-btn" href={ok ? `tel:+${c.phone}` : undefined} aria-label={`Call ${c.name}`} aria-disabled={!ok || undefined}><PhoneIc /></a>
              <a className="icon-btn solid" href={ok ? `https://wa.me/${c.phone}` : undefined} target="_blank" rel="noopener" aria-label={`WhatsApp ${c.name}`} aria-disabled={!ok || undefined}><WaIc /></a>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- ambient: drifting leaves, music, reveal, active tab ---------- */
const LEAF = "M20.5 3.5c-7 0-12.5 3-14.8 7.8-1.6 3.3-1 6.8.4 8.9l1.5-1.5c-.6-1.3-.9-2.9-.4-4.6 1.4 1 3.4 1.5 5.4 1.1 4.9-.9 8-5.7 7.9-11.7ZM5.2 21.4 3.8 20l5.4-5.4c1.3-1.3 3-2.6 4.8-3.5-1.4 1.2-2.8 2.5-4 3.7l-4.8 6.6Z";
const LEAVES = [{ l: "6%", s: 15, d: 23, w: 0 }, { l: "24%", s: 11, d: 29, w: 5 }, { l: "45%", s: 17, d: 26, w: 11 }, { l: "62%", s: 12, d: 32, w: 3 }, { l: "79%", s: 15, d: 25, w: 16 }, { l: "92%", s: 10, d: 30, w: 8 }];
function Leaves() {
  return (
    <div className="leaves" aria-hidden="true">
      {LEAVES.map((x, i) => (
        <span key={i} className="leaf" style={{ left: x.l, width: x.s, height: x.s, animationDuration: `${x.d}s`, animationDelay: `-${x.w}s` }}>
          <svg viewBox="0 0 24 24" fill="currentColor"><path d={LEAF} /></svg>
        </span>
      ))}
    </div>
  );
}

function Music({ toast }) {
  const audio = useRef(null), timer = useRef(null);
  const [muted, setMuted] = useState(false), [playing, setPlaying] = useState(false);
  const slideTo = useCallback((target, ms) => {
    const a = audio.current; clearInterval(timer.current);
    const from = a.volume, steps = Math.max(1, Math.round(ms / 50)); let i = 0;
    timer.current = setInterval(() => {
      a.volume = Math.min(1, Math.max(0, from + (target - from) * (++i / steps)));
      if (i >= steps) { clearInterval(timer.current); if (!target) a.pause(); }
    }, 50);
  }, []);
  const begin = useCallback(() => {
    const a = audio.current; a.preload = "auto"; a.volume = 0;
    return a.play().then(() => slideTo(0.25, 7000));
  }, [slideTo]);

  useEffect(() => {
    const a = audio.current; if (!a) return;
    const isMuted = store.get("bgm") === "off"; setMuted(isMuted);
    const on = () => setPlaying(true), off = () => setPlaying(false);
    a.addEventListener("play", on); a.addEventListener("pause", off);
    const G = ["pointerdown", "keydown", "touchstart", "scroll"];
    const gesture = (e) => {
      if (e?.target?.closest?.(".music")) return;
      G.forEach((g) => window.removeEventListener(g, gesture));
      if (store.get("bgm") !== "off" && a.paused) begin().catch(() => {});
    };
    if (!isMuted) begin().catch(() => G.forEach((g) => window.addEventListener(g, gesture, { passive: true })));
    return () => { G.forEach((g) => window.removeEventListener(g, gesture)); a.removeEventListener("play", on); a.removeEventListener("pause", off); clearInterval(timer.current); };
  }, [begin]);

  function toggle() {
    const m = !muted; setMuted(m); store.set("bgm", m ? "off" : "on");
    if (m) { slideTo(0, 600); toast("Music off"); } else { begin().catch(() => {}); toast("Music on"); }
  }
  if (!cfg.music) return null;
  return (
    <>
      <audio ref={audio} src={`${BASE}/${cfg.music}`} loop preload="none" />
      <button type="button" className={`music${muted ? " muted" : ""}${playing ? " playing" : ""}`} onClick={toggle}
        aria-pressed={muted} aria-label={muted ? "Play the music" : "Mute the music"}>
        <span className="music-ring" aria-hidden="true" />
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M9 17.5V5.5l10-2v12" /><circle cx="6.5" cy="17.5" r="2.5" /><circle cx="16.5" cy="15.5" r="2.5" />{muted && <path d="m3 3 18 18" />}
        </svg>
      </button>
    </>
  );
}

const TABS = [
  ["rsvp", "RSVP", <><path key="a" d="M3.5 6.5h17v11h-17z" /><path key="b" d="m3.5 7.5 8.5 6 8.5-6" /></>],
  ["save", "Date", <><path key="a" d="M4 5.5h16v14.5H4z" /><path key="b" d="M4 10h16M8.5 3v4M15.5 3v4" /></>],
  ["venue", "Venue", <><path key="a" d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" /><circle key="b" cx="12" cy="10" r="2.3" /></>],
  ["contact", "Contact", <path key="a" d="M5.5 4h3.5l2 5-2.4 1.5a11 11 0 0 0 5 5L15 13l5 2v3.5a2 2 0 0 1-2 2A15.5 15.5 0 0 1 3.5 6a2 2 0 0 1 2-2Z" />]
];
function Dock() {
  const [on, setOn] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    TABS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <div className="dock">
      <nav aria-label="Sections">
        {TABS.map(([id, label, icon]) => (
          <a key={id} href={`#${id}`} className={on === id ? "on" : ""} aria-current={on === id ? "location" : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">{icon}</svg>{label}
          </a>
        ))}
      </nav>
    </div>
  );
}

function useReveal() {
  useEffect(() => {
    const blocks = [];
    document.querySelectorAll(".sec, .foot").forEach((sec) =>
      [...sec.children].forEach((el, i) => { el.classList.add("reveal"); el.style.transitionDelay = Math.min(i, 5) * 80 + "ms"; blocks.push(el); }));
    if (!("IntersectionObserver" in window)) { blocks.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    blocks.forEach((el) => io.observe(el));
    const t = setTimeout(() => blocks.forEach((el) => el.classList.add("in")), 4000); // nothing stays hidden
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);
}

/* ---------- the page below the card ---------- */
export default function Invitation() {
  const [msg, setMsg] = useState(""), [show, setShow] = useState(false), t = useRef(null);
  const toast = useCallback((m) => { setMsg(m); setShow(true); clearTimeout(t.current); t.current = setTimeout(() => setShow(false), 2200); }, []);
  const [reduced, setReduced] = useState(true);
  useEffect(() => { setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useReveal();
  const by = new Date(cfg.rsvp.by + "T12:00:00+05:30");

  return (
    <>
      <Door />
      <div className="scroll">
      <span className="rod top" aria-hidden="true" />
      <Countdown />

      <section className="sec" id="rsvp">
        <Heading sub="Will you join the fellowship?">Kindly Reply</Heading>
        <p className="lead">Please reply by {fmt(by, { day: "numeric", month: "long" })}. Your answer comes straight to us.</p>
        <Rsvp toast={toast} />
      </section>

      <SaveDate />
      <Venue toast={toast} />
      <Contacts />

      <span className="rod bottom" aria-hidden="true" />
      </div>

      <footer className="foot">
        <div className="foot-panel">
          <Corner className="orn tl" /><Corner className="orn tr" />
          <Corner className="orn bl" /><Corner className="orn br" />
          <p className="foot-runes" aria-hidden="true">{runes(cfg.couple.short)}</p>
          <p className="foot-love">With love,<br />{cfg.couple.short}</p>
        </div>
        <div className="foot-land" aria-hidden="true">
          <img src={art("shire.webp")} alt="" width="1600" height="900" loading="lazy" decoding="async" />
          <span className="foot-sun" />
          <Fireflies count={10} />
        </div>
      </footer>

      <Dock />
      <Music toast={toast} />
      {!reduced && <Leaves />}
      <div className={`toast${show ? " show" : ""}`} role="status" aria-live="polite">{msg}</div>
    </>
  );
}
