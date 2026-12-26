"""Brings the words over from the cartridge's own files, in the folder beside this one.

    python3 tools/words.py      writes src/core/words.json and tests/cases.json
"""
import json, os, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "hexon-2600", "tools"))
import web_data

d = web_data.data()
bits = lambda half: "".join(str(int(half) >> i & 1) for i in range(3))      # the lowest line first
figures = []
for n in range(64):
    lower, upper = d["halves"][n]
    figures.append({"number": n + 1, "name": d["names"][n], "chinese": d["chinese"][n], "lines": bits(lower) + bits(upper),
                    "above": d["half"][int(upper)], "below": d["half"][int(lower)],
                    "says": {v["name"]: {"now": v["says"][n][0], "next": v["says"][n][1], "lines": v["says"][n][2:]} for v in d["voices"]}})
json.dump({"figures": figures}, open(os.path.join(HERE, "src/core/words.json"), "w"), ensure_ascii=False, indent=1)
json.dump(web_data.cases(600), open(os.path.join(HERE, "tests/cases.json"), "w"))
print(len(figures), "figures")
