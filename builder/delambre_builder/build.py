"""Point d'entrée CLI du constructeur Delambre."""

from __future__ import annotations

import argparse
import hashlib
import json
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from delambre_builder import __version__
from delambre_builder.climate.era5 import build_contexts
from delambre_builder.compute.equivalents import build_equivalents
from delambre_builder.compute.intervals import build_cn_scenarios
from delambre_builder.geo.zones import (
    build_docs_by_zone,
    build_evidence_rules,
    build_grid,
    build_zones,
)
from delambre_builder.models.catalog import build_models, build_usages
from delambre_builder.sources.registry import SourceRegistry
from delambre_builder.validate import collect_non_determinable, validate_document
from delambre_builder.water.aqueduct import build_water


def _write_json(path: Path, data: Any) -> tuple[str, int]:
    path.parent.mkdir(parents=True, exist_ok=True)
    raw = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    raw_bytes = raw.encode("utf-8")
    path.write_bytes(raw_bytes)
    digest = hashlib.sha256(raw_bytes).hexdigest()
    return digest, len(raw_bytes)


def build_all(
    *,
    repo_root: Path,
    out_dir: Path,
    report_path: Path | None = None,
) -> dict[str, Any]:
    schemas_dir = repo_root / "schemas"
    sources_manifest_path = repo_root / "data-raw" / "sources_manifest.json"
    registry = SourceRegistry(sources_manifest_path)

    usages = build_usages(registry)
    models = build_models(registry)
    zones = build_zones(registry)
    grid = build_grid(registry)
    water = build_water(registry)
    evidence_rules = build_evidence_rules()
    equivalents = build_equivalents(registry)
    contexts = build_contexts(registry)
    docs_by_zone = build_docs_by_zone(zones)
    cn_scenarios = build_cn_scenarios(usages, models, zones, grid, water)

    outputs: list[tuple[str, str, Any]] = [
        ("usages.json", "usages.schema.json", usages),
        ("models.json", "models.schema.json", models),
        ("zones.json", "zones.schema.json", zones),
        ("grid.json", "grid.schema.json", grid),
        ("water.json", "water.schema.json", water),
        ("evidence_rules.json", "evidence_rules.schema.json", evidence_rules),
        ("equivalents.json", "equivalents.schema.json", equivalents),
        ("scenarios/cn-scenarios.json", "scenario.schema.json", cn_scenarios),
    ]

    for zid, ctx in contexts.items():
        outputs.append((f"context/{zid}.json", "context.schema.json", ctx))

    for zid, scales in docs_by_zone.items():
        for scale, doc_obj in scales.items():
            outputs.append((f"docs/{zid}/{scale}.json", "docs_scale.schema.json", doc_obj))

    all_errors: list[str] = []
    files_index: dict[str, dict[str, Any]] = {}
    non_determinable: list[dict[str, str]] = []

    for rel_path, schema_name, payload in outputs:
        errs = validate_document(payload, schema_name, schemas_dir)
        all_errors.extend(errs)
        non_determinable.extend(collect_non_determinable(payload, rel_path))
        digest, size_bytes = _write_json(out_dir / rel_path, payload)
        files_index[rel_path] = {"sha256": digest, "bytes": size_bytes}

    if all_errors:
        joined = "\n".join(all_errors)
        raise RuntimeError(f"Échec de validation des schémas ({len(all_errors)} erreurs):\n{joined}")

    manifest = {
        "version": __version__,
        "built_at": datetime.now(UTC).replace(microsecond=0).isoformat(),
        "files": files_index,
        "sources": registry.all_sources(),
        "non_determinable_fields": non_determinable,
        "stale_sources": registry.stale_sources(),
    }

    manifest_errs = validate_document(manifest, "manifest.schema.json", schemas_dir)
    if manifest_errs:
        raise RuntimeError("Échec de validation du manifest:\n" + "\n".join(manifest_errs))

    _write_json(out_dir / "manifest.json", manifest)

    report = {
        "version": __version__,
        "built_at": manifest["built_at"],
        "files_count": len(files_index) + 1,
        "non_determinable_count": len(non_determinable),
        "non_determinable_fields": non_determinable,
        "stale_sources": manifest["stale_sources"],
    }
    if report_path is not None:
        _write_json(report_path, report)

    return report


def main() -> None:
    parser = argparse.ArgumentParser(description="Constructeur de base statique Delambre")
    parser.add_argument(
        "--out",
        type=Path,
        default=Path(__file__).resolve().parents[2] / "web" / "public" / "data",
        help="Dossier de sortie des JSON générés",
    )
    parser.add_argument(
        "--report",
        type=Path,
        default=None,
        help="Chemin optionnel pour écrire le rapport de build JSON",
    )
    args = parser.parse_args()
    repo_root = Path(__file__).resolve().parents[2]
    report = build_all(repo_root=repo_root, out_dir=args.out, report_path=args.report)
    print(
        f"Build Delambre OK: {report['files_count']} fichiers générés, "
        f"{report['non_determinable_count']} champs non_determinable, "
        f"{len(report['stale_sources'])} sources périmées."
    )


if __name__ == "__main__":
    main()
