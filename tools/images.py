"""Fabrique l'icône (icons/) et l'aperçu des liens partagés (og.jpg) à partir des dessins du jeu. Usage : python tools/images.py"""
import functools, http.server, io, threading
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); g = b.new_page(viewport={"width": 1200, "height": 630}); g.goto(f"http://127.0.0.1:{srv.server_port}/index.html"); g.wait_for_timeout(300)
    g.evaluate("__pif.roue.joue(64)"); g.wait_for_timeout(900)
    def pose(css, titre=""):
        g.evaluate("""([css, t]) => { document.querySelectorAll('.pose').forEach((e) => e.remove()); const s = document.createElement('style'); s.className = 'pose'; s.textContent = css; document.head.append(s); document.querySelector('#barre').innerHTML = ''; document.querySelector('#haut').innerHTML = t; document.querySelector('#bas').innerHTML = ''; }""", [css, titre]); g.wait_for_timeout(300)
        return Image.open(io.BytesIO(g.screenshot())).convert("RGB")
    pose("#app.scene{grid-template-columns:510px 1fr!important;padding:14px 50px 20px 20px!important}#app.scene #cadre{height:590px!important}#app.scene h1{white-space:nowrap;font-size:66px!important}#haut p{font:900 37px/1.2 Rubik;text-align:center;margin-top:20px}", "<h1>Le Pifomètre</h1><p>Un indice, une roue,<br>et personne n'est d'accord.</p>").save(ROOT / "og.jpg", quality=88)
    g.set_viewport_size({"width": 512, "height": 512})
    ic = pose("#app.scene{display:block!important;padding:0!important;max-width:none!important;min-height:0!important}#haut,#bas,#barre,#fete{display:none!important}#cadre{height:512px!important;display:block!important;overflow:hidden;position:relative}#tv{position:absolute;width:820px!important;left:-154px;top:-205px;padding:0!important}")
    for s in (512, 192): ic.resize((s, s), Image.LANCZOS).save(ROOT / "icons" / f"icon-{s}.png", optimize=True)
    b.close()
