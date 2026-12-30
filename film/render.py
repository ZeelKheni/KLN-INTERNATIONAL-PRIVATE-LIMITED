"""Renders the opening film: npx vite build -c film/vite.config.js, then python3 film/render.py wide|tall
Writes the pictures to /tmp/film/<name> and the outline of the doorway to src/assets/film/<name>.json"""
import base64, functools, http.server, json, os, sys, threading
import cv2, numpy as np
from playwright.sync_api import sync_playwright

NAME = sys.argv[1]; W, H = {'wide': (1760, 880), 'tall': (720, 1280)}[NAME]; FPS = 60
OUT = f'/tmp/film/{NAME}'; os.makedirs(OUT, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory='/tmp/film-build')); threading.Thread(target=srv.serve_forever, daemon=True).start()
raw = lambda url: base64.b64decode(url.split(',')[1])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    g = b.new_page(); g.goto(f'http://127.0.0.1:{srv.server_port}/?w={W}&h={H}&r=1'); g.wait_for_function('window.ready||window.fail', timeout=180000)
    g.evaluate('cut()'); T = g.evaluate('TIMES'); n = round(T['end'] * FPS); door = {}
    for i in range(n + 1):
        t = min(i / FPS, T['end']); r = g.evaluate('t=>shot(t)', t); open(f'{OUT}/{i:04d}.jpg', 'wb').write(raw(r['url']))
        if t > T['doors']:
            m = cv2.imdecode(np.frombuffer(raw(g.evaluate('t=>maskShot(t)', t)), np.uint8), 0); c = cv2.findContours((m > 127).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)[0]
            if c:
                hull = cv2.convexHull(np.vstack([k for k in c if cv2.contourArea(k) > 12] or c)); q = cv2.approxPolyDP(hull, 1.5, True)[:, 0]
                door[i] = {'p': [[round(float(x) / (W - 1), 4), round(float(y) / (H - 1), 4)] for x, y in q], 'r': [round(v, 4) for v in r['place']['rect']], 'f': round(r['place']['fill'], 3)}
        if i % 30 == 0: print(NAME, i, n, flush=True)
    os.makedirs('src/assets/film', exist_ok=True); json.dump({'fps': FPS, 'size': [W, H], 'times': T, 'door': door}, open(f'src/assets/film/{NAME}.json', 'w'), separators=(',', ':')); b.close()
