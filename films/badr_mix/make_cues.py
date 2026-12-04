"""Word timings from the badr60 narration -> cues.json (absolute seconds) for the mixed-style pages."""
import json, sys, pathlib
sys.path.insert(0, "/home/user/claude-code/.claude/skills/cinematic-film/scripts")
from engine import Doc
d = Doc(pathlib.Path(__file__).resolve().parent.parent / "badr60")
words = {"seventeenth": (1, "seventeenth"), "Ramadan": (1, "Ramadan"), "Hijra": (1, "Hijra"),
         "three": (2, "Three"), "march": (2, "march"), "two": (2, "two"), "seventy": (2, "seventy"),
         "caravan": (3, "caravan"), "Syria": (3, "Syria"), "coast": (4, "coast"), "army": (4, "army"),
         "thousand": (5, "thousand"), "hundred": (5, "hundred"),
         "Badr": (6, "Badr"), "water": (6, "water"),
         "night": (7, "night"), "rain": (7, "rain"), "firmed": (7, "firmed"),
         "single": (8, "single"), "met": (8, "met"), "broke": (9, "broke"), "fled": (9, "fled"),
         "fourteen": (10, "Fourteen"), "seventy1": (10, "Seventy"), "Abu": (10, "Abu"), "seventy2": (10, "seventy", 1),
         "Yawm": (11, "Yawm"), "Furqan": (11, "Furqan"), "Criterion": (11, "Criterion"), "truth": (11, "truth")}
out = {"duration": d.duration, "L": {i: d.L(i) for i in range(1, 12)}, "E": {i: d.E(i) for i in range(1, 12)},
       "W": {k: d.W(*v) for k, v in words.items()}}
cut = lambda i: round(d.L(i) - 0.3, 3)
out["chapters"] = [["d", "open", 0, cut(2)], ["b", "march", cut(2), cut(3)], ["d", "map", cut(3), cut(5)],
                   ["c", "thousand", cut(5), cut(6)], ["a", "wells", cut(6), cut(7)], ["b", "night", cut(7), cut(8)],
                   ["a", "battle", cut(8), cut(10)], ["c", "toll", cut(10), cut(11)], ["d", "close", cut(11), round(d.duration, 3)]]
pathlib.Path(__file__).with_name("cues.json").write_text(json.dumps(out, indent=1))
for c in out["chapters"]: print(c)
