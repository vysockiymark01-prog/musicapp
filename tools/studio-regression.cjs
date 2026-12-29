const { chromium } = require("playwright-core"),
  fs = require("node:fs"),
  path = require("node:path"),
  assert = require("node:assert/strict");
const root = path.resolve(__dirname, ".."),
  origin = "https://music.test/";
async function page(b) {
  const p = await b.newPage({
    viewport: { width: 320, height: 650 },
    serviceWorkers: "block",
  });
  p.setDefaultTimeout(3500);
  p.on("pageerror", (err) => {
    console.error(err);
    process.exitCode = 1;
  });
  p.on("dialog", (d) => d.accept());
  await p.route("**/*", (r) => {
    const u = new URL(r.request().url()),
      f = decodeURIComponent(u.pathname.slice(1)).normalize("NFC");
    if (
      u.origin + "/" !== origin ||
      f.includes("..") ||
      !fs.existsSync(path.join(root, f))
    )
      return r.abort();
    return r.fulfill({ path: path.join(root, f) });
  });
  await p.addInitScript(() => {
    localStorage.musicapp_onboarding_seen = "1";
    localStorage.musicapp_theme = "dark";
    localStorage.mvpro3 = '{"Andante":"known"}';
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: (text) => (window.copied = text) },
    });
  });
  return p;
}
async function run(b) {
  const p = await page(b),
    click = (a) => p.click("[data-action=" + a + "]"),
    go = async (id) => {
      await p.goto(origin + "studio/index.html#" + id);
      await p.waitForFunction((id) => mode === id, id);
    };
  await p.goto(origin + "index.html");
  assert.equal(await p.locator("#studioNav a").count(), 8);
  await p.click("#studioNav a");
  await p.waitForSelector("[data-action=launch]");
  assert.equal(await p.getAttribute("html", "data-theme"), "dark");
  for (const tab of [
    "start",
    "review",
    "exam",
    "teacher",
    "events",
    "lessons",
    "score",
    "awards",
  ]) {
    await go(tab);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      tab,
    );
  }
  assert.equal(await p.evaluate(() => bank.length), 36);
  const test = async (type, n, miss) => {
    await go(type);
    await click("launch");
    for (let i = 0; i < n; i++) {
      await p.click(
        '[data-action=answer][data-value="' + (i < miss ? 1 : 0) + '"]',
      );
      if (type === "exam")
        assert.equal(await p.locator("#feedback .bad").count(), 0);
      await click("next");
    }
    assert.equal(
      await p.innerText(".big"),
      Math.round(((n - miss) * 100) / n) + "%",
    );
  };
  await test("start", 12, 2);
  await p.reload();
  assert.equal(await p.evaluate(() => data.wrong.length), 2);
  await test("review", 2, 0);
  assert.equal(await p.evaluate(() => data.wrong.length), 0);
  await test("exam", 18, 0);
  const d = p.waitForEvent("download");
  await click("download");
  const file = await (await d).path();
  const t = await page(b);
  await t.goto(origin + "studio/index.html#teacher");
  await t.fill("#group input", "3 А");
  await t.click("#group button");
  await t.fill("#pupil input", "Ученик 1");
  await t.click("#pupil button");
  await t.setInputFiles("[data-pupil]", file);
  await t.waitForSelector("[data-action=removeResult]", { state: "attached" });
  await t.reload();
  assert.match(await t.innerText("main"), /18\/18/);
  await t.setInputFiles("[data-pupil]", file);
  await t.waitForSelector("#notice:not([hidden])");
  assert.equal(await t.locator("[data-action=removeResult]").count(), 1);
  assert(
    !(await t.evaluate(() =>
      validated({
        ...data.classes[0].students[0].results[0],
        format: "music-result-1",
        right: 99,
      }),
    )),
  );
  await t.reload();
  assert.match(await t.innerText("main"), /18\/18/);
  await go("events");
  await p.fill("[name=name]", "Концерт <b>");
  await p.fill("[name=place]", "Зал");
  await p.fill("[name=when]", "2030-04-10T15:30");
  await p.click("#concert button");
  await click("share");
  await t.goto(await p.evaluate(() => window.copied));
  await t.click("[data-action=addPoster]");
  await t.waitForSelector("[data-action=share]");
  assert.match(await t.innerText("main"), /Концерт <b>/);
  await go("score");
  await p.selectOption("#piece", "2");
  await click("play");
  await p.waitForFunction(() => beat > 0.2);
  await click("play");
  await p.click('[data-beat="8"] rect');
  assert.equal(await p.evaluate(() => beat), 8);
  await click("rewind");
  await p.focus("#bpm");
  await p.keyboard.press("End");
  await click("play");
  await p.waitForFunction(() => data.badges.played, null, { timeout: 9000 });
  await go("awards");
  await p.reload();
  assert.equal(await p.evaluate(() => Object.keys(data.badges).length), 4);
  assert.equal(
    await p.evaluate(() => localStorage.mvpro3),
    '{"Andante":"known"}',
  );
  await p.goto(origin + "index.html");
  assert.equal(
    await p
      .locator(".ach-badge.unlocked")
      .filter({ hasText: "Экзамен без ошибок" })
      .count(),
    1,
  );
  console.log(
    "OK studio: 8 pages, 32 answers, review, results, classes, concert link, score, medals",
  );
}
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--mute-audio"],
  });
  try {
    await run(b);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
