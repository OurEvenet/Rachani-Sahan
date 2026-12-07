import cfg from "@/data/invitation.json";

export const start = new Date(cfg.event.start);
export const end = new Date(cfg.event.end);
const TZ = "Asia/Colombo";
export const fmt = (d, o) => d.toLocaleDateString("en-GB", { timeZone: TZ, ...o });
export const fmtTime = (d) => d.toLocaleTimeString("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).replace(":00", "");

export const where = `${cfg.venue.name}, ${cfg.venue.address}`;
export const mapsURL = cfg.venue.mapsLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cfg.venue.mapsQuery)}`;
export const dirURL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(cfg.venue.mapsQuery)}`;

const utc = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const details = `You are invited to the wedding of ${cfg.couple.short}.\n\n${where}\nDirections: ${mapsURL}`;
export const gcal = (t, s, e) =>
  "https://calendar.google.com/calendar/render?" +
  new URLSearchParams({ action: "TEMPLATE", text: t, details, location: where, ctz: TZ }) + `&dates=${utc(s)}/${utc(e)}`;
export const ocal = (t, s, e) =>
  "https://outlook.live.com/calendar/0/deeplink/compose?" +
  new URLSearchParams({ path: "/calendar/action/compose", rru: "addevent", subject: t, startdt: s.toISOString(), enddt: e.toISOString(), body: details, location: where });

// An .ics file for Apple Calendar and everything else, with a reminder a day before.
export function ics() {
  const esc = (s) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, (m) => "\\" + m);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Rachani and Sahan//Invitation//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", `UID:${utc(start)}-sahan-rachani@invitation`, `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(start)}`, `DTEND:${utc(end)}`, `SUMMARY:${esc(cfg.event.title)}`,
    `LOCATION:${esc(where)}`, `DESCRIPTION:${esc(details)}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Tomorrow", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
}

export const validPhone = (p) => /^\d{10,15}$/.test(p || "");
export const fmtPhone = (p) => (validPhone(p) ? `+${p.slice(0, 2)} ${p.slice(2, 4)} ${p.slice(4, 7)} ${p.slice(7)}` : "Number to be added");
