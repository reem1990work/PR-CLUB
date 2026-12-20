import { mkdir, rm, writeFile, copyFile } from "node:fs/promises";
import { pages, render } from "./view.js";
const site = new URL("https://reem1990work.github.io/PR-CLUB/");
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
  "DM-LICENSE.txt",
  "Arabic-LICENSE.txt",
  "app.js",
  "style.css",
  "en.woff2",
  "ar.woff2",
];
for (const file of assets) await copyFile("public/" + file, "dist/" + file);
const urls = [];
for (const lang of ["en", "ar"])
  for (const key of Object.keys(pages)) {
    const route = lang + "/" + (key ? key + "/" : "");
    const dir = "dist/" + route;
    await mkdir(dir, { recursive: true });
    urls.push(site.href + route);
    const notice =
      lang === "ar"
        ? "استقبال الطلبات عبر الموقع غير متاح حالياً. لن تُرسل أي بيانات."
        : "Online submissions are currently unavailable. No information will be sent.";
    let html = render("/" + route, site.href.slice(0, -1)).replace(
      /(href|src)="\/(?!\/)([^"]*)"/g,
      (_, attr, value) => {
        const [path, query] = value.split("?");
        const slash =
          /^(en|ar)(\/|$)/.test(path) && !path.endsWith("/") ? "/" : "";
        return (
          attr +
          '="' +
          site.pathname +
          path +
          slash +
          (query ? "?" + query : "") +
          '"'
        );
      },
    );
    if (backend)
      html = html.replace(
        'action="/submit/',
        'action="' + backend + "/submit/",
      );
    else
      html = html
        .replace(
          /<form action="[^"]+"/,
          '<p role="note">' + notice + '</p><form inert aria-disabled="true"',
        )
        .replace(/<(input|textarea|button)\b/g, (tag) =>
          tag === "<button" ? tag : tag + " disabled",
        )
        .replace('<button class="btn"', '<button disabled class="btn"');
    await writeFile(dir + "index.html", html);
  }
await writeFile(
  "dist/index.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GLOBAL PR CLUB</title><link rel="canonical" href="${site}en/"><script>location.replace((/(?:^|; )lang=ar(?:;|$)/.test(document.cookie)?"ar/":"en/")+location.search+location.hash)</script><a href="en/">English</a> · <a href="ar/" lang="ar">العربية</a></html>`,
);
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
