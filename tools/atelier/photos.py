"""L'atelier : photographie les sculptures de scenes.js et range les images dans img/. Demande Chrome et une carte graphique (environ 15 s par sculpture).
python photos.py essai perso:rape lot:cle ...   petites images d'essai dans tests/captures/
python photos.py plan                                       js/plan.js : où se posent les images
python photos.py tete:0-4 tete:5-8 tete:9-12 socle cliquet eventail perso:rape coussin:0 coussin:1 lot:cle journal
Lancer deux ou trois commandes en même temps, pas plus."""
import base64, functools, http.server, io, json, math, sys, threading, time
from pathlib import Path
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8"); ICI = Path(__file__).resolve().parent; ROOT = ICI.parent.parent; OUT = ROOT / "img"
EQUIPES = ["rape", "biscotte", "oeuf", "glacon", "eponge", "rouleau", "patate", "tirebouchon"]; LOTS = ["pince", "concombre", "cuillere", "cle", "bouton"]
T = 906; W = 2.62; U = T / 2 / W  # la roue : cadre entier, pixels par unité
pair = lambda v: int(round(v / 2)) * 2
def zone(x0, y0, x1, y1): return [pair(T / 2 + x0 * U), pair(T / 2 - y1 * U), pair((x1 - x0) * U), pair((y1 - y0) * U)]
TETE = zone(-1.56, -1.56, 1.56, 2.24); YEUX = zone(-.80, -.24, .80, .56); BOU = zone(-.46, -.90, .46, -.38); CLI = zone(-.2, -2.14, .2, -1.44)
NEZ = [0, .42, .20]; TOI = [0, -.02, .03]
PAUP = [(.10, NEZ), (-.35, NEZ), (-.65, NEZ), (.10, TOI), (.60, TOI)]; BOUCHES = [(0, .018), (0, .038), (-.95, 0)]; LUM = [-90 + 15 * i for i in range(13)]
ASSIS, GROS, JOURNAL, LOT = [374, 418], [1180, 1400], [1240, 1400], [520, 520]
OUV = {"rape": .50, "biscotte": .72, "oeuf": .86, "glacon": .52, "eponge": .36, "rouleau": .76, "patate": .46, "tirebouchon": .95}  # paupières de chacun
OUVG = {**OUV, "rape": .24, "eponge": .26, "patate": .34, "biscotte": .62}
def cadre(cam, t, c, s, b):  # la zone b du visage [x0, y0, x1, y1], en pixels de l'image
    k = cam[2] / (cam[2] - c[2] - .5 * s); u = t[1] / 2 / cam[3]; X = lambda x: t[0] / 2 + ((c[0] + x * s - cam[0]) * k) * u; Y = lambda y: t[1] / 2 - ((c[1] + y * s - cam[1]) * k) * u
    return [pair(X(b[0])), pair(Y(b[3])), pair(X(b[2]) - X(b[0])), pair(Y(b[1]) - Y(b[3]))]
YB = [-.68, -.24, .68, .50]; MB = [-.42, -.74, .42, -.26]
def regards(cote):  # où regarder quand le nez est à -90, -60 ... 90 degrés
    r = []
    for a in range(-90, 91, 30): dx = math.sin(math.radians(a)) * 165 - 140 * cote; dy = math.cos(math.radians(a)) * 165 + 190; d = math.hypot(dx, dy); r.append([dx / d * .62, dy / d * .46, 0])
    return r
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript; charset=utf-8"}
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ICI))); threading.Thread(target=srv.serve_forever, daemon=True).start()
def im(u): return Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).convert("RGBA")
def planche(l):
    P = Image.new("RGBA", (sum(i.width for i in l), max(i.height for i in l))); x = 0
    for i in l: P.paste(i, (x, 0)); x += i.width
    return P
from playwright.sync_api import sync_playwright
V = "{ouv:['uP','uP'],regard:['uG.x','uG.y'],louche:'uG.z'}"; VB = "{ouv:['uP','uP'],regard:['uG.x','uG.y'],louche:'uG.z',courbe:'uB.x',beance:'uB.y'}"
args = sys.argv[1:]; essai = args[0] == "essai"; args = args[essai:]
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=gl"])
    def page(): g = b.new_page(); g.set_default_timeout(100000); g.goto(f"http://127.0.0.1:{srv.server_port}/vide.html"); return g
    visages = lambda g, sc: g.evaluate("async()=>{const S=await import('./scenes.js');const r=S.SCENES." + sc + ";return [r[2],r[3]]}")
    gros = lambda g, n: g.evaluate("async(n)=>(await import('./scenes.js')).camGros(n)", n)
    if args[0] == "plan":
        g = page(); rel = lambda z, k: [z[0] - k[0], z[1] - k[1], z[2], z[3]]; pr = {}
        for n in EQUIPES:
            c, v = visages(g, f"assis('{n}')"); pr[n] = {"yeux": cadre(c, ASSIS, *v[0], YB), "gros": cadre(gros(g, n), GROS, *v[0], YB)}
        c, v = visages(g, "journal()")
        d = {"cadre": T, "tete": TETE, "yeux": rel(YEUX, TETE), "bouche": rel(BOU, TETE), "cliquet": CLI, "lum": LUM, "assis": ASSIS, "gros": GROS, "journal": JOURNAL, "persos": pr, "jyeux": cadre(c, JOURNAL, *v[0], YB), "jbouche": cadre(c, JOURNAL, *v[0], MB)}
        (ROOT / "js" / "plan.js").write_text("// Écrit par tools/atelier/photos.py : où se posent les images, en pixels d'image.\nexport const PLAN = " + json.dumps(d) + ";\n", encoding="utf-8"); g.goto("about:blank"); args = []
    for a in args:
        t0 = time.time(); n, _, r = a.partition(":"); g = page(); q = 88
        if n == "tete":
            i0, i1 = map(int, r.split("-")); pr = []; sc = f"roue(0,'tete',{VB})"; tt = [T, T]
            for i in range(i0, i1 + 1): L = math.radians(LUM[i]); pr += [dict(L=L, P=.52, G=NEZ, z=TETE)] + [dict(L=L, P=o, G=z, z=YEUX) for o, z in PAUP] + [dict(L=L, P=.52, G=NEZ, B=list(m), z=BOU) for m in BOUCHES]
        elif n in ("socle", "cliquet", "eventail"): sc = f"roue(0,'{n}')"; tt = [T, T]; pr = [dict(z=CLI if n == "cliquet" else [0, 0, T, T])]
        elif n == "coussin": sc = f"coussin({r})"; tt = ASSIS; pr = [dict(z=[0, 0, *tt])]
        elif n == "lot": sc = f"lot('{r}')"; tt = LOT; pr = [dict(z=[0, 0, *tt])]
        elif n == "perso":
            sc = f"assis('{r}',{V})"; tt = ASSIS; o = OUV[r]; c, v = visages(g, f"assis('{r}')"); z = cadre(c, tt, *v[0], YB); toi = [0, -.03, .02]
            pr = [dict(P=o, G=toi, z=[0, 0, *tt])] + [dict(P=o, G=x, z=z) for x in regards(-1) + regards(1) + [toi]] + [dict(P=k, G=toi, z=z) for k in (.05, -.62)] + [dict(P=min(1.05, o + .4), G=[0, .40, 0], z=z)]
            o = OUVG[r]; k2 = gros(g, r); z = cadre(k2, GROS, *v[0], YB); toi = [0, 0, .02]
            pr += [dict(x, cam=k2, T=GROS) for x in [dict(P=o, G=toi, z=[0, 0, *GROS])] + [dict(P=k, G=x, z=z) for k, x in ((-.05, toi), (-.62, toi), (o, [-.46, .04, 0]))]]
        elif n == "journal":
            sc = f"journal({VB.replace('courbe', 'c0')})"; tt = JOURNAL; q = 84; c, v = visages(g, "journal()"); z = cadre(c, tt, *v[0], YB); m = cadre(c, tt, *v[0], MB)
            pr = [dict(P=.26, z=[0, 0, *tt])] + [dict(P=k, G=x, z=z) for k, x in ((-.10, [0, 0, 0]), (-.62, [0, 0, 0]), (.20, [0, -.42, 0]))] + [dict(P=.26, B=[0, k], z=m) for k in (.012, .030)]
        if essai: pr = [x for x in pr if x["z"][:2] == [0, 0]]
        try: l = [im(x) for x in g.evaluate("async([pr,tt,s])=>{const M=await import('./moteur.js'),S=await import('./scenes.js');const [a,b,c]=S.SCENES." + sc + ";return M.pellicule(a,b,c,tt,pr,s)}", [pr, tt, 1 if essai else 1.5])]
        except Exception as e: print("ERREUR", a, str(e)[:900], flush=True); g.goto("about:blank"); g.close(); continue
        sv = lambda i, f: i.save(OUT / f, quality=q, method=6)
        if essai: [i.save(ROOT / "tests" / "captures" / f"_{a.replace(':', '-')}{k or ''}.png") for k, i in enumerate(l)]
        elif n == "tete":
            for k, i in enumerate(range(i0, i1 + 1)): x = l[k * 9:k * 9 + 9]; sv(x[0], f"tete{i}.webp"); sv(planche(x[1:6]), f"yeux{i}.webp"); sv(planche(x[6:9]), f"bouche{i}.webp")
        elif n == "perso":
            sv(l[0], f"persos/{r}.webp"); sv(planche(l[1:-4]), f"persos/{r}-yeux.webp"); q = 82; sv(l[-4], f"persos/{r}-gros.webp"); sv(planche(l[-3:]), f"persos/{r}-gros-yeux.webp")
        elif n == "journal": sv(l[0], "journal.webp"); sv(planche(l[1:4]), "journal-yeux.webp"); sv(planche(l[4:]), "journal-bouche.webp")
        elif n == "lot": sv(l[0], f"lots/{r}.webp")
        else: sv(l[0], f"{n}{r}.webp")
        print(a, f"{time.time() - t0:.0f}s", flush=True); g.goto("about:blank"); g.close()
    b.close()
