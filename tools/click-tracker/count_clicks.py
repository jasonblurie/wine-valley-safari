#!/usr/bin/env python3
"""Count button clicks in a Wix CMS collection, grouped by page path.

Read-only: it never inserts or changes rows.

Environment variables:
  WIX_API_TOKEN       (required) Bearer token with "Read Data Items" for the site
  WIX_SITE_ID         (required) the Wix site's metaSiteId
  CLICKS_COLLECTION   collection ID, default "BookClicks"
  CLICKS_DAYS         window length in days, default 7
  CLICKS_TZ           IANA time zone for the window, default "Africa/Johannesburg"

Example:
  WIX_API_TOKEN=... WIX_SITE_ID=... python3 count_clicks.py
"""

from __future__ import annotations

import json
import os
import sys
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

COLLECTION = os.environ.get("CLICKS_COLLECTION", "BookClicks")
DAYS = int(os.environ.get("CLICKS_DAYS", "7"))
TZ_NAME = os.environ.get("CLICKS_TZ", "Africa/Johannesburg")
TZ = ZoneInfo(TZ_NAME)
QUERY_URL = "https://www.wixapis.com/wix-data/v2/items/query"
COUNT_URL = "https://www.wixapis.com/wix-data/v2/items/count"
AGG_URL = "https://www.wixapis.com/wix-data/v2/items/aggregate-pipeline"
PAGE_SIZE = 100


def window_start(now: datetime | None = None) -> tuple[datetime, datetime, str]:
    """Return (now, start, start as an ISO UTC string) for the look-back window."""
    now_local = (now or datetime.now(timezone.utc)).astimezone(TZ)
    start_local = now_local - timedelta(days=DAYS)
    return now_local, start_local, start_local.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"


def request_json(url: str, token: str, site_id: str, body: dict) -> dict:
    data = json.dumps(body).encode("utf-8")
    req = Request(
        url,
        data=data,
        method="POST",
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "wix-site-id": site_id,
        },
    )
    try:
        with urlopen(req, timeout=30) as res:
            raw = res.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except HTTPError as err:
        detail = err.read().decode("utf-8", errors="replace")
        raise SystemExit(f"HTTP {err.code} {url}: {detail}") from err
    except URLError as err:
        raise SystemExit(f"Request failed {url}: {err}") from err


def query_items(token: str, site_id: str, since_iso: str) -> list[dict]:
    items: list[dict] = []
    offset = 0
    while True:
        body = {
            "dataCollectionId": COLLECTION,
            "query": {
                "filter": {"clickedAt": {"$gte": since_iso}},
                "sort": [{"fieldName": "clickedAt", "order": "DESC"}],
                "paging": {"limit": PAGE_SIZE, "offset": offset},
            },
        }
        data = request_json(QUERY_URL, token, site_id, body)
        batch = data.get("dataItems") or data.get("items") or []
        items.extend(batch)
        meta = data.get("pagingMetadata") or {}
        if not batch or meta.get("hasNext") is False or len(batch) < PAGE_SIZE:
            break
        offset += len(batch)
    return items


def item_data(item: dict) -> dict:
    if isinstance(item, dict) and isinstance(item.get("data"), dict):
        return item["data"]
    return item if isinstance(item, dict) else {}


def group_items(items: list[dict]) -> list[tuple[str, int, str]]:
    counts: Counter[str] = Counter()
    pages: dict[str, Counter[str]] = defaultdict(Counter)
    for item in items:
        row = item_data(item)
        path = row.get("path") or "/"
        counts[path] += 1
        page = row.get("page")
        if page:
            pages[path][str(page)] += 1
    rows = []
    for path, clicks in counts.most_common():
        page = pages[path].most_common(1)[0][0] if pages[path] else ""
        rows.append((path, clicks, page))
    return rows


def aggregate(token: str, site_id: str, since_iso: str) -> list[dict]:
    body = {
        "dataCollectionId": COLLECTION,
        "pipeline": {
            "stages": [
                {"filter": {"clickedAt": {"$gte": since_iso}}},
                {
                    "group": {
                        "groupIds": [{"key": "path", "expression": {"fieldPath": "path"}}],
                        "accumulators": [
                            {"resultFieldName": "clicks", "sum": {"expression": {"numeric": 1}}}
                        ],
                    }
                },
                {"sort": {"values": [{"fieldName": "clicks", "order": "DESC"}]}},
            ]
        },
    }
    data = request_json(AGG_URL, token, site_id, body)
    return data.get("results") or []


def main() -> int:
    token = os.environ.get("WIX_API_TOKEN", "").strip()
    site_id = os.environ.get("WIX_SITE_ID", "").strip()
    if not token or not site_id:
        print(
            "Set WIX_API_TOKEN (site-scoped Bearer token with Read Data Items) and WIX_SITE_ID (the site's metaSiteId).",
            file=sys.stderr,
        )
        return 2

    now_local, start_local, since_iso = window_start()
    count_body = {
        "dataCollectionId": COLLECTION,
        "filter": {"clickedAt": {"$gte": since_iso}},
    }
    count_data = request_json(COUNT_URL, token, site_id, count_body)
    total = count_data.get("totalCount")

    items = query_items(token, site_id, since_iso)
    grouped = group_items(items)
    try:
        agg = aggregate(token, site_id, since_iso)
    except SystemExit as err:
        agg = None
        print(f"Aggregate pipeline skipped: {err}", file=sys.stderr)

    print(f"Collection: {COLLECTION}")
    print(f"Window:     {start_local.strftime('%Y-%m-%d %H:%M:%S')} to {now_local.strftime('%Y-%m-%d %H:%M:%S')} ({TZ_NAME})")
    print(f"Filter:     clickedAt >= {since_iso}")
    print(f"totalCount: {total}")
    print(f"queried:    {len(items)} items")
    print()
    if not grouped:
        print("No clicks in this window.")
    else:
        width = max(len(path) for path, _, _ in grouped)
        print(f"{'path'.ljust(width)}  clicks  page")
        print(f"{'-' * width}  ------  ----")
        for path, clicks, page in grouped:
            print(f"{path.ljust(width)}  {str(clicks).rjust(6)}  {page}")

    if agg is not None:
        print()
        print("Aggregate pipeline results:")
        print(json.dumps(agg, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
