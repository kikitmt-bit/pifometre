"""Le paysage de la mire d'attente (img/paysage.webp). python tools/atelier/paysage.py"""
import io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
SVG = """<body style="margin:0"><svg width="1488" height="1680" viewBox="-166 0 744 840"><defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9B7A6"/><stop offset=".24" stop-color="#F3DDBE"/><stop offset=".42" stop-color="#C9D8CC"/></linearGradient><linearGradient id="l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9DBFC0"/><stop offset="1" stop-color="#4F7F86"/></linearGradient><filter id="g" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence baseFrequency=".035 .05" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="13"/></filter></defs>
<rect x="-200" width="820" height="840" fill="url(#c)"/><g filter="url(#g)"><path d="M-200 400Q-120 340-60 380T20 420H-200Z" fill="#A9B4BC"/><path d="M-20 420L70 268Q92 250 112 268L250 420Z" fill="#8FA0B4"/><path d="M52 299L70 268Q92 250 112 268L134 294L116 288L104 304L90 288L74 306Z" fill="#F7EFE4"/><path d="M180 420Q270 330 330 366T440 350T620 372V430H180Z" fill="#7C9A8C"/><path d="M-200 404Q-90 376-20 412Q60 380 140 408T440 396T620 402V450H-200Z" fill="#557A68"/>
<rect x="-200" y="436" width="840" height="420" fill="url(#l)"/><g stroke="#D6E6DF" stroke-width="3" opacity=".55"><path d="M10 470H90M330 462H400M20 520H60M350 540H410M0 600H50M372 620H412M-150 480H-70M-120 560H-60M460 500H540M480 590H560M-140 640H-90"/></g></g></svg>"""
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome"); g = b.new_page(viewport={"width": 1488, "height": 1680}); g.set_content(SVG)
    Image.open(io.BytesIO(g.screenshot())).convert("RGB").save(Path(__file__).resolve().parents[2] / "img" / "paysage.webp", quality=80, method=6); b.close()
