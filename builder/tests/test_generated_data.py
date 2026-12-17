"""Audit complet des fichiers JSON réellement générés dans web/public/data/."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pytest

from delambre_builder.validate import validate_document

REPO_ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = REPO_ROOT / "web" / "public" / "data"
SCHEMAS_DIR = REPO_ROOT / "schemas"


def _load(rel: str) -> dict:
    return json.loads((DATA_DIR / rel).read_text(encoding="utf-8"))


def test_manifest_integrity_sha256_and_no_orphans() -> None:
    manifest = _load("manifest.json")
    errs = validate_document(manifest, "manifest.schema.json", SCHEMAS_DIR)
    assert errs == [], f"Erreurs manifest.json: {errs}"

    disk_files = {
        p.relative_to(DATA_DIR).as_posix()
        for p in DATA_DIR.rglob("*.json")
        if p.name != "manifest.json"
    }
    manifest_files = set(manifest["files"].keys())
    assert disk_files == manifest_files, (
        f"Écart disque/manifest: en trop={disk_files - manifest_files}, "
        f"manquants={manifest_files - disk_files}"
    )

    for rel, meta in manifest["files"].items():
        raw = (DATA_DIR / rel).read_bytes()
        assert len(raw) == meta["bytes"], f"Taille invalide pour {rel}"
        assert hashlib.sha256(raw).hexdigest() == meta["sha256"], f"SHA-256 invalide pour {rel}"


def test_all_59_files_pass_json_schema() -> None:
    schema_map = {
        "usages.json": "usages.schema.json",
        "models.json": "models.schema.json",
        "zones.json": "zones.schema.json",
        "grid.json": "grid.schema.json",
        "water.json": "water.schema.json",
        "evidence_rules.json": "evidence_rules.schema.json",
        "equivalents.json": "equivalents.schema.json",
        "manifest.json": "manifest.schema.json",
        "scenarios/cn-scenarios.json": "scenario.schema.json",
    }
    checked = 0
    for path in sorted(DATA_DIR.rglob("*.json")):
        rel = path.relative_to(DATA_DIR).as_posix()
        if rel in schema_map:
            schema = schema_map[rel]
        elif rel.startswith("context/"):
            schema = "context.schema.json"
        elif rel.startswith("docs/"):
            schema = "docs_scale.schema.json"
        else:
            pytest.fail(f"Fichier inattendu sans schéma associé: {rel}")

        errs = validate_document(json.loads(path.read_text(encoding="utf-8")), schema, SCHEMAS_DIR)
        assert errs == [], f"Échec schéma sur {rel}: {errs}"
        checked += 1

    assert checked == 59


def test_provenance_all_measure_sources_exist_in_manifest() -> None:
    manifest = _load("manifest.json")
    known_sources = {s["id"] for s in manifest["sources"]}

    def walk(obj: object, where: str) -> None:
        if isinstance(obj, dict):
            if {"min", "central", "max", "proof", "sources"}.issubset(obj.keys()):
                if obj["proof"] != "non_determinable":
                    assert len(obj["sources"]) >= 1, f"Mesure sans source: {where}"
                for src in obj["sources"]:
                    assert src["id"] in known_sources, f"Source inconnue {src['id']} dans {where}"
            for k, v in obj.items():
                walk(v, f"{where}.{k}")
        elif isinstance(obj, list):
            for i, item in enumerate(obj):
                walk(item, f"{where}[{i}]")

    for path in sorted(DATA_DIR.rglob("*.json")):
        if path.name == "manifest.json":
            continue
        walk(json.loads(path.read_text(encoding="utf-8")), path.relative_to(DATA_DIR).as_posix())


def test_zones_geography_e3_and_scale_match() -> None:
    zones = _load("zones.json")["zones"]
    assert len(zones) == 10

    continents: dict[str, int] = {}
    for z in zones:
        continents[z["continent"]] = continents.get(z["continent"], 0) + 1
    assert continents == {"Ameriques": 2, "Europe": 4, "Asie": 3, "Oceanie": 1}

    south = [z["id"] for z in zones if z["hemisphere"] == "Sud"]
    assert south == ["sydney"]

    e3_on = {z["id"] for z in zones if z["e3_available"]}
    e3_off = {z["id"] for z in zones if not z["e3_available"]}
    assert len(e3_on) == 7
    assert e3_off == {"dallas", "singapour", "chine_nord"}

    for z in zones:
        zid = z["id"]
        for scale in ("E0", "E1", "E2", "E3"):
            doc_file = _load(f"docs/{zid}/{scale}.json")
            assert doc_file["scale"] == scale
            for doc in doc_file["documents"]:
                assert doc["scale_match"] == scale, (
                    f"Document {doc['id']} hors échelle ({doc['scale_match']} != {scale})"
                )
            if scale == "E3" and not z["e3_available"]:
                assert doc_file["available"] is False
                assert doc_file["documents"] == []
                assert doc_file["unavailable_reason"]


def test_context_disclaimer_and_water_policy() -> None:
    water = _load("water.json")
    assert water["display_policy"] == "single_total_range"
    assert len(water["zones"]) == 10

    for path in sorted((DATA_DIR / "context").glob("*.json")):
        ctx = json.loads(path.read_text(encoding="utf-8"))
        assert "Contexte ≠ effet" in ctx["disclaimer"]
        assert ctx["water_stress"]["aqueduct_score"]["proof"] == "contexte"


def test_china_scenarios_coherence_and_pedagogical_contrasts() -> None:
    grid = _load("grid.json")
    assert grid["accounting_method"] == "location-based"
    cn_ci = grid["grids"]["CN-NC"]["carbon_intensity_g_per_kwh"]
    assert cn_ci["proof"] in ("modelise", "declare")
    assert cn_ci["proof"] != "mesure"

    cn = _load("scenarios/cn-scenarios.json")
    by_id = {e["id"]: e for e in cn["entries"]}
    assert len(by_id) == 9

    # Cohérence eau totale = site + réseau et somme des parts de variance = 1
    for entry in cn["entries"]:
        for bound in ("min", "central", "max"):
            assert entry["water_ml"][bound] == pytest.approx(
                entry["water_site_ml"][bound] + entry["water_grid_ml"][bound], rel=1e-4
            )
        assert sum(entry["variance_shares"].values()) == pytest.approx(1.0, abs=0.01)

    # Effet raisonnement : DeepSeek-R1/V4 > DeepSeek-V3/V4 en énergie
    assert by_id["cn-a-deepseek-r1-chine"]["energy_wh"]["central"] > by_id["cn-a-deepseek-v3-chine"]["energy_wh"]["central"]

    # Effet taille active : Qwen 3 235B-A22B > Qwen 3 30B-A3B à Singapour
    assert by_id["cn-b-qwen3-235b-singapour"]["energy_wh"]["central"] > by_id["cn-b-qwen3-30b-singapour"]["energy_wh"]["central"]

    # Effet région sur le même modèle (Qwen 3 30B-A3B) : Pékin > Singapour > Virginie en CO2
    co2_pekin = by_id["cn-b-qwen3-30b-pekin"]["co2_g"]["central"]
    co2_sg = by_id["cn-b-qwen3-30b-singapour"]["co2_g"]["central"]
    co2_va = by_id["cn-b-qwen3-30b-virginie"]["co2_g"]["central"]
    assert co2_pekin > co2_sg > co2_va

    # Scénario C (Marseille, réseau FR décarboné) < Virginie en CO2
    assert by_id["cn-c-open-marseille"]["co2_g"]["central"] < co2_va
