import os
import sys
import unittest
from datetime import datetime, timezone

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import count_clicks as cc  # noqa: E402


class GroupTests(unittest.TestCase):
    def test_groups_by_path_and_picks_most_common_page_name(self):
        items = [
            {"data": {"path": "/", "page": "Home"}},
            {"data": {"path": "/", "page": "Home"}},
            {"data": {"path": "/faq", "page": "FAQ"}},
            {"path": "/faq", "page": "Questions"},  # flat shape is accepted too
        ]
        rows = cc.group_items(items)
        self.assertEqual(rows[0], ("/", 2, "Home"))
        self.assertEqual(rows[1][0], "/faq")
        self.assertEqual(rows[1][1], 2)

    def test_missing_path_counts_as_home(self):
        self.assertEqual(cc.group_items([{"data": {}}]), [("/", 1, "")])

    def test_empty(self):
        self.assertEqual(cc.group_items([]), [])


class WindowTests(unittest.TestCase):
    def test_window_is_seven_days_and_iso_utc(self):
        now = datetime(2026, 1, 15, 10, 0, tzinfo=timezone.utc)
        _, start, since = cc.window_start(now)
        self.assertEqual((now.astimezone(cc.TZ) - start).days, cc.DAYS)
        self.assertRegex(since, r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$")


if __name__ == "__main__":
    unittest.main()
