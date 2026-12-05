import "./globals.css";
import cfg from "@/data/invitation.json";
import { start, fmt } from "@/lib/event";

const when = fmt(start, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const desc = `You are invited to the wedding of ${cfg.couple.short}. ${when}, ${cfg.event.timeWords}, ${cfg.venue.name}, ${cfg.venue.address}.`;
const og = `${cfg.siteUrl}og-image.jpg`;

export const metadata = {
  metadataBase: new URL(cfg.siteUrl),
  title: `${cfg.couple.short} · Wedding · ${when}`,
  description: desc,
  alternates: { canonical: cfg.siteUrl },
  openGraph: {
    type: "website", siteName: cfg.couple.short, locale: "en_US", url: cfg.siteUrl,
    title: `You are invited · ${cfg.couple.short}`,
    description: `Our wedding, ${when}, ${cfg.venue.name}, ${cfg.venue.address}. Tap to reply and save the date.`,
    images: [{ url: og, width: 1200, height: 630, alt: `Wedding invitation of ${cfg.couple.short}` }]
  },
  twitter: { card: "summary_large_image", title: `You are invited · ${cfg.couple.short}`, description: desc, images: [og] }
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#12170e", colorScheme: "dark" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cinzel+Decorative:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=IM+Fell+English:ital@0;1&family=Noto+Sans+Runic&display=swap"
        />
      </head>
      <body>
        <noscript><style>{".door-intro{display:none}"}</style></noscript>
        {children}
      </body>
    </html>
  );
}
