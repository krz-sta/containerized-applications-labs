from http.server import BaseHTTPRequestHandler, HTTPServer
class H(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(b"OK from backend app\n")
    def log_message(self, *args):
        pass
HTTPServer(("0.0.0.0", 8000), H).serve_forever()
