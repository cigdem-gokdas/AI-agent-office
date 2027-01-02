"""README görsellerini çizer : READMATH=... python3 tools/readme_art.py"""
import os
from pathlib import Path
os.chdir(Path(__file__).resolve().parent.parent)
import sys; from pathlib import Path
sys.path.insert(0, str(Path.home() / ".readmath"))      # the drawing style stays on the author's computer, see github.com/cigdem-gokdas/readmath
from readme_style import *
from readmath.maths import Scene, bezier, circle, ellipse, leaf, polygon, segment


def wing(L, w): return (leaf(L, w * 2) | leaf(L * .8, w * 2.1).move(0, L * .16)).blend(ellipse(w * .92, L * .25, 0, L * .6), .06)


def star(x, y, r): return polygon([(x + (r if i % 2 == 0 else r * .42) * math.sin(i * math.pi / 5), y + (r if i % 2 == 0 else r * .42) * math.cos(i * math.pi / 5)) for i in range(10)], .012)


def fairy(t=1):
    """Kanatlarını açan ve asasını kaldıran bir peri."""
    s = Scene((-1, -1.02, 1, .98), gap=.03); up = .1 * t
    for k in (-1, 1):
        s.put(wing(.95, .25).turn(k * (24 + 34 * t)).move(0, -.1 + up), 10, .16); s.put(wing(.66, .19).turn(k * (70 + 44 * t)).move(0, -.12 + up), 2, .12)
        s.put(segment(k * .09, -.66 + up, k * .11, -.95 + up, .035), 4, .05)
    s.put(polygon([(-.11, .04 + up), (.11, .04 + up), (.42, -.66 + up), (.2, -.6 + up), (0, -.72 + up), (-.2, -.6 + up), (-.42, -.66 + up)], .03), 1, .16)
    s.put(bezier((-.1, 0 + up), (-.3, -.1 + up), (-.34, -.3 + up), .04), 4, .05); s.put(bezier((.1, 0 + up), (.38, -.06 + up), (.52, .1 + .12 * t + up), .04), 4, .05)
    s.put(circle(.31, 0, .36 + up), 7, .12); s.put(circle(.13, 0, .71 + up), 7, .08); s.put(ellipse(.235, .235, 0, .27 + up), 4, .16)
    for k in (-1, 1): s.put(ellipse(.036, .05, k * .095, .27 + up), 5, shade=1, gap=0)
    s.put(bezier((-.07, .155 + up), (0, .115 + up), (.07, .155 + up), .016), 5, shade=1, gap=0)
    if t > .4: s.put(segment(.5, .12 + up, .62, .44 + up, .022), 8, shade=.4, gap=.01); s.put(star(.66, .58 + up, .17), 1, shade=.4, gap=.015)
    return s


save(hero("AI Agent Office", "Yapay zekâ ekibimi bir peri ofisi olarak hayal ettim: on oda, on peri.", fairy, "2D ve 3D arayüz demosu", frames=5), "hero", (860, 300), (440, 480),
     "AI Agent Office. Yapay zekâ ekibimi bir peri ofisi olarak hayal ettim: on oda, on peri. 2D ve 3D arayüz demosu. Asasını kaldıran kanatlı bir peri.")
for name, src, alt, w in (("genel", "3d-overview", "3D genel bakış: dev bir ağacın dallarına kurulmuş on ağaç ev odası", 860), ("iki-boyut", "2d-world", "2D dünya: sabit bir ızgarada on oda ve on peri", 424), ("kart", "2d-agent-card", "Gallery perisinin ajan kartı; canlı veri olmadığı için sayılar bilinmiyor yazıyor", 424),
                          ("oda", "3d-room-library", "Library odası: kitaplıklar, kara tahta ve masasındaki peri", 424), ("calisma", "3d-working-workshop", "Workshop odasında çalışan peri ve yardımcı tavşanlar, sentetik test verisiyle", 424)): pic(f"docs/images/{src}.webp", name, alt, w)
save(architecture({"cat": ("house", "Oda kataloğu", "sentetik veri", 0, 0), "st": ("data", "Durum", "Zustand", 1, 0), "2d": ("photo", "2D dünya", "SVG periler", 2, 0), "3d": ("cube", "3D dünya", "Three.js", 2, 1), "card": ("rules", "Ajan kartı", "AgentPanel", 3, 0), "chat": ("chat", "Sohbet", "sabit demo cevabı", 4, 0)},
                  [("cat", "st"), ("st", "2d"), ("st", "3d"), ("2d", "card"), ("3d", "card"), ("card", "chat")]), "akis", (860, 330), (440, 690),
     "Akış: sentetik oda kataloğu durumu besler. Aynı durum 2D dünyada SVG perilerle, istenince yüklenen 3D dünyada Three.js ile çizilir. İkisinden de ajan kartına, oradan sabit demo cevabı veren sohbete geçilir.")
