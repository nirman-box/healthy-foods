/**
 * End-to-end coverage for Fixes #40 and Fixes #41.
 * Run against a production server: BASE_URL=http://127.0.0.1:3001 node tests/e2e/roles.e2e.mjs
 */
import { chromium } from "playwright";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3001";

async function login(page, email) {
  await page.goto(`${base}/login`, { waitUntil: "domcontentloaded" });
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("secret");
  await page.getByRole("button", { name: "Sign in" }).click();
}

async function signOut(page) {
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForURL(/\/login/);
}

async function api(path, { method = "GET", body, cookie } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.getSetCookie?.() ?? [];
  const json = await res.json().catch(() => ({}));
  return { res, json, cookie: setCookie.map((item) => item.split(";")[0]).join("; ") };
}

const email = `e2e-sub-${Date.now()}@example.com`;
const signup = await api("/api/auth/signup", {
  method: "POST",
  body: { email, password: "secret", role: "subscriber" },
});
if (!signup.res.ok) throw new Error(`signup failed: ${JSON.stringify(signup.json)}`);
const plan = await api("/api/plans", {
  method: "POST",
  cookie: signup.cookie,
  body: { name: "repeating healthy-meal plan" },
});
if (!plan.res.ok) throw new Error(`start plan failed: ${JSON.stringify(plan.json)}`);
const drop = await api("/api/drop-off", {
  method: "POST",
  cookie: signup.cookie,
  body: { address: "12 Lake Road", pin: "560001" },
});
if (!drop.res.ok) throw new Error(`drop-off failed: ${JSON.stringify(drop.json)}`);
const catalog = await api("/api/catalog", { cookie: signup.cookie });
const millet = (catalog.json.meals ?? []).find((meal) => meal.name === "millet bowl");
if (!millet) throw new Error("catalog is missing millet bowl");
const booked = await api("/api/meals", {
  method: "POST",
  cookie: signup.cookie,
  body: { catalog_id: millet.catalog_id, slot: millet.slot },
});
if (!booked.res.ok) throw new Error(`book failed: ${JSON.stringify(booked.json)}`);

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? "/usr/local/bin/google-chrome",
  args: ["--no-sandbox"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

await login(page, "kitchen@example.com");
await page.waitForURL(/\/kitchen/);
await page.getByRole("heading", { name: "Kitchen queue" }).waitFor();
await page
  .getByRole("heading", { name: /millet bowl/i })
  .first()
  .waitFor();
await page.getByRole("button", { name: "Mark ready" }).first().waitFor();
await page.waitForTimeout(2500);
if (!page.url().includes("/kitchen")) {
  throw new Error(`kitchen bounced to ${page.url()}`);
}
await page.getByRole("heading", { name: "Kitchen queue" }).waitFor();
await page
  .getByRole("heading", { name: /millet bowl/i })
  .first()
  .waitFor();
await page.getByRole("button", { name: "Mark ready" }).first().click();
await page.getByText("Ready for delivery").first().waitFor();
await signOut(page);

await login(page, "delivery4@example.com");
await page.waitForURL(/\/delivery/);
await page.getByRole("heading", { name: "Ready drops" }).waitFor();
await page
  .getByText(/12 Lake Road/)
  .first()
  .waitFor();
await page.waitForTimeout(1500);
if (await page.getByText("Still working. Stay on this step.").count()) {
  throw new Error("delivery flashed Still working after the drop loaded");
}
if (await page.getByText("Loading ready drops.").count()) {
  throw new Error("delivery dropped back to a skeleton after the drop loaded");
}
const overflow = await page.evaluate(() => {
  return [...document.querySelectorAll("div.overflow-hidden")].some((card) => {
    const img = card.querySelector("img");
    if (!img) return false;
    const cardBox = card.getBoundingClientRect();
    const imgBox = img.getBoundingClientRect();
    return imgBox.left < cardBox.left - 1 || imgBox.right > cardBox.right + 1;
  });
});
if (overflow) throw new Error("delivery photo overflows its card");
await page
  .getByText(/12 Lake Road/)
  .first()
  .waitFor();
await signOut(page);

await login(page, "admin4@example.com");
await page.waitForURL(/\/admin/);
await page.getByText(/Counts booked/).waitFor();
await page.waitForTimeout(1500);
if (await page.getByText("Still working. Stay on this step.").count()) {
  throw new Error("admin flashed Still working after the dashboard loaded");
}
if (await page.getByText("Loading the dashboard.").count()) {
  throw new Error("admin dropped back to a loading state after the dashboard loaded");
}
await page.getByRole("button", { name: "Meals" }).click();
await page
  .getByText(/millet bowl/i)
  .first()
  .waitFor();
await page.waitForTimeout(800);
if (await page.getByText("Still working. Stay on this step.").count()) {
  throw new Error("admin flashed Still working after opening meals");
}
if (await page.getByText("Loading the dashboard.").count()) {
  throw new Error("admin dropped back to a loading state after opening meals");
}

await browser.close();
console.log("roles e2e passed");
