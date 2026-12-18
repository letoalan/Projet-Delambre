/**
 * Algorithme d'optimisation dynamique de l'espace d'impression A3 paysage (1 × A3 ou 2 × A3).
 * Estime la hauteur réelle de chaque document, de la carte et des consignes guidées
 * sur une feuille A3 paysage utile (408 mm × 281 mm), puis répartit les blocs
 * pour maximiser la lisibilité et la taille de la carte sans jamais déborder.
 */

export interface PrintableDocInput {
  num: number;
  title: string;
  paragraphs: string[];
  source: string;
  note?: string;
  table?: { caption?: string; rows: string[][] };
}

export interface PrintPlanInput {
  docs: PrintableDocInput[];
  includeMap: boolean;
  includeGuidelines: boolean;
  questionLength: number;
}

export interface PrintPlan {
  pageCount: 1 | 2;
  /** Indices (dans `docs`) placés sur Feuille 1 : sous la carte (col 1 & 2) et colonne droite (col 3) */
  sheet1: {
    col1: number[];
    col2: number[];
    col3: number[];
    colsTemplate: string;
    fontPt: number;
    mapHeightMm: number;
    mapSpanCols: 1 | 2;
  };
  /** Indices (dans `docs`) placés sur Feuille 2 (vide si pageCount === 1) */
  sheet2: {
    col1: number[];
    col2: number[];
    col3: number[];
    colsTemplate: string;
    fontPt: number;
    hasGuidelines: boolean;
  };
  /** Consignes placées en colonne 3 de Feuille 1 (cas 1 × A3) */
  guidelinesOnSheet1: boolean;
  /** Taille de police (pt) et hauteur des zones d'écriture (mm) des consignes */
  guideFontPt: number;
  writeZoneMm: number;
  /** Résumé lisible pour l'enseignant */
  summary: string;
}

const A3_USEFUL_H_MM = 256; // 281 mm - en-tête Feuille 1 (~25 mm)
const A3_SHEET2_H_MM = 266; // 281 mm - en-tête compact Feuille 2 (~15 mm)
const GUIDELINES_EST_MM = 232; // Hauteur estimée du panneau Consignes guidées en col. ~142 mm

/** Estime la hauteur en mm d'une carte document dans une colonne de largeur `colWmm` à `fontPt`. */
export function estimateDocHeightMm(doc: PrintableDocInput, colWmm: number, fontPt: number): number {
  const cpl = Math.max(36, colWmm * (7.3 / fontPt) * 0.86);
  const lineMm = fontPt * 0.3528 * 1.28;
  let h = 11.5; // padding + entête doc + bordures
  h += Math.ceil(Math.max(1, doc.title.length) / (cpl * 0.88)) * (lineMm * 1.05);
  if (doc.note) {
    h += Math.ceil(doc.note.length / cpl) * (lineMm * 0.92) + 3;
  }
  if (doc.table && doc.table.rows.length > 0) {
    h += (doc.table.rows.length + 1) * 4.6 + 4;
  }
  for (const para of doc.paragraphs) {
    h += Math.ceil(Math.max(1, para.length) / cpl) * lineMm + 1.1;
  }
  h += Math.ceil((doc.source.length + 10) / (cpl * 1.12)) * (lineMm * 0.85) + 2.5;
  return h;
}

function sumHeights(
  docs: PrintableDocInput[],
  indices: number[],
  colWmm: number,
  fontPt: number
): number {
  if (indices.length === 0) return 0;
  return (
    indices.reduce((acc, idx) => acc + estimateDocHeightMm(docs[idx], colWmm, fontPt), 0) +
    (indices.length - 1) * 2.8
  );
}

/** Répartit `indices` dans `colCount` colonnes en équilibrant leurs hauteurs estimées. */
function balanceIntoColumns(
  docs: PrintableDocInput[],
  indices: number[],
  colWidthsMm: number[],
  fontPt: number
): number[][] {
  const cols: number[][] = colWidthsMm.map(() => []);
  const heights = colWidthsMm.map(() => 0);

  for (const idx of indices) {
    // Choisir la colonne la plus courte (en gardant l'ordre naturel des documents autant que possible)
    let best = 0;
    for (let c = 1; c < cols.length; c++) {
      if (heights[c] < heights[best] - 8) {
        best = c;
      }
    }
    cols[best].push(idx);
    heights[best] += estimateDocHeightMm(docs[idx], colWidthsMm[best], fontPt) + 2.8;
  }
  return cols;
}

export function computePrintPlan(input: PrintPlanInput): PrintPlan {
  const { docs, includeMap, includeGuidelines, questionLength } = input;
  const n = docs.length;
  const allIndices = docs.map((_, i) => i);
  const headerExtraMm = questionLength > 140 ? 4 : 0;
  const s1Avail = A3_USEFUL_H_MM - headerExtraMm;

  // =========================================================================
  // 1. TENTER UN FORMAT UNIQUE 1 × A3 PAYSAGE (du plus grand corps vers le plus compact)
  // =========================================================================
  const fontCandidates1Page = [11.0, 10.4, 9.8, 9.2, 8.6, 8.2, 7.8];

  for (const fontPt of fontCandidates1Page) {
    // Cas 1A : Carte + Consignes + Docs sur 1 seule A3
    if (includeMap && includeGuidelines) {
      const [c1, c2] = balanceIntoColumns(docs, allIndices, [130, 130], fontPt);
      const maxDocH = Math.max(
        sumHeights(docs, c1, 130, fontPt),
        sumHeights(docs, c2, 130, fontPt)
      );
      const availForMap = s1Avail - maxDocH - (n > 0 ? 7 : 4);
      if (availForMap >= 96 && GUIDELINES_EST_MM <= s1Avail + 10) {
        const mapMm = Math.min(185, Math.max(96, Math.round(availForMap)));
        return {
          pageCount: 1,
          sheet1: {
            col1: c1,
            col2: c2,
            col3: [],
            colsTemplate: "1fr 1fr 1.18fr",
            fontPt,
            mapHeightMm: mapMm,
            mapSpanCols: 2,
          },
          sheet2: { col1: [], col2: [], col3: [], colsTemplate: "1fr", fontPt, hasGuidelines: false },
          guidelinesOnSheet1: true,
          guideFontPt: 7.4,
          writeZoneMm: 9.0,
          summary: `1 × A3 optimisé (${n} doc${n > 1 ? "s" : ""}, carte ${mapMm} mm + consignes, corps ${fontPt} pt)`,
        };
      }
    }

    // Cas 1B : Carte seule (sans consignes) + Docs sur 1 seule A3
    if (includeMap && !includeGuidelines) {
      if (n <= 2) {
        const c1 = n >= 1 ? [0] : [];
        const c2 = n >= 2 ? [1] : [];
        const maxDocH = Math.max(
          sumHeights(docs, c1, 198, fontPt),
          sumHeights(docs, c2, 198, fontPt)
        );
        const availMap = s1Avail - maxDocH - (n > 0 ? 7 : 4);
        if (availMap >= 100) {
          const mapMm = Math.min(205, Math.round(availMap));
          return {
            pageCount: 1,
            sheet1: {
              col1: c1,
              col2: c2,
              col3: [],
              colsTemplate: "1fr 1fr",
              fontPt,
              mapHeightMm: mapMm,
              mapSpanCols: 2,
            },
            sheet2: { col1: [], col2: [], col3: [], colsTemplate: "1fr", fontPt, hasGuidelines: false },
            guidelinesOnSheet1: false,
            guideFontPt: 7.4,
            writeZoneMm: 9.0,
            summary: `1 × A3 optimisé (${n} doc${n > 1 ? "s" : ""}, grande carte ${mapMm} mm, corps ${fontPt} pt)`,
          };
        }
      } else {
        const c1 = [0];
        const c2 = [1];
        const c3 = allIndices.slice(2);
        const h12 = Math.max(
          sumHeights(docs, c1, 134, fontPt),
          sumHeights(docs, c2, 134, fontPt)
        );
        const h3 = sumHeights(docs, c3, 136, fontPt);
        const availMap = s1Avail - h12 - 7;
        if (availMap >= 98 && h3 <= s1Avail) {
          const mapMm = Math.min(165, Math.round(availMap));
          return {
            pageCount: 1,
            sheet1: {
              col1: c1,
              col2: c2,
              col3: c3,
              colsTemplate: "1.04fr 1.04fr 1fr",
              fontPt,
              mapHeightMm: mapMm,
              mapSpanCols: 2,
            },
            sheet2: { col1: [], col2: [], col3: [], colsTemplate: "1fr", fontPt, hasGuidelines: false },
            guidelinesOnSheet1: false,
            guideFontPt: 7.4,
            writeZoneMm: 9.0,
            summary: `1 × A3 optimisé (${n} docs, carte ${mapMm} mm, corps ${fontPt} pt)`,
          };
        }
      }
    }

    // Cas 1C : Sans carte, avec ou sans consignes, sur 1 seule A3
    if (!includeMap) {
      if (includeGuidelines) {
        const [c1, c2] = balanceIntoColumns(docs, allIndices, [130, 130], fontPt);
        const maxH = Math.max(
          sumHeights(docs, c1, 130, fontPt),
          sumHeights(docs, c2, 130, fontPt)
        );
        if (maxH <= s1Avail) {
          return {
            pageCount: 1,
            sheet1: {
              col1: c1,
              col2: c2,
              col3: [],
              colsTemplate: "1fr 1fr 1.18fr",
              fontPt,
              mapHeightMm: 0,
              mapSpanCols: 1,
            },
            sheet2: { col1: [], col2: [], col3: [], colsTemplate: "1fr", fontPt, hasGuidelines: false },
            guidelinesOnSheet1: true,
            guideFontPt: 7.5,
            writeZoneMm: 9.5,
            summary: `1 × A3 optimisé (${n} doc${n > 1 ? "s" : ""} + consignes, sans carte, corps ${fontPt} pt)`,
          };
        }
      } else {
        const colCount = n <= 2 ? Math.max(1, n) : 3;
        const widths = colCount === 1 ? [400] : colCount === 2 ? [198, 198] : [132, 132, 132];
        const cols = balanceIntoColumns(docs, allIndices, widths, fontPt);
        const maxH = Math.max(...cols.map((c, idx) => sumHeights(docs, c, widths[idx], fontPt)));
        if (maxH <= s1Avail) {
          return {
            pageCount: 1,
            sheet1: {
              col1: cols[0] ?? [],
              col2: cols[1] ?? [],
              col3: cols[2] ?? [],
              colsTemplate: colCount === 1 ? "1fr" : colCount === 2 ? "1fr 1fr" : "1fr 1fr 1fr",
              fontPt,
              mapHeightMm: 0,
              mapSpanCols: 1,
            },
            sheet2: { col1: [], col2: [], col3: [], colsTemplate: "1fr", fontPt, hasGuidelines: false },
            guidelinesOnSheet1: false,
            guideFontPt: 7.5,
            writeZoneMm: 9.5,
            summary: `1 × A3 optimisé (${n} doc${n > 1 ? "s" : ""}, sans carte, corps ${fontPt} pt)`,
          };
        }
      }
    }
  }

  // =========================================================================
  // 2. MODE 2 × A3 PAYSAGE ÉQUILIBRÉ (remplissage maximal Feuille 1 + Feuille 2)
  // =========================================================================
  // Avec carte : placer 4 docs sur Feuille 1 (2 sous la carte + 2 en col. 3) dès qu'il y a >= 5 docs
  // afin d'éviter toute colonne 3 à moitié vide !
  const s1Count = includeMap ? Math.min(4, Math.max(3, n - 2)) : Math.min(6, Math.ceil(n * 0.55));
  const s1Indices = allIndices.slice(0, s1Count);
  const s2Indices = allIndices.slice(s1Count);

  // Calibrer Feuille 1 : maximiser la taille de police (jusqu'à 10.5 pt) ET la hauteur de carte (jusqu'à 155 mm)
  let s1Font = 7.8;
  let s1MapMm = includeMap ? 120 : 0;
  let s1Col1: number[] = [];
  let s1Col2: number[] = [];
  let s1Col3: number[] = [];
  let s1ColsTemplate = "1.04fr 1.04fr 1.02fr";

  for (const fpt of [10.6, 10.0, 9.5, 9.0, 8.6, 8.2, 7.8, 7.5]) {
    if (includeMap) {
      const c1 = s1Indices[0] !== undefined ? [s1Indices[0]] : [];
      const c2 = s1Indices[1] !== undefined ? [s1Indices[1]] : [];
      const c3 = s1Indices.slice(2);
      const h12 = Math.max(sumHeights(docs, c1, 134, fpt), sumHeights(docs, c2, 134, fpt));
      const h3 = sumHeights(docs, c3, 138, fpt);
      const availMap = s1Avail - h12 - 7;
      if ((availMap >= 104 && h3 <= s1Avail) || fpt === 7.5) {
        s1Font = fpt;
        s1MapMm = Math.max(102, Math.min(156, Math.round(availMap)));
        s1Col1 = c1;
        s1Col2 = c2;
        s1Col3 = c3;
        s1ColsTemplate = h3 > 215 ? "1fr 1fr 1.08fr" : "1.06fr 1.06fr 1fr";
        break;
      }
    } else {
      const [c1, c2, c3] = balanceIntoColumns(docs, s1Indices, [132, 132, 132], fpt);
      const maxH = Math.max(
        sumHeights(docs, c1, 132, fpt),
        sumHeights(docs, c2, 132, fpt),
        sumHeights(docs, c3, 132, fpt)
      );
      if (maxH <= s1Avail || fpt === 7.5) {
        s1Font = fpt;
        s1Col1 = c1;
        s1Col2 = c2;
        s1Col3 = c3;
        s1ColsTemplate = "1fr 1fr 1fr";
        break;
      }
    }
  }

  // Calibrer Feuille 2 : profiter de l'espace libre (jusqu'à 11.2 pt quand il reste 2–3 docs + consignes)
  let s2Font = 8.0;
  let s2Col1: number[] = [];
  let s2Col2: number[] = [];
  let s2Col3: number[] = [];
  let s2ColsTemplate = includeGuidelines ? "1fr 1fr 1.2fr" : "1fr 1fr";

  for (const fpt of [11.2, 10.6, 10.0, 9.4, 8.8, 8.4, 8.0, 7.6]) {
    if (includeGuidelines) {
      // Si seulement 1 ou 2 docs sur Feuille 2 : 1 seule large colonne docs + 1 large colonne consignes !
      if (s2Indices.length <= 2) {
        const hSingle = sumHeights(docs, s2Indices, 200, fpt);
        if (hSingle <= A3_SHEET2_H_MM || fpt === 7.6) {
          s2Font = fpt;
          s2Col1 = s2Indices;
          s2Col2 = [];
          s2Col3 = [];
          s2ColsTemplate = "1.15fr 1fr";
          break;
        }
      } else {
        const [c1, c2] = balanceIntoColumns(docs, s2Indices, [126, 126], fpt);
        const maxH = Math.max(sumHeights(docs, c1, 126, fpt), sumHeights(docs, c2, 126, fpt));
        if (maxH <= A3_SHEET2_H_MM || fpt === 7.6) {
          s2Font = fpt;
          s2Col1 = c1;
          s2Col2 = c2;
          s2Col3 = [];
          s2ColsTemplate = "1fr 1fr 1.22fr";
          break;
        }
      }
    } else {
      const colCount = s2Indices.length <= 2 ? Math.max(1, s2Indices.length) : 3;
      const widths = colCount === 1 ? [400] : colCount === 2 ? [198, 198] : [132, 132, 132];
      const cols = balanceIntoColumns(docs, s2Indices, widths, fpt);
      const maxH = Math.max(...cols.map((c, idx) => sumHeights(docs, c, widths[idx], fpt)));
      if (maxH <= A3_SHEET2_H_MM || fpt === 7.6) {
        s2Font = fpt;
        s2Col1 = cols[0] ?? [];
        s2Col2 = cols[1] ?? [];
        s2Col3 = cols[2] ?? [];
        s2ColsTemplate = colCount === 1 ? "1fr" : colCount === 2 ? "1fr 1fr" : "1fr 1fr 1fr";
        break;
      }
    }
  }

  return {
    pageCount: 2,
    sheet1: {
      col1: s1Col1,
      col2: s1Col2,
      col3: s1Col3,
      colsTemplate: s1ColsTemplate,
      fontPt: s1Font,
      mapHeightMm: s1MapMm,
      mapSpanCols: 2,
    },
    sheet2: {
      col1: s2Col1,
      col2: s2Col2,
      col3: s2Col3,
      colsTemplate: s2ColsTemplate,
      fontPt: s2Font,
      hasGuidelines: includeGuidelines,
    },
    guidelinesOnSheet1: false,
    guideFontPt: s2Indices.length <= 2 ? 7.8 : 7.0,
    writeZoneMm: s2Indices.length <= 2 ? 10.5 : 8.5,
    summary: `2 × A3 optimisé (${n} docs${includeMap ? `, carte ${s1MapMm} mm` : ""}${
      includeGuidelines ? " + consignes" : ""
    }, F1 ${s1Font} pt / F2 ${s2Font} pt)`,
  };
}
