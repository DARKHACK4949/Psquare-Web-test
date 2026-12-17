import { test, expect } from "./fixtures";

test("North America homepage renders every section", async ({ page }) => {
  await page.goto("/na");
  await expect(page).toHaveTitle(/Software built around the way your business works/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-CA");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Software built around the way your business works.",
    }),
  ).toBeVisible();
  for (const name of [
    "We design the products behind ambitious businesses.",
    "Built for real work.",
    "From problem to production.",
    "Let’s make work work better.",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name })).toHaveCount(1);
  }
  // Phones show a shorter "Trusted by" heading.
  await expect(
    page.getByRole("heading", {
      level: 2,
      name: /^Trusted by 50\+ businesses( across 20\+ industries)?\.$/,
    }),
  ).toHaveCount(1);
  const ld = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(ld ?? "{}")["@type"]).toBe("Organization");
});

test("Global homepage renders every section", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Software designed around how your business works/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Software, designed around how your business actually works.",
    }),
  ).toBeVisible();
  for (const name of [
    "We design the products behind ambitious businesses.",
    "Built for real work.",
    "From problem to production.",
    "Let’s make work work better.",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name })).toHaveCount(1);
  }
  await expect(page.locator('link[rel="alternate"][hreflang="en-CA"]')).toHaveAttribute(
    "href",
    /\/na$/,
  );
});

for (const [base, label] of [
  ["", "Start a project"],
  ["/na", "Book a demo"],
] as const) {
  test(`every ${label} CTA routes to the ${base || "global"} contact page`, async ({ page }) => {
    await page.goto(base || "/");
    const ctas = page.locator('a[data-track="cta_book_demo_click"]');
    expect(await ctas.count()).toBeGreaterThanOrEqual(3);
    for (const href of await ctas.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
      expect(href).toBe(`${base}/start-a-project`);
    }
    await page.getByRole("main").getByRole("link", { name: label }).first().click();
    await expect(page).toHaveURL(new RegExp(`${base}/start-a-project$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(/Let’s talk about/);
  });
}

test("each edition links only to its own pages, its 404 included", async ({ page }) => {
  for (const [url, na] of [
    ["/start-a-project", false],
    ["/na/start-a-project", true],
    ["/na/no-such-page", true],
  ] as const) {
    await page.goto(url);
    const hrefs = await page.$$eval("a[href^='/']", (as) => as.map((a) => a.getAttribute("href")!));
    const site = hrefs.filter((h) => !/^\/(_next|images|media)\//.test(h));
    expect(site.length).toBeGreaterThan(5);
    for (const h of site) expect(/^\/na(\/|#|$)/.test(h), `${url} links to ${h}`).toBe(na);
  }
});

test("unknown URLs get the 404 page", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  // The visible title is decorative (each word also has a blurred copy); its accessible name is the text.
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "This page took a different route.",
  );
});

test("a missing /na page gets the North America 404, drawn on the server", async ({ request }) => {
  for (const url of ["/na/no-such-page", "/na/work/no-such-project", "/na/about/extra"]) {
    const res = await request.get(url);
    expect(res.status(), url).toBe(404);
    // The page arrives built: its links are in the HTML, not only in the data the browser draws from.
    const html = (await res.text()).replace(/<script[\s\S]*?<\/script>/g, "");
    expect(html, url).not.toContain("__next_error__");
    expect(html, url).toContain('href="/na/work"');
    expect(html, url).toContain('name="robots" content="noindex');
  }
  // Real pages still get through.
  for (const url of ["/na", "/na/work", "/na/work/sline", "/na/start-a-project"]) {
    expect((await request.get(url)).status(), url).toBe(200);
  }
});

test("What we do shows the five capabilities from the menu", async ({ page }) => {
  await page.goto("/");
  const section = page.locator('[data-screen-label="05 What we do"]');
  for (const name of [
    "Strategy & consulting",
    "Product design",
    "Engineering",
    "AI & automation",
    "Brand & growth",
  ])
    await expect(section.getByRole("heading", { level: 3, name })).toBeAttached();
});

test("Capabilities menu links land on their capability", async ({ page }) => {
  await page.goto("/capabilities");
  for (const id of ["strategy", "design", "engineering", "ai", "brand"])
    await expect(page.locator(`#${id}`)).toBeAttached();
});

test("desktop mega menu opens, closes on Escape", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation");
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Solutions" });
  test.skip((await trigger.count()) === 0, "mega menus hidden (NAV_MODE minimal)");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByRole("region", { name: "Solutions" }).getByRole("link", { name: /ERP/ }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});

test("mobile menu opens with accordions", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile navigation");
  await page.goto("/");
  const burger = page.getByRole("button", { name: "Menu" });
  await burger.click();
  await expect(burger).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator("#mobile-menu");
  await expect(menu.getByRole("link", { name: "Company", exact: true })).toBeVisible();
  const ind = menu.getByRole("button", { name: /Industries/ });
  if ((await ind.count()) === 0) {
    // NAV_MODE minimal: Home + Company only.
    await expect(menu.getByRole("link", { name: "Home", exact: true })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(burger).toHaveAttribute("aria-expanded", "false");
    return;
  }
  await ind.click();
  await expect(ind).toHaveAttribute("aria-expanded", "true");
  await expect(menu.getByRole("link", { name: "Gym & lifestyle" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(burger).toHaveAttribute("aria-expanded", "false");
});

test("desktop nav shows Home and Company", async ({ page, isMobile }) => {
  test.skip(isMobile, "desktop navigation");
  await page.goto("/start-a-project");
  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav.getByRole("link", { name: "Company", exact: true })).toBeVisible();
  if ((await nav.getByRole("button", { name: "Solutions" }).count()) === 0) {
    await nav.getByRole("link", { name: "Home", exact: true }).click();
    await expect(page).toHaveURL(/:\d+\/$/);
  }
});

for (const base of ["", "/na"]) {
  test(`${base || "global"} device wall sits between the hero and the next section`, async ({
    page,
  }) => {
    await page.goto(`${base}/`);
    const heads = page.getByRole("heading", { level: 2 });
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "We design the products behind ambitious businesses.",
      }),
    ).toBeAttached();
    await expect(heads.first()).toHaveAccessibleName(
      "We design the products behind ambitious businesses.",
    );
    await expect(page.getByText(/As the way people use software changes/)).toHaveCount(0);
    const clips = page.locator('[data-w="bento"] video');
    await expect(clips).toHaveCount(21);
    // Every clip has a WebM and an MP4 fallback, and stays hidden from assistive tech.
    // Each also carries a lighter phone cut, listed first.
    for (const v of await clips.all()) {
      await expect(v.locator("source:not([media])")).toHaveCount(2);
      await expect(v).toHaveAttribute("aria-hidden", "true");
    }
    await expect(page.locator('[data-w="bento"] source[media="(max-width: 639px)"]')).toHaveCount(
      42,
    );
  });
}

test("device wall scrolls at the page's pace on the dark page", async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("psq-intro", "1"));
  await page.goto("/");
  const at = (sel: string) =>
    page.evaluate(
      (s) => document.querySelector<HTMLElement>(s)!.getBoundingClientRect().top + scrollY,
      sel,
    );
  // Jump straight there (a wheel barely scrolls on the emulated touch phone).
  const wheelTo = async (y: number) => {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(800);
  };
  const vh = await page.evaluate(() => innerHeight);
  await wheelTo((await at("[data-w=stage]")) + vh * 0.65);

  // Not pinned: the tiles move exactly as far as the page scrolls.
  const tileTop = () =>
    page.evaluate(() => document.querySelector("[data-w=col]")!.getBoundingClientRect().top);
  const [y1, t1] = [await page.evaluate(() => scrollY), await tileTop()];
  await wheelTo(y1 + 300);
  const [y2, t2] = [await page.evaluate(() => scrollY), await tileTop()];
  expect(Math.abs(t1 - t2 - (y2 - y1))).toBeLessThan(2);
});

for (const [base, first] of [
  ["", "Elevator services"],
  ["/na", "Elevator services"],
] as const) {
  test(`${base || "global"} industries page lists every industry with its workflow`, async ({
    page,
  }) => {
    await page.goto(`${base}/industries`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "Every business has its own moving parts.",
    );
    await expect(page.getByRole("heading", { level: 2, name: first })).toBeAttached();
    await expect(page.locator("section[id] ol li").first()).toBeAttached();
  });
}

test("old /ca links redirect to the North America edition", async ({ page }) => {
  await page.goto("/ca/about");
  await expect(page).toHaveURL(/\/na\/about$/);
  await page.goto("/ca");
  await expect(page).toHaveURL(/\/na$/);
});
