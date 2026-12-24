"""Fabrique l'icône (icons/) et l'aperçu des liens partagés (og.jpg) à partir des dessins du jeu. Usage : python tools/images.py"""
import functools, http.server, io, os, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); g = b.new_page(viewport={"width": 1200, "height": 630}); g.goto(f"http://127.0.0.1:{srv.server_port}/index.html"); g.wait_for_function("window.__pif && __pif.roue.pret")
    g.evaluate("__pif.roue.equipes('rape', 'rouleau'); __pif.roue.joue(64)"); g.wait_for_timeout(1500)
    def pose(css):
        g.evaluate("(css) => { document.querySelectorAll('.pose').forEach((e) => e.remove()); const s = document.createElement('style'); s.className = 'pose'; s.textContent = '#bas,#barre,#dit,#attente{display:none!important}' + css; document.head.append(s); }", css); g.wait_for_timeout(700)
        return Image.open(io.BytesIO(g.screenshot())).convert("RGB")
    pose("#app.scene{grid-template-columns:1.25fr 1fr!important}#app.scene #haut{grid-row:1/-1!important;align-self:center}#app h1.logo{font-size:142px!important}#app #haut .petit{font-size:29px!important;padding:14px 30px!important}").save(ROOT / "og.jpg", quality=88)
    g.set_viewport_size({"width": 512, "height": 512})
    ic = pose("#haut,.garde,.ombre,.sol,.tl{display:none!important}#app.scene{display:block!important;min-height:0!important}#cadre{position:fixed!important;inset:0}#plateau{--u:1.56px!important;--o:0px!important}#roue{top:-34px!important}")
    for s in (512, 192): ic.resize((s, s), Image.LANCZOS).save(ROOT / "icons" / f"icon-{s}.png", optimize=True)
    g.goto("about:blank"); print("fait", flush=True); os._exit(0)
