"""Faceless silhouettes drawn in code for the Badr film: foot soldiers, camels, horses, tents, rain.

No faces and no individuals: every figure is a generic, unnamed shape (a robe, a head without
features, a spear). Shapes are drawn in unit space (feet on y=1, height 1) and scaled per item.
"""
import math
import numpy as np
import skia
from engine import Item, ramp, ease_out_cubic


def _poly(pts, close=True):
    p = skia.Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    if close:
        p.close()
    return p


def _smooth(pts):
    """Closed Catmull-Rom style path through pts (soft organic outlines)."""
    p = skia.Path()
    n = len(pts)
    p.moveTo(*pts[0])
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        p.cubicTo(*c1, *c2, *p2)
    p.close()
    return p


def _union(paths):
    out = paths[0]
    for q in paths[1:]:
        r = skia.Op(out, q, skia.PathOp.kUnion_PathOp)
        out = r if r is not None else out
    return out


def soldier(spear=True, shield=True, facing=1):
    """A robed foot soldier seen from the side-front: head wrap, robe, legs, spear, round shield."""
    parts = [skia.Path.Oval(skia.Rect.MakeLTRB(-0.075, 0.03, 0.075, 0.19)),     # head (no features)
             skia.Path.Oval(skia.Rect.MakeLTRB(-0.085, 0.0, 0.085, 0.13))]      # head wrap
    p = skia.Path()
    parts.append(_smooth([(-0.05, 0.19), (0.05, 0.19), (0.15, 0.25), (0.17, 0.5), (0.2, 0.9),
                       (0.0, 0.93), (-0.2, 0.9), (-0.17, 0.5), (-0.15, 0.25)]))     # robe
    parts.append(skia.Path.Rect(skia.Rect.MakeLTRB(-0.11, 0.86, -0.04, 1.0)))   # legs
    parts.append(skia.Path.Rect(skia.Rect.MakeLTRB(0.04, 0.86, 0.11, 1.0)))
    if spear:
        parts.append(skia.Path.Rect(skia.Rect.MakeLTRB(0.204, -0.2, 0.226, 1.0)))
        parts.append(_poly([(0.18, -0.17), (0.215, -0.32), (0.25, -0.17)]))
    if shield:
        parts.append(skia.Path.Oval(skia.Rect.MakeXYWH(-0.27, 0.34, 0.22, 0.3)))
    return _union(parts)


def camel():
    """Dromedary facing right; width about 1.15, feet on y=1."""
    body = [(0.08, 0.46), (0.14, 0.36), (0.26, 0.28), (0.4, 0.17), (0.52, 0.22), (0.62, 0.34),
            (0.72, 0.4), (0.8, 0.36), (0.86, 0.22), (0.9, 0.12), (0.98, 0.1), (1.08, 0.13),
            (1.09, 0.18), (1.0, 0.2), (0.95, 0.26), (0.92, 0.38), (0.84, 0.5), (0.74, 0.58),
            (0.62, 0.62), (0.4, 0.62), (0.22, 0.6), (0.12, 0.56)]
    parts = [_smooth(body)]
    for x0 in (0.18, 0.3, 0.62, 0.72):                                   # four long legs
        parts.append(_poly([(x0, 0.55), (x0 + 0.07, 0.55), (x0 + 0.06, 0.8), (x0 + 0.065, 1.0),
                         (x0 + 0.015, 1.0), (x0 + 0.01, 0.8)]))
    parts.append(_poly([(0.09, 0.44), (0.05, 0.62), (0.07, 0.62), (0.12, 0.47)]))     # tail
    return _union(parts)


def horse():
    """Horse facing right; width about 1.1, feet on y=1."""
    body = [(0.1, 0.42), (0.25, 0.36), (0.55, 0.36), (0.68, 0.3), (0.78, 0.14), (0.84, 0.05),
            (0.9, 0.06), (1.02, 0.2), (1.04, 0.25), (0.98, 0.27), (0.88, 0.22), (0.82, 0.32),
            (0.76, 0.46), (0.72, 0.6), (0.4, 0.63), (0.2, 0.6), (0.12, 0.52)]
    parts = [_smooth(body)]
    for x0, k in ((0.17, 1), (0.28, -1), (0.6, 1), (0.69, -1)):
        parts.append(_poly([(x0, 0.55), (x0 + 0.07, 0.55), (x0 + 0.05 + 0.02 * k, 0.8), (x0 + 0.06, 1.0),
                         (x0 + 0.01, 1.0), (x0 + 0.005 + 0.02 * k, 0.8)]))
    parts.append(_smooth([(0.12, 0.42), (0.04, 0.5), (0.0, 0.7), (0.04, 0.72), (0.1, 0.55)]))   # tail
    return _union(parts)


def tent():
    return _union([_poly([(-0.7, 1.0), (0.0, 0.25), (0.7, 1.0)]), skia.Path.Rect(skia.Rect.MakeLTRB(-0.02, 0.12, 0.02, 0.3))])


SHAPES = {"soldier": soldier, "camel": camel, "horse": horse, "tent": tent}


class Troop(Item):
    """A row (or block of rows) of identical silhouettes that pop in one by one, can march (vx world
    px per second) and can retreat and fade from t_out. x, y = centre of the front row's feet."""
    z = 25

    def __init__(self, kind, x, y, height, count, gap, t_in, rows=1, row_gap=None, stagger=0.06,
                 vx=0.0, march_until=None, march_from=None, facing=1, rgb=(40, 34, 28), alpha=1.0, t_out=None,
                 retreat_vx=0.0, seed=1, z=None, sfx=True, **kw):
        super().__init__(t_in, t_out, z, sfx)
        self.kind, self.x, self.y, self.h, self.count, self.gap = kind, x, y, height, count, gap
        self.rows, self.row_gap = rows, row_gap if row_gap is not None else height * 0.22
        self.stagger, self.vx, self.march_until, self.facing = stagger, vx, march_until, facing
        self.march_from = t_in if march_from is None else march_from
        self.rgb, self.alpha, self.retreat_vx = rgb, alpha, retreat_vx
        self.path = SHAPES[kind](**kw) if kw else SHAPES[kind]()
        rng = np.random.default_rng(seed)
        self.jit = rng.uniform(-1, 1, (rows, count, 3))
        self.unit_w = 1.15 if kind in ("camel", "horse") else 0.6

    def _offset(self, t):
        tm = min(t, self.march_until) if self.march_until is not None else t
        dx = self.vx * max(0.0, tm - self.march_from)
        if self.t_out is not None and t > self.t_out:
            dx += self.retreat_vx * (t - self.t_out)
        return dx

    def bounds(self, res):
        w = self.count * self.gap + self.h * 2 + abs(self.vx) * 60 + abs(self.retreat_vx) * 10
        return skia.Rect.MakeLTRB(self.x - w, self.y - self.h * 1.6 - self.rows * self.row_gap,
                                  self.x + w, self.y + self.h * 0.3)

    def draw(self, c, res, t):
        base_a = self.alpha * self.fade(t)
        if base_a <= 0:
            return
        dx = self._offset(t)
        marching = self.vx != 0 and t >= self.march_from and (self.march_until is None or t < self.march_until)
        for r in range(self.rows):
            shade = 1.0 - 0.18 * (self.rows - 1 - r) / max(1, self.rows - 1)   # back rows lighter
            ry = self.y - (self.rows - 1 - r) * self.row_gap
            rs = 1.0 - 0.08 * (self.rows - 1 - r)
            for i in range(self.count):
                ti = self.t_in + (r * self.count + i) * self.stagger
                u = ease_out_cubic(ramp(t, ti, 0.35))
                if u <= 0:
                    continue
                jx, jy, js = self.jit[r, i]
                h = self.h * rs * (1 + 0.05 * js)
                cx = self.x + dx + (i - (self.count - 1) / 2) * self.gap * rs + jx * self.gap * 0.12
                bob = (math.sin((t * 6.0) + i * 1.7 + r) * 0.012 * h) if marching else 0.0
                c.save()
                c.translate(cx, ry + jy * h * 0.02 + bob + (1 - u) * h * 0.15)
                c.scale(h * self.facing, h)
                c.translate(-self.unit_w / 2 if self.kind in ("camel", "horse") else 0, -1.0)
                p = skia.Paint(AntiAlias=True, Color=skia.Color(*[int(v * shade + 255 * (1 - shade) * 0.55) for v in self.rgb]))
                p.setAlphaf(base_a * u)
                c.drawPath(self.path, p)
                c.restore()


class Rain(Item):
    """Slanted rain streaks over a rectangle (world px), falling between t_in and t_out."""
    z = 80

    def __init__(self, x, y, w, h, t_in, t_out=None, n=260, rgb=(70, 96, 120), seed=4, speed=5200, sfx=True):
        super().__init__(t_in, t_out, None, sfx)
        self.r = skia.Rect.MakeXYWH(x - w / 2, y - h / 2, w, h)
        rng = np.random.default_rng(seed)
        self.p = rng.uniform(0, 1, (n, 3))
        self.rgb, self.speed = rgb, speed

    def bounds(self, res):
        return self.r.makeOutset(400, 400)

    def cues(self):
        return [("whoosh", self.t_in, 0.25, {})]

    def draw(self, c, res, t):
        a = ramp(t, self.t_in, 0.6) * self.fade(t)
        if a <= 0:
            return
        r = self.r
        p = skia.Paint(AntiAlias=True, Color=skia.Color(*self.rgb), StrokeWidth=9, Style=skia.Paint.kStroke_Style)
        p.setStrokeCap(skia.Paint.kRound_Cap)
        c.save(); c.clipRect(r)
        for fx, fy, fl in self.p:
            y = r.top() + ((fy * r.height() + (t - self.t_in) * self.speed * (0.8 + 0.4 * fl)) % (r.height() + 600)) - 300
            x = r.left() + fx * r.width() + (y - r.top()) * 0.18
            ln = 180 + 160 * fl
            p.setAlphaf(a * (0.35 + 0.4 * fl))
            c.drawLine(x, y, x + ln * 0.18, y + ln, p)
        c.restore()


class Moon(Item):
    """A crescent moon (circle minus an offset circle) that rises a little as it fades in."""
    z = 26

    def __init__(self, x, y, r, t_in, rgb=(246, 236, 200), t_out=None, sfx=True):
        super().__init__(t_in, t_out, None, sfx)
        self.x, self.y, self.r, self.rgb = x, y, r, rgb
        a = skia.Path.Circle(0, 0, r); b = skia.Path.Circle(r * 0.42, -r * 0.18, r * 0.86)
        self.path = skia.Op(a, b, skia.PathOp.kDifference_PathOp)

    def bounds(self, res):
        return skia.Rect.MakeXYWH(self.x - self.r * 2, self.y - self.r * 2, self.r * 4, self.r * 4)

    def draw(self, c, res, t):
        u = ease_out_cubic(ramp(t, self.t_in, 1.0)); a = u * self.fade(t)
        if a <= 0:
            return
        c.save(); c.translate(self.x, self.y + (1 - u) * self.r * 0.6)
        g = skia.Paint(AntiAlias=True, Color=skia.Color(*self.rgb)); g.setAlphaf(0.25 * a)
        g.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, self.r * 0.35))
        c.drawPath(self.path, g)
        p = skia.Paint(AntiAlias=True, Color=skia.Color(*self.rgb)); p.setAlphaf(a)
        c.drawPath(self.path, p); c.restore()
