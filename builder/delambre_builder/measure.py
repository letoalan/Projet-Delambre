"""Constructeurs et invariants pour l'objet Measure."""

from __future__ import annotations

from typing import Any

VALID_PROOFS = {
    "mesure",
    "declare",
    "modelise",
    "contexte",
    "rapporte",
    "non_determinable",
}


def make_measure(
    *,
    min_val: float,
    central_val: float,
    max_val: float,
    unit: str,
    proof: str,
    method: str,
    sources: list[dict[str, Any]],
    scope: list[str],
    notes: str = "",
) -> dict[str, Any]:
    if proof not in VALID_PROOFS or proof == "non_determinable":
        raise ValueError(f"Niveau de preuve invalide pour une mesure numérique: {proof}")
    if not sources:
        raise ValueError("Aucune mesure numérique n'est autorisée sans source.")
    if not (min_val <= central_val <= max_val):
        raise ValueError(
            f"Fourchette incohérente: min={min_val}, central={central_val}, max={max_val}"
        )
    measure: dict[str, Any] = {
        "min": round(float(min_val), 6),
        "central": round(float(central_val), 6),
        "max": round(float(max_val), 6),
        "unit": unit,
        "proof": proof,
        "method": method,
        "sources": sources,
        "scope": scope,
    }
    if notes:
        measure["notes"] = notes
    return measure


def make_non_determinable(
    *,
    unit: str,
    method: str,
    reason: str,
    scope: list[str],
    sources: list[dict[str, Any]] | None = None,
    notes: str = "",
) -> dict[str, Any]:
    if not reason.strip():
        raise ValueError("Une mesure non_determinable doit toujours porter une raison.")
    measure: dict[str, Any] = {
        "min": None,
        "central": None,
        "max": None,
        "unit": unit,
        "proof": "non_determinable",
        "method": method,
        "sources": sources or [],
        "scope": scope,
        "reason": reason,
    }
    if notes:
        measure["notes"] = notes
    return measure
