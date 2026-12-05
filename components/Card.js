import cfg from "@/data/invitation.json";
import { start, fmt, fmtTime } from "@/lib/event";
import { Corner, SideScroll, Emblem } from "./Art";
import { Fireflies } from "./Middle";
import { art } from "@/lib/art";

// The invitation itself, laid out like the printed card.
export default function Card() {
  const weekday = fmt(start, { weekday: "long" });
  const day = fmt(start, { day: "2-digit" });
  const month = fmt(start, { month: "long" });
  const year = fmt(start, { year: "numeric" });
  const label =
    `${cfg.wording.together} ${cfg.wording.families}, ${cfg.couple.first} and ${cfg.couple.second} ` +
    `${cfg.wording.invite.toLowerCase()} ${cfg.wording.occasion}. ${weekday}, ${day} ${month} ${year}, ` +
    `at ${fmtTime(start)}. ${cfg.venue.name}, ${cfg.venue.address}. ${cfg.wording.after}.`;

  return (
    <header className="card" id="top" role="img" aria-label={label}>
      <img className="scene" src={art("valley.webp")} alt="" width="1200" height="1680" fetchPriority="high" decoding="async" />
      <div className="grade" aria-hidden="true" />
      <div className="fog" aria-hidden="true"><span /><span /></div>
      <Fireflies />
      <Corner className="orn c tl" /><Corner className="orn c tr" />
      <Corner className="orn c bl" /><Corner className="orn c br" />
      <SideScroll className="orn sd l1" /><SideScroll className="orn sd l2" />
      <SideScroll className="orn sd r1" /><SideScroll className="orn sd r2" />
      <Emblem className="orn emblem" />

      <div className="type" aria-hidden="true">
        <p className="caps t-together">{cfg.wording.together}</p>
        <p className="t-script">{cfg.wording.families}</p>
        <p className="t-name first ink">{cfg.couple.first}</p>
        <p className="t-amp ink ink2">&amp;</p>
        <p className="t-name ink ink3">{cfg.couple.second}</p>
        <p className="caps t-invite">{cfg.wording.invite}<br />{cfg.wording.occasion}</p>
        <p className="caps t-month">{month}</p>
        <div className="t-row"><span>{weekday}</span><b>{day}</b><span>{cfg.event.timeLabel}</span></div>
        <p className="caps t-year">{year}</p>
        <p className="caps t-venue">{cfg.venue.name}</p>
        <p className="caps t-addr">{cfg.venue.address}</p>
        <p className="t-after">{cfg.wording.after}</p>
      </div>
    </header>
  );
}
