import { build } from "esbuild";
await build({
  entryPoints: ["src/hero.jsx"],
  bundle: true,
  jsx: "automatic",
  minify: true,
  legalComments: "inline",
  outfile: "public/accordion.js",
  define: { "process.env.NODE_ENV": '"production"' },
});
