// Paths to the artwork in public/art, with the GitHub Pages base path in front.
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const art = (f) => `${BASE}/art/${f}`;
