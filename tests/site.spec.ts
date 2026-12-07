import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const activePages = ["/", "/about", "/events", "/watch", "/connect"];

test("public pages load with accessible content", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of activePages) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page).toHaveTitle(/Garden Community Fellowship/);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })), path).toEqual([]);
  }
  expect(errors).toEqual([]);
});

test("navigation and homepage do not advertise unlaunched ministries", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("link", { name: "Schedule" })).toHaveAttribute("href", "/events");
  for (const text of ["Ministries", "Meet the Team", "Plan Your Visit", "Get Involved", "Sermons", "Events & Outreach"]) {
    await expect(nav).not.toContainText(text);
  }
  await expect(page.locator("body")).not.toContainText(/seeds|sprouts|children's ministry|childrens ministry|explore ministries|learn about this ministry/i);
  const links = await page.locator("a[href]").evaluateAll((nodes) => nodes.map((a) => a.getAttribute("href")));
  for (const old of ["/ministries", "/team", "/plan-your-visit", "/get-involved", "/sermons"]) expect(links).not.toContain(old);
  await expect(page.locator(".home-highlights")).toContainText("Find Us");
  await expect(page.locator(".gather-strip")).toContainText("2931 Erskine Creek Rd");
  await expect(page.locator(".featured-events")).toContainText("Church Schedule");
});

test("schedule remains the central source for church gatherings", async ({ page }) => {
  await page.goto("/events");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Church Schedule");
  const rows = page.locator(".event-row");
  await expect(rows).toHaveCount(9);
  for (const [name, time] of [
    ["Sunday Service", "10:00 AM–12:00 PM"],
    ["Celebrate Recovery", "7:00–9:00 PM"],
    ["Men’s Bible Study", "6:00–8:00 PM"],
    ["Co-Ed Bible Study", "5:00–7:00 PM"],
    ["Women’s Bible Stories", "6:00–8:00 PM"],
  ]) {
    await expect(rows.filter({ has: page.getByRole("heading", { name, exact: true }) })).toContainText(time);
  }
  await expect(page.locator("body")).not.toContainText(/step study|outreach|sprouts|seeds/i);
  await expect(page.getByRole("complementary")).toContainText("café");
});

test("connect and watch retain YouTube, email and donation links", async ({ page }) => {
  await page.goto("/connect");
  await expect(page.getByRole("link", { name: /Donations/ })).toHaveAttribute("href", /forms\.ministryforms\.net/);
  await expect(page.getByRole("link", { name: /Write to us/ })).toHaveAttribute("href", "mailto:gcf.online.studios@gmail.com");
  await expect(page.locator(".connection-list").getByRole("link", { name: /YouTube/ })).toHaveAttribute("href", "https://www.youtube.com/@gardencommunityfellowshipg7681");
  await expect(page.locator("body")).not.toContainText(/discord|twitch|spotify|plan (?:a|your) visit/i);
  await page.goto("/watch");
  await expect(page.getByRole("link", { name: /Open YouTube/ })).toHaveAttribute("href", "https://www.youtube.com/@gardencommunityfellowshipg7681");
  await expect(page.locator("iframe, video")).toHaveCount(0);
});

test("approved beliefs remain intact", async ({ page }) => {
  await page.goto("/about");
  await expect(page.locator(".faith-statement p")).toHaveCount(9);
  await expect(page.locator(".faith-article")).toHaveCount(19);
  await expect(page.locator(".faith-statement")).toContainText("Every human life is valuable");
});

test("all live pages have server-rendered HTML without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const [route, title] of [
    ["/", "Home"], ["/about", "About Us"], ["/events", "Schedule"],
    ["/connect", "Connect"], ["/watch", "Watch Live"],
  ]) {
    await page.goto("http://127.0.0.1:4173" + route);
    await expect(page).toHaveTitle(title + " | Garden Community Fellowship");
    await expect(page.locator("h1")).toBeVisible();
  }
  await context.close();
});

test("mobile and desktop layouts remain usable", async ({ page }) => {
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator(".official-banner img")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (width <= 390) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await page.getByRole("navigation").getByRole("link", { name: "Schedule" }).click();
      await expect(page).toHaveURL(/events/);
    }
    for (const path of ["/about", "/events", "/connect", "/watch"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + " " + width).toBe(true);
    }
  }
});
