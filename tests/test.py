"""Teste tout dans Chrome, sans toucher à Firebase. Captures dans tests/captures/.
Usage : python tests/test.py            (tout, trois à la fois)
        python tests/test.py duo        (une seule partie : moteur, equipes, deux, ensemble, duo, tailles, tailles2)"""
import functools, http.server, math, os, subprocess, sys, threading, time
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "tests" / "captures"; OUT.mkdir(exist_ok=True)
PARTS = ["equipes", "deux", "duo", "ensemble", "tailles", "tailles2", "moteur"]
if len(sys.argv) != 2:
    from concurrent.futures import ThreadPoolExecutor
    def one(n): r = subprocess.run([sys.executable, __file__, n], capture_output=True, encoding="utf-8", errors="replace"); return n, r.stdout + r.stderr, r.returncode
    t0 = time.time()
    with ThreadPoolExecutor(int(os.environ.get("ENSEMBLE", 3))) as pool: res = list(pool.map(one, sys.argv[1:] or PARTS))
    for n, txt, rc in res: print(f"[{'ok' if rc == 0 else 'ÉCHEC'}] {n}\n   " + "\n   ".join(txt.strip().splitlines()[-12:]))
    print(f"{sum(rc == 0 for *_, rc in res)} sur {len(res)} en {time.time() - t0:.0f} s"); sys.exit(any(rc for *_, rc in res))

from playwright.sync_api import sync_playwright
PART = sys.argv[1]
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}
    def log_message(self, *a): pass
class Srv(http.server.ThreadingHTTPServer):
    request_queue_size = 128
    def handle_error(self, *a): pass
srv = Srv(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"; errors = []

MOTEUR = r"""async () => {
  const M = await import('./js/moteur.js'), { THEMES } = await import('./js/themes.js'), bad = [], ok = (c, m) => { if (!c && bad.length < 12) bad.push(m); };
  ok(new Set(THEMES).size === THEMES.length, 'thème en double'); for (const t of THEMES) { const p = t.replace(/^\*/, '').split('|'); ok(p.length === 2 && p.every((x) => x.trim() && x.length <= 34), 'thème mal écrit : ' + t); }
  ok([0,1,2,3,4,8,9,13,14].map(M.points).join() === '5,5,4,4,3,3,2,2,0', 'barème');
  const stat = { manches: 0, parties: 0, revanche: 0, egalite: 0, rejoue: 0, coop: 0, gagne: 0, p0: 0, flash: 0 }; let longue = 0;
  for (let n = 0; n < 2500; n++) {
    const st = M.neuf(), vus = new Set(), go = (a) => M.joue(st, a, { vus }), coop = n % 4 === 0;
    ok(go({ t: 'mode', v: coop ? 'ensemble' : 'equipes', nb: coop ? 2 + (n % 2) : 4 }), 'mode'); for (let i = 0; i < n % 7; i++) go({ t: 'ajoute', n: 'P' + i }); ok(!go({ t: 'ajoute', n: ' p0 ' }) || !(n % 7), 'doublon de prénom'); if (n % 3) go({ t: 'melange' }); { const d = [...st.duo]; ok(go({ t: 'convoque' }) && st.duo[0] !== st.duo[1] && !st.duo.some((i) => d.includes(i)) && st.duo.every((i) => M.EQUIPES[i]), 'équipes tirées au sort'); }
    ok(Math.abs(st.noms[0].length - st.noms[1].length) <= 1, 'équipes inégales'); go({ t: 'option', enfants: n % 2 === 0, but: [10, 15, 20][n % 3] });
    if (!coop && st.noms.flat().length % 4 && st.noms.flat().length < 4) { ok(M.manque(st) && !go({ t: 'lance' }), 'équipes à ' + st.noms.flat().length); while (st.noms.flat().length < 4) go({ t: 'ajoute', n: 'Q' + st.noms.flat().length }); } ok(!M.manque(st) && go({ t: 'lance' }), 'lance'); ok(coop || st.score[1] === 1, 'le second part avec 1');
    let k = 0, avant = null; const habile = [6, 15, 30][n % 3];
    while (st.phase !== 'fin' && k++ < 200) {
      const tour = st.tour, sc = [...st.score]; ok(!('cible' in M.visible(st)), 'cible visible'); ok(!go({ t: 'suite' }) && !go({ t: 'valide' }), 'action hors tour'); ok(go({ t: 'medium' }), 'medium'); if (k % 5 === 0) { ok(go({ t: 'autres' }) && !go({ t: 'autres' }), 'autres thèmes'); }
      ok(st.choix.length === 2 && st.choix[0] !== st.choix[1], 'deux thèmes'); if (st.enfants) ok(st.choix.every((i) => !M.lire(i).piquant), 'piquant avec des enfants'); ok(!('choix' in M.visible(st)), 'choix visible');
      go({ t: 'theme', i: st.choix[0] }); ok(!('cible' in M.visible(st)), 'cible visible 2'); go({ t: 'indice', v: 'x' }); go({ t: 'nez', v: Math.max(0, Math.min(100, Math.round(st.cible + (Math.random() - .5) * habile * 2))) }); go({ t: 'valide' });
      if (!coop) { ok(st.phase === 'pari', 'pari'); go({ t: 'pari', v: Math.random() < .5 ? -1 : 1 }); } else ok(st.phase === 'revele', 'pari tous ensemble');
      ok(st.phase === 'revele' && st.res.ecart === Math.abs(st.cible - st.nez), 'révélé'); const r = st.res; stat.manches++;
      if (!coop) { ok(st.score[tour] === sc[tour] + r.pts && st.score[1 - tour] === sc[1 - tour] + r.pari, 'compte'); ok(!(r.pts >= 4 && r.pari), 'pari malgré plein centre'); if (r.rejoue) { stat.rejoue++; ok(st.score[tour] < st.score[1 - tour], 'rejoue devant'); } if (r.egalite) stat.egalite++; }
      go({ t: 'suite' }); if (!coop && st.phase !== 'fin') ok((st.tour === tour) === !!r.rejoue, 'tour suivant');
      if (st.phase === 'flash') { stat.flash++; const f = st.flash; ok(f && f.titre && f.sous && !/[{}]|undefined|\bnull\b/.test(f.titre), 'dépêche : ' + f?.titre); ok(f.titre.length < 130, 'dépêche trop longue'); ok(!st.duo.includes(f.temoin), 'témoin dans une équipe'); ok(!('cible' in M.visible(st)), 'cible visible pendant le flash'); ok(!go({ t: 'medium' }), 'flash sauté'); ok(go({ t: 'suite' }) && st.phase === 'passe' && !st.flash, 'après le flash'); }
    }
    ok(st.phase === 'fin', 'partie sans fin'); longue = Math.max(longue, k); stat.parties++; if (coop) { stat.coop++; if (st.score[0] >= 16) stat.gagne++; } else { ok(st.score[st.gagnant] >= st.but && st.score[st.gagnant] > st.score[1 - st.gagnant], 'gagnant'); if (st.gagnant === 0) stat.p0++; }
    M.bilan(st); if (!coop) { ok(go({ t: 'lance' }) && st.tour === 1 && st.score[0] === 1, 'revanche : l\'autre équipe commence'); stat.revanche++; }
  }
  return { bad, stat, longue, themes: THEMES.length };
}"""

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    def page(ctx, chemin="", nom="?"):
        g = ctx.new_page(); g.on("pageerror", lambda e: errors.append(f"{nom}: {e}")); g.on("console", lambda m: errors.append(f"{nom}: {m.text}") if m.type == "error" and "favicon" not in m.text and "icon-" not in m.text and "404" not in m.text else None)
        g.goto(URL + "index.html" + chemin); g.wait_for_function("window.__pif"); return g
    tel = lambda w=412, h=780: b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1.5, has_touch=True, is_mobile=True)
    st = lambda g: g.evaluate("({...__pif.st})")
    fait = lambda g, f, v=None: g.click(f'[data-fait="{f}"]' + (f'[data-v="{v}"]' if v is not None else "") + ":visible")
    attends = lambda g, ph: g.wait_for_function(f"__pif.st.phase === '{ph}'", timeout=8000)
    def cap(g, n): g.screenshot(path=str(OUT / f"{n}.png"))
    def tourne(g, vers):  # le doigt attrape la roue et la tourne
        r = g.eval_on_selector("#roue", "e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width / 412]; }"); X, Y, R = r[0] + 206 * r[2], r[1] + 206 * r[2], 105 * r[2]
        for _ in range(3):
            d = (vers - g.evaluate("__pif.roue.nez")) * 1.8
            if d == 0: break
            g.mouse.move(X, Y + R); g.mouse.down()
            for i in range(1, 13): t = math.radians(180 + d * i / 12); g.mouse.move(X + R * math.sin(t), Y - R * math.cos(t)); g.wait_for_timeout(9)
            g.wait_for_timeout(110); g.mouse.up(); g.wait_for_timeout(260)
    def journal(g):  # le flash info peut s'inviter entre deux tours
        g.wait_for_function("['flash', 'passe'].includes(__pif.st.phase)", timeout=8000)
        if st(g)["phase"] == "flash":
            f = st(g)["flash"]; txt = g.inner_text(".titre h2"); assert txt and "{" not in txt and "undefined" not in txt and " null" not in txt.replace("nulle", ""), txt; print("   flash :", txt, "/", f["sous"])
            if not (OUT / "f-flash.png").exists() or time.time() - (OUT / "f-flash.png").stat().st_mtime > 300: g.wait_for_timeout(1900); cap(g, "f-flash")
            fait(g, "suite")
    def medium(g, indice="", capt=None):
        journal(g); attends(g, "passe"); capt and (g.wait_for_timeout(500), cap(g, capt + "-passe")); fait(g, "medium"); attends(g, "theme"); capt and cap(g, capt + "-theme"); g.click("button.theme >> nth=0"); attends(g, "cible"); m = g.evaluate("__pif.roue.dit"); s_ = st(g); seul = s_["mode"] == "ensemble" and (len(sum(s_["noms"], [])) or s_["nb"]) == 2; assert ("L'autre ne regarde" in m) == seul, m
        q = g.locator("#voir").bounding_box(); g.mouse.move(q["x"] + 40, q["y"] + 20); g.mouse.down(); g.wait_for_timeout(450); capt and cap(g, capt + "-cible"); assert g.evaluate("__pif.roue.mode") == "montre"; g.mouse.up(); g.wait_for_timeout(300); capt and cap(g, capt + "-indice")
        if indice: g.fill("#in-indice", indice)
        g.click("#f-indice button"); attends(g, "vise")
    def suite(g): g.wait_for_selector('[data-fait="suite"]', timeout=9000)

    if PART == "moteur":
        g = page(tel()); r = g.evaluate(MOTEUR); print(r["stat"], "plus longue", r["longue"], "thèmes", r["themes"]); assert not r["bad"], r["bad"]

    if PART == "equipes":
        g = page(tel()); g.wait_for_timeout(1500); cap(g, "1-accueil"); fait(g, "mode", 4)
        for n in ["Léa", "Papi Jo", "Maman", "Tom"]: g.fill("#in-nom", n); g.keyboard.press("Enter")
        assert st(g)["noms"] == [["Léa", "Maman"], ["Papi Jo", "Tom"]], st(g)["noms"]; fait(g, "melange"); fait(g, "bascule", "Tom"); fait(g, "bascule", "Tom"); cap(g, "2-equipes"); fait(g, "lance")
        k = 0; ecarts = [6, 0, 12, 40, 2, 1, 20, 3, 5, 0, 0, 0, 0]
        while True:
            medium(g, ["Mettre des glaçons dans le vin", "", "Papa au karaoké"][k % 3], "3" if k == 0 else None); s = st(g)
            if k == 2: g.emulate_media(reduced_motion="reduce")  # la suite sans animation, pour aller plus vite
            if k in (1, 2): g.reload(); g.wait_for_function("window.__pif"); attends(g, "vise")  # le téléphone se recharge en pleine partie
            c = s["cible"]; e = ecarts[min(k, 12)]; vise = c - e if c > 50 else c + e; tourne(g, vise); k == 0 and cap(g, "4-vise"); n = st(g)["nez"]; assert n == vise, (n, vise)
            fait(g, "valide"); attends(g, "pari"); k == 0 and cap(g, "5-pari"); fait(g, "pari", 1 if c > n else -1); attends(g, "revele")
            if k == 0: g.wait_for_timeout(2300); cap(g, "6-suspense")
            suite(g); g.wait_for_timeout(500); s = st(g); k < 5 and cap(g, f"7-resultat{k}"); txt = g.inner_text("#bas"); assert f"nez à {n // 10},{n % 10}" in txt.replace("\u00a0", " "), txt
            fait(g, "suite"); k += 1
            if st(g)["phase"] == "fin": break
            assert k < 14
        g.wait_for_timeout(600); cap(g, "8-fin"); s = st(g); assert max(s["score"]) >= 10; print("manches", k, "score", s["score"]); fait(g, "lance"); attends(g, "passe"); assert st(g)["tour"] == 1; fait(g, "menu"); g.wait_for_timeout(200); cap(g, "9-menu"); fait(g, "accueil"); assert st(g)["phase"] == "accueil"
        fait(g, "regles"); g.wait_for_timeout(200); cap(g, "9-regles")

    if PART == "ensemble":
        g = page(tel(360, 640)); fait(g, "mode", 3); g.fill("#in-nom", "Zoé"); g.keyboard.press("Enter"); g.check("#in-enfants"); cap(g, "e-prepa"); fait(g, "lance"); k = 0
        while st(g)["phase"] != "fin":
            medium(g, "Le chien" if k % 2 else ""); c = st(g)["cible"]; e = [0, 7, 30, 12, 2, 7, 7, 7, 7, 7][k]; vise = c - e if c > 50 else c + e; tourne(g, vise); k == 0 and cap(g, "e-vise"); fait(g, "valide"); suite(g); g.wait_for_timeout(200); k == 0 and cap(g, "e-resultat"); fait(g, "suite"); k += 1; assert k < 12
            if k == 1: g.emulate_media(reduced_motion="reduce"); g.reload(); g.wait_for_function("window.__pif")
        s = st(g); g.wait_for_timeout(300); cap(g, "e-fin"); print("thèmes joués", k, "points", s["score"][0]); assert k == 9 and s["score"][0] == 4 + 3 + 0 + 2 + 3 + 3 * 4, s["score"]

    if PART == "deux":  # à 2 et à 3, on joue ensemble ; les équipes demandent deux prénoms chacune, ou aucun
        g = page(tel()); fait(g, "mode", 2); assert st(g)["mode"] == "ensemble"; g.wait_for_timeout(300); cap(g, "x-prepa"); fait(g, "lance"); attends(g, "passe"); assert "L'autre regarde" in g.inner_text("#haut"); g.wait_for_timeout(300); cap(g, "x-passe"); fait(g, "menu"); fait(g, "regles"); [fait(g, "regles", k) for k in (1, 2)]; t = g.inner_text("#regles"); assert "on échange" in t and "onus" not in t, t; fait(g, "regles", 3); g.wait_for_timeout(200); cap(g, "x-regles"); t = g.inner_text("#regles"); assert "16 points" in t and "équipe" not in t, t; g.click("#regles .btn:not(.second)")
        for k in range(2): medium(g, "Le chien"); tourne(g, min(100, st(g)["cible"] + 6)); fait(g, "valide"); attends(g, "revele"); suite(g); assert "onus" not in g.inner_text("#bas"), g.inner_text("#bas"); g.wait_for_timeout(300); k or cap(g, "x-resultat"); fait(g, "suite")
        g = page(tel(320, 568)); g.emulate_media(reduced_motion="reduce"); fait(g, "accueil") if st(g)["phase"] != "accueil" else None; fait(g, "mode", 4); g.wait_for_timeout(200); cap(g, "x-equipes")
        for k, n in enumerate(("Léa", "Tom", "Papi", "Zoé")): assert g.locator("[data-fait=lance]").count() == (k == 0), k; g.fill("#in-nom", n); g.keyboard.press("Enter"); k == 1 and (g.wait_for_timeout(200), cap(g, "x-manque"))
        fait(g, "bascule", "Tom"); assert "par équipe" in g.inner_text("#bas") and not g.locator("[data-fait=lance]").count(); fait(g, "bascule", "Tom"); fait(g, "mode", 1); s = st(g); assert s["mode"] == "ensemble" and len(sum(s["noms"], [])) == 4, s; fait(g, "mode", 4); assert st(g)["mode"] == "equipes"
        fait(g, "lance"); medium(g, ""); fait(g, "valide"); attends(g, "pari"); g.wait_for_timeout(300); cap(g, "x-pari"); print("à 2 : tous ensemble ; en équipes : deux prénoms chacune ; on change d'avis sans perdre les prénoms")

    if PART == "duo":  # le téléphone et une télé, reliés par le réseau de test
        c = b.new_context(viewport={"width": 412, "height": 780}); tv = page(c, "?ecran&local=tele", "tele"); tv.set_viewport_size({"width": 1280, "height": 720}); tv.wait_for_selector(".code"); code = tv.inner_text(".code"); tv.wait_for_timeout(500); cap(tv, "d1-code")
        g = page(c, "?local=tel", "tel"); fait(g, "lien"); g.wait_for_selector(".qr svg"); cap(g, "d2-lien"); g.fill("#in-code", "ZZZZ"); g.keyboard.press("Enter"); g.wait_for_timeout(300); assert "Aucun écran" in g.inner_text("#err-lien"); g.fill("#in-code", code.lower()); g.keyboard.press("Enter"); g.wait_for_selector("#lien", state="hidden"); tv.wait_for_selector("text=Écran connecté"); cap(tv, "d3-connecte")
        fait(g, "mode", 4); [(g.fill("#in-nom", n), g.keyboard.press("Enter")) for n in ("Léa", "Tom", "Papi", "Zoé")]; fait(g, "lance"); tv.wait_for_selector("text=au téléphone"); cap(tv, "d4-passe"); fait(g, "medium"); fait(g, "theme", st(g)["choix"][0]); attends(tv, "cible"); assert "cible" not in st(tv); tv.wait_for_timeout(300); cap(tv, "d5-cible"); assert tv.evaluate("__pif.roue.cible") is None
        q = g.locator("#voir").bounding_box(); g.mouse.move(q["x"] + 40, q["y"] + 20); g.mouse.down(); g.wait_for_timeout(300); g.mouse.up(); g.fill("#in-indice", "Oncle Bernard en short"); g.click("#f-indice button"); attends(tv, "vise")
        cible = st(g)["cible"]; tv.bring_to_front(); tourne(tv, 20); g.wait_for_function("__pif.st.nez === 20", timeout=4000)  # la roue tournée sur la tablette
        g.bring_to_front(); g.wait_for_timeout(700); assert g.evaluate("__pif.roue.nez") == 20; tourne(g, min(100, cible + 2)); tv.wait_for_function(f"__pif.st.nez === {min(100, cible + 2)}", timeout=4000)  # puis sur le téléphone
        tv.bring_to_front(); tv.wait_for_timeout(900); assert tv.evaluate("__pif.roue.nez") == min(100, cible + 2); cap(tv, "d6-vise"); fait(tv, "valide"); attends(g, "pari"); attends(tv, "pari"); tv.wait_for_timeout(300); cap(tv, "d7-pari"); fait(tv, "pari", -1); attends(g, "revele"); suite(tv); tv.wait_for_timeout(500); cap(tv, "d8-resultat"); assert st(tv)["score"] == st(g)["score"] == [4, 1], st(g)["score"]
        g.bring_to_front(); suite(g); fait(g, "suite"); tv.wait_for_function("__pif.st.manche === 2", timeout=4000); tv.reload(); tv.wait_for_function("window.__pif && __pif.st.manche === 2", timeout=8000); print("télé rechargée, revenue seule")
        g.reload(); g.wait_for_function("window.__pif"); g.wait_for_timeout(800); fait(g, "medium"); attends(tv, "theme"); print("téléphone rechargé, toujours relié"); assert code == tv.evaluate("sessionStorage.getItem('pif.lien')")

    if PART in ("tailles", "tailles2"):  # rien ne dépasse, tout se voit sans défiler pendant le jeu
        FAUX = """(ph) => { localStorage.setItem('pif.partie', JSON.stringify({ jeu: 'pifometre', v: 1, seq: 0, phase: ph, mode: 'equipes', but: 10, enfants: false, noms: [['Marie-Bernadet', 'Tom'], ['Zoé']], passe: [0, 0], tour: 0, premier: 0, duo: [7, 5], flash: { titre: '« Un très long indice qui prend toute la place ici ok » : les proches de Marie-Bernadet demandent du calme', sous: 'Ils sont dans la pièce.', temoin: 3, heure: 83 }, score: [7, 9], manche: 3, hist: [{ eq: 0, qui: 'Tom', theme: 5, indice: 'Un très long indice qui prend toute la place ici ok', cible: 30, nez: 42, ecart: 12, pts: 2 }, { eq: 1, qui: 'Zoé', theme: 9, indice: '', cible: 70, nez: 69, ecart: 1, pts: 5 }], reste: 7, subite: 0, gagnant: 1, choix: [200, 201], change: true, theme: 1, indice: 'Un très long indice qui prend toute la place ici ok', pari: 1, cible: 88, nez: 91, res: { ecart: 3, pts: 4, pari: 0, avant: [3, 9], rejoue: true } })); }"""
        for w, h in {"tailles": [(320, 568), (360, 640), (412, 915), (768, 1024)], "tailles2": [(844, 390), (1024, 768), (1920, 1080)]}[PART]:
            c = b.new_context(viewport={"width": w, "height": h}); g = page(c)
            for ph in ["accueil", "passe", "theme", "cible", "vise", "pari", "revele", "flash"]:
                g.evaluate(FAUX, ph); g.reload(); g.wait_for_function("window.__pif"); g.add_style_tag(content="#haut>*,#bas>*{animation:none!important}"); g.wait_for_timeout(130)
                if ph == "cible": g.focus("#voir"); g.keyboard.press("Enter"); g.wait_for_timeout(60)
                d = g.evaluate("[document.documentElement.scrollWidth, document.documentElement.scrollHeight, document.querySelector('#roue').getBoundingClientRect().width, Math.max(...[...document.querySelectorAll('#bas *')].map((e) => e.getBoundingClientRect().bottom)), [...document.querySelectorAll('.btn,.theme span,.eq:not(.bond),.grand,h1,h2')].filter((e) => e.scrollWidth > e.clientWidth + 2).map((e) => e.className + e.textContent.slice(0, 20)).join()]")
                if d[0] > w or d[4] or (ph in ("vise", "pari", "revele", "cible") and (d[1] > h or d[3] > h or d[2] < min(w, h) * 0.5)) or (ph in ("passe", "theme", "flash") and (d[1] > h + 1 or d[3] > h + 1)): errors.append(f"{w}x{h} {ph}: {d}")
                if (w, h) in ((320, 568), (844, 390), (768, 1024)) and ph in ("cible", "revele", "accueil"): cap(g, f"t{w}-{ph}")
            c.close()
    for c in b.contexts:
        for g in c.pages: g.goto("about:blank")
    print("erreurs :", errors or "aucune", flush=True); os._exit(bool(errors))  # la fermeture de Chrome traîne parfois
print("erreurs :", errors or "aucune"); sys.exit(bool(errors))
