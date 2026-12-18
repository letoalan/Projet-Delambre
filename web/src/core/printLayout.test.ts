import { describe, expect, it } from "vitest";
import { computePrintPlan, type PrintableDocInput } from "./printLayout";

function makeDocs(count: number, charsPerDoc = 1100): PrintableDocInput[] {
  return Array.from({ length: count }, (_, i) => ({
    num: i + 1,
    title: `Document ${i + 1}`,
    paragraphs: ["A".repeat(charsPerDoc)],
    source: "Source de test — https://example.org",
  }));
}

describe("computePrintPlan — optimisation dynamique 1 × A3 ou 2 × A3", () => {
  it("compacte sur 1 seule page A3 quand le professeur choisit 2 documents + carte + consignes", () => {
    const plan = computePrintPlan({
      docs: makeDocs(2, 950),
      includeMap: true,
      includeGuidelines: true,
      questionLength: 120,
    });
    expect(plan.pageCount).toBe(1);
    expect(plan.guidelinesOnSheet1).toBe(true);
    expect(plan.sheet1.mapHeightMm).toBeGreaterThanOrEqual(92);
    expect(plan.sheet2.col1.length + plan.sheet2.col2.length + plan.sheet2.col3.length).toBe(0);
  });

  it("compacte sur 1 seule page A3 pour 4 documents + carte sans consignes", () => {
    const plan = computePrintPlan({
      docs: makeDocs(4, 900),
      includeMap: true,
      includeGuidelines: false,
      questionLength: 100,
    });
    expect(plan.pageCount).toBe(1);
    expect(plan.guidelinesOnSheet1).toBe(false);
    expect(plan.sheet1.mapHeightMm).toBeGreaterThanOrEqual(92);
  });

  it("passe automatiquement sur 2 pages A3 pour un dossier complet de 8 documents + carte + consignes", () => {
    const plan = computePrintPlan({
      docs: makeDocs(8, 1250),
      includeMap: true,
      includeGuidelines: true,
      questionLength: 150,
    });
    expect(plan.pageCount).toBe(2);
    expect(plan.guidelinesOnSheet1).toBe(false);
    expect(plan.sheet2.hasGuidelines).toBe(true);
    const totalPlaced =
      plan.sheet1.col1.length +
      plan.sheet1.col2.length +
      plan.sheet1.col3.length +
      plan.sheet2.col1.length +
      plan.sheet2.col2.length +
      plan.sheet2.col3.length;
    expect(totalPlaced).toBe(8);
  });

  it("agrandit la carte lorsqu'il y a moins de documents sur Feuille 1", () => {
    const dense = computePrintPlan({
      docs: makeDocs(8, 1450),
      includeMap: true,
      includeGuidelines: true,
      questionLength: 150,
    });
    const light = computePrintPlan({
      docs: makeDocs(2, 650),
      includeMap: true,
      includeGuidelines: false,
      questionLength: 100,
    });
    expect(light.sheet1.mapHeightMm).toBeGreaterThan(dense.sheet1.mapHeightMm);
  });

  it("intègre une 2e carte et la photo de paysage dans le plan 2 × A3", () => {
    const plan = computePrintPlan({
      docs: makeDocs(6, 1100),
      includeMap: true,
      includeSecondMap: true,
      includeLandscape: true,
      includeGuidelines: true,
      questionLength: 120,
    });
    expect(plan.pageCount).toBe(2);
    expect(plan.secondMapPlacement).toBe("sheet2");
    expect(plan.landscapePlacement).toBe("sheet2");
    expect(plan.extraVisualHeightMm).toBeGreaterThanOrEqual(58);
  });
});
