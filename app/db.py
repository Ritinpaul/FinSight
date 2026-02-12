from __future__ import annotations

import psycopg
from psycopg import Error


def check_database_connection(database_url: str) -> bool:
    """Return True when Postgres is reachable and can execute a simple query."""

    try:
        with psycopg.connect(database_url, connect_timeout=2) as conn:
            with conn.cursor() as cursor:
                cursor.execute("SELECT 1;")
                cursor.fetchone()
        return True
    except Error:
        return False
