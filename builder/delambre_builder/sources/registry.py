"""Gestion du registre des sources et de la fraîcheur."""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import Any


class SourceRegistry:
    """Charge le manifest des sources et fournit des références vérifiées."""

    def __init__(self, manifest_path: Path) -> None:
        self._path = manifest_path
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        self.version: str = data["version"]
        self._sources: dict[str, dict[str, Any]] = {s["id"]: s for s in data["sources"]}

    def all_sources(self) -> list[dict[str, Any]]:
        return list(self._sources.values())

    def ref(self, source_id: str) -> dict[str, Any]:
        if source_id not in self._sources:
            raise KeyError(f"Source inconnue dans sources_manifest.json: {source_id}")
        src = self._sources[source_id]
        return {
            "id": src["id"],
            "retrieved": src["retrieved"],
            "license": src["license"],
            "url": src["url"],
        }

    def stale_sources(self, reference_date: date | None = None) -> list[dict[str, Any]]:
        today = reference_date or date.today()
        stale: list[dict[str, Any]] = []
        for src in self._sources.values():
            retrieved = date.fromisoformat(src["retrieved"])
            age_days = (today - retrieved).days
            if age_days > src["max_age_days"]:
                stale.append(
                    {
                        "id": src["id"],
                        "retrieved": src["retrieved"],
                        "max_age_days": src["max_age_days"],
                        "age_days": age_days,
                    }
                )
        return stale
