import sqlite3
import json
import os

DB_PATH = "surveillance.db"

def init_db():
    if not os.path.exists(DB_PATH):
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute('''
            CREATE TABLE IF NOT EXISTS authorized_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                encoding TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        c.execute('''
            CREATE TABLE IF NOT EXISTS system_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT,
                type TEXT,
                zone TEXT,
                confidence REAL,
                details TEXT
            )
        ''')
        conn.commit()
        conn.close()
        print("Database initialized.")

def add_authorized_user(username, encoding):
    try:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        # Convert numpy array to list for JSON storage
        encoding_json = json.dumps(encoding.tolist())
        c.execute("INSERT INTO authorized_users (username, encoding) VALUES (?, ?)", (username, encoding_json))
        conn.commit()
        conn.close()
        return True
    except Exception as e:
        print(f"Error adding user: {e}")
        return False

def get_authorized_users():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT username, encoding FROM authorized_users")
    rows = c.fetchall()
    conn.close()
    
    users = []
    for row in rows:
        users.append({
            "username": row[0],
            "encoding": json.loads(row[1])
        })
    return users

def log_event(timestamp, type, zone, confidence, details=""):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("INSERT INTO system_logs (timestamp, type, zone, confidence, details) VALUES (?, ?, ?, ?, ?)",
              (timestamp, type, zone, confidence, details))
    conn.commit()
    conn.close()

def get_recent_logs(limit=50):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT timestamp, type, zone, confidence, details FROM system_logs ORDER BY id DESC LIMIT ?", (limit,))
    rows = c.fetchall()
    conn.close()
    return [{"timestamp": r[0], "type": r[1], "zone": r[2], "confidence": r[3], "details": r[4]} for r in rows]

if __name__ == "__main__":
    init_db()
