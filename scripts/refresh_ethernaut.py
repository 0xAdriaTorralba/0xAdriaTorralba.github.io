#!/usr/bin/env python3
"""
Refresh the Ethernaut section of `_data/ctf_progress.yml` from on-chain data.

Queries Sepolia for the player's `LevelCompletedLog` events on the Ethernaut
contract, then flips the matching `ethernaut.levels[*].status` to `solved` and
fills `solved_on` with the block date (UTC).

Idempotent. Surgical edit: only touches `status` and `solved_on` on levels the
player has on-chain evidence of solving. Leaves `team_events`,
`damn_vulnerable_defi`, `writeup`, comments, and ordering untouched. Runs daily
via .github/workflows/refresh-ethernaut.yml.

Logs come from a public Sepolia JSON-RPC endpoint that needs no key. Such
endpoints cap the block range of `eth_getLogs`, so the script scans the chain in
windows of LOG_WINDOW blocks from FIRST_BLOCK to the head. `--rpc-url` or
`SEPOLIA_RPC_URL` names a different endpoint. Blockscout, the source before
this one, answers scripts with a bot-protection 403 since 2026-12-23 and asks
for an API key (https://docs.blockscout.com/rate-limits).

If any request fails, the script exits before it writes, so the YAML keeps the
last good data.

Usage:
    python3 scripts/refresh_ethernaut.py \\
        --player 0x295F3Fe50eFB4b05C966C7399DC3d7d1438353Ad \\
        --output _data/ctf_progress.yml
"""

from __future__ import annotations

import argparse
import datetime as _dt
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

from ruamel.yaml import YAML

DEFAULT_RPC_URL = "https://rpc.sepolia.ethpandaops.io"
# The default endpoint spreads requests over several nodes. The strictest one
# refuses eth_getLogs ranges over 10000 blocks (seen 2026-12-26).
LOG_WINDOW = 10_000
# First Sepolia block of 2025-12-30 (UTC), the date of the player's first solve.
FIRST_BLOCK = 9_941_666
ETHERNAUT_ADDRESS = "0xa3e7317E591D5A0F1c605be1b3aC4D2ae56104d6"
# keccak256("LevelCompletedLog(address,address,address)")
LEVEL_COMPLETED_TOPIC0 = "0x5038a30b900118d4e513ba62ebd647a96726a6f81b8fda73c21e9da45df5423d"
DEPLOY_MAP_URL = (
    "https://raw.githubusercontent.com/OpenZeppelin/ethernaut/master/"
    "client/src/gamedata/deploy.sepolia.json"
)
REQUEST_TIMEOUT = 30
RETRY_COUNT = 5
RETRY_SLEEP = 2.0


def rpc_call(url: str, method: str, params: list) -> object:
    payload = json.dumps(
        {"jsonrpc": "2.0", "id": 1, "method": method, "params": params}
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "Content-Type": "application/json",
            # The default endpoint answers 403 to urllib's default User-Agent.
            "User-Agent": "ethernaut-progress-refresh/1.0",
        },
        method="POST",
    )
    last_err: Exception | None = None
    for attempt in range(RETRY_COUNT):
        try:
            with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            if "error" in data:
                raise RuntimeError(f"RPC error for {method}: {data['error']}")
            return data["result"]
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, RuntimeError) as exc:
            last_err = exc
            if attempt < RETRY_COUNT - 1:
                time.sleep(RETRY_SLEEP * (attempt + 1))
    raise SystemExit(
        f"error: RPC {method} failed after {RETRY_COUNT} retries: {last_err}"
    )


def fetch_deploy_map() -> dict[str, int]:
    """Return {level_contract_addr_lower: deployId_int}.

    deploy.sepolia.json ships as a mixed dict: numeric string keys map deployId
    → contract address, and extra keys like "ethernaut", "proxyAdmin", and
    "supersededAddresses" carry infra metadata. We filter to digit keys and
    invert, then overlay `supersededAddresses` so an event emitted against an
    old level contract still resolves to the same deployId.
    """
    req = urllib.request.Request(DEPLOY_MAP_URL)
    with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as resp:
        raw = json.loads(resp.read().decode("utf-8"))

    by_addr: dict[str, int] = {}
    for key, value in raw.items():
        if isinstance(key, str) and key.isdigit() and isinstance(value, str):
            by_addr[value.lower()] = int(key)

    for entry in raw.get("supersededAddresses") or []:
        old = entry.get("oldAddress", "").lower()
        new = entry.get("newAddress", "").lower()
        if old and new in by_addr:
            by_addr.setdefault(old, by_addr[new])

    return by_addr


def pad_address_topic(addr: str) -> str:
    clean = addr.lower().removeprefix("0x")
    return "0x" + clean.rjust(64, "0")


def fetch_logs_rpc(rpc_url: str, player: str, first_block: int) -> list[dict]:
    """Fetch the player's LevelCompletedLog events from `first_block` to the
    chain head, one `eth_getLogs` call per LOG_WINDOW blocks. Exits if any
    window fails: a partial scan must not pass for a complete one.
    """
    head = int(rpc_call(rpc_url, "eth_blockNumber", []), 16)
    logs: list[dict] = []
    for start in range(first_block, head + 1, LOG_WINDOW):
        end = min(start + LOG_WINDOW - 1, head)
        result = rpc_call(
            rpc_url,
            "eth_getLogs",
            [
                {
                    "fromBlock": hex(start),
                    "toBlock": hex(end),
                    "address": ETHERNAUT_ADDRESS,
                    "topics": [LEVEL_COMPLETED_TOPIC0, pad_address_topic(player)],
                }
            ],
        )
        if not isinstance(result, list):
            raise SystemExit(
                f"error: eth_getLogs returned no list for blocks {start}-{end}: {result!r}"
            )
        logs.extend(result)
    return logs


def earliest_solve_per_level(logs: list[dict]) -> dict[str, dict]:
    """Return {level_contract_lower: earliest_log}."""
    best: dict[str, tuple[int, dict]] = {}
    for log in logs:
        topics = [t for t in log.get("topics", []) if t]
        if len(topics) < 4:
            continue
        level_addr = "0x" + topics[3][-40:].lower()
        block_int = int(log["blockNumber"], 16)
        if level_addr not in best or block_int < best[level_addr][0]:
            best[level_addr] = (block_int, log)
    return {addr: log for addr, (_int, log) in best.items()}


def log_date_utc(log: dict, rpc_url: str) -> str:
    """Block date (UTC) of a log. Some nodes add `blockTimestamp` to each log;
    the others need one eth_getBlockByNumber call."""
    ts_hex = log.get("blockTimestamp")
    if not ts_hex:
        blk = rpc_call(rpc_url, "eth_getBlockByNumber", [log["blockNumber"], False])
        ts_hex = blk["timestamp"]
    ts = int(ts_hex, 16)
    return _dt.datetime.fromtimestamp(ts, tz=_dt.timezone.utc).date().isoformat()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--player", required=True)
    parser.add_argument("--output", type=Path, default=Path("_data/ctf_progress.yml"))
    parser.add_argument(
        "--rpc-url",
        default=os.environ.get("SEPOLIA_RPC_URL") or DEFAULT_RPC_URL,
        help="Sepolia JSON-RPC endpoint that keeps old logs and accepts "
        f"eth_getLogs ranges of {LOG_WINDOW} blocks.",
    )
    parser.add_argument(
        "--first-block",
        type=int,
        default=FIRST_BLOCK,
        help="Block where the scan starts. Must not be after the player's first solve.",
    )
    args = parser.parse_args()

    deploy_map = fetch_deploy_map()
    logs = fetch_logs_rpc(args.rpc_url, args.player, args.first_block)
    earliest = earliest_solve_per_level(logs)

    yaml = YAML()
    yaml.preserve_quotes = True
    yaml.width = 4096
    # al-folio style: sequences nested one level inside their parent mapping.
    #   ethernaut:
    #     levels:
    #       - num: 0
    yaml.indent(mapping=2, sequence=4, offset=2)
    # Emit explicit `null` (keyword) instead of bare empty so untouched
    # `writeup: null` / `url: null` lines don't churn on round-trip.
    yaml.representer.add_representer(
        type(None),
        lambda dumper, _data: dumper.represent_scalar(
            "tag:yaml.org,2002:null", "null"
        ),
    )
    data = yaml.load(args.output)

    ethernaut_levels = data["ethernaut"]["levels"]
    prior_solved = sum(1 for lvl in ethernaut_levels if lvl.get("status") == "solved")

    if not earliest and prior_solved > 0:
        sys.exit(
            "error: eth_getLogs returned no LevelCompletedLog events, but the YAML "
            f"already has {prior_solved} solved levels. Refusing to wipe history. "
            "Check the RPC endpoint and player address."
        )

    num_to_date: dict[int, str] = {}
    unknown_levels: list[str] = []
    for addr, log in earliest.items():
        if addr not in deploy_map:
            unknown_levels.append(addr)
            continue
        num_to_date[deploy_map[addr]] = log_date_utc(log, args.rpc_url)

    if unknown_levels:
        sys.stderr.write(
            "::warning::level contracts missing from deploy.sepolia.json "
            "(OpenZeppelin may have added a level — bump schema minItems/maxItems "
            "and add stubs manually):\n"
        )
        for addr in unknown_levels:
            sys.stderr.write(f"::warning::  {addr}\n")

    changed = False
    for level in ethernaut_levels:
        num = level["num"]
        if num not in num_to_date:
            continue
        date = num_to_date[num]
        if level.get("status") != "solved":
            level["status"] = "solved"
            changed = True
        current = level.get("solved_on")
        current_iso = current.isoformat() if hasattr(current, "isoformat") else (
            str(current) if current else None
        )
        if current_iso != date:
            level["solved_on"] = _dt.date.fromisoformat(date)
            changed = True

    if changed:
        yaml.dump(data, args.output)
        print(f"Wrote updated Ethernaut progress to {args.output}")
    else:
        print("No changes: YAML is already in sync with on-chain events.")


if __name__ == "__main__":
    main()
