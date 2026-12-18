import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const VIEWPORTS = [
  { name: "smartphone-360x800", width: 360, height: 800, isMobile: true },
  { name: "tablette-portrait-768x1024", width: 768, height: 1024, isMobile: true },
  { name: "tablette-paysage-1024x768", width: 1024, height: 768, isMobile: false },
  { name: "portable-hd-1280x720", width: 1280, height: 720, isMobile: false },
  { name: "px13-1440x750", width: 1440, height: 750, isMobile: false },
  { name: "bureau-fhd-1920x1080", width: 1920, height: 1080, isMobile: false },
  { name: "bureau-qhd-2560x1440", width: 2560, height: 1440, isMobile: false },
  { name: "tni-4k-3840x2160", width: 3840, height: 2160, isMobile: false },
] as const;

const OUT_DIR = path.resolve("test-results", "display-matrix");

test.describe("Matrice d'affichage universelle (8 formats)", () => {
  test.beforeAll(() => {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  });

  for (const vp of VIEWPORTS) {
    test(`Rendu sans débordement et contrôles accessibles — ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/", { waitUntil: "networkidle" });

      // Attendre que le jeu de données soit chargé et que l'en-tête soit visible
      await expect(page.locator("header.topbar")).toBeVisible();

      // 1. Aucun débordement horizontal
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth + 2);

      // 2. Vérifier la landing page puis ouvrir le Globe 3D interactif
      await expect(page.locator(".land-hero")).toBeVisible();
      await page.locator(".land-cta-main").click();

      // 3. Contrôles spécifiques mobile vs desktop sur le Globe 3D
      if (vp.isMobile) {
        await expect(page.locator(".mobile-bottom-nav")).toBeVisible();
        await expect(page.locator(".mobile-kpi-strip")).toBeVisible();
      } else {
        await expect(page.locator(".mode-nav")).toBeVisible();
        await expect(page.locator(".density-select").first()).toBeVisible();

        // Vérifier que la fiche flottante (si présente) ne sort pas de la fenêtre
        const card = page.locator(".floating-infographic");
        if (await card.isVisible()) {
          const box = await card.boundingBox();
          if (box) {
            expect(box.y).toBeGreaterThanOrEqual(0);
            expect(box.y + box.height).toBeLessThanOrEqual(vp.height + 2);
            expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 2);
          }
        }
      }

      // 3. Capture visuelle de référence pour revue
      await page.screenshot({
        path: path.join(OUT_DIR, `${vp.name}.png`),
        fullPage: false,
      });
    });
  }

  test("Sélecteur de densité (Compact / Standard / Confort / Projection) et panneaux repliables", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 750 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator(".land-cta-main").click();

    const select = page.locator(".topbar .density-select");
    await expect(select).toBeVisible();

    for (const mode of ["compact", "comfort", "projection", "standard"] as const) {
      await select.selectOption(mode);
      const attr = await page.evaluate(() => document.documentElement.dataset.density);
      expect(attr).toBe(mode);
    }

    // Repli puis dépli du panneau gauche
    const collapseLeft = page.locator(".pane-toggle.is-left");
    await expect(collapseLeft).toBeVisible();
    await collapseLeft.click();
    await expect(page.locator(".pane-rail.is-left")).toBeVisible();
    await page.locator(".pane-rail.is-left").click();
    await expect(page.locator(".pane-toggle.is-left")).toBeVisible();
  });
});
