import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import { AxeBuilder } from "@axe-core/playwright";

const url = process.env.TEST_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({ channel: "chrome" });
await mkdir(".checks", { recursive: true });

async function check(width, height) {
  const mobile = width <= 760;
  const context = await browser.newContext({
    viewport: { width, height }, hasTouch: mobile, isMobile: mobile, reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (!r.ok() && r.status() >= 400) errors.push(r.url()); });
  const shot = name => page.screenshot({path: `.checks/${name}-${width}.png`});
  const audit = async () => {
    const {violations} = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    errors.push(...violations.map(v => [v.id, v.nodes.map(n => [n.target, n.failureSummary])]));
  };
  await page.goto(url, {waitUntil: "networkidle"});
  await page.evaluate(() => document.fonts.ready);
  const checkWidth = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
  await checkWidth();
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await shot("home");
  const next = page.getByRole("button", { name: "Следующий кадр" });
  await next.click();
  assert.match(await page.locator("h1").innerText(), /Поцелуй/);
  await page.keyboard.press("ArrowRight");
  assert.match(await page.locator("h1").innerText(), /Пусть/);
  await next.click();
  assert.match(await page.locator("h1").innerText(), /Удовольствие/);
  await page.getByRole("button", { name: "English" }).click();
  await page.waitForSelector('html[lang="en"]');
  await checkWidth();
  await shot("english");
  await page.getByRole("button", { name: "Русский" }).click();
  if (mobile) {
    await page.locator(".hamburger").click();
    await shot("menu");
    await page.locator(".menu a").first().click();
    assert.equal(await page.locator(".menu").isVisible(), false);
  } else {
    await page.locator(".hero-copy a").click();
  }
  await page.waitForURL("**/#about");
  await shot("story");
  await page.locator(".story a").click();
  await page.waitForURL("**/#collection");
  await shot("collection");
  const cherry = page.locator(".editions button").nth(1);
  await cherry.click();
  await page.locator(".view-frame img").evaluate(img => img.decode());
  await shot("viewer");
  assert.equal(await page.locator("h3").textContent(), "Спелая вишня");
  await page.keyboard.press("ArrowRight");
  assert.equal(await page.locator("h3").textContent(), "Морская соль");
  await checkWidth();
  await audit();
  await page.keyboard.press("Escape");
  assert.equal(await cherry.evaluate(node => document.activeElement === node), true);
  await page.locator("footer").scrollIntoViewIfNeeded();
  await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())));
  await checkWidth();
  await audit();
  await page.locator(".back").click();
  await page.waitForURL("**/#home");
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.reload({waitUntil:"networkidle"});
  await page.locator(".hero-copy a").click();
  await page.waitForFunction(() => window.scrollY >= document.querySelector("#about").offsetTop - 1);
  await page.waitForFunction(() => !document.querySelector("#about [data-waiting]"));
  await context.close();
  assert.deepEqual(errors, []);
  console.log(`OK — ${width} × ${height}`);
}

try {
  await Promise.all([check(390, 844), check(1440, 900)]);
} finally {
  await browser.close();
}
