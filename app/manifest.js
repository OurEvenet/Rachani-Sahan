import cfg from "@/data/invitation.json";
export const dynamic = "force-static";
const B = process.env.NEXT_PUBLIC_BASE_PATH || "";
export default function manifest() {
  return {
    name: `${cfg.couple.short} · Wedding`,
    short_name: cfg.couple.short,
    description: `You are invited to the wedding of ${cfg.couple.short}.`,
    start_url: `${B}/`, scope: `${B}/`, display: "standalone",
    background_color: "#3e4c2c", theme_color: "#3e4c2c",
    icons: [
      { src: `${B}/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${B}/icon-512.png`, sizes: "512x512", type: "image/png" }
    ]
  };
}
