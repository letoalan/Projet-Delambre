"""Validation JSON Schema Draft 2020-12 et audit des champs non_determinable."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator
from referencing import Registry, Resource


def load_schema_registry(schemas_dir: Path) -> tuple[Registry, dict[str, dict[str, Any]]]:
    schemas: dict[str, dict[str, Any]] = {}
    resources: list[tuple[str, Resource]] = []
    for path in sorted(schemas_dir.glob("*.schema.json")):
        schema = json.loads(path.read_text(encoding="utf-8"))
        schemas[path.name] = schema
        res = Resource.from_contents(schema)
        if "$id" in schema:
            resources.append((schema["$id"], res))
        resources.append((path.name, res))
    registry = Registry().with_resources(resources)
    return registry, schemas


def validate_document(
    data: Any,
    schema_filename: str,
    schemas_dir: Path,
) -> list[str]:
    registry, schemas = load_schema_registry(schemas_dir)
    schema = schemas[schema_filename]
    validator = Draft202012Validator(schema, registry=registry)
    errors: list[str] = []
    for err in sorted(validator.iter_errors(data), key=lambda e: list(e.path)):
        path = ".".join(str(p) for p in err.path) or "<root>"
        errors.append(f"{schema_filename} @ {path}: {err.message}")
    errors.extend(_check_measure_invariants(data, schema_filename))
    return errors


def _check_measure_invariants(obj: Any, prefix: str = "") -> list[str]:
    """Vérifie récursivement min <= central <= max sur tout objet Measure."""
    errors: list[str] = []
    if isinstance(obj, dict):
        if {"min", "central", "max", "proof", "unit"}.issubset(obj.keys()):
            proof = obj["proof"]
            if proof == "non_determinable":
                if obj["min"] is not None or obj["central"] is not None or obj["max"] is not None:
                    errors.append(f"{prefix}: non_determinable doit avoir min/central/max à null")
                if not obj.get("reason"):
                    errors.append(f"{prefix}: non_determinable doit avoir une raison explicite")
            else:
                lo, mid, hi = obj["min"], obj["central"], obj["max"]
                if lo is None or mid is None or hi is None:
                    errors.append(f"{prefix}: mesure numérique incomplète ({lo}, {mid}, {hi})")
                elif not (lo <= mid <= hi):
                    errors.append(f"{prefix}: fourchette incohérente ({lo} <= {mid} <= {hi})")
        for k, v in obj.items():
            errors.extend(_check_measure_invariants(v, f"{prefix}.{k}"))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            errors.extend(_check_measure_invariants(item, f"{prefix}[{i}]"))
    return errors


def collect_non_determinable(obj: Any, file_rel: str, path: str = "") -> list[dict[str, str]]:
    """Recense tous les champs non_determinable pour le rapport de build et le manifest."""
    found: list[dict[str, str]] = []
    if isinstance(obj, dict):
        if obj.get("proof") == "non_determinable":
            found.append(
                {
                    "file": file_rel,
                    "path": path or "<root>",
                    "reason": str(obj.get("reason", "")),
                }
            )
        for k, v in obj.items():
            sub_path = f"{path}.{k}" if path else k
            found.extend(collect_non_determinable(v, file_rel, sub_path))
    elif isinstance(obj, list):
        for i, item in enumerate(obj):
            found.extend(collect_non_determinable(item, file_rel, f"{path}[{i}]"))
    return found
