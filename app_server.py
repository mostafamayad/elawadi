import http.server
import socketserver
import json
import os
import shutil
import hashlib
import secrets
import time
from datetime import datetime
from pathlib import Path
from urllib.parse import unquote, urlparse
import cgi

PORT = int(os.environ.get("PORT", 8080))
BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data" / "content.json"
UPLOADS_DIR = BASE_DIR / "uploads"

ADMIN_USER = "admin"
ADMIN_PASS_HASH = hashlib.sha256("design2024".encode()).hexdigest()
SESSION_TOKENS = {}
SESSION_EXPIRY = 3600

MIME_TYPES = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}

def ensure_storage():
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        DATA_FILE.write_text("{}", encoding="utf-8")

def is_authorized(headers):
    token = headers.get("Authorization")
    if token in SESSION_TOKENS and time.time() < SESSION_TOKENS[token]:
        SESSION_TOKENS[token] = time.time() + SESSION_EXPIRY
        return True
    return False

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        if path == "/api/content":
            ensure_storage()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
            self.end_headers()
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                self.wfile.write(f.read().encode("utf-8"))
            return
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        length = int(self.headers.get('Content-Length', 0))
        
        if path == "/api/login":
            data = json.loads(self.rfile.read(length).decode('utf-8'))
            if data.get("username") == ADMIN_USER and hashlib.sha256(data.get("password").encode()).hexdigest() == ADMIN_PASS_HASH:
                token = secrets.token_hex(32)
                SESSION_TOKENS[token] = time.time() + SESSION_EXPIRY
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(json.dumps({"ok":True, "token":token}).encode())
            else:
                self.send_response(401)
                self.end_headers()
            return

        if not is_authorized(self.headers):
            self.send_response(401)
            self.end_headers()
            return

        if path == "/api/content":
            content = self.rfile.read(length)
            ensure_storage()
            with open(DATA_FILE, "w", encoding="utf-8") as f:
                f.write(content.decode('utf-8'))
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b'{"ok":true}')
            return

        if path == "/api/upload":
            form = cgi.FieldStorage(fp=self.rfile, headers=self.headers, environ={'REQUEST_METHOD':'POST'})
            file_item = form['image']
            ext = Path(file_item.filename).suffix.lower()
            name = f"{datetime.now().strftime('%Y%m%d%H%M%S%f')}{ext}"
            ensure_storage()
            with open(UPLOADS_DIR / name, "wb") as f:
                shutil.copyfileobj(file_item.file, f)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"ok":True, "url":f"/uploads/{name}"}).encode())
            return

socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"Serving at port {PORT}")
    httpd.serve_forever()
