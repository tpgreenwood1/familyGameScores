import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name, exact: true });
const score = (page: Page) => page.getByTestId("entry-score");
const scoreRow = (page: Page, name: string) =>
  page.getByRole("list", { name: "Scores" }).getByRole("listitem").filter({ hasText: name });

async function addPlayers(page: Page, names: string[]) {
  for (const name of names) {
    await page.getByLabel("New player").fill(name);
    await button(page, "Add").click();
    await expect(page.getByRole("button", { name: new RegExp(name) })).toBeVisible();
  }
}

async function startGame(page: Page, names = ["Ann", "Bob"]) {
  await page.goto("/");
  await page.getByRole("link", { name: /^Flip 7/ }).click();
  await addPlayers(page, names);
  await button(page, `Start with ${names.length} players`).click();
  await expect(page.getByRole("heading", { name: "Round 1" })).toBeVisible();
}

async function type(page: Page, points: number) {
  for (const digit of String(points)) await button(page, digit).click();
}

const openRound = (page: Page) => page.getByRole("link", { name: /^(Score|Finish) round/ }).click();

async function playRound(page: Page, points: number[]) {
  await openRound(page);
  for (const [i, p] of points.entries()) {
    await type(page, p);
    if (i < points.length - 1) await button(page, /^Next: /).click();
  }
  await button(page, "Save round").click();
  await expect(page.getByRole("heading", { name: "Round by round" })).toBeVisible();
}

test("players survive closing the app, and a repeat game starts in three taps or fewer", async ({ page, context }) => {
  await startGame(page);
  await page.close();

  const reopened = await context.newPage();
  await reopened.goto("/");
  await reopened.getByRole("link", { name: /^Flip 7/ }).click();
  await button(reopened, "Start with 2 players").click();
  await expect(reopened.getByRole("heading", { name: "Round 1" })).toBeVisible();
  await expect(scoreRow(reopened, "Ann")).toContainText("Deals this round");
});

test("212 beats 205 after the same round, then rematch and history", async ({ page }) => {
  await startGame(page);
  await playRound(page, [150, 100]);
  await expect(scoreRow(page, "Ann")).toContainText("Leading");
  await expect(scoreRow(page, "Ann")).toContainText("50 to go");
  await expect(scoreRow(page, "Bob")).toContainText("Deals this round");
  await playRound(page, [55, 112]);
  await expect(page.getByRole("heading", { name: "Bob wins!" })).toBeVisible();

  await button(page, "Rematch").click();
  await expect(page.getByRole("heading", { name: "Round 1" })).toBeVisible();
  await page.goto("/history/");
  await expect(page.getByRole("link", { name: /Bob won Flip 7.*Bob 212, Ann 205/ })).toBeVisible();
});

test("a tie at 200 or more starts another round", async ({ page }) => {
  await startGame(page);
  await playRound(page, [105, 105]);
  await playRound(page, [105, 105]);
  await expect(page.getByText("It’s a tie at 210! Everyone plays another round.")).toBeVisible();
  await playRound(page, [3, 4]);
  await expect(page.getByRole("heading", { name: "Bob wins!" })).toBeVisible();
});

test("Bust records 0 and moves on; a second Flip 7 is blocked; scores cap at 156", async ({ page }) => {
  await startGame(page, ["Ann", "Bob", "Cat"]);
  await openRound(page);
  await button(page, "Bust").click();
  await expect(page.getByRole("heading", { name: "Bob" })).toBeVisible();

  // Flip 7 works before the number as well as after it.
  await button(page, "Flip 7 +15").click();
  await type(page, 157);
  await expect(page.getByText("The most the cards can score is 156.")).toBeVisible();
  await expect(score(page)).toHaveText("30");
  await button(page, "Next: Cat").click();
  await expect(button(page, "Bob has Flip 7")).toBeDisabled();
  await type(page, 20);
  await button(page, "Save round").click();
  await expect(scoreRow(page, "Ann")).toContainText("200 to go");
  await expect(scoreRow(page, "Bob")).toContainText("30");
  await expect(scoreRow(page, "Cat")).toContainText("20");
});

test("editing round 2 recalculates totals and the winner", async ({ page }) => {
  await startGame(page);
  await playRound(page, [50, 50]);
  await playRound(page, [90, 20]);
  await playRound(page, [70, 100]);
  await expect(page.getByRole("heading", { name: "Ann wins!" })).toBeVisible();

  await page.getByRole("link", { name: /^Round 2, Bob/ }).click();
  await type(page, 80);
  await button(page, "Save changes").click();
  await expect(page.getByRole("heading", { name: "Bob wins!" })).toBeVisible();

  await page.getByRole("link", { name: /^Round 2, Ann/ }).click();
  await button(page, "Bust").click();
  await page.getByRole("button", { name: /^Bob/ }).click();
  await type(page, 0);
  await button(page, "Save changes").click();
  await expect(page.getByRole("heading", { name: "Round 4" })).toBeVisible();
  await expect(scoreRow(page, "Ann")).toContainText("120");
  await expect(scoreRow(page, "Bob")).toContainText("150");
});

test("closing mid-round keeps typed scores, and undo brings a round back", async ({ page, context }) => {
  await startGame(page);
  await openRound(page);
  await type(page, 37);
  await page.close();

  const reopened = await context.newPage();
  await reopened.goto("/");
  await reopened.getByRole("link", { name: /Resume game/ }).click();
  await openRound(reopened);
  await expect(reopened.getByRole("button", { name: /^Ann/ })).toContainText("37");
  await type(reopened, 12);
  await button(reopened, "Save round").click();

  await button(reopened, "Undo round 1").click();
  await expect(scoreRow(reopened, "Ann")).toContainText("200 to go");
  await openRound(reopened);
  await expect(reopened.getByRole("button", { name: /^Ann/ })).toContainText("37");
  await expect(reopened.getByRole("button", { name: /^Bob/ })).toContainText("12");
});

test("an unfinished game can be deleted from the home screen", async ({ page }) => {
  await startGame(page);
  await playRound(page, [10, 20]);
  // The last line-up is already chosen, so adding Cat makes three.
  await page.goto("/new/?game=flip7");
  await addPlayers(page, ["Cat"]);
  await button(page, "Start with 3 players").click();
  await expect(page.getByRole("heading", { name: "Round 1" })).toBeVisible();
  await page.goto("/");
  const resume = page.getByRole("link", { name: /Resume game/ });
  await expect(resume).toHaveCount(2);

  await button(page, "Delete game with Ann, Bob").click();
  await button(page, "Keep game").click();
  await expect(resume).toHaveCount(2);

  await button(page, "Delete game with Ann, Bob").click();
  await button(page, "Delete game").click();
  await expect(resume).toHaveCount(1);
  await page.reload();
  await expect(resume).toHaveCount(1);
  await expect(resume).toContainText("Ann, Bob, Cat");
});

test("starts in Space race, and a theme chosen in settings is remembered", async ({ page }) => {
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  await page.goto("/settings/");
  expect(await theme()).toBe("space");
  await expect(page.getByLabel("Space race")).toBeChecked();

  await page.getByText("Sky world").click();
  expect(await theme()).toBe("sky");
  await page.goto("/");
  expect(await theme()).toBe("sky");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#4CC4FF");
  await page.goto("/settings/");
  await expect(page.getByLabel("Sky world")).toBeChecked();
});

test("works offline after the first visit", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.close();
  await context.setOffline(true);

  const offline = await context.newPage();
  await startGame(offline);
  await playRound(offline, [10, 20]);
  await offline.reload();
  await expect(scoreRow(offline, "Bob")).toContainText("180 to go");
  for (const [path, title] of [["/players", "Players"], ["/history/", "History"], ["/settings/", "Settings"]] as const) {
    await offline.goto(path);
    await expect(offline.getByRole("heading", { name: title, exact: true })).toBeVisible();
  }
});

test("export, clear data, import restores players and history", async ({ page, browser }, info) => {
  await startGame(page);
  await playRound(page, [150, 100]);
  await playRound(page, [55, 112]);
  await page.goto("/settings/");
  const download = page.waitForEvent("download");
  await button(page, "Export backup").click();
  const file = info.outputPath("backup.json");
  await (await download).saveAs(file);
  expect(JSON.parse(await readFile(file, "utf8")).matches).toHaveLength(1);

  // A new context is a phone with no data.
  const empty = await (await browser.newContext()).newPage();
  await empty.goto("/settings/");
  await empty.getByLabel("Backup file").setInputFiles(file);
  await button(empty, "Import and replace").click();
  await expect(empty.getByText("Backup imported.")).toBeVisible();
  await empty.goto("/players/");
  await expect(empty.getByText("Ann", { exact: true })).toBeVisible();
  await empty.goto("/history/");
  await expect(empty.getByRole("link", { name: /Bob won Flip 7/ })).toBeVisible();
});

test("players can be renamed, recoloured and removed, and history keeps the name", async ({ page }) => {
  await startGame(page);
  await playRound(page, [150, 100]);
  await playRound(page, [55, 112]);
  await page.goto("/players/");
  await button(page, "Edit Bob").click();
  await page.getByLabel("Name", { exact: true }).fill("ann");
  await button(page, "Save player").click();
  await expect(page.getByText(/already a player called ann/)).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill("Bobby");
  await page.getByText("Lime").locator("..").click();
  await button(page, "Save player").click();
  await button(page, "Edit Bobby").click();
  await expect(page.getByLabel("Lime")).toBeChecked();
  await button(page, "Remove").click();
  await button(page, "Remove player").click();
  await expect(page.getByText("Bobby")).toHaveCount(0);
  await page.goto("/history/");
  await expect(page.getByRole("link", { name: /Bobby won Flip 7/ })).toBeVisible();
});

test("the card calculator works out the score and switches Flip 7 on", async ({ page }) => {
  await startGame(page);
  await openRound(page);
  await button(page, "Cards").click();
  for (const card of ["5", "10", "x2", "+4"]) await button(page, card).click();
  await expect(score(page)).toHaveText("34");
  for (const card of ["0", "1", "2", "3", "4"]) await button(page, card).click();
  await expect(score(page)).toHaveText("69");
  await expect(page.getByText("54 plus 15 for Flip 7")).toBeVisible();
  await expect(button(page, "12")).toBeDisabled();
  await button(page, "Next: Bob").click();
  for (const card of ["1", "2", "3", "4", "5", "6"]) await button(page, card).click();
  await expect(button(page, "7")).toBeDisabled();
});

for (const theme of ["space", "sky", "show"]) {
  test(`fits a 375 px screen with 44 px tap targets (${theme})`, async ({ page }, info) => {
    await page.addInitScript((id) => localStorage.setItem("theme", id), theme);
    const check = async (name: string) => {
      await page.waitForTimeout(600); // let the progress bars settle for the picture
      await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true });
      const found = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        small: [...document.querySelectorAll("a, button, input:not(.sr-only):not(.hidden), label:has(input)")]
          .map((el) => ({ text: el.textContent || el.getAttribute("aria-label"), box: el.getBoundingClientRect() }))
          .filter(({ box }) => box.width < 44 || box.height < 44)
          .map(({ text, box }) => `${text} ${box.width}x${box.height}`),
      }));
      expect(found, name).toEqual({ overflow: 0, small: [] });
    };

    await startGame(page, ["Ann", "Bob", "Christopher-James", "Dee"]);
    await playRound(page, [45, 62, 0, 31]);
    await playRound(page, [60, 38, 71, 0]);
    await check("scoreboard");
    // The table scrolls behind the main button, never over it.
    expect(
      await page.getByRole("link", { name: "Score round 3" }).evaluate((link) => {
        const box = link.getBoundingClientRect();
        return link.contains(document.elementFromPoint(box.left + 20, box.top + box.height / 2));
      }),
    ).toBe(true);
    await openRound(page);
    await type(page, 48);
    await check("round-entry");
    // Everything needed to type a score is on screen without scrolling.
    expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBe(0);
    await button(page, "Cards").click();
    await check("cards");
    await page.goto("/");
    await check("home");
    await page.goto("/new/?game=flip7");
    await expect(button(page, "Start with 4 players")).toBeVisible();
    await check("choose-players");
    await page.goto("/players/");
    await button(page, "Edit Ann").click();
    await check("players");
    await page.goto("/settings/");
    await check("settings");
    await page.goto("/");
    await page.getByRole("link", { name: /Resume game/ }).click();
    await openRound(page);
    await page.getByRole("button", { name: /^Ann/ }).click();
    await type(page, 100);
    await button(page, /^Next: /).click();
    for (const p of [5, 20, 9]) {
      await type(page, p);
      const next = button(page, /^Next: /);
      if (await next.isVisible()) await next.click();
    }
    await button(page, "Save round").click();
    await expect(page.getByRole("heading", { name: "Ann wins!" })).toBeVisible();
    await check("winner");
    await page.goto("/history/");
    await check("history");
  });
}
