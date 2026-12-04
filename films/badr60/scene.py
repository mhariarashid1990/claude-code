"""The Battle of Badr: a 1 minute vertical (9:16) film, Vox-style collage on the paper look.

Colour blocks per chapter, highlighter bars behind key type, faceless silhouettes that march,
clash and retreat, animated routes on a period map, rain at night, punchy camera moves.
The world is one column, read top to bottom as the story moves forward:
  title -> the 313 (green panel) -> map (caravan, army, Badr) -> night (navy panel, rain)
  -> battle (sand panel) -> the toll -> Yawm al-Furqan.
No prophet or named companion is depicted: only faceless, unnamed silhouettes.
Render: render.py --size 1080x1920
"""
from engine import HILITE, BigText, Card, Counter, Film, GeoMap, MapPin, PenMark, Route, Stamp, XMarker
from silhouettes import Moon, Rain, Troop

INK = (40, 30, 22)
CREAM = (248, 242, 228)
GREEN = (24, 122, 84)
RED = (192, 42, 36)
GOLD = (226, 168, 40)
NAVY = (22, 34, 72)
SAND = (232, 196, 132)
TEAL = (52, 140, 150)
K = 90000
MAP_Y = -6500
LBL = dict(size=2.6, label_size=150, label_rgb=INK, shadow=False)


def panel(film, cx, cy, w, h, t, rgb, rot=0.0):
    return film.add(Card(cx, cy, w, h, t, rgb=rgb, rot=rot, radius=60, sfx=False))


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    film = Film(doc.duration, fps=30, look="paper")

    # ============================================================ 1 TITLE
    panel(film, 0, -19150, 3500, 3200, -1, RED, rot=1.0)
    film.add(BigText("17 RAMADAN · 2 AH", 0, -19900, 470, L(1), rgb=INK, shadow=False, bar=HILITE, bar_h=0.92, type_on=0.6))
    film.add(BigText("THE BATTLE", 0, -19050, 680, W(1, "second") - 0.1, rgb=CREAM, shadow=False, hit=0.4))
    film.add(BigText("OF BADR", 0, -18300, 900, W(1, "Hijra") - 0.2, rgb=CREAM, shadow=False, hit=0.6))
    film.add(PenMark("underline", 0, -18120, 3400, 0, t_in=W(1, "Hijra") + 0.1, dur=0.4, width=34, seed=2, rgb=GOLD))

    # ============================================================ 2 THE 313 (green panel)
    PY = -14400
    panel(film, 0, PY, 4300, 4700, L(2) - 0.35, GREEN, rot=-1.0)
    film.add(Counter(0, PY - 1250, 1250, 313, W(2, "Three") - 0.05, dur=1.2, caption="MEN", rgb=CREAM))
    film.add(BigText("2 HORSES  ·  70 CAMELS", 0, PY - 420, 230, W(2, "two") - 0.1, rgb=INK, shadow=False, grunge=False,
                     bar=GOLD, bar_h=0.92, track=0.08))
    film.add(Troop("soldier", -900, PY + 1150, 620, 6, 470, W(2, "march") - 0.3, rows=2, vx=260, march_until=E(2) + 1.0,
                   rgb=CREAM, stagger=0.05, seed=3))
    film.add(Troop("camel", -900, PY + 1950, 430, 4, 760, W(2, "seventy") - 0.3, vx=260, march_until=E(2) + 1.0,
                   rgb=GOLD, stagger=0.08, seed=4))
    film.add(Troop("horse", -2050, PY + 1950, 430, 1, 0, W(2, "horses") - 0.2, vx=260, march_until=E(2) + 1.0,
                   rgb=GOLD, seed=5))

    # ============================================================ 3-6 THE MAP
    hz = film.add(GeoMap(doc.map("hejaz"), K, origin=(0, MAP_Y), look="period"))
    P = hz.place
    medina, mecca, badr, north, coast, sea = (P(n) for n in ("Medina", "Mecca", "Badr", "North", "Coast", "Red Sea"))
    film.add(BigText("RED SEA", sea[0] - 250, sea[1], 170, -1, rgb=(90, 120, 116), shadow=False, grunge=False, track=0.4))
    film.add(XMarker(*medina, "MEDINA", t_in=L(3) - 0.2, side="right", **LBL))
    film.add(XMarker(*mecca, "MECCA", t_in=L(3) + 0.1, side="right", **LBL))
    # 3 the caravan from Syria
    film.add(BigText("FROM SYRIA", north[0] + 1250, north[1] - 200, 380, W(3, "Syria") - 0.2, rgb=INK, shadow=False,
                     grunge=False, bar=HILITE, bar_h=0.92))
    film.add(Troop("camel", north[0] + 1250, north[1] + 900, 440, 3, 600, W(3, "caravan") - 0.3, rgb=GOLD, stagger=0.1, seed=6))
    film.add(Route(north, coast, t_in=W(3, "caravan"), dur=1.6, bend=0.12, width=46, rgb=GOLD))
    # 4 it slips along the coast; Mecca sends an army
    film.add(Route(coast, mecca, t_in=W(4, "coast") - 0.4, dur=1.2, bend=0.15, width=46, rgb=GOLD))
    film.add(Route(mecca, badr, t_in=W(4, "army") - 0.2, dur=1.3, bend=-0.3, width=60, rgb=RED))
    # 5 nearly a thousand
    film.add(Counter(1250, mecca[1] - 1350, 820, 1000, W(5, "thousand") - 0.4, dur=1.0, prefix="~", caption="QURAYSH",
                     rgb=RED, start=313))
    film.add(Troop("horse", 1300, mecca[1] + 1150, 380, 5, 470, W(5, "hundred") - 0.2, vx=-160, facing=-1, rgb=RED,
                   stagger=0.06, seed=7))
    # 6 the Muslims reach the wells first
    film.add(Route(medina, badr, t_in=L(6) - 0.1, dur=1.0, bend=0.25, width=60, rgb=GREEN))
    film.add(MapPin(*badr, "BADR", t_in=W(6, "Badr") - 0.1, label_side="left", size=2.8, label_size=170))
    film.add(PenMark("ellipse", badr[0], badr[1] - 40, 1250, 850, t_in=W(6, "water") - 0.2, dur=0.5, width=26, seed=8, rgb=TEAL))
    film.add(BigText("THE WELLS", badr[0] - 200, badr[1] + 900, 240, W(6, "water") + 0.1, rgb=CREAM, shadow=False,
                     grunge=False, bar=TEAL, bar_h=0.92, track=0.1))

    # ============================================================ 7 NIGHT (navy panel, rain)
    NY = 400
    panel(film, 0, NY, 4300, 4100, L(7) - 0.4, NAVY, rot=0.8)
    film.add(Moon(1300, NY - 1200, 330, L(7) - 0.1))
    film.add(Troop("tent", -200, NY + 1450, 900, 3, 1300, W(7, "night") - 0.2, rgb=(214, 200, 170), stagger=0.12, seed=9))
    film.add(Rain(0, NY, 4200, 4000, W(7, "rain") - 0.1, t_out=E(7) + 0.6, rgb=(170, 200, 230)))
    film.add(BigText("QURAN 8:11", -900, NY - 1350, 230, W(7, "firmed") - 0.1, rgb=INK, shadow=False, grunge=False,
                     bar=HILITE, bar_h=0.92, track=0.1))

    # ============================================================ 8-9 BATTLE (sand panel)
    BY = 5900
    panel(film, 0, BY, 4300, 4700, L(8) - 0.4, SAND, rot=-0.6)
    film.add(BigText("SINGLE COMBAT", 0, BY - 1550, 330, W(8, "single") - 0.15, rgb=INK, shadow=False, grunge=False,
                     bar=HILITE, bar_h=0.92))
    t_meet = W(8, "met") - 0.1
    film.add(Troop("soldier", -1450, BY + 1000, 800, 3, 330, L(8) + 0.2, rows=3, row_gap=170, vx=520, march_from=t_meet,
                   march_until=t_meet + 1.4, rgb=GREEN, stagger=0.03, seed=10))
    film.add(Troop("soldier", 1350, BY + 1000, 800, 5, 300, L(8) + 0.4, rows=3, row_gap=170, vx=-440, march_from=t_meet,
                   march_until=t_meet + 1.4, facing=-1, rgb=RED, stagger=0.03, seed=11,
                   t_out=W(9, "broke") - 0.05, retreat_vx=2200))
    film.shake(t_meet + 1.2, amp=26, dur=0.5)
    film.add(Stamp("VICTORY", 300, BY - 500, size=430, rot=-8, t_in=W(9, "fled") - 0.1, rgb=GREEN))

    # ============================================================ 10 THE TOLL
    TY = 10300
    film.add(Counter(-1550, TY, 900, 14, W(10, "Fourteen") - 0.05, dur=0.5, caption="MARTYRED", rgb=GREEN))
    film.add(Counter(0, TY, 900, 70, W(10, "Seventy") - 0.05, dur=0.6, caption="QURAYSH KILLED", rgb=RED))
    film.add(Counter(1550, TY, 900, 70, W(10, "seventy", 1) - 0.05, dur=0.6, caption="CAPTURED", rgb=GOLD))
    film.add(BigText("ABU JAHL AMONG THE DEAD", 0, TY + 800, 210, W(10, "Abu") - 0.1, rgb=CREAM, shadow=False,
                     grunge=False, bar=RED, bar_h=0.92, track=0.08))

    # ============================================================ 11 YAWM AL-FURQAN
    CY = 12900
    film.add(BigText("YAWM", 0, CY - 650, 700, W(11, "Yawm") - 0.1, rgb=INK, shadow=False, hit=0.4))
    film.add(BigText("AL-FURQAN", 0, CY + 100, 760, W(11, "Furqan") - 0.2, rgb=GREEN, shadow=False, hit=0.6))
    film.add(BigText("THE DAY OF THE CRITERION", 0, CY + 650, 230, W(11, "Criterion") - 0.1, rgb=INK, shadow=False,
                     grunge=False, bar=HILITE, bar_h=0.92, track=0.1))
    film.add(BigText("QURAN 8:41", 0, CY + 1100, 180, W(11, "truth") - 0.1, rgb=RED, shadow=False, grunge=False, track=0.3))

    # ============================================================ CAMERA (dynamic: punch-ins, rolls, drifts)
    s = film.shot
    s(0.0, 0, -19300, 1.05, rot=-1.5)
    s(W(1, "second"), 0, -19100, 0.95, rot=0.8)
    s(E(1) + 0.1, 0, -18700, 0.88)
    s(L(2) + 0.35, 0, PY - 1100, 1.0, rot=-1.2)                 # punch onto 313
    s(W(2, "march"), 0, PY, 0.86, rot=0.6)
    s(W(2, "seventy") + 0.4, 250, PY + 900, 0.92, rot=-0.4)     # follow the column
    s(E(2) + 0.2, 300, PY + 600, 0.84)
    s(L(3) + 0.6, north[0] + 600, north[1] + 400, 0.95, rot=1.0)   # the caravan in the north
    s(W(3, "Syria") + 0.3, north[0] + 900, north[1] + 500, 0.92, rot=0.4)
    s(E(3), -300, MAP_Y - 1500, 0.66)
    s(W(4, "coast") + 0.3, coast[0] + 200, (coast[1] + mecca[1]) / 2, 0.62, rot=-0.8)
    s(W(4, "army") + 0.4, 0, mecca[1] - 900, 0.66)
    s(L(5) + 0.4, 900, mecca[1] - 300, 0.9, rot=1.2)          # punch onto the thousand
    s(E(5), 600, mecca[1] - 400, 0.82)
    s(L(6) + 0.5, -200, (medina[1] + badr[1]) / 2, 0.72, rot=-0.6)
    s(W(6, "water"), badr[0] - 150, badr[1] + 300, 1.05, rot=0.8)   # punch onto the wells
    s(E(6) + 0.1, badr[0], badr[1] + 500, 0.95)
    s(L(7) + 0.5, 0, NY, 0.86, rot=-0.8)                       # night
    s(E(7), 0, NY + 200, 0.92, rot=0.4)
    s(L(8) + 0.5, 0, BY - 300, 0.86, rot=0.8)                  # battle
    s(t_meet, 0, BY + 200, 0.9)
    s(t_meet + 1.3, 0, BY + 300, 1.05, rot=-1.0)               # push in on the clash
    s(W(9, "broke"), 300, BY + 200, 0.95, rot=0.6)
    s(W(9, "fled") + 0.3, 300, BY - 200, 0.92, rot=-0.3)
    s(E(9) + 0.3, 200, BY - 100, 0.9)
    s(L(10) + 0.5, 0, TY - 200, 0.84, rot=-0.6)                # the toll
    s(E(10) - 0.3, 0, TY + 100, 0.88, rot=0.4)
    s(L(11) + 0.5, 0, CY - 100, 0.9, rot=-0.8)                 # the name
    s(E(11) - 0.2, 0, CY, 0.82, rot=0.3)
    s(film.duration, 0, -3500, 0.19, radius=40000, strength=0.05)   # pull back: the whole story
    return film
