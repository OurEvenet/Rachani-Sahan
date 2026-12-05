/** Static export so GitHub Pages can host it. The workflow sets NEXT_PUBLIC_BASE_PATH to "/<repo name>". */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath }
};
