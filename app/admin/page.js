"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import cfg from "@/data/invitation.json";
import { live, adminList, adminDelete, toCsv, toXlsx, download } from "@/lib/store";

const SS = "rs_admin";
const when = (v) => new Date(v).toLocaleString("en-GB", { timeZone: "Asia/Colombo", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function Admin() {
  const [pass, setPass] = useState(null);
  const [input, setInput] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadErr, setLoadErr] = useState("");
  const [q, setQ] = useState("");
  const [only, setOnly] = useState("all");
  const [sort, setSort] = useState({ k: "created_at", dir: -1 });
  const [stamp, setStamp] = useState(null);

  const load = useCallback(async (p) => {
    setBusy(true);
    try { setRows(await adminList(p)); setLoadErr(""); setLoaded(true); setStamp(new Date()); return true; }
    catch (e) {
      if (e.unauthorized) { sessionStorage.removeItem(SS); setPass(null); return false; }
      setLoadErr("Couldn't load the replies. Check your connection, then tap Refresh.");
      return true;
    } finally { setBusy(false); }
  }, []);

  useEffect(() => { const p = sessionStorage.getItem(SS); if (p) { setPass(p); load(p); } }, [load]);

  // keep the table fresh while the page is open
  useEffect(() => {
    if (!pass) return;
    const id = setInterval(() => { if (document.visibilityState === "visible") load(pass); }, 60000);
    return () => clearInterval(id);
  }, [pass, load]);

  async function signIn(e) {
    e.preventDefault(); setErr("");
    if (!input) { setErr("Enter the passcode."); return; }
    const ok = await load(input);
    if (ok) { sessionStorage.setItem(SS, input); setPass(input); setInput(""); }
    else setErr("That passcode isn't right.");
  }

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = rows.filter((r) =>
      (only === "all" || (only === "yes" ? r.attending : !r.attending)) &&
      (!s || [r.name, r.side, r.phone, r.note].join(" ").toLowerCase().includes(s)));
    const { k, dir } = sort;
    return [...list].sort((a, b) => {
      const x = a[k] ?? "", y = b[k] ?? "";
      return (typeof x === "number" || typeof x === "boolean" ? Number(x) - Number(y) : String(x).localeCompare(String(y))) * dir;
    });
  }, [rows, q, only, sort]);

  const yes = rows.filter((r) => r.attending);
  const heads = yes.reduce((s, r) => s + (r.guests || 0), 0);
  const bySide = cfg.contacts.map((c) => [c.name, yes.filter((r) => r.side === c.name).reduce((s, r) => s + (r.guests || 0), 0)]);
  const fileBase = `sahan-rachani-rsvps-${new Date().toISOString().slice(0, 10)}`;

  async function del(r) {
    if (!confirm(`Delete the reply from ${r.name}? This can't be undone.`)) return;
    try { await adminDelete(pass, r.id); await load(pass); } catch { alert("Couldn't delete. Try again."); }
  }
  const head = (k, label) => (
    <th aria-sort={sort.k === k ? (sort.dir > 0 ? "ascending" : "descending") : "none"}>
      <button type="button" onClick={() => setSort((s) => ({ k, dir: s.k === k ? -s.dir : k === "created_at" ? -1 : 1 }))}>
        {label}{sort.k === k ? (sort.dir > 0 ? " ↑" : " ↓") : ""}
      </button>
    </th>
  );

  if (!pass) {
    return (
      <main className="login">
        <h1 className="h-script">Replies</h1>
        <p className="tag" style={{ marginTop: ".4rem" }}>{cfg.couple.short}</p>
        <form onSubmit={signIn}>
          <div>
            <label className="tag lab" htmlFor="pc">Admin passcode</label>
            <input className="field" id="pc" type="password" autoComplete="current-password" value={input} onChange={(e) => setInput(e.target.value)} autoFocus />
            {err && <p className="err" role="alert">{err}</p>}
          </div>
          <button className="btn btn-solid w-full" disabled={busy}>{busy ? <><span className="spin" aria-hidden="true" />Checking…</> : "Open the guest list"}</button>
          {!live && <p className="center italic" style={{ color: "var(--muted)", fontSize: ".95rem" }}>Preview mode: the passcode is “{cfg.admin.demoPasscode}”, and only replies sent from this device appear.</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="admin">
      <div className="admin-head">
        <div>
          <h1>Guest replies</h1>
          <p className="tag" style={{ marginTop: ".3rem" }}>{cfg.couple.short} · {live ? "Live" : "Preview mode"}{stamp ? ` · updated ${stamp.toLocaleTimeString("en-GB", { timeZone: "Asia/Colombo", hour: "2-digit", minute: "2-digit" })}` : ""}</p>
        </div>
        <button className="btn btn-ghost" onClick={() => { sessionStorage.removeItem(SS); setPass(null); setRows([]); setLoaded(false); }}>Sign out</button>
      </div>

      <div className="stats">
        <div><b>{rows.length}</b><span>Replies</span></div>
        <div><b>{yes.length}</b><span>Accepted</span></div>
        <div><b>{rows.length - yes.length}</b><span>Declined</span></div>
        <div><b>{heads}</b><span>Guests coming</span></div>
      </div>
      <p className="tag" style={{ textTransform: "none", letterSpacing: ".04em", fontFamily: "var(--serif)", fontSize: "1rem" }}>
        {bySide.map(([n, c]) => `${n}'s guests: ${c}`).join("  ·  ")}
      </p>

      <div className="tools">
        <input className="search" type="search" placeholder="Search name, phone, note" aria-label="Search replies" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn btn-line" onClick={() => load(pass)} disabled={busy}>{busy ? "Loading…" : "Refresh"}</button>
        <button className="btn btn-solid" onClick={() => download(fileBase + ".xlsx", toXlsx(shown))} disabled={!shown.length}>Export Excel</button>
        <button className="btn btn-line" onClick={() => download(fileBase + ".csv", toCsv(shown), "text/csv;charset=utf-8")} disabled={!shown.length}>Export CSV</button>
      </div>
      <div className="filters" role="group" aria-label="Show">
        {[["all", "All"], ["yes", "Accepted"], ["no", "Declined"]].map(([v, l]) => (
          <button key={v} type="button" className="chip" aria-pressed={only === v} onClick={() => setOnly(v)}>{l}</button>
        ))}
      </div>
      <p style={{ color: "var(--muted)", fontSize: ".95rem", margin: ".6rem 0" }}>
        Showing {shown.length} of {rows.length}. Exports include what is shown, so clear the search and filter to export everyone.
      </p>

      {loadErr && <p className="err" role="alert">{loadErr}</p>}

      <div className="tw">
        <table>
          <thead>
            <tr>{head("created_at", "Received")}{head("name", "Name")}{head("attending", "Reply")}{head("guests", "Guests")}{head("side", "Guest of")}{head("phone", "Phone")}<th>Note</th><th><span className="sr">Actions</span></th></tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <td data-l="Received" className="nowrap">{when(r.created_at)}{r.updated_at && r.updated_at !== r.created_at && new Date(r.updated_at) - new Date(r.created_at) > 5000 ? <><br /><small style={{ color: "var(--muted)" }}>changed {when(r.updated_at)}</small></> : null}</td>
                <td data-l="Name"><strong style={{ fontWeight: 600 }}>{r.name}</strong></td>
                <td data-l="Reply" className={r.attending ? "yes" : "no"}>{r.attending ? "Accepted" : "Declined"}</td>
                <td data-l="Guests">{r.attending ? r.guests : "–"}</td>
                <td data-l="Guest of">{r.side || "–"}</td>
                <td data-l="Phone">{r.phone ? <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>{r.phone}</a> : "–"}</td>
                <td data-l="Note" style={{ maxWidth: 320, whiteSpace: "pre-wrap" }}>{r.note || "–"}</td>
                <td data-l=""><button className="del" onClick={() => del(r)} aria-label={`Delete reply from ${r.name}`}>Delete</button></td>
              </tr>
            ))}
            {loaded && !shown.length && (
              <tr><td className="empty" colSpan={8} style={{ textAlign: "center", padding: "2rem", color: "var(--soft)" }}>
                {rows.length ? "No replies match." : "No replies yet. They appear here as guests respond."}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
