import { z } from "zod";

export const ProofLevelSchema = z.enum([
  "mesure",
  "declare",
  "modelise",
  "contexte",
  "rapporte",
  "non_determinable",
]);
export type ProofLevel = z.infer<typeof ProofLevelSchema>;

export const SourceRefSchema = z.object({
  id: z.string(),
  retrieved: z.string(),
  license: z.string(),
  url: z.string().optional(),
});
export type SourceRef = z.infer<typeof SourceRefSchema>;

export const MeasureSchema = z.object({
  min: z.number().nullable(),
  central: z.number().nullable(),
  max: z.number().nullable(),
  unit: z.string(),
  proof: ProofLevelSchema,
  method: z.string(),
  sources: z.array(SourceRefSchema),
  scope: z.array(z.string()),
  notes: z.string().optional(),
  reason: z.string().nullable().optional(),
});
export type Measure = z.infer<typeof MeasureSchema>;

export const UsageSchema = z.object({
  id: z.string(),
  label: z.string(),
  description: z.string(),
  modality: z.enum(["text", "rag", "image", "code_multiturn"]),
  turns: z.number().int().min(1),
  tokens_in: MeasureSchema,
  tokens_out: MeasureSchema,
  modality_energy_wh: MeasureSchema,
  precomputed_only: z.boolean().optional(),
});
export type Usage = z.infer<typeof UsageSchema>;

export const UsagesFileSchema = z.object({
  version: z.string(),
  usages: z.array(UsageSchema),
});

export const ModelProfileSchema = z.object({
  id: z.string(),
  label: z.string(),
  family: z.string(),
  size_class: z.string(),
  size_disclosed: z.boolean(),
  reasoning: z.boolean(),
  energy_per_input_token_wh: MeasureSchema,
  energy_per_output_token_wh: MeasureSchema,
  default_zone_weights: z.record(z.string(), z.number()),
  localization_status: z
    .enum(["regional_declare", "multi_region_estime", "non_determinable"])
    .optional(),
  notes: z.string().optional(),
});
export type ModelProfile = z.infer<typeof ModelProfileSchema>;

export const ModelsFileSchema = z.object({
  version: z.string(),
  models: z.array(ModelProfileSchema),
});

export const ZoneSchema = z.object({
  id: z.string(),
  name: z.string(),
  country: z.string(),
  continent: z.enum(["Ameriques", "Europe", "Asie", "Oceanie", "Afrique"]),
  hemisphere: z.enum(["Nord", "Sud"]),
  coordinates: z.tuple([z.number(), z.number()]),
  grid_zone: z.string(),
  cloud_regions: z.array(z.string()),
  role: z.string(),
  pue: MeasureSchema,
  e0_e2_confidence: z.enum(["fort", "moyen_a_fort", "estime"]),
  e3_available: z.boolean(),
  e3_unavailable_reason: z.string().nullable().optional(),
  estimated_zone_warning: z.boolean(),
  warning_banner: z.string().nullable().optional(),
});
export type Zone = z.infer<typeof ZoneSchema>;

export const ZonesFileSchema = z.object({
  version: z.string(),
  zones: z.array(ZoneSchema),
});

export const GridEntrySchema = z.object({
  grid_zone: z.string(),
  label: z.string(),
  carbon_intensity_g_per_kwh: MeasureSchema,
  mix_summary: z.string(),
  reference_year: z.number().int().nullable().optional(),
});
export type GridEntry = z.infer<typeof GridEntrySchema>;

export const GridFileSchema = z.object({
  version: z.string(),
  accounting_method: z.literal("location-based"),
  grids: z.record(z.string(), GridEntrySchema),
});

export const WaterZoneSchema = z.object({
  zone_id: z.string(),
  accounting_basis: z.enum(["consommation", "prelevement", "mixte"]),
  wue_site_l_per_kwh: MeasureSchema,
  grid_water_l_per_kwh: MeasureSchema,
});
export type WaterZone = z.infer<typeof WaterZoneSchema>;

export const WaterFileSchema = z.object({
  version: z.string(),
  display_policy: z.literal("single_total_range"),
  zones: z.record(z.string(), WaterZoneSchema),
});

export const LandscapeCategorySchema = z.enum([
  "froid",
  "energie",
  "foncier",
  "securite",
  "insertion",
]);
export type LandscapeCategory = z.infer<typeof LandscapeCategorySchema>;

export const LandscapeAnnotationSchema = z.object({
  id: z.string(),
  x_pct: z.number().min(0).max(100),
  y_pct: z.number().min(0).max(100),
  category: LandscapeCategorySchema,
  label: z.string(),
  clue_prompt: z.string(),
  explanation: z.string(),
});
export type LandscapeAnnotation = z.infer<typeof LandscapeAnnotationSchema>;

export const ZoneMediaSchema = z.object({
  available: z.boolean(),
  unavailable_reason: z.string().nullable().optional(),
  url: z.string().optional(),
  source_url: z.string().optional(),
  caption: z.string().optional(),
  credit: z.string().optional(),
  license: z.string().optional(),
  date: z.string().optional(),
  view_type: z.enum(["aerienne", "sol"]).optional(),
  landscape_summary: z.string().optional(),
  annotations: z.array(LandscapeAnnotationSchema).optional(),
});
export type ZoneMedia = z.infer<typeof ZoneMediaSchema>;

export const ZoneContextSchema = z.object({
  zone_id: z.string(),
  disclaimer: z.string(),
  climate_1991_2020: z.object({
    annual_mean_c: MeasureSchema,
    summer_mean_c: MeasureSchema,
    days_above_30c: MeasureSchema,
    ombrothermic_1991_2020: z
      .object({
        monthly_temp_c: z.array(z.number()).length(12),
        monthly_precip_mm: z.array(z.number()).length(12),
        annual_precip_mm: z.number(),
        dry_months: z.array(z.number().int()),
      })
      .optional(),
  }),
  water_stress: z.object({
    aqueduct_category: z.string(),
    aqueduct_score: MeasureSchema,
  }),
  basin_notes: z.string(),
  media: ZoneMediaSchema.optional(),
});
export type ZoneContext = z.infer<typeof ZoneContextSchema>;

export const ScaleIdSchema = z.enum(["E0", "E1", "E2", "E3"]);
export type ScaleId = z.infer<typeof ScaleIdSchema>;

export const ScaleDocumentSchema = z.object({
  id: z.string(),
  title: z.string(),
  publisher: z.string(),
  date: z.string(),
  language: z.string(),
  proof: ProofLevelSchema,
  url: z.string(),
  summary: z.string(),
  scale_match: ScaleIdSchema,
  verified_date: z.string().optional(),
});

export const ScaleDocsFileSchema = z.object({
  zone_id: z.string(),
  scale: ScaleIdSchema,
  question: z.string(),
  resolution: z.string(),
  available: z.boolean(),
  unavailable_reason: z.string().nullable().optional(),
  scale_data: z.record(z.string(), z.unknown()).optional(),
  documents: z.array(ScaleDocumentSchema),
});
export type ScaleDocsFile = z.infer<typeof ScaleDocsFileSchema>;

export const EquivalentItemSchema = z.object({
  id: z.string(),
  category: z.enum(["numerique", "quotidien"]),
  metric: z.enum(["energy_wh", "co2_g", "water_ml"]),
  label: z.string(),
  unit_label: z.string(),
  reference_value: MeasureSchema,
  scope_warning: z.string().nullable().optional(),
  notes: z.string().optional(),
});
export type EquivalentItem = z.infer<typeof EquivalentItemSchema>;

export const EquivalentsFileSchema = z.object({
  version: z.string(),
  digital_water_notice: z.string(),
  items: z.array(EquivalentItemSchema),
});
export type EquivalentsFile = z.infer<typeof EquivalentsFileSchema>;

export const EvidenceRulesSchema = z.object({
  version: z.string(),
  calibration_status: z.literal("non_calibree"),
  proof_levels: z.array(
    z.object({
      id: ProofLevelSchema,
      label: z.string(),
      rank: z.number(),
      description: z.string(),
    })
  ),
  localization_signals: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      weight: z.number(),
      role: z.enum(["positif", "exclusion", "neutre_indetermine"]),
      notes: z.string(),
    })
  ),
  excluded_scope: z.array(z.string()),
});
export type EvidenceRules = z.infer<typeof EvidenceRulesSchema>;

export const ScenarioEntrySchema = z.object({
  id: z.string(),
  label: z.string(),
  usage_id: z.string(),
  model_id: z.string(),
  zone_id: z.string(),
  context_multiplier: z.number(),
  energy_wh: MeasureSchema,
  co2_g: MeasureSchema,
  water_ml: MeasureSchema,
  water_site_ml: MeasureSchema,
  water_grid_ml: MeasureSchema,
  variance_shares: z.object({
    model: z.number(),
    usage: z.number(),
    pue: z.number(),
    grid: z.number(),
  }),
  notes: z.string().optional(),
});

export const ScenariosFileSchema = z.object({
  version: z.string(),
  id: z.string(),
  title: z.string(),
  description: z.string(),
  entries: z.array(ScenarioEntrySchema),
});
export type ScenariosFile = z.infer<typeof ScenariosFileSchema>;

export const ManifestSchema = z.object({
  version: z.string(),
  built_at: z.string(),
  files: z.record(z.string(), z.object({ sha256: z.string(), bytes: z.number() })),
  sources: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      retrieved: z.string(),
      license: z.string(),
      max_age_days: z.number(),
      url: z.string(),
    })
  ),
  non_determinable_fields: z.array(
    z.object({
      file: z.string(),
      path: z.string(),
      reason: z.string(),
    })
  ),
  stale_sources: z.array(
    z.object({
      id: z.string(),
      retrieved: z.string(),
      max_age_days: z.number(),
      age_days: z.number(),
    })
  ),
});
export type Manifest = z.infer<typeof ManifestSchema>;
