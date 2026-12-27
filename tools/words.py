"""Brings the words over from the cartridge's own files, in the folder beside this one.

    python3 tools/words.py      writes src/core/words.json and tests/cases.json
"""
import json, os, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "hexon-2600", "tools"))
import web_data

# the names as they are written in Chinese, in the book's order
HANZI = """乾 坤 屯 蒙 需 訟 師 比 小畜 履 泰 否 同人 大有 謙 豫 隨 蠱 臨 觀 噬嗑 賁 剝 復 无妄 大畜 頤 大過 坎 離 咸 恆
遯 大壯 晉 明夷 家人 睽 蹇 解 損 益 夬 姤 萃 升 困 井 革 鼎 震 艮 漸 歸妹 豐 旅 巽 兌 渙 節 中孚 小過 既濟 未濟""".split()
assert len(HANZI) == 64
d = web_data.data()
bits = lambda half: "".join(str(int(half) >> i & 1) for i in range(3))      # the lowest line first
figures = []
for n in range(64):
    lower, upper = d["halves"][n]
    figures.append({"number": n + 1, "name": d["names"][n], "chinese": d["chinese"][n], "hanzi": HANZI[n], "lines": bits(lower) + bits(upper),
                    "above": d["half"][int(upper)], "below": d["half"][int(lower)],
                    "says": {v["name"]: {"now": v["says"][n][0], "next": v["says"][n][1], "lines": v["says"][n][2:]} for v in d["voices"]}})
json.dump({"figures": figures}, open(os.path.join(HERE, "src/core/words.json"), "w"), ensure_ascii=False, indent=1)
json.dump(web_data.cases(600), open(os.path.join(HERE, "tests/cases.json"), "w"))
print(len(figures), "figures")
