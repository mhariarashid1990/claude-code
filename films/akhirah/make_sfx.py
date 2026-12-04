"""Sound-effect cues synced to timing.json -> sfx_cues.json (for build_sfx.py)."""
import json
D = json.load(open("timing.json")); LN = D["lines"]; cues = []
def wt(i, sub):
    l = LN[i]; k = l["text"].find(sub)
    if k < 0: return l["start"]
    if "wts" not in l: return l["start"] + (l["end"] - l["start"]) * k / len(l["text"])
    return [w[1] for w in l["wts"] if w[0] <= k][-1]
def ix(scene, n=0): return [l["i"] for l in LN if l["scene"] == scene][n]
def c(type, t, gain=1.0, **kw): cues.append(dict(type=type, t=round(max(0, t), 3), gain=gain, **kw))
prev = None
for i, l in enumerate(LN):
    if l["scene"] != prev and i:
        c("whoosh", (LN[i-1]["end"] + l["start"]) / 2 - .25, .55)
    prev = l["scene"]
    if "o" in l: c("pop", l["start"] - .2, .35)
    if "q" in l: c("shimmer", wt(i, l["q"][:12]) - .3, .4)
c("shimmer", .9, .5); c("impact", LN[ix("title")]["start"] + .3, .5)
c("stamp", LN[ix("hook", 2)]["start"], .8)
y = ix("years"); c("stamp", LN[y]["start"] + .3, .6); c("stamp", wt(y, "May"), .6); c("stamp", wt(y, "October"), .6)
c("stamp", wt(ix("arch"), "article"), .6)
p = ix("pillars"); c("drop", wt(p, "Without it"), .7); c("impact", wt(p, "Without it") + .8, .6)
t = ix("test")
for w in ["temporary", "test", "preparation"]: c("stamp", wt(t, w), .5)
m = ix("munkar", 1)
for w in ["Who is your Lord", "What is your religion", "And who is this man"]: c("pop", wt(m, w), .5)
c("clock", LN[ix("hour")]["start"], .4, dur=5.0)
tr = ix("trumpet"); c("boom", LN[tr]["start"] + .2, .8)
t1 = ix("trumpet1"); c("boom", LN[t1]["start"], 1.0); c("impact", LN[t1]["start"] + .1, .8)
for w in ["die", "landmarks", "Mountains"]: c("stamp", wt(t1, w), .5)
co = ix("cosmos"); c("riser", wt(co, "sun") - .5, .4, dur=3.0); c("drop", wt(co, "stars"), .4)
c("riser", LN[ix("void")]["start"], .4, dur=3.0); c("impact", LN[ix("void")]["start"] + 3.2, .6)
t2 = ix("trumpet2"); c("boom", LN[t2]["start"] + .1, .9); c("shimmer", wt(t2, "raised"), .6)
for w in ["humans", "original"]: c("stamp", wt(t2, w), .5)
c("impact", wt(ix("phases"), "third"), .5)
c("drop", wt(ix("arafat"), "Arafat"), .5)
a = ix("atom"); c("tick", wt(a, "slightest good"), .6); c("tick", wt(a, "slightest bad"), .6)
r = ix("records"); c("slide", wt(r, "righteous"), .5); c("slide", wt(r, "sinners"), .5)
j = ix("justice")
for w in ["refuse", "No injustice", "hands"]: c("stamp", wt(j, w), .6)
s1 = ix("siraat", 1); c("whoosh", wt(s1, "lightning"), .6); c("drop", wt(s1, "slip"), .5)
c("impact", LN[ix("ph", 1)]["start"], .5)
pp = [l["i"] for l in LN if l["scene"] == "pp"]
for k in range(4): c("slide", LN[pp[0]]["start"] - .4 + k * .25, .4)
for k in range(4): c("tick", LN[pp[4]]["start"] + k * .25, .5)
c("stamp", LN[ix("end")]["start"] + .2, .7)
json.dump(dict(duration=D["duration"] + 1, cues=sorted(cues, key=lambda q: q["t"]), room_tone=[[0, D["duration"]]]), open("sfx_cues.json", "w"), indent=1)
print(len(cues), "cues")
