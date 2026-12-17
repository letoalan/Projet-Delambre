"""Géocodage des 10 clusters cibles via OpenStreetMap Nominatim (politique 1 req/s)."""

from __future__ import annotations

import json
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from urllib.parse import urlencode
from urllib.request import Request, urlopen

# Requêtes ciblées sur les véritables clusters / parcs de centres de données
CLUSTER_QUERIES: dict[str, list[str]] = {
    "ashburn": ["Ashburn, Loudoun County, Virginia, USA"],
    "dallas": ["Infomart, Dallas, Texas, USA", "Oak Lawn, Dallas, Texas, USA"],
    "dublin": ["Grange Castle Business Park, Dublin, Ireland", "Clondalkin, Dublin, Ireland"],
    "londres": ["Slough Trading Estate, Slough, United Kingdom", "Slough, Berkshire, United Kingdom"],
    "marseille": ["Port autonome de Marseille, Marseille, France", "Arenc, Marseille, France"],
    "gironde": ["Gauriaguet, Gironde, France"],
    "mumbai": ["Mahape, Navi Mumbai, Maharashtra, India", "Navi Mumbai, Maharashtra, India"],
    "singapour": ["Jurong East, Singapore", "Jurong, Singapore"],
    "sydney": ["Macquarie Park, New South Wales, Australia"],
    "chine_nord": ["Huailai, Zhangjiakou, Hebei, China", "Zhangjiakou, Hebei, China"],
}


def query_nominatim(query: str) -> dict[str, Any] | None:
    params = urlencode({"q": query, "format": "jsonv2", "limit": 1, "addressdetails": 1})
    url = f"https://nominatim.openstreetmap.org/search?{params}"
    req = Request(
        url,
        headers={
            "User-Agent": "Delambre-Educational/0.1 (https://forge.apps.education.fr/duvalalan/projet-delambre)",
            "Accept-Language": "fr,en",
        },
    )
    with urlopen(req, timeout=15) as resp:
        items = json.loads(resp.read().decode("utf-8"))
        if not items:
            return None
        top = items[0]
        return {
            "query": query,
            "lon": round(float(top["lon"]), 5),
            "lat": round(float(top["lat"]), 5),
            "display_name": top.get("display_name", ""),
            "osm_type": top.get("osm_type", ""),
            "osm_id": top.get("osm_id"),
            "place_rank": top.get("place_rank"),
        }


def geocode_all(out_path: Path) -> dict[str, Any]:
    results: dict[str, Any] = {}
    for zone_id, queries in CLUSTER_QUERIES.items():
        found = None
        for q in queries:
            found = query_nominatim(q)
            time.sleep(1.1)  # Respect strict de la politique d'usage Nominatim (<= 1 req/s)
            if found:
                break
        if not found:
            raise RuntimeError(f"Échec Nominatim pour {zone_id} ({queries})")
        results[zone_id] = found
        print(f"[OK] {zone_id}: [{found['lon']}, {found['lat']}] — {found['display_name']}")

    payload = {
        "source": "OpenStreetMap Nominatim (ODbL 1.0)",
        "retrieved": datetime.now(UTC).date().isoformat(),
        "zones": results,
    }
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return payload


if __name__ == "__main__":
    repo_root = Path(__file__).resolve().parents[3]
    geocode_all(repo_root / "data-raw" / "zones_geocoded_nominatim.json")
