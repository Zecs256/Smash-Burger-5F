from __future__ import annotations

import json
import random
import sqlite3
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse


ADMIN_CODE = "1234"
ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "data" / "smash_orders.db"


def connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(exist_ok=True)
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS orders (
            id TEXT PRIMARY KEY,
            number INTEGER NOT NULL,
            name TEXT NOT NULL,
            burger_id TEXT NOT NULL,
            burger_title TEXT NOT NULL,
            price TEXT NOT NULL,
            mode TEXT NOT NULL,
            notes TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )
    connection.commit()
    return connection


def row_to_order(row: sqlite3.Row) -> dict[str, str | int]:
    return {
        "id": row["id"],
        "number": row["number"],
        "name": row["name"],
        "burgerId": row["burger_id"],
        "burgerTitle": row["burger_title"],
        "price": row["price"],
        "mode": row["mode"],
        "notes": row["notes"],
        "createdAt": row["created_at"],
    }


class SmashHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript",
        ".css": "text/css",
        ".html": "text/html; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)

        if parsed.path == "/api/orders":
            self.handle_list_orders(parsed.query)
            return

        if parsed.path.startswith("/api/orders/"):
            self.handle_get_order(parsed.path.rsplit("/", 1)[-1])
            return

        if parsed.path == "/":
            self.path = "/index.html"

        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)

        if parsed.path == "/api/orders":
            self.handle_create_order()
            return

        self.send_error(HTTPStatus.NOT_FOUND, "Endpoint not found")

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)

        if parsed.path == "/api/orders":
            self.handle_clear_orders(parsed.query)
            return

        self.send_error(HTTPStatus.NOT_FOUND, "Endpoint not found")

    def handle_create_order(self) -> None:
        payload = self.read_json()
        order_id = str(payload.get("id") or f"{int(datetime.now().timestamp())}-{random.randint(1000, 9999)}")
        created_at = datetime.now(timezone.utc).isoformat()

        order = {
            "id": order_id,
            "number": int(payload.get("number") or random.randint(1, 100)),
            "name": str(payload.get("name") or "Cliente").strip() or "Cliente",
            "burger_id": str(payload.get("burgerId") or "double-smash"),
            "burger_title": str(payload.get("burgerTitle") or "Double Smash"),
            "price": str(payload.get("price") or "9 EUR"),
            "mode": str(payload.get("mode") or "Ritiro"),
            "notes": str(payload.get("notes") or ""),
            "created_at": created_at,
        }

        with connect() as connection:
            existing = connection.execute("SELECT number, created_at FROM orders WHERE id = ?", (order_id,)).fetchone()
            if existing:
                order["number"] = existing["number"]
                order["created_at"] = existing["created_at"]

            connection.execute(
                """
                INSERT OR REPLACE INTO orders
                (id, number, name, burger_id, burger_title, price, mode, notes, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    order["id"],
                    order["number"],
                    order["name"],
                    order["burger_id"],
                    order["burger_title"],
                    order["price"],
                    order["mode"],
                    order["notes"],
                    order["created_at"],
                ),
            )
            connection.commit()
            row = connection.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()

        self.send_json(row_to_order(row), HTTPStatus.CREATED)

    def handle_get_order(self, raw_order_id: str) -> None:
        order_id = unquote(raw_order_id)

        with connect() as connection:
            row = connection.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()

        if not row:
            self.send_error(HTTPStatus.NOT_FOUND, "Order not found")
            return

        self.send_json(row_to_order(row))

    def handle_list_orders(self, query: str) -> None:
        if not self.is_admin(query):
            self.send_error(HTTPStatus.UNAUTHORIZED, "Invalid admin code")
            return

        with connect() as connection:
            rows = connection.execute("SELECT * FROM orders ORDER BY created_at DESC").fetchall()

        self.send_json([row_to_order(row) for row in rows])

    def handle_clear_orders(self, query: str) -> None:
        if not self.is_admin(query):
            self.send_error(HTTPStatus.UNAUTHORIZED, "Invalid admin code")
            return

        with connect() as connection:
            connection.execute("DELETE FROM orders")
            connection.commit()

        self.send_json({"ok": True})

    def is_admin(self, query: str) -> bool:
        code = parse_qs(query).get("code", [""])[0]
        return code == ADMIN_CODE

    def read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0") or "0")
        raw_body = self.rfile.read(length).decode("utf-8") if length else "{}"
        try:
            return json.loads(raw_body or "{}")
        except json.JSONDecodeError:
            return {}

    def send_json(self, data, status: HTTPStatus = HTTPStatus.OK) -> None:
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    connect().close()
    server = ThreadingHTTPServer(("127.0.0.1", 8000), SmashHandler)
    print("Smash Burger server: http://127.0.0.1:8000")
    server.serve_forever()
