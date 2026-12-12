"""Tests d'intégration du build complet et des invariants de provenance."""

from __future__ import annotations

import json
from pathlib import Path

from delambre_builder.build import build_all


def test_full_build_validates_and_tracks_non_determinable(tmp_path: Path) -> None:
    repo_root = Path(__file__).resolve().parents[2]
    out_dir = tmp_path / "data"
    report_path = tmp_path / "report.json"

    report = build_all(repo_root=repo_root, out_dir=out_dir, report_path=report_path)

    assert report["files_count"] > 50

    manifest = json.loads((out_dir / "manifest.json").read_text(encoding="utf-8"))
    assert "zones.json" in manifest["files"]
    assert "scenarios/cn-scenarios.json" in manifest["files"]

    zones = json.loads((out_dir / "zones.json").read_text(encoding="utf-8"))["zones"]
    assert len(zones) == 10
    assert sum(1 for z in zones if z["e3_available"]) == 7
    assert sum(1 for z in zones if not z["e3_available"]) == 3

    grid = json.loads((out_dir / "grid.json").read_text(encoding="utf-8"))
    assert grid["accounting_method"] == "location-based"
    cn_grid = grid["grids"]["CN-NC"]["carbon_intensity_g_per_kwh"]
    assert cn_grid["proof"] == "modelise"
    assert cn_grid["min"] < cn_grid["central"] < cn_grid["max"]

    models = json.loads((out_dir / "models.json").read_text(encoding="utf-8"))["models"]
    model_ids = {m["id"] for m in models}
    assert {
        "openai_terra_gpt5",
        "openai_sol_o3",
        "openai_luna",
        "google_gemini_flash_pro",
        "anthropic_claude_fable_sonnet",
        "anthropic_claude_mythos_opus",
        "xai_grok4",
        "meta_llama4_moe",
        "mistral_large4_moe",
        "qwen3_235b_ali",
        "qwen3_30b_ali",
        "deepseek_r1_v4",
        "deepseek_v3_v4",
        "kimi_k2",
        "glm5_zhipu",
    }.issubset(model_ids)
    assert "general_frontier" not in model_ids
