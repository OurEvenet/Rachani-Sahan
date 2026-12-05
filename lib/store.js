// Where replies go. With the two Supabase values set at build time, replies are
// saved online; without them the site runs in demo mode inside this browser.
import cfg from "@/data/invitation.json";
import { xlsx } from "./xlsx";

const URL_ = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export const live = !!(URL_ && KEY);

async function rpc(fn, args) {
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args)
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const e = new Error((data && data.message) || `Request failed (${res.status})`);
    e.unauthorized = /unauthorized/i.test(e.message);
    throw e;
  }
  return data;
}

/* ---------- demo mode: this browser only ---------- */
const LS = "rs_demo_rsvps";
const demoRead = () => { try { return JSON.parse(localStorage.getItem(LS)) || []; } catch { return []; } };
const demoWrite = (rows) => localStorage.setItem(LS, JSON.stringify(rows));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());

/* ---------- guests ---------- */
// row: { name, attending, guests, side, phone, note }; prev: { id, token } from an earlier reply
export async function submitRsvp(row, prev) {
  if (live) {
    return rpc("submit_rsvp", {
      p_name: row.name, p_attending: row.attending, p_guests: row.guests, p_side: row.side,
      p_phone: row.phone || null, p_note: row.note || null,
      p_id: prev?.id || null, p_token: prev?.token || null
    });
  }
  const rows = demoRead(), now = new Date().toISOString();
  const i = prev ? rows.findIndex((r) => r.id === prev.id && r.token === prev.token) : -1;
  const clean = { ...row, guests: row.attending ? row.guests : 0 };
  if (i >= 0) { rows[i] = { ...rows[i], ...clean, updated_at: now }; demoWrite(rows); return { id: rows[i].id, token: rows[i].token }; }
  const r = { id: uid(), token: uid(), created_at: now, updated_at: now, ...clean };
  demoWrite([r, ...rows]);
  return { id: r.id, token: r.token };
}

/* ---------- admin ---------- */
export async function adminList(pass) {
  if (live) return rpc("admin_rsvps", { p_pass: pass });
  if (pass !== cfg.admin.demoPasscode) { const e = new Error("unauthorized"); e.unauthorized = true; throw e; }
  return demoRead().sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function adminDelete(pass, id) {
  if (live) return rpc("admin_delete_rsvp", { p_pass: pass, p_id: id });
  demoWrite(demoRead().filter((r) => r.id !== id));
}

/* ---------- export ---------- */
const COLS = [
  ["created_at", "Received"], ["updated_at", "Last changed"], ["name", "Name"], ["attending", "Attending"],
  ["guests", "Guests"], ["side", "Guest of"], ["phone", "Phone"], ["note", "Note"]
];
const when = (v) => (v ? new Date(v).toLocaleString("en-GB", { timeZone: "Asia/Colombo", dateStyle: "medium", timeStyle: "short" }) : "");
const cell = (r, k) => (k === "attending" ? (r.attending ? "Yes" : "No") : k.endsWith("_at") ? when(r[k]) : r[k] ?? "");

export function toCsv(rows) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [COLS.map(([, h]) => esc(h)).join(","), ...rows.map((r) => COLS.map(([k]) => esc(cell(r, k))).join(","))];
  return "﻿" + lines.join("\r\n"); // BOM so Excel reads Sinhala and other non-English names correctly
}

// A real Excel workbook (.xlsx) that Excel, Numbers, Google Sheets and phones all open.
export function toXlsx(rows) {
  const widths = { created_at: 18, updated_at: 18, name: 28, attending: 10, guests: 8, side: 12, phone: 18, note: 50 };
  return xlsx(COLS.map(([, h]) => h), rows.map((r) => COLS.map(([k]) => (k === "guests" ? Number(r.guests) || 0 : cell(r, k)))), COLS.map(([k]) => widths[k]));
}

export function download(name, data, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
