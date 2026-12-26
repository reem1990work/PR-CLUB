import "./gallery-build.js";
import { mkdir, rm, writeFile, copyFile } from "node:fs/promises";
import { pages, render } from "./view.js";
const site = new URL("https://globalprclub.com/");
const backend = process.env.FORM_ORIGIN;
if (
  backend &&
  (!backend.startsWith("https://") || new URL(backend).origin !== backend)
)
  throw Error("FORM_ORIGIN must be a bare HTTPS origin");
await rm("dist", { recursive: true, force: true });
await mkdir("dist");
const assets = [
  "1.webp",
  "2.webp",
  "3.webp",
  "4.webp",
  "hero.webp",
  "logo.svg",
  "favicon.svg",
  "accordion.css",
  "accordion.js",
  "Readex-LICENSE.txt",
  "lenis.min.js",
  "Lenis-LICENSE.txt",
  "app.js",
  "system.css",
  "style.css",
  "readex.woff2",
  "vogera.woff2",
  "vogera-italic.woff2",
];
for (const file of assets) await copyFile("public/" + file, "dist/" + file);
const urls = [];
for (const lang of ["en", "ar"])
  for (const key of Object.keys(pages)) {
    const route = lang + "/" + (key ? key + "/" : "");
    const dir = "dist/" + route;
    const root = key ? "../../" : "../";
    await mkdir(dir, { recursive: true });
    urls.push(site.href + route);
    let html = render(
      "/" + route,
      site.href.slice(0, -1),
      Boolean(backend),
    ).replace(/(href|src)="\/(?!\/)([^"]*)"/g, (_, attr, value) => {
      const [, path, suffix] = value.match(/^([^?#]*)(.*)$/);
      const slash =
        /^(en|ar)(\/|$)/.test(path) && !path.endsWith("/") ? "/" : "";
      return attr + '="' + root + path + slash + (suffix || "") + '"';
    });
    if (backend)
      html = html.replace(
        'action="/submit/',
        'action="' + backend + "/submit/",
      );
    await writeFile(dir + "index.html", html);
  }
await copyFile("public/entry.html", "dist/index.html");
await writeFile(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((url) => "<url><loc>" + url + "</loc></url>").join("") +
    "</urlset>",
);
await writeFile(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + site + "sitemap.xml\n",
);
console.log("Exported", urls.length, "routes for", site.href);
