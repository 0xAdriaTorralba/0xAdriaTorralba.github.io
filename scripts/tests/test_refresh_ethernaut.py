"""Offline tests for scripts/refresh_ethernaut.py (explorer log source)."""

from __future__ import annotations

import io
import json

import pytest

import conftest  # noqa: F401
import refresh_ethernaut as re_mod

PLAYER = "0x295F3Fe50eFB4b05C966C7399DC3d7d1438353Ad"
LEVEL_A = "0x" + "a" * 40
LEVEL_B = "0x" + "b" * 40


def _log(level: str, block: int, ts: int) -> dict:
    return {
        "blockNumber": hex(block),
        "timeStamp": hex(ts),
        "topics": [
            re_mod.LEVEL_COMPLETED_TOPIC0,
            re_mod.pad_address_topic(PLAYER),
            "0x" + "0" * 24 + "c" * 40,
            "0x" + "0" * 24 + level[2:],
        ],
    }


class _Resp(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False


def _fake_urlopen(payload: dict, seen: list):
    def opener(req, timeout=None):
        seen.append(req)
        return _Resp(json.dumps(payload).encode())

    return opener


def test_explorer_fetch_sends_filter_and_user_agent(monkeypatch):
    seen: list = []
    logs = [_log(LEVEL_A, 100, 1_767_052_800)]
    monkeypatch.setattr(
        re_mod.urllib.request, "urlopen", _fake_urlopen({"status": "1", "message": "OK", "result": logs}, seen)
    )

    assert re_mod.fetch_logs_explorer("https://example.test/api", PLAYER) == logs
    url = seen[0].full_url
    assert "fromBlock=0" in url and "toBlock=latest" in url
    assert "topic0_1_opr=and" in url
    assert re_mod.pad_address_topic(PLAYER) in url
    # Blockscout rejects urllib's default User-Agent with 403.
    assert not seen[0].get_header("User-agent").startswith("Python-urllib")


def test_explorer_no_records_is_empty(monkeypatch):
    monkeypatch.setattr(
        re_mod.urllib.request,
        "urlopen",
        _fake_urlopen({"status": "0", "message": "No records found", "result": []}, []),
    )
    assert re_mod.fetch_logs_explorer("https://example.test/api", PLAYER) == []


def test_explorer_error_exits(monkeypatch):
    monkeypatch.setattr(re_mod, "RETRY_SLEEP", 0)
    monkeypatch.setattr(
        re_mod.urllib.request,
        "urlopen",
        _fake_urlopen({"status": "0", "message": "NOTOK", "result": "rate limited"}, []),
    )
    with pytest.raises(SystemExit, match="explorer getLogs failed"):
        re_mod.fetch_logs_explorer("https://example.test/api", PLAYER)


def test_earliest_solve_and_date_from_timestamp():
    logs = [
        _log(LEVEL_A, 200, 1_767_139_200),  # 2025-12-31
        _log(LEVEL_A, 100, 1_767_052_800),  # 2025-12-30, earlier block wins
        _log(LEVEL_B, 150, 1_767_100_000),
    ]
    earliest = re_mod.earliest_solve_per_level(logs)
    assert set(earliest) == {LEVEL_A, LEVEL_B}
    assert re_mod.log_date_utc(earliest[LEVEL_A], None) == "2025-12-30"
