"use client";
import { useEffect, useRef, useState } from "react";
import cfg from "@/data/invitation.json";
import { submitRsvp, live } from "@/lib/store";

const KEY = "rs_rsvp"; // this guest's last reply, so they can change it later
const sides = cfg.contacts.map((c) => c.name);

export default function Rsvp({ toast }) {
  const [f, setF] = useState({ name: "", attending: true, guests: 1, side: sides[0], phone: "", note: "" });
  const [prev, setPrev] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [fail, setFail] = useState("");
  const nameRef = useRef(null);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    try {
      const p = JSON.parse(localStorage.getItem(KEY) || "null");
      if (p && p.row) { setF((f) => ({ ...f, ...p.row, guests: p.row.guests || 1 })); setPrev(p.ref || null); setSent(true); }
    } catch {}
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (!f.name.trim()) { setErr("Add your name so we know who's replying."); nameRef.current?.focus(); return; }
    setErr(""); setFail(""); setBusy(true);
    const row = { name: f.name.trim(), attending: f.attending, guests: f.attending ? f.guests : 0, side: f.side, phone: f.phone.trim(), note: f.note.trim() };
    try {
      const ref = await submitRsvp(row, prev);
      try { localStorage.setItem(KEY, JSON.stringify({ row, ref })); } catch {}
      setPrev(ref); setSent(true);
      toast(prev ? "Reply updated" : "Reply sent");
    } catch {
      setFail("We couldn't send your reply. Check your connection and try again.");
    }
    setBusy(false);
  }

  if (sent) {
    return (
      <div className="sent" role="status">
        <div className="seal" aria-hidden="true">{cfg.couple.first[0]}&amp;{cfg.couple.second[0]}</div>
        <p className="h-title">Thank you{f.name ? `, ${f.name.split(/\s|&/)[0]}` : ""}</p>
        <p className="lead" style={{ margin: ".4rem auto 0" }}>
          {f.attending
            ? `${cfg.rsvp.thankYou} We have you down for ${f.guests} ${f.guests === 1 ? "guest" : "guests"}.`
            : "We'll miss you, and we're grateful you sent word."}
        </p>
        <button type="button" className="btn btn-line" style={{ marginTop: "1.2rem" }} onClick={() => setSent(false)}>
          Change my reply
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div>
        <label className="tag lab" htmlFor="gName">Your name</label>
        <input ref={nameRef} className="field" id="gName" autoComplete="name" placeholder="e.g. Nimal & Kumari Perera"
          value={f.name} maxLength={120} onChange={(e) => set("name", e.target.value)} aria-invalid={!!err} aria-describedby={err ? "nameErr" : undefined} />
        {err && <p className="err" id="nameErr">{err}</p>}
      </div>

      <fieldset>
        <legend className="tag">Will you join us?</legend>
        <div className="opts">
          <label className="opt"><input type="radio" name="attend" checked={f.attending} onChange={() => set("attending", true)} /><span>Joyfully accept</span></label>
          <label className="opt"><input type="radio" name="attend" checked={!f.attending} onChange={() => set("attending", false)} /><span>Regretfully decline</span></label>
        </div>
      </fieldset>

      {f.attending && (
        <div className="guests">
          <span className="tag" id="gLbl">Number of guests</span>
          <div className="stepper" role="group" aria-labelledby="gLbl">
            <button type="button" className="step" aria-label="Fewer guests" disabled={f.guests <= 1} onClick={() => set("guests", Math.max(1, f.guests - 1))}>−</button>
            <output aria-live="polite">{f.guests}</output>
            <button type="button" className="step" aria-label="More guests" disabled={f.guests >= cfg.rsvp.maxGuests} onClick={() => set("guests", Math.min(cfg.rsvp.maxGuests, f.guests + 1))}>+</button>
          </div>
        </div>
      )}

      <fieldset>
        <legend className="tag">You&apos;re a guest of</legend>
        <div className="opts">
          {sides.map((s) => (
            <label className="opt" key={s}><input type="radio" name="side" checked={f.side === s} onChange={() => set("side", s)} /><span>{s}</span></label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="tag lab" htmlFor="gPhone">Phone <span style={{ letterSpacing: ".1em", textTransform: "none" }}>(optional)</span></label>
        <input className="field" id="gPhone" type="tel" inputMode="tel" autoComplete="tel" placeholder="So we can reach you if plans change"
          value={f.phone} maxLength={30} onChange={(e) => set("phone", e.target.value)} />
      </div>

      <div>
        <label className="tag lab" htmlFor="gMsg">A note for us <span style={{ letterSpacing: ".1em", textTransform: "none" }}>(optional)</span></label>
        <textarea className="field" id="gMsg" rows={2} placeholder="Your wishes, or anything we should know"
          value={f.note} maxLength={1000} onChange={(e) => set("note", e.target.value)} />
      </div>

      <div>
        {fail && <p className="err center" role="alert" style={{ marginBottom: ".8rem" }}>{fail}</p>}
        <button type="submit" className="btn btn-solid w-full" disabled={busy}>
          {busy ? <><span className="spin" aria-hidden="true" />Sending…</> : prev ? "Update my reply" : "Send my reply"}
        </button>
        {!live && <p className="center italic" style={{ color: "var(--brown-2)", fontSize: "1rem", marginTop: ".8rem" }}>Preview mode: replies are kept on this device until the online table is connected.</p>}
      </div>
    </form>
  );
}
