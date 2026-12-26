import "./gallery-build.js";
import express from "express";
import helmet from "helmet";
import multer from "multer";
import { rateLimit } from "express-rate-limit";
import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { forms, optional } from "./content.js";
import { render, pages } from "./view.js";
const app = express(),
  port = process.env.PORT || 3000,
  base = new URL(process.env.SITE_URL || "http://localhost:" + port).origin;
if (process.env.PROXY_HOPS)
  app.set("trust proxy", Number(process.env.PROXY_HOPS));
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests": base.startsWith("https") ? [] : null,
      },
    },
    strictTransportSecurity: base.startsWith("https"),
  }),
);
app.use(express.static("public", { maxAge: "1h" }));
app.get("/", (req, res) =>
  res
    .vary("Cookie")
    .redirect(
      /(?:^|; )lang=ar(?:;|$)/.test(req.headers.cookie || "") ? "/ar" : "/en",
    ),
);
app.get("/robots.txt", (_, res) =>
  res
    .type("txt")
    .send("User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml"),
);
const urls = ["en", "ar"].flatMap((lang) =>
  Object.keys(pages).map((p) => "/" + lang + (p ? "/" + p : "")),
);
app.get("/sitemap.xml", (_, res) =>
  res
    .type("xml")
    .send(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        urls.map((u) => "<url><loc>" + base + u + "</loc></url>").join("") +
        "</urlset>",
    ),
);
for (const url of urls) app.get(url, (_, res) => res.send(render(url, base)));
const upload = multer({
  limits: { fileSize: 5000000, files: 1, fields: 16, fieldSize: 12000 },
}).single("kit");
app.post(
  "/submit/:kind",
  rateLimit({ windowMs: 600000, limit: 12 }),
  (req, res, next) => {
    if (
      req.headers.origin !== base ||
      !Object.hasOwn(forms, req.params.kind) ||
      !req.is("multipart/form-data")
    )
      return res.sendStatus(403);
    upload(req, res, (err) => (err ? res.sendStatus(400) : next()));
  },
  async (req, res) => {
    const kind = req.params.kind,
      data = {};
    for (const key of forms[kind].split(" ")) {
      if (key === "kit") continue;
      const raw = req.body[key] ?? "";
      if (typeof raw !== "string") return res.sendStatus(400);
      const v = raw.trim();
      if (!v && optional.includes(key)) continue;
      const pattern = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^\+?[0-9 ()-]+$/,
        followers: /^\d{1,12}$/,
        instagram: /^https?:\/\/[^\s/]+/i,
        tiktok: /^https?:\/\/[^\s/]+/i,
      }[key];
      if (
        !v ||
        v.length > 3000 ||
        (pattern && !pattern.test(v)) ||
        (key === "phone" && !/^\d{7,15}$/.test(v.replace(/\D/g, "")))
      )
        return res.sendStatus(400);
      data[key] = v;
    }
    const pdf = req.file;
    if (
      pdf &&
      (kind !== "join" ||
        pdf.mimetype !== "application/pdf" ||
        pdf.buffer.subarray(0, 5).toString() !== "%PDF-" ||
        !pdf.buffer.includes("%%EOF"))
    )
      return res.sendStatus(400);
    const dir = process.env.DATA_DIR || "private";
    try {
      await mkdir(dir, { recursive: true, mode: 0o700 });
      await writeFile(
        dir + "/" + Date.now() + "-" + randomUUID() + ".json",
        JSON.stringify(
          {
            kind,
            date: new Date(),
            data,
            kitBase64: pdf?.buffer.toString("base64"),
          },
          null,
          2,
        ),
        { mode: 0o600, flag: "wx", flush: true },
      );
      res.sendStatus(201);
    } catch {
      res.sendStatus(503);
    }
  },
);
app.listen(port, () => console.log(base));
