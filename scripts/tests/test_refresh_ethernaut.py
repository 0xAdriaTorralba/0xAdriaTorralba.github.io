"""Offline tests for scripts/refresh_ethernaut.py (JSON-RPC log source)."""

from __future__ import annotations

import io
import json
import sys

import pytest

import conftest  # noqa: F401
import refresh_ethernaut as re_mod

PLAYER = "0x295F3Fe50eFB4b05C966C7399DC3d7d1438353Ad"
LEVEL_A = "0x" + "a" * 40
LEVEL_B = "0x" + "b" * 40
RPC = "https://rpc.example.test"

YAML_TEXT = """\
ethernaut:
  levels:
    - num: 0
      status: solved
      solved_on: 2025-12-30
      writeup: null
    - num: 1
      status: not-started
      solved_on: null
      writeup: null
"""


def _log(level: str, block: int, ts: int | None) -> dict:
    log = {
        "blockNumber": hex(block),
        "topics": [
            re_mod.LEVEL_COMPLETED_TOPIC0,
            re_mod.pad_address_topic(PLAYER),
            "0x" + "0" * 24 + "c" * 40,
            "0x" + "0" * 24 + level[2:],
        ],
    }
    if ts is not None:
        log["blockTimestamp"] = hex(ts)
    return log


class _Resp(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False


class FakeNode:
    """JSON-RPC node with the same range cap as the default endpoint."""

    def __init__(self, head: int, logs: list[dict], broken_from: int | None = None, null_logs: bool = False):
        self.head, self.logs = head, logs
        self.broken_from, self.null_logs = broken_from, null_logs
        self.ranges: list[tuple[int, int]] = []
        self.user_agents: set[str | None] = set()

    def __call__(self, req, timeout=None):
        self.user_agents.add(req.get_header("User-agent"))
        body = json.loads(req.data)
        return _Resp(json.dumps({"jsonrpc": "2.0", "id": 1, **self.answer(body)}).encode())

    def answer(self, body: dict) -> dict:
        if body["method"] == "eth_blockNumber":
            return {"result": hex(self.head)}
        assert body["method"] == "eth_getLogs"
        flt = body["params"][0]
        assert flt["address"] == re_mod.ETHERNAUT_ADDRESS
        assert flt["topics"] == [re_mod.LEVEL_COMPLETED_TOPIC0, re_mod.pad_address_topic(PLAYER)]
        lo, hi = int(flt["fromBlock"], 16), int(flt["toBlock"], 16)
        if hi - lo + 1 > 10_000:
            return {"error": {"code": -32602, "message": "Logs request reads too many blocks, over the maximum of 10000 per request."}}
        if self.broken_from is not None and hi >= self.broken_from:
            return {"error": {"code": -32005, "message": "rate limited"}}
        self.ranges.append((lo, hi))
        if self.null_logs:
            return {"result": None}
        return {"result": [log for log in self.logs if lo <= int(log["blockNumber"], 16) <= hi]}


@pytest.fixture
def use_node(monkeypatch):
    monkeypatch.setattr(re_mod, "RETRY_SLEEP", 0)

    def install(node: FakeNode) -> FakeNode:
        monkeypatch.setattr(re_mod.urllib.request, "urlopen", node)
        return node

    return install


@pytest.fixture
def run_main(monkeypatch, tmp_path):
    """Run the CLI on a small YAML file; return the file path."""
    output = tmp_path / "ctf_progress.yml"
    output.write_text(YAML_TEXT)
    monkeypatch.delenv("SEPOLIA_RPC_URL", raising=False)
    monkeypatch.setattr(re_mod, "fetch_deploy_map", lambda: {LEVEL_A: 0, LEVEL_B: 1})
    monkeypatch.setattr(sys, "argv", ["refresh_ethernaut.py", "--player", PLAYER, "--output", str(output)])
    return output


def test_scan_covers_every_block_once_within_the_cap(use_node):
    first, head = 1_000, 24_500
    logs = [_log(LEVEL_A, first, 1), _log(LEVEL_A, 10_999, 2), _log(LEVEL_B, 11_000, 3), _log(LEVEL_B, head, 4)]
    node = use_node(FakeNode(head, logs))

    assert re_mod.fetch_logs_rpc(RPC, PLAYER, first) == logs
    assert node.ranges == [(1_000, 10_999), (11_000, 20_999), (21_000, 24_500)]
    # The default endpoint answers 403 to urllib's default User-Agent.
    assert not any((ua or "Python-urllib").startswith("Python-urllib") for ua in node.user_agents)


def test_scan_exits_when_one_window_fails(use_node):
    use_node(FakeNode(70_500, [_log(LEVEL_A, 1_000, 1)], broken_from=61_000))
    with pytest.raises(SystemExit, match="eth_getLogs failed"):
        re_mod.fetch_logs_rpc(RPC, PLAYER, 1_000)


def test_scan_exits_on_a_result_that_is_not_a_list(use_node):
    use_node(FakeNode(2_000, [], null_logs=True))
    with pytest.raises(SystemExit, match="eth_getLogs"):
        re_mod.fetch_logs_rpc(RPC, PLAYER, 1_000)


def test_main_records_new_solve_from_default_rpc(use_node, run_main):
    first = re_mod.FIRST_BLOCK
    use_node(FakeNode(first + 40_000, [_log(LEVEL_A, first, 1_767_052_800), _log(LEVEL_B, first + 35_000, 1_767_139_200)]))
    re_mod.main()
    assert run_main.read_text() == YAML_TEXT.replace(
        "status: not-started\n      solved_on: null", "status: solved\n      solved_on: 2025-12-31"
    )


@pytest.mark.parametrize("failure", [{"broken_from": 0}, {"null_logs": True}, {}])
def test_main_keeps_the_last_good_file_when_the_source_fails(use_node, run_main, failure):
    # The last case is a node that answers, but returns no logs at all.
    use_node(FakeNode(re_mod.FIRST_BLOCK + 40_000, [], **failure))
    with pytest.raises(SystemExit) as exc:
        re_mod.main()
    assert exc.value.code not in (0, None)
    assert run_main.read_text() == YAML_TEXT


def test_earliest_solve_and_date_from_timestamp():
    logs = [
        _log(LEVEL_A, 200, 1_767_139_200),  # 2025-12-31
        _log(LEVEL_A, 100, 1_767_052_800),  # 2025-12-30, earlier block wins
        _log(LEVEL_B, 150, 1_767_100_000),
    ]
    earliest = re_mod.earliest_solve_per_level(logs)
    assert set(earliest) == {LEVEL_A, LEVEL_B}
    assert re_mod.log_date_utc(earliest[LEVEL_A], RPC) == "2025-12-30"


def test_date_comes_from_the_block_when_the_log_has_no_timestamp(monkeypatch):
    calls = []

    def fake_rpc(url, method, params):
        calls.append((url, method, params))
        return {"timestamp": hex(1_767_052_800)}

    monkeypatch.setattr(re_mod, "rpc_call", fake_rpc)
    assert re_mod.log_date_utc(_log(LEVEL_A, 100, None), RPC) == "2025-12-30"
    assert calls == [(RPC, "eth_getBlockByNumber", [hex(100), False])]
