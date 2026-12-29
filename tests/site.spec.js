const { test, expect } = require("@playwright/test");

const mockRows = [
  {
    id: "ci-design-1",
    name: "Round-Neck Floral Computer Embroidery Work",
    category: "Computer Embroidery",
    description: "• Front Neckline: Wide Round Neck / Scoop Neck with Floral Vine Border\n• Back Neckline: Closed-Top Round Keyhole Back (Oval / Matka Cutout) with Dori Tie-Up & Custom Latkans\n• Sleeves: Elbow-Length Plain Silk Sleeves with Embroidered Floral Border & Scattered Buttas\n• Blouse Cut: Princess-Cut Padded Silk Saree Blouse\n• Work Style: Delicate Resham Thread, Zardosi, & Pearl Floral Vine",
    design_code: "CE-01",
    price: "2500",
    image_url: "http://127.0.0.1:4173/tests/fixtures/mock-design.svg",
    image_urls: ["http://127.0.0.1:4173/tests/fixtures/mock-design.svg"],
    featured: "true",
    hidden: false,
    created_at: "2026-12-27T10:00:00.000Z"
  },
  {
    id: "ci-design-2",
    name: "Scallop Sweetheart Maggam Work",
    category: "Maggam Work",
    description: "• Front Neckline: Scalloped Queen Anne Neckline with a Sweetheart Center Dip • Back Neckline: Deep U-Neck with a Subtle Sweetheart Point • Sleeves: Elbow-Length Sleeves with Woven Zari Border & Heavy Floral Aari Embroidery • Blouse Cut: Princess-Cut Padded Saree Blouse • Work Style: Handcrafted Zardosi, Pearl, Cutdana (Glass Bead), and Sequins Maggam Work on Deep Plum Silk",
    design_code: "MW-02",
    price: null,
    image_url: "http://127.0.0.1:4173/tests/fixtures/mock-design.svg",
    image_urls: ["http://127.0.0.1:4173/tests/fixtures/mock-design.svg"],
    featured: "true",
    hidden: false,
    created_at: "2026-12-26T10:00:00.000Z"
  },
  {
    id: "ci-design-xss",
    name: "<img src=x onerror=window.__pcXssExecuted=true>",
    category: "Custom Designs",
    description: "<svg onload=window.__pcXssExecuted=true>untrusted description</svg>",
    design_code: "XSS-TEST",
    price: null,
    image_url: "http://127.0.0.1:4173/tests/fixtures/mock-design.svg",
    image_urls: ["http://127.0.0.1:4173/tests/fixtures/mock-design.svg"],
    featured: "false",
    hidden: false,
    created_at: "2026-12-25T10:00:00.000Z"
  },
];

const mockSupabaseSdk = `
  window.supabase = {
    createClient: function () {
      return {
        from: function (table) {
          if (table === "designs") {
            const query = {
              select: function () { return query; },
              order: function () { return query; },
              limit: function () { return query; },
              abortSignal: async function () {
                return { data: ${JSON.stringify(mockRows)}, error: null };
              }
            };
            return query;
          }
          return {
            insert: async function () { return { error: null }; }
          };
        }
      };
    }
  };
`;

async function openStaging(page) {
  await page.route("https://cdn.jsdelivr.net/npm/@supabase/**", route =>
    route.fulfill({ status: 200, contentType: "application/javascript", body: mockSupabaseSdk })
  );
  await page.route("https://unpkg.com/@supabase/**", route =>
    route.fulfill({ status: 200, contentType: "application/javascript", body: mockSupabaseSdk })
  );
  await page.route("https://fonts.googleapis.com/**", route => route.abort());
  // Simulate a translator outage to verify the built-in Telugu/Hindi fallbacks.
  await page.route("https://translate.googleapis.com/**", route => route.abort());

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => typeof window.changeLanguage === "function");
  const welcome = page.locator("#languageWelcome");
  if (await welcome.isVisible()) await welcome.locator("button[lang='en']").click();
  await page.locator(".collection-card").first().waitFor();
  await expect(page.locator(".collection-skeleton")).toHaveCount(0);
}

test("public website remains English-only", async ({ page }) => {
  await openStaging(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  for (const label of ["Home", "Collection", "Our Craft", "Services", "Contact"]) {
    await expect(page.locator(".main-nav a").filter({ hasText: label })).toHaveCount(1);
  }
  await expect(page.locator("#footerLocationTitle")).toHaveText("Visit our boutique");
  await expect(page.locator(".footer-links a[href*='youtube.com']")).toContainText("YouTube");
  await expect(page.locator(".footer-links a[href^='tel:']")).toHaveText("Call us");
  await expect(page.locator(".language-picker, #languageWelcome")).toHaveCount(0);
});

test("uploaded design names and descriptions remain in their original English", async ({ page }) => {
  await openStaging(page);
  await expect(page.locator(".card-label h3").first()).toHaveText("Round-Neck Floral Computer Embroidery Work");
  await page.locator(".design-image-trigger").first().click();
  await page.locator(".pc-photo-viewer-details").click();
  await expect(page.locator(".design-details-dialog")).toBeVisible();
  await expect(page.locator(".design-details-description")).toContainText("Front Neckline");
  await expect(page.locator(".design-details-description")).toContainText("Back Neckline");
});

test("untrusted design text is rendered as text, not executable HTML", async ({ page }) => {
  await page.addInitScript(() => { window.__pcXssExecuted = false; });
  await openStaging(page);
  const maliciousCard = page.locator(".collection-card").filter({ hasText: "onerror=window.__pcXssExecuted=true" });
  await expect(maliciousCard).toHaveCount(1);
  await expect(maliciousCard.locator("img[src='x']")).toHaveCount(0);
  await expect(page.locator("svg[onload]")).toHaveCount(0);
  expect(await page.evaluate(() => window.__pcXssExecuted)).toBe(false);
  await maliciousCard.locator(".design-image-trigger").click();
  await page.locator(".pc-photo-viewer-details").click();
  await expect(page.locator(".design-details-description")).toContainText("<svg onload=");
  await expect(page.locator(".design-details-dialog svg")).toHaveCount(0);
  expect(await page.evaluate(() => window.__pcXssExecuted)).toBe(false);
});

test("featured hero slider responds to next and previous controls", async ({ page }) => {
  // Keep the carousel deterministic while checking manual controls.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openStaging(page);
  await expect(page.locator("#heroSlideNext")).toBeVisible();
  await expect(page.locator("#heroSlideCount")).toContainText("01 / 02");
  await page.locator("#heroSlideNext").click();
  await expect(page.locator("#heroSlideCount")).toContainText("02 / 02");
  await page.locator("#heroSlidePrev").click();
  await expect(page.locator("#heroSlideCount")).toContainText("01 / 02");
});


test("hero carousel controls provide accessible touch targets", async ({page}) => {
  await openStaging(page);
  for (const selector of ["#heroSlidePrev", "#heroSlideNext", ".hero-slide-dot"]) {
    const controls = page.locator(selector);
    for (let index = 0; index < await controls.count(); index++) {
      const size = await controls.nth(index).evaluate(element => {
        const rect = element.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      });
      expect(size.width, selector + " width").toBeGreaterThanOrEqual(44);
      expect(size.height, selector + " height").toBeGreaterThanOrEqual(44);
    }
  }
});

test("small mobile and tablet widths do not cause page-level horizontal overflow", async ({ page }) => {
  await openStaging(page);
  for (const width of [320, 360, 375, 390, 430, 768, 1024]) {
    await page.setViewportSize({ width, height: 850 });
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth
    }));
    expect(dimensions.document, "document overflow at " + width + "px: " + JSON.stringify(dimensions))
      .toBeLessThanOrEqual(dimensions.viewport + 1);
    expect(dimensions.body, "body overflow at " + width + "px: " + JSON.stringify(dimensions))
      .toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});

test("footer social destinations are valid and open safely in a new tab", async ({ page }) => {
  await openStaging(page);
  const links = page.locator(".footer-links a[target='_blank']");
  const hrefs = await links.evaluateAll(nodes => nodes.map(node => node.href));
  expect(hrefs.some(href => href.includes("instagram.com/parvathicreations8"))).toBeTruthy();
  expect(hrefs.some(href => href.includes("instagram.com/parvathichilakala"))).toBeTruthy();
  expect(hrefs.some(href => href.includes("youtube.com/@parvathicreations5726"))).toBeTruthy();
  expect(hrefs.some(href => href.includes("facebook.com/share/"))).toBeTruthy();
  for (let i = 0; i < await links.count(); i++) {
    await expect(links.nth(i)).toHaveAttribute("rel", /noopener/);
  }
});

test("gallery finishes loading without uncaught JavaScript errors", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await openStaging(page);
  expect(pageErrors).toEqual([]);
});

test("boutique entrance and room navigation remain clear in English", async ({page}) => {
  await openStaging(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#storeIntro h1")).toHaveText("Where every stitch becomes a story.");
  await expect(page.locator("#enterStore")).toContainText("ENTER THE BOUTIQUE");
  await expect(page.locator(".store-rooms a")).toHaveCount(4);
  await expect(page.locator(".store-rooms a").first().locator("strong")).toHaveText("Design Gallery");
  await expect(page.locator(".language-picker, #languageSelect, #languageWelcome")).toHaveCount(0);
  await page.locator("#enterStore").click();
  await expect(page.locator("#storeInteriorUI")).toBeVisible({timeout:5000});
  await expect(page.locator(".store-rooms a").nth(0)).toHaveAttribute("href","#collection");
  await expect(page.locator(".store-rooms a").nth(3)).toHaveAttribute("href","#contact");
});

test("skip control bypasses the 3D intro and keeps the main website reachable", async ({page}) => {
  await openStaging(page);
  await page.locator("#storeSkip").click();
  await expect(page.locator("#storeWorld")).toBeHidden();
  await expect(page.locator("#collection")).toBeVisible();
});

test("boutique entrance remains usable when the Three.js CDN is unavailable", async ({page}) => {
  await page.route("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js", route => route.abort());
  await openStaging(page);
  await expect(page.locator("#storeWorld")).toHaveClass(/store-fallback/, {timeout:7000});
  await page.locator("#enterStore").click();
  await expect(page.locator("#storeInteriorUI")).toBeVisible({timeout:5000});
  await expect(page.locator(".store-rooms a")).toHaveCount(4);
});

test("interactive map stays unloaded until a visitor requests it", async ({ page }) => {
  await openStaging(page);
  const frame = page.locator(".footer-map-frame iframe");
  await expect(frame).toHaveAttribute("src", "about:blank");
  await expect(frame).toHaveAttribute("data-src", /google\.com\/maps/);
  await expect(page.locator("#loadBoutiqueMap")).toBeVisible();
});
