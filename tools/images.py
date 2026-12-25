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
    # la tuile : le plateau en pleine largeur, le titre à la craie sur le tableau, à côté de la roue
    pose("""#app.scene{display:block!important;max-width:none!important;min-height:0!important;height:630px!important}#cadre{position:fixed!important;inset:0!important;height:auto!important}
      #haut{position:fixed!important;z-index:9;left:44px;top:86px;width:600px;display:block!important;padding:0!important;background:none!important;color:#F4EBD6;border:0!important}
      #app h1.logo{font-size:172px!important;line-height:1!important;padding:0!important;text-align:left!important;text-shadow:0 5px 0 #0d1613}#app #haut .petit{font-size:37px!important;line-height:1.2!important;padding:20px 0 0 12px!important;text-align:left!important;white-space:pre-line}
      #tv{background:radial-gradient(ellipse 60% 70% at 70% 34%,#557565,#22342e 90%)!important;border:0!important}#plateau{--u:1.35px!important;--o:0px!important}.tl.v{display:none}.tl.ch{font-size:22px;right:20px;top:16px}
      #roue{left:926px!important;top:-6px!important}.sol{top:480px!important}.sol::before{left:926px!important}.ombre.o0{left:926px!important;top:538px!important}.o1,.o2{top:608px!important}
      .garde{width:232px!important;top:398px!important}#gG{left:70px!important}.o1{left:82px!important}#gD{right:auto!important;left:330px!important}.o2{right:auto!important;left:342px!important}""")
    g.evaluate("document.querySelector('#haut .petit').textContent = 'Un chouïa à gauche ?\\nNon, à droite.'")
    vues = []  # quelqu'un cligne parfois des yeux : on garde la vue où l'on voit le plus de blanc et de couleur dans les visages
    for _ in range(6): g.wait_for_timeout(450); vues.append(Image.open(io.BytesIO(g.screenshot())).convert("RGB"))
    for k, v in enumerate(vues): os.environ.get("VUES") and v.save(Path(os.environ["VUES"]) / f"vue{k}.png")
    vues[int(os.environ.get("VUE", 0))].save(ROOT / "og.jpg", quality=88)
    g.set_viewport_size({"width": 512, "height": 512})
    ic = pose("#haut,.garde,.ombre,.sol,.tl{display:none!important}#app.scene{display:block!important;min-height:0!important}#cadre{position:fixed!important;inset:0}#plateau{--u:1.56px!important;--o:0px!important}#roue{top:-34px!important}")
    for s in (512, 192): ic.resize((s, s), Image.LANCZOS).save(ROOT / "icons" / f"icon-{s}.png", optimize=True)
    g.goto("about:blank"); print("fait", flush=True); os._exit(0)
