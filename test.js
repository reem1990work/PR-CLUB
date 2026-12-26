import { chromium } from "playwright";
import { spawn } from "node:child_process";
import {
  mkdtemp,
  readdir,
  readFile,
  rename,
  writeFile,
  rm,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
import { pages } from "./view.js";
const root = await mkdtemp(tmpdir() + "/pr-test-"),
  dir = root + "/data",
  base = "http://localhost:3139";
const server = spawn(process.execPath, ["server.js"], {
  env: { ...process.env, PORT: "3139", SITE_URL: base, DATA_DIR: dir },
});
await new Promise((resolve, reject) => {
  server.stdout.once("data", resolve);
  server.once("exit", () => reject(Error("Test server failed to start")));
});
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH,
});
try {
  const errors = [];
  for (const lang of ["en", "ar"]) {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(3500);
    page.on("pageerror", (err) => errors.push(err.message));
    for (const width of [390, 820, 1440]) {
      await page.setViewportSize({ width, height: 845 });
      for (const k of Object.keys(pages)) {
        const url = base + "/" + lang + (k ? "/" + k : "");
        assert.equal((await page.goto(url)).status(), 200);
        await page.evaluate(() => document.fonts.ready);
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
          url + " " + width,
        );
        for (const href of await page
          .locator("a")
          .evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
          if (href.startsWith("#"))
            assert.equal(await page.locator(href).count(), 1);
          else if (href.startsWith("/"))
            assert.ok((await page.request.get(base + href)).ok(), href);
        }
        if (!k) {
          await page.click(".slides button:last-child");
          assert.equal(await page.textContent("output"), "04");
          if (width < 1000) {
            await page.click("button.mobile");
            await page.keyboard.press("Escape");
            assert.equal(await page.isVisible("nav"), false);
          }
          await page.click(".regions details:nth-child(2) summary");
          await page.click(".dark details:first-of-type summary");
        }
        if (k === "talent") {
          for (const el of await page.locator("select").all()) {
            await el.selectOption({ index: 1 });
            assert.ok(
              (await page.locator(".cards article:visible").count()) > 0,
            );
            await el.selectOption({ index: 0 });
          }
          await page.locator("select").nth(0).selectOption({ index: 1 });
          await page.locator("select").nth(1).selectOption({ index: 2 });
          assert.ok(await page.isVisible("#empty"));
          await page.click("#reset");
          assert.equal(await page.locator(".cards article:visible").count(), 6);
        }
        if (width !== 390 || !["brands", "join", "contact"].includes(k))
          continue;
        await page.click("form button");
        assert.ok(await page.isVisible("[aria-invalid]"));
        for (const el of await page.locator("[required]").all())
          await el.fill(
            {
              email: "test@example.org",
              phone: "+971 500000000",
              followers: "100",
            }[await el.getAttribute("name")] || "Test",
          );
        if (k === "join")
          await page.setInputFiles("input[type=file]", {
            name: "kit.pdf",
            mimeType: "application/pdf",
            buffer: Buffer.from("%PDF-1.5\n%%EOF"),
          });
        async function submit(code) {
          const response = page.waitForResponse((r) =>
            r.url().includes("/submit/"),
          );
          await page.click("form button");
          assert.equal((await response).status(), code);
          await page.waitForSelector("form button:enabled");
        }
        if (k === "contact") {
          await rename(dir, dir + "-backup");
          await writeFile(dir, "blocked");
          await submit(503);
          await rm(dir);
          await rename(dir + "-backup", dir);
        }
        await submit(201);
      }
    }
    await page.goto(base);
    assert.equal(page.url(), base + "/" + lang);
    await page.close();
  }
  assert.deepEqual(errors, []);
  const files = await readdir(dir);
  assert.equal(files.length, 6);
  for (const file of files) {
    const record = JSON.parse(await readFile(dir + "/" + file));
    if (record.kind === "join") assert.ok(record.kitBase64);
  }
  console.log(
    "All routes, links, layouts, interactions and submissions passed",
  );
} finally {
  server.kill();
  await browser.close();
  await rm(root, { recursive: true });
}
