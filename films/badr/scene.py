"""The Battle of Badr: a 30 second vertical (9:16) film in the paper look.

One column-shaped world, read top to bottom as the story moves forward:
  top     the two forces (313 against ~1,000)
  middle  the Hejaz map: routes from Medina and Mecca meet at the wells of Badr
  bottom  the toll (14 / 70 / 70) and the closing title
No figures are depicted: only type, numbers, a map and marks.
Render vertical: render.py --size 1080x1920 (frame shows 3840/zoom world px across).
"""
from engine import BigText, Counter, Film, GeoMap, MapPin, PenMark, Route, Stamp, XMarker

INK = (40, 34, 28)
SAND = (166, 112, 48)          # desert ochre accent
RED = (160, 30, 24)
K = 90000                      # map: about 6,400 world px across for 4.4 degrees of longitude
MAP_Y = 3500                   # map centre (world y)
LBL = dict(size=2.6, label_size=150, label_rgb=INK, shadow=False)


def build_film(doc):
    L, E, W = doc.L, doc.E, doc.W
    film = Film(doc.duration, fps=30, look="paper")

    # ============================================================ 1-2 THE TWO FORCES
    film.add(Counter(0, -7600, 1250, 313, W(1, "Three") - 0.05, dur=1.1, caption="MEN", rgb=INK))
    film.add(Counter(-900, -6050, 560, 2, W(1, "Two") - 0.05, dur=0.3, caption="HORSES", rgb=SAND))
    film.add(Counter(900, -6050, 560, 70, W(1, "Seventy") - 0.05, dur=0.5, caption="CAMELS", rgb=SAND))
    film.add(PenMark("underline", 0, -5300, 3000, 0, t_in=L(2) - 0.1, dur=0.45, width=26, seed=3, rgb=INK))
    film.add(BigText("AGAINST", 0, -4700, 260, L(2), rgb=SAND, shadow=False, grunge=False, track=0.3))
    film.add(Counter(0, -3450, 1250, 1000, W(2, "thousand") - 0.35, dur=0.9, prefix="~", caption="FROM MECCA", rgb=RED, start=313))

    # ============================================================ 3-5 BADR
    hz = film.add(GeoMap(doc.map("hejaz"), K, origin=(0, MAP_Y), look="period"))
    medina, mecca, badr, sea = hz.place("Medina"), hz.place("Mecca"), hz.place("Badr"), hz.place("Red Sea")
    film.add(BigText("RED SEA", sea[0] - 300, sea[1], 170, -1, rgb=(110, 128, 120), shadow=False, grunge=False, track=0.4))
    film.add(XMarker(*medina, "MEDINA", t_in=L(3) + 0.1, side="right", **LBL))
    film.add(XMarker(*mecca, "MECCA", t_in=L(3) + 0.3, side="right", **LBL))
    film.add(Route(medina, badr, t_in=W(3, "two") - 0.2, dur=1.0, bend=0.2, width=40, rgb=INK))
    film.add(Route(mecca, badr, t_in=W(3, "meet") - 0.4, dur=1.0, bend=-0.25, width=40, rgb=RED))
    film.add(MapPin(*badr, "BADR", t_in=W(3, "Badr") - 0.1, label_side="left", size=2.8, label_size=170))
    film.add(BigText("BADR", 0, -1500, 900, W(3, "Badr") - 0.05, rgb=INK, shadow=False, hit=0.5))
    film.add(BigText("17 RAMADAN 2 AH  ·  MARCH 624", 0, -950, 230, W(3, "Badr") + 0.25, rgb=SAND, shadow=False, grunge=False, track=0.12))
    # 4 the wells: circled on "hold"
    film.add(PenMark("ellipse", badr[0], badr[1] - 60, 1300, 900, t_in=W(4, "hold") - 0.15, dur=0.55, width=24, seed=7, rgb=RED))
    # 5 the larger army breaks
    film.add(Stamp("VICTORY", badr[0] + 700, badr[1] + 1000, size=420, rot=-9, t_in=W(5, "broken") - 0.05))

    # ============================================================ 6 THE TOLL
    TY = 9300
    film.add(Counter(-1550, TY, 900, 14, W(6, "Fourteen") - 0.05, dur=0.5, caption="MUSLIMS FELL", rgb=INK))
    film.add(Counter(0, TY, 900, 70, W(6, "Seventy") - 0.05, dur=0.6, caption="QURAYSH KILLED", rgb=RED))
    film.add(Counter(1550, TY, 900, 70, W(6, "seventy", 1) - 0.05, dur=0.6, caption="CAPTURED", rgb=SAND))

    # ============================================================ 7 THE DAY OF THE CRITERION
    film.add(BigText("YAWM AL-FURQAN", 0, 11300, 560, W(7, "Day") - 0.1, rgb=INK, shadow=False, type_on=0.6))
    film.add(PenMark("underline", 0, 11500, 3900, 0, t_in=W(7, "Criterion") - 0.1, dur=0.5, width=28, seed=9, rgb=SAND))
    film.add(BigText("QURAN 8:41", 0, 12000, 200, W(7, "Criterion") + 0.2, rgb=SAND, shadow=False, grunge=False, track=0.3))

    # ============================================================ CAMERA
    film.shot(0.0, 0, -7300, 0.95)
    film.shot(W(1, "Two") - 0.1, 0, -6900, 0.9, rot=-0.3)
    film.shot(E(1) + 0.1, 0, -6500, 0.85)
    film.shot(L(2) + 0.4, 0, -5300, 0.75, rot=0.3)                 # both forces in frame
    film.shot(E(2) + 0.2, 0, -5000, 0.72)
    film.shot(L(3) + 0.7, 0, MAP_Y - 1500, 0.52)                  # down onto the map
    film.shot(W(3, "Badr") + 0.2, 0, MAP_Y - 1500, 0.55)
    film.shot(L(4) + 0.4, badr[0] - 300, badr[1] + 100, 1.0, rot=-0.4)   # the wells
    film.shot(E(4), badr[0] - 100, badr[1] + 300, 0.95)
    film.shot(W(5, "broken") - 0.3, badr[0] + 500, badr[1] + 600, 0.95)
    film.shot(E(5) + 0.2, badr[0] + 500, badr[1] + 700, 0.92)
    film.shot(L(6) + 0.5, 0, TY - 300, 0.85, rot=0.3)              # the toll
    film.shot(E(6), 0, TY - 200, 0.82)
    film.shot(L(7) + 0.5, 0, 11200, 0.85)                          # the name
    film.shot(E(7) + 0.4, 0, 10800, 0.7)
    film.shot(film.duration, 0, 2300, 0.32, radius=30000, strength=0.05)   # pull back: the whole column
    return film
