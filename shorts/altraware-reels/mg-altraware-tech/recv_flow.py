import base64, binascii, http.server, socketserver, urllib.parse, pathlib, sys

OUT = pathlib.Path(r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\mg-altraware-tech\work\flow')
OUT.mkdir(parents=True, exist_ok=True)

class H(http.server.BaseHTTPRequestHandler):
    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST,  OPTIONS, GET')
    def do_OPTIONS(self):
        self.send_response(204); self._cors(); self.end_headers()
    def do_GET(self):
        self.send_response(200); self._cors()
        self.send_header('Content-Type', 'text/plain'); self.end_headers()
        self.wfile.write(b'up')
    def do_POST(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        name = (q.get('name') or ['clip.bin'])[0].replace('/', '_')
        n = int(self.headers.get('Content-Length', 0))
        data = self.rfile.read(n)
        # the page posts base64 (raw binary bodies get mangled in transit) -> decode here
        if data[:2] != b'\xff\xd8' and data[:4] != b'\x89PNG':
            try:
                data = base64.b64decode(data, validate=False)
            except (binascii.Error, ValueError):
                pass
        p = OUT / name
        p.write_bytes(data)
        self.send_response(200); self._cors()
        self.send_header('Content-Type', 'text/plain'); self.end_headers()
        self.wfile.write(str(len(data)).encode())
        print('saved', p, len(data), flush=True)
    def log_message(self, *a): pass

with socketserver.ThreadingTCPServer(('127.0.0.1', 8791), H) as srv:
    srv.allow_reuse_address = True
    print('receiver on 8791', flush=True)
    srv.serve_forever()
