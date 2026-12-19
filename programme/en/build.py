"""Construit public/programme.en.json : même ordre que programme.json, avec la clé française pour garder les progrès d'une langue à l'autre."""
import json
from pathlib import Path

ici = Path(__file__).parent
pub = ici.parents[1] / "public"
fr = json.loads((pub / "programme.json").read_text("utf8"))
en = [l.split("|") for f in ("1.txt", "2.txt") for l in (ici / f).read_text("utf8").splitlines() if l]
assert len(fr) == len(en), (len(fr), len(en))
out = []
for a, b in zip(fr, en):
    assert len(b) == 6 and len(set(b[3:])) == 3, b
    out.append(dict(m=a["m"], n=a["n"], t=b[0], c=b[1], q=b[2], r=b[3:], o=a["o"], k="/".join([a["m"], a["n"], a["t"]])))
assert len({(x["m"], x["n"], x["t"]) for x in out}) == len(out)
(pub / "programme.en.json").write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in out) + "\n]", "utf8")
print(len(out), "chapters")
