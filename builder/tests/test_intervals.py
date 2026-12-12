"""Tests unitaires et de propriétés sur les calculs par intervalles."""

from __future__ import annotations

import pytest

from delambre_builder.compute.intervals import (
    Interval,
    compute_co2_g,
    compute_energy_wh,
    compute_variance_shares,
    compute_water_ml,
)


def test_interval_monotonicity_tokens() -> None:
    e_in = Interval(0.0001, 0.0002, 0.0004)
    e_out = Interval(0.001, 0.002, 0.004)
    mod = Interval(0.0, 0.0, 0.0)
    pue = Interval(1.1, 1.2, 1.3)

    small = compute_energy_wh(Interval(100, 200, 300), Interval(100, 200, 300), e_in, e_out, mod, pue)
    large = compute_energy_wh(Interval(1000, 2000, 3000), Interval(100, 200, 300), e_in, e_out, mod, pue)

    assert small.min < small.central < small.max
    assert large.min > small.min
    assert large.central > small.central
    assert large.max > small.max


def test_co2_propagates_non_determinable() -> None:
    e = Interval(0.5, 1.0, 2.0)
    assert compute_co2_g(e, None) is None


def test_water_total_equals_site_plus_grid() -> None:
    e = Interval(1.0, 2.0, 4.0)
    pue = Interval(1.1, 1.2, 1.4)
    wue = Interval(0.2, 0.5, 1.0)
    gw = Interval(1.0, 2.0, 3.0)

    total, site, grid = compute_water_ml(e, pue, wue, gw)
    assert total.min == pytest.approx(site.min + grid.min)
    assert total.central == pytest.approx(site.central + grid.central)
    assert total.max == pytest.approx(site.max + grid.max)
    assert total.min <= total.central <= total.max


def test_variance_shares_sum_to_one() -> None:
    shares = compute_variance_shares(
        Interval(100, 200, 500),
        Interval(200, 400, 800),
        Interval(0.0001, 0.0003, 0.0008),
        Interval(0.001, 0.002, 0.005),
        Interval(0.0, 0.0, 0.0),
        Interval(1.1, 1.2, 1.4),
        Interval(250, 350, 450),
    )
    assert sum(shares.values()) == pytest.approx(1.0, abs=0.01)
    assert all(0.0 <= v <= 1.0 for v in shares.values())
