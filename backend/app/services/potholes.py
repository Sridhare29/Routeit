import sqlite3
from contextlib import closing
from functools import lru_cache

from app.config import get_settings

DEDUPE_DEGREES = 0.00015  # ~15 m: repeated reports of the same pothole are merged


class PotholeStore:
    def __init__(self, db_path: str):
        self._db_path = db_path
        with closing(sqlite3.connect(self._db_path)) as conn:
            conn.execute(
                "CREATE TABLE IF NOT EXISTS potholes ("
                "id INTEGER PRIMARY KEY AUTOINCREMENT, lat REAL NOT NULL, lng REAL NOT NULL, "
                "reported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)"
            )
            conn.commit()

    def add(self, lat: float, lng: float) -> bool:
        """Returns False if a pothole is already reported at (almost) this spot."""
        with closing(sqlite3.connect(self._db_path)) as conn:
            existing = conn.execute(
                "SELECT 1 FROM potholes WHERE abs(lat - ?) < ? AND abs(lng - ?) < ? LIMIT 1",
                (lat, DEDUPE_DEGREES, lng, DEDUPE_DEGREES),
            ).fetchone()
            if existing:
                return False
            conn.execute("INSERT INTO potholes (lat, lng) VALUES (?, ?)", (lat, lng))
            conn.commit()
            return True

    def all(self) -> list[tuple[float, float]]:
        with closing(sqlite3.connect(self._db_path)) as conn:
            return [(r[0], r[1]) for r in conn.execute("SELECT lat, lng FROM potholes")]


@lru_cache
def get_pothole_store() -> PotholeStore:
    return PotholeStore(get_settings().potholes_db_path)
