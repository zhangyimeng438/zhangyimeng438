"""Run the synthetic case and verify receipt timing, exposure and pack rules."""
import sqlite3
from pathlib import Path

db = sqlite3.connect(":memory:")
db.executescript(Path(__file__).with_name("replenishment.sql").read_text())
def decision(store, sku):
    return db.execute("SELECT action, units, first_gap_day FROM review WHERE store=? AND sku=?",
                      (store, sku)).fetchone()

for row in db.execute("SELECT * FROM review ORDER BY store, sku"):
    print(*row)
assert decision("East", "Runner") == ("Expedite", 12, 2)
assert decision("East", "Cap") == ("Review data", None, None)
assert decision("West", "Cap") == ("Covered", 0, None)
assert decision("West", "Shell") == ("Covered", 0, None)
db.execute("UPDATE inbound SET due_day=8 WHERE store='East' AND sku='Runner'")
assert decision("East", "Runner") == ("Covered", 0, None)
db.execute("DELETE FROM inbound WHERE store='West' AND sku='Runner'")
db.execute("UPDATE stock SET available=15 WHERE store='West' AND sku='Runner'")
assert decision("West", "Runner") == ("Replenish", 6, 4)
db.execute("DELETE FROM daily WHERE day=2")
assert db.execute("SELECT COUNT(*) FROM review WHERE action='Review data'").fetchone()[0] == 6
print("All replenishment checks passed.")
