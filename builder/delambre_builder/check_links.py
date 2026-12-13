"""Vérification HTTP des liens de documents E3 (et sources) pour la CI GitLab."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def check_url(url: str, timeout: float = 10.0) -> dict[str, Any]:
    headers = {"User-Agent": "Delambre-LinkChecker/0.1 (+https://forge.apps.education.fr)"}
    for method in ("HEAD", "GET"):
        req = Request(url, headers=headers, method=method)
        try:
            with urlopen(req, timeout=timeout) as resp:
                status = getattr(resp, "status", 200)
                return {"url": url, "ok": 200 <= status < 400, "status": status, "method": method}
        except HTTPError as err:
            # Certains portails publics refusent HEAD (405/403) mais répondent à GET
            if method == "HEAD" and err.code in (403, 405):
                continue
            return {"url": url, "ok": False, "status": err.code, "error": str(err), "method": method}
        except URLError as err:
            return {"url": url, "ok": False, "status": None, "error": str(err.reason), "method": method}
        except (OSError, ValueError) as err:
            return {"url": url, "ok": False, "status": None, "error": str(err), "method": method}
    return {"url": url, "ok": False, "status": None, "error": "Échec HEAD/GET"}


def collect_e3_urls(data_dir: Path) -> list[dict[str, str]]:
    items: list[dict[str, str]] = []
    for path in sorted((data_dir / "docs").glob("*/E3.json")):
        payload = json.loads(path.read_text(encoding="utf-8"))
        if not payload.get("available"):
            continue
        for doc in payload.get("documents", []):
            items.append(
                {
                    "zone_id": payload["zone_id"],
                    "doc_id": doc["id"],
                    "title": doc["title"],
                    "url": doc["url"],
                }
            )
    return items


def main() -> None:
    parser = argparse.ArgumentParser(description="Vérifie les liens HTTP des dossiers E3.")
    parser.add_argument(
        "--data-dir",
        type=Path,
        default=Path(__file__).resolve().parents[2] / "web" / "public" / "data",
    )
    parser.add_argument("--report", type=Path, default=None)
    parser.add_argument("--timeout", type=float, default=10.0)
    parser.add_argument(
        "--strict",
        action="store_true",
        help="Retourne un code de sortie 1 si au moins un lien échoue",
    )
    args = parser.parse_args()

    targets = collect_e3_urls(args.data_dir)
    results: list[dict[str, Any]] = []
    failures = 0

    for item in targets:
        res = check_url(item["url"], timeout=args.timeout)
        entry = {**item, **res}
        results.append(entry)
        if res["ok"]:
            flag = "OK"
        elif res.get("status") == 403:
            flag = "WARN-WAF"
        else:
            flag = "KO"
        print(f"[{flag}] {item['zone_id']} — {item['url']} (status={res.get('status')})")
        if not res["ok"]:
            failures += 1

    if args.report is not None:
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(
            json.dumps({"checked": len(results), "failures": failures, "results": results}, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    if args.strict and failures > 0:
        sys.exit(1)


if __name__ == "__main__":
    main()
