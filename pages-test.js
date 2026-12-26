import { chromium } from "playwright";
import assert from "node:assert/strict";
import express from "express";
import { pages } from "./view.js";
const live = process.argv.includes("--live");
const app = express();
app.use(express.static("dist"));
const preview = process.env.PREVIEW_URL;
const server = live || preview ? null : app.listen(3140);
const publicRoot = "https://globalprclub.com/";
const root = live ? publicRoot : preview || "http://localhost:3140/";
const entry = (!live && process.env.PREVIEW_ENTRY) || root;
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH,
});
const errors = [];
try {
  await Promise.all(
    [390, 1440].map(async (width) => {
      const page = await browser.newPage({
        viewport: { width, height: 850 },
        isMobile: width < 500,
        hasTouch: width < 500,
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(12000);
      page.on("pageerror", (err) => errors.push(err.message));
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push([r.url(), r.status()]);
      });
      page.on("requestfailed", (r) => errors.push([r.url(), r.failure()]));
      await page.goto(entry);
      await page.waitForURL(root + "en/");
      await page.evaluate(() => document.fonts.ready);
      const routes = new Set(
        ["en", "ar"].flatMap((l) =>
          Object.keys(pages).map((k) => root + l + "/" + (k ? k + "/" : "")),
        ),
      );
      for (const url of routes) {
        const lang = url.slice(root.length, root.length + 2);
        assert.equal((await page.goto(url)).status(), 200, url);
        assert.equal(
          await page.locator("html").getAttribute("dir"),
          lang === "ar" ? "rtl" : "ltr",
        );
        assert.equal(
          await page.locator("link[rel=canonical]").getAttribute("href"),
          url.replace(root, publicRoot),
        );
        const info = await page.evaluate(async () => {
          await Promise.all(
            [...document.images].map((img) => {
              img.loading = "eager";
              return img.decode();
            }),
          );
          await document.fonts.ready;
          return {
            width: document.documentElement.scrollWidth,
            fonts: [...document.fonts]
              .filter((f) => f.status === "loaded")
              .map((f) => f.family),
            links: [...document.links]
              .filter((a) => a.origin === location.origin)
              .map((a) => a.href.split(/[?#]/)[0]),
          };
        });
        assert.equal(info.width, width, url);
        assert.ok(info.fonts.includes("Readex"));
        if (lang === "en") assert.ok(info.fonts.includes("Vogera"), url);
        if (width > 700 && (await page.locator("#events").count())) {
          const tops = await page
            .locator(".gallery img")
            .evaluateAll((images) =>
              images.map((image) => image.getBoundingClientRect().top),
            );
          for (let i = 1; i < tops.length; i += 2)
            assert.equal(tops[i], tops[i - 1], url);
        }
        assert.ok((await page.locator("h1").count()) === 1);
        for (const href of info.links) assert.ok(routes.has(href), href);
        if (/\/(brands|join|contact)\/$/.test(url)) {
          assert.equal(await page.locator("form").count(), 0);
          assert.ok(await page.locator("[role=note]").isVisible());
          assert.ok(
            await page.locator(".offline a[href^='mailto:']").isVisible(),
          );
          assert.ok(
            await page
              .locator("aside a[href='https://wa.me/9647702775669']")
              .isVisible(),
          );
        }
        if (url.endsWith("/" + lang + "/")) {
          await page.screenshot({
            path:
              "/tmp/pr-" + (live ? "live" : "local") + width + lang + ".png",
          });
          await page.click(".slides button:last-child");
          const selected = page.locator('.frame[aria-pressed="true"]');
          assert.equal(await selected.getAttribute("data-service"), "4");
          await selected.locator("img").evaluate((i) => i.decode());
          assert.equal(
            await page.locator(".caption a").evaluate((a) => a.href),
            url + "services/#service-4",
          );
          await selected.press(lang === "ar" ? "ArrowLeft" : "ArrowRight");
          assert.equal(await selected.getAttribute("data-service"), "0");
          assert.ok(await selected.evaluate((el) => el.matches(":focus")));
          assert.equal(await page.locator("html.lenis").count(), 0);
          await page.click(".dark summary");
          await page.waitForFunction(() =>
            document.querySelector(".dark img").src.endsWith("/1.webp"),
          );
          await page.locator(".dark img").evaluate((i) => i.decode());
          if (width < 500) await page.tap("button.mobile");
          await page.locator("nav a").nth(1).click();
          await page.waitForURL(url + "about/");
          await page.evaluate(() => document.fonts.ready);
        }
      }
      await page.goto(entry);
      await page.waitForURL(root + "ar/");
      await page.evaluate(() => document.fonts.ready);
      await page.locator(".langs a[lang=en]").click();
      await page.waitForURL(root + "en/");
      await page.evaluate(() => document.fonts.ready);
      console.log(width, "passed", routes.size, "routes", root);
    }),
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server?.close();
}
