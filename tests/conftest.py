"""Shared test fixtures.

The live pipeline calls the planner at most three times per run. Unit tests
that exercise the pipeline supply fake triage/investigate functions and a fake
model; a real planner call would try to reach https://example.org. Replace it
with an "unavailable" plan by default so existing behaviour stays the single
deterministic wave from Step 3. Tests that need planning override this
attribute with their own monkeypatch; teardown restores the stub and then the
original function.
"""
import pytest


@pytest.fixture(autouse=True)
def deterministic_planner(monkeypatch):
    async def unavailable(*_args, **_kwargs):
        return {"status": "unavailable", "plan": {}, "queries": [], "ranked": [],
                "limit": None}

    monkeypatch.setattr("paperwatch.application.plan_run", unavailable)
    return unavailable


@pytest.fixture(autouse=True)
def deterministic_state(monkeypatch):
    """Keep live tests from calling the state-summary model."""

    async def unavailable(*_args, **_kwargs):
        return []

    monkeypatch.setattr("paperwatch.application.build_state", unavailable)
    return unavailable
