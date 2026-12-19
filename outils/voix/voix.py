"""Voix du prof, avec Pocket TTS (Kyutai) : gratuit, sans clé, sur le processeur.

  npm run voix:essai                          quelques voix à comparer dans le navigateur
  npm run voix:francais                       lecteurs français, hommes et femmes (demande un compte Hugging Face gratuit)
  npm run voix:enregistrer                     enregistre toutes les phrases dans public/voix/
       --modeles                              seulement les trois leçons écrites à la main (le plus urgent)
       --anglais                              la version anglaise (alba et george)
  npm run voix                                serveur local : le prof peut dire n'importe quelle phrase

Une voix est un nom de la liste VOIX, ou un fichier .wav (voir README).
L'enregistrement peut être coupé et relancé : il reprend où il en était.
"""
import argparse
import html
import io
import json
import os
import re
import subprocess
import sys
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import numpy as np
import soundfile as sf
from num2words import num2words

RACINE = Path(__file__).resolve().parents[2]
SORTIE = RACINE / "public" / "voix"
PORT = 5174
ETATS = Path(os.environ.get("ETATS", RACINE / "voix-serveur" / "etats"))
ETATS_PRETS = "ETATS" in os.environ
# Estelle est la seule voix d'origine française. Les autres peuvent garder un léger accent.
VOIX = {"estelle": "f", "marius": "m", "jean": "m", "javert": "m", "giovanni": "m", "rafael": "m", "charles": "m", "lola": "f", "cosette": "f", "fantine": "f"}
ESSAI = ["estelle", "marius", "jean", "javert", "giovanni", "rafael", "lola"]
# Les deux voix de l'application, choisies par l'utilisateur : profs femmes, profs hommes.
RETENUES = ["estelle", "victor"]
# La version anglaise : voix d'origine anglaise livrées avec le modèle. À écouter avec npm run voix:essai -- --anglais
RETENUES_EN = ["alba", "george"]
VOIX_EN = {"alba": "f", "anna": "f", "eve": "f", "jane": "f", "mary": "f", "vera": "f", "caro_davy": "f", "george": "m", "charles": "m", "michael": "m", "paul": "m", "stuart_bell": "m", "peter_yearsley": "m"}
ESSAI_EN = ["alba", "anna", "eve", "jane", "george", "charles", "michael", "stuart_bell"]
PHRASE_ESSAI_EN = ("Hi! Just one question today: how far from the wall will the ball hit the ground?", "Watch its path. It rises a little, then it comes back down. This curve is called a parabola.")
# Lecteurs français publiés par Kyutai (kyutai/tts-voices) : enregistrements de Kyutai (CC0) et CML-TTS (CC BY 4.0).
LISTE = Path(__file__).with_name("voix-francaises.json")
PRENOMS = {"m": "hugo louis victor adrien simon gabriel jules antoine marc nicolas bastien remi theo martin olivier".split(),
           "f": "claire alice juliette manon louise camille ines sarah emma zoe lucie jeanne margot elise nina".split()}
PHRASE_ESSAI = ("Salut ! Aujourd'hui, une seule question : à quelle distance du mur le ballon va-t-il toucher le sol ?",
                "Regarde sa trajectoire. Il monte un peu, puis il redescend. Cette courbe s'appelle une parabole.")

# ---- Le texte, écrit comme il se prononce ------------------------------------
LETTRES = dict(b="bé", c="cé", d="dé", f="effe", g="gé", h="ache", j="ji", k="ka", l="elle", m="emme", n="enne", p="pé", q="ku", r="erre", s="esse", t="té", v="vé", w="double vé", x="ixe", z="zède")
PRODUITS = {"ac", "bc", "nr", "nx", "xx", "yy", "xy", "uv", "ax", "ay", "bx", "by", "cx", "mg", "mx", "kx", "rt", "ab", "at", "bt", "ct", "cz", "zz", "np", "kt"}
UNITES = {"m": "mètres", "cm": "centimètres", "km": "kilomètres", "g": "grammes", "kg": "kilogrammes", "L": "litres", "s": "secondes", "h": "heures", "W": "watts", "kWh": "kilowattheures", "V": "volts", "A": "ampères", "Hz": "hertz", "kHz": "kilohertz", "J": "joules", "N": "newtons"}


def nombre(m):
    entier, _, decimales = m.group(0).partition(",")
    dit = num2words(int(entier), lang="fr")
    if decimales:
        zeros = len(decimales) - len(decimales.lstrip("0"))
        reste = decimales.lstrip("0")
        dit += " virgule " + " ".join(["zéro"] * zeros + ([num2words(int(reste), lang="fr")] if reste else []))
    return dit


def prononcer_en(t):
    """Le même travail pour l'anglais."""
    t = t.replace("’", "'").replace("\u202f", " ").replace("\u00a0", " ")
    t = re.sub(r"(?<=\d),(?=\d{3}\b)", "", t)
    t = re.sub(r"(?<![\d,.])(\d{4})-(\d{4})\b", r"\1 to \2", t)
    t = re.sub(r"(?<![\d,.])1[01]*1[01]*(?![\d,])(?= (in base|equals 8))|(?<![\d,.])1010(?![\d,])", lambda m: " ".join(m.group(0)), t)
    t = re.sub(r"\b(\d{1,2})(st|nd|rd|th)\b", lambda m: num2words(int(m.group(1)), to="ordinal"), t)
    t = re.sub(r"\b(\d{1,2})(?= (January|February|March|April|May|June|July|August|September|October|November|December)\b)", lambda m: "the " + num2words(int(m.group(1)), to="ordinal") + " of", t)
    unites = {"m": "metres", "cm": "centimetres", "km": "kilometres", "g": "grams", "kg": "kilograms", "L": "litres", "s": "seconds", "h": "hours", "W": "watts", "kWh": "kilowatt hours", "V": "volts", "A": "amps", "Hz": "hertz", "kHz": "kilohertz", "J": "joules", "N": "newtons", "mF": "millifarads"}
    t = re.sub(r"(?<=\d )(" + "|".join(sorted(unites, key=len, reverse=True)) + r")\b(?! ?(\d|equals|\(|'))", lambda m: unites[m.group(1)], t)
    t = re.sub(r"\b1 (" + "|".join(u[:-1] for u in unites.values() if u.endswith("s")) + r"|degree|euro|bar)s\b", r"1 \1", t)
    t = t.replace(" plus by", " plus b y").replace(" plus at", " plus a t")
    t = re.sub(r"\b([uvfgxy])'([uvegxy])\b", r"\1 prime \2", t).replace("+", " plus ").replace("==", " equals ")
    t = re.sub(r"…(?=\s+\S)", ",", t)
    t = re.sub(r"\b([A-Z])_([A-Z])\(", r"\1 given \2 (", t)
    t = re.sub(r"\b([a-zA-Z]|[a-zA-Z] prime|exp|cos|sin|ln|tan) ?\(", r"\1 of (", t)
    t = re.sub(r"(?<=\d)(?=[^\W\d_])", " ", t)
    t = re.sub(r"(?<=[A-Za-z])(?=\d)", " ", t)
    t = re.sub(r"\b([a-z]{2,3})\b(?!')", lambda m: " ".join(m.group(1)) if m.group(1) in PRODUITS - {"at", "by"} else m.group(0), t)
    # Années : nineteen fourteen, et non one thousand nine hundred fourteen.
    t = re.sub(r"(?<![\d.])(1[0-9]\d\d|20[0-4]\d)(?![\d.]?\d)(?! ?(ohms|watts|joules|grams|nautical|seconds|kilowatt|times|over|plus|minus|bytes))", lambda m: num2words(int(m.group(1)), to="year"), t)
    t = re.sub(r"\d+(\.\d+)?", lambda m: num2words(float(m.group(0)) if "." in m.group(0) else int(m.group(0))), t)
    for a, b in (("exp", "exponential"), ("cos", "cosine"), ("sin", "sine"), ("ln", "natural log"), ("km", "kilometres")):
        t = re.sub(rf"\b{a}\b", b, t)
    t = re.sub(r"\ba\b(?=(,| and b\b| and c\b| is (minus|one|two|not|negative|positive)\b| equals| times| x\b| squared| plus| minus| over| sine| cosine))", "A", t)  # la lettre, pas l'article
    t = re.sub(r"[()\[\]]", " ", t).replace("…", ".").replace("/", " over ").replace("_", " ")
    t = re.sub(r"\s+([.,;:!?])", r"\1", re.sub(r"\s+", " ", t)).strip(" ,;:")
    return t if t[-1:] in ".!?" else t + "."


def prononcer(t):
    t = t.replace("’", "'").replace("\u202f", " ").replace("\u00a0", " ")
    t = re.sub(r"\b1er\b", "premier", t)
    t = re.sub(r"\b1re\b", "première", t)
    t = re.sub(r"(?<=\d) (?=\d{3}(?!\d))", "", t)  # 150 000
    t = re.sub(r"(?<![\d,.])(\d{4})-(\d{4})\b", r"\1 à \2", t)  # 1789-1799
    t = re.sub(r"(?<=\d)\.(?=\d)", ",", t)  # 0.1 en Python
    t = re.sub(r"(?<![\d,])1[01]*1[01]*(?![\d,])", lambda m: " ".join(m.group(0)) if len(m.group(0)) > 3 else m.group(0), t)  # 1101 en binaire
    t = re.sub(r"(?<=\d )(" + "|".join(sorted(UNITES, key=len, reverse=True)) + r")\b(?! ?(\d|égale|\(|'))", lambda m: UNITES[m.group(1)], t)
    t = re.sub(r"\b([uvfgxy])'([uvegxy])\b", r"\1 prime \2", t)
    t = t.replace("+", " plus ").replace("==", " est égal à ")
    t = re.sub(r"…(?=\s+\S)", ",", t)
    t = re.sub(r"\bF\b(?![.'-])", "grand f", t)
    t = re.sub(r"\b([A-Z])_([A-Z])\(", r"\1 sachant \2 (", t)
    t = re.sub(r"\b([a-zA-Z]|[a-zA-Z] prime|exp|cos|sin|ln|tan|sachant [A-Z]) ?\(", r"\1 de (", t)
    t = re.sub(r"(?<=\d)(?=[^\W\d_])", " ", t)
    t = re.sub(r"(?<=[A-Za-z])(?=\d)", " ", t)
    t = re.sub(r"\b([a-z]{2,3})\b(?!')", lambda m: " ".join(m.group(1)).replace("y", "i grec") if m.group(1) in PRODUITS else m.group(0), t)
    t = re.sub(r"\d+(,\d+)?", nombre, t)
    t = re.sub(r"\bexp\b", "exponentielle", t)
    t = re.sub(r"\bcos\b", "cosinus", t)
    t = re.sub(r"\bsin\b", "sinus", t)
    t = re.sub(r"\bln\b", "logarithme", t)
    t = re.sub(r"\bun (euro|degré|" + "|".join(u[:-1] for u in UNITES.values() if u.endswith("s")) + r")s\b", r"un \1", t)
    t = re.sub(r"\bpuissance moins(?= (égale|sur|plus|donne|F)\b|[.,;]|$)", "moins", t)
    # « y » et « a » sont aussi des mots : on ne change que les lettres qui n'en sont pas.
    t = re.sub(r"(?<!-)\b([b-df-hj-npq-tv-xz])\b(?!['-])", lambda m: LETTRES[m.group(1)], t)
    t = re.sub(r"\b([B-DF-HJ-NPQ-TV-XZ])\b(?!['.-])", lambda m: LETTRES[m.group(1).lower()], t)
    t = re.sub(r"\by(?= (égale|prime|au carré|plus|moins|vaut|sont\.))", "i grec", t)
    t = re.sub(r"[()\[\]]", " ", t).replace("…", ".").replace("/", " sur ").replace("_", " ")
    t = re.sub(r"\s+([.,])", r"\1", re.sub(r"\s+", " ", t)).strip(" ,;:")
    t = re.sub(r"\s*[,;:]?\s*([.!?])(\s*[.])*$", r" \1" if t.endswith(("!", "?")) else r"\1", t)
    return t if t[-1:] in ".!?" else t + "."


# ---- Le moteur -----------------------------------------------------------------
class Moteur:
    def __init__(self, langue="fr"):
        from pocket_tts import TTSModel

        self.langue = langue
        print(f"Chargement du modèle {'anglais' if langue == 'en' else 'français'} (téléchargé la première fois)…", flush=True)
        self.modele = TTSModel.load_model(language="english" if langue == "en" else os.environ.get("MODELE", "french_24l"))
        self.etats = {}
        self.verrou = threading.Lock()

    def dire(self, voix, texte):
        """Son mono, rogné et au bon volume. Recommence si la durée est absurde (mot sauté ou répété)."""
        with self.verrou:
            if voix not in self.etats:
                pret = ETATS / f"{noms_par_source().get(voix, voix)}.safetensors"
                self.etats[voix] = self.modele.get_state_for_audio_prompt(str(pret) if ETATS_PRETS and pret.exists() else voix)
            texte = (prononcer_en if self.langue == "en" else prononcer)(texte)
            hz = self.modele.sample_rate
            attendu = len(texte) / 15
            mieux = None
            for _ in range(3):
                son = rogner(self.modele.generate_audio(self.etats[voix], texte).numpy().astype(np.float32).reshape(-1), hz)
                duree = len(son) / hz
                ecart = abs(np.log(max(duree, 0.05) / (attendu + 0.3)))
                if mieux is None or ecart < mieux[0]:
                    mieux = (ecart, son)
                if ecart < 0.6:
                    break
            return mieux[1], hz


def rogner(son, hz):
    fort = np.flatnonzero(np.abs(son) > 0.01)
    if not len(fort):
        return son
    son = son[max(0, fort[0] - int(0.04 * hz)):fort[-1] + int(0.18 * hz)]
    return son * min(4.0, 0.89 / max(1e-4, float(np.abs(son).max())))


def mp3(son, hz):
    b = io.BytesIO()
    sf.write(b, son, hz, format="MP3", bitrate_mode="VARIABLE", compression_level=0.6)
    return b.getvalue()


def charger_liste():
    return json.loads(LISTE.read_text("utf8")) if LISTE.exists() else {}


def noms_par_source():
    return {v["source"]: n for n, v in charger_liste().items()}


def exporter(args):
    """Prépare les voix pour le serveur en ligne : il n'a alors besoin ni de jeton ni des enregistrements."""
    from pocket_tts import export_model_state

    moteur = Moteur()
    ETATS.mkdir(parents=True, exist_ok=True)
    for v in args.voix or RETENUES:
        d, source = identite(v)
        export_model_state(moteur.modele.get_state_for_audio_prompt(source), ETATS / f"{d}.safetensors")
        print(f"{d} : prête pour le serveur", flush=True)


def hauteur(son, hz):
    """Hauteur médiane de la voix en hertz, et niveau du bruit de fond par rapport à la voix."""
    n = int(0.04 * hz)
    trames = son[:len(son) // n * n].reshape(-1, n)
    force = np.sqrt((trames ** 2).mean(1))
    hauteurs = []
    for t in trames[force > np.percentile(force, 60)]:
        t = t - t.mean()
        c = np.correlate(t, t, "full")[n - 1:]
        a, b = int(hz / 350), int(hz / 70)
        k = a + int(np.argmax(c[a:b]))
        if c[k] > 0.5 * c[0]:
            hauteurs.append(hz / k)
    return (float(np.median(hauteurs)) if hauteurs else 0.0), float(np.percentile(force, 10) / max(1e-6, np.percentile(force, 90)))


ACCES = """
Pour utiliser ces lecteurs, il faut un accès gratuit, accordé tout de suite :
  1. Crée un compte sur https://huggingface.co et ouvre https://huggingface.co/kyutai/pocket-tts
  2. Lis les conditions et accepte-les si tu es d'accord.
  3. Lance :  .venv-voix/bin/hf auth login   et suis les indications (connexion par le navigateur).
     Ne colle jamais un jeton dans un chat.
Puis relance la même commande."""


def francais(args):
    from huggingface_hub import HfApi, hf_hub_download

    moteur = Moteur()
    if not moteur.modele.has_voice_cloning:
        sys.exit(ACCES)
    depot = "kyutai/tts-voices"
    fichiers = HfApi().list_repo_files(depot)
    son = re.compile(r"\.(wav|mp3|flac)$")
    propres = [f for f in fichiers if f.startswith("cml-tts/fr/") and "enhanced" in f and son.search(f)]
    # Les autres fichiers de ce dossier sont des enregistrements de Kyutai, en CC0.
    maison = [f for f in fichiers if f.startswith("unmute-prod-website/") and son.search(f) and not re.search(r"degaulle|ex04|p329|developpeuse-3", f)]
    vues = {"m": [], "f": []}
    for f in maison + propres:
        x, hz = sf.read(hf_hub_download(depot, f), dtype="float32", always_2d=True)
        h, bruit = hauteur(x.mean(1), hz)
        if h:
            vues["m" if h < 160 else "f"].append((f not in maison, bruit, f))
    liste = {}
    for g, l in vues.items():
        for (_, _, f), nom in zip(sorted(l), PRENOMS[g]):
            liste[nom] = {"genre": g, "source": f"hf://{depot}/{f}"}
    LISTE.write_text(json.dumps(liste, ensure_ascii=False, indent=1), "utf8")
    garder = [n for g in "mf" for n in [n for n, v in liste.items() if v["genre"] == g][:None if args.toutes else 7]]
    args.voix = args.voix or ["estelle", *garder]
    essai(args, moteur)


# ---- Les commandes ----------------------------------------------------------------
def identite(voix):
    """Un nom de la liste, ou un enregistrement .wav : (nom de dossier, source pour le moteur)."""
    if voix.lower().endswith((".wav", ".mp3", ".flac")):
        chemin = Path(voix).expanduser().resolve()
        if not chemin.exists():
            sys.exit(f"Fichier introuvable : {chemin}")
        return re.sub(r"[^a-z0-9-]+", "-", chemin.stem.lower()).strip("-"), str(chemin)
    liste = charger_liste()
    voix = voix.lower()
    if voix in liste:
        return voix, liste[voix]["source"]
    if voix not in VOIX and voix not in VOIX_EN:
        sys.exit(f"Voix inconnue : {voix}. Choix : {', '.join([*VOIX, *liste, *VOIX_EN])}")
    return voix, voix


def langue_de(nom):
    return "en" if nom in VOIX_EN and nom not in charger_liste() else "fr"


def genre_de(nom):
    return VOIX.get(nom) or VOIX_EN.get(nom) or charger_liste().get(nom, {}).get("genre")


def ecrire_index(genre):
    anciens = {}
    if (SORTIE / "index.json").exists():
        anciens = {v["id"]: v for v in json.loads((SORTIE / "index.json").read_text("utf8"))["voix"]}
    liste = []
    for d in sorted(p for p in SORTIE.iterdir() if p.is_dir()):
        cles = sorted(f.stem for f in d.glob("*.mp3"))
        if cles and (d.name in RETENUES + RETENUES_EN or genre):
            g = genre_de(d.name) or genre or anciens.get(d.name, {}).get("genre", "f")
            liste.append({"id": d.name, "nom": d.name.replace("-", " ").replace("_", " ").title(), "genre": g, "langue": langue_de(d.name), "phrases": cles})
    tmp = SORTIE / f"index.{os.getpid()}.tmp"
    tmp.write_text(json.dumps({"voix": liste}, ensure_ascii=False), "utf8")
    os.replace(tmp, SORTIE / "index.json")


def parts_par_voix(nb):
    """Le modèle n'utilise qu'un cœur : on partage le travail si le PC a assez de cœurs et de mémoire libre."""
    try:
        libre = int(re.search(r"MemAvailable:\s+(\d+)", Path("/proc/meminfo").read_text()).group(1)) / 1e6
    except (OSError, AttributeError):
        return 1
    return 2 if libre > 2.2 * nb * 2 and (os.cpu_count() or 1) >= 4 * nb else 1


def enregistrer(args):
    choix = args.voix or (RETENUES_EN if args.anglais else RETENUES)
    voix = [identite(v) for v in choix]
    if {langue_de(d) for d, _ in voix} != {"en" if args.anglais else "fr"}:
        sys.exit("Voix anglaises avec --anglais, voix françaises sans.")
    suite = ["--anglais"] if args.anglais else []
    if not args.suite:
        subprocess.run(["node", "outils/phrases.js", *suite], cwd=RACINE, check=True)
    parts = 1 if args.suite or args.limite else parts_par_voix(len(voix))
    if len(voix) * parts > 1:
        SORTIE.mkdir(parents=True, exist_ok=True)
        options = [o for o, v in (("--modeles", args.modeles), ("--anglais", args.anglais)) if v] + (["--limite", str(args.limite)] if args.limite else []) + (["--genre", args.genre] if args.genre else [])
        enfants = [subprocess.Popen([sys.executable, __file__, "enregistrer", v, "--suite", "--part", f"{k}/{parts}", *options], cwd=RACINE) for v in choix for k in range(parts)]
        print(f"{len(enfants)} enregistrements en parallèle. Ctrl+C pour arrêter, la même commande reprend.", flush=True)
        try:
            codes = [e.wait() for e in enfants]
        except KeyboardInterrupt:
            codes = [e.wait() for e in enfants]
        if any(codes):
            sys.exit("Une des voix s'est arrêtée : voir le message au-dessus, puis relance la même commande.")
        ecrire_index(args.genre)
        print("\nTerminé. Recharge l'application.")
        return
    phrases = json.loads((RACINE / ".tmp" / ("phrases.en.json" if args.anglais else "phrases.json")).read_text("utf8"))
    if args.modeles:
        phrases = [p for p in phrases if p["groupe"] == "modeles"]
    if args.limite:
        phrases = phrases[:args.limite]
    if args.part:
        k, n = map(int, args.part.split("/"))
        phrases = phrases[k::n]
    # D'abord les leçons modèles pour toutes les voix, puis le reste.
    reste = [(d, s, p) for groupe in (True, False) for d, s in voix for p in phrases if (p["groupe"] == "modeles") == groupe and not (SORTIE / d / f"{p['cle']}.mp3").exists()]
    for d, _ in voix:
        (SORTIE / d).mkdir(parents=True, exist_ok=True)
    moteur = Moteur("en" if args.anglais else "fr") if reste else None
    debut = time.time()
    fait = 0
    rates = 0
    try:
        for i, (d, source, p) in enumerate(reste):
            f = SORTIE / d / f"{p['cle']}.mp3"
            try:
                son = mp3(*moteur.dire(source, p["texte"]))
            except (RuntimeError, ValueError) as e:
                rates += 1
                print(f"\nRaté : {p['texte'][:70]} ({str(e)[:200]})", flush=True)
                if i == 0:
                    sys.exit("La première phrase a échoué : voir le message ci-dessus.")
                continue
            f.with_suffix(".tmp").write_bytes(son)
            os.replace(f.with_suffix(".tmp"), f)
            fait += len(p["texte"])
            if i % 10 == 9 or i == len(reste) - 1:
                ecrire_index(args.genre)
                a_faire = sum(len(x[2]["texte"]) for x in reste[i + 1:])
                print(f"{d} : {i + 1}/{len(reste)} phrases, encore {a_faire / max(1, fait) * (time.time() - debut) / 60:.0f} min environ", flush=True)
    except KeyboardInterrupt:
        print("\nArrêté. Relance la même commande pour continuer.")
    ecrire_index(args.genre)
    noms = ", ".join(d for d, _ in voix)
    taille = sum(f.stat().st_size for f in SORTIE.rglob("*.mp3")) / 1e6
    print(f"\n{noms} : prêt dans public/voix/ ({taille:.0f} Mo){f', {rates} phrase(s) ratée(s) : relance pour réessayer' if rates else ''}. Recharge l'application.")


def essai(args, moteur=None):
    dossier = RACINE / ".tmp" / "essai-voix"
    dossier.mkdir(parents=True, exist_ok=True)
    moteur = moteur or Moteur("en" if args.anglais else "fr")
    lignes = {"f": [], "m": []}
    for v in args.voix or (ESSAI_EN if args.anglais else ESSAI):
        d, source = identite(v)
        t = time.time()
        try:
            sons = [moteur.dire(source, x) for x in (PHRASE_ESSAI_EN if args.anglais else PHRASE_ESSAI)]
        except (RuntimeError, ValueError) as e:
            print(f"{d} : raté ({str(e)[:300]})")
            continue
        hz = sons[0][1]
        son = np.concatenate([sons[0][0], np.zeros(int(0.35 * hz), np.float32), sons[1][0]])
        (dossier / f"{d}.mp3").write_bytes(mp3(son, hz))
        print(f"{d} : {len(son) / hz:.0f} s de parole en {time.time() - t:.0f} s", flush=True)
        lignes[genre_de(d) or args.genre or "f"].append(f"<h3>{html.escape(d)}</h3><audio controls src='{html.escape(d)}.mp3'></audio>")
    page = dossier / "index.html"
    page.write_text("<!doctype html><meta charset=utf-8><title>Voix du prof</title><body style='font:18px sans-serif;max-width:30em;margin:2em auto'><h1>Choisis la voix du prof</h1>" + "".join(f"<h2>{t}</h2>" + "".join(lignes[g]) for g, t in (("m", "Hommes"), ("f", "Femmes")) if lignes[g]) + "<p>Ensuite : npm run voix:enregistrer -- <i>nom</i> <i>nom</i></p>", "utf8")
    print(f"Écoute ici : {page}")
    webbrowser.open(page.as_uri())


def servir(args):
    voix = dict(identite(v) for v in args.voix or RETENUES + RETENUES_EN)
    moteurs = {l: Moteur(l) for l in sorted({langue_de(d) for d in voix}, reverse=True)}
    cache = {}

    class Reponse(BaseHTTPRequestHandler):
        def envoyer(self, code, type_, corps):
            self.send_response(code)
            origine = self.headers.get("Origin", "")
            if "HOTE" in os.environ:  # serveur public : lecture seule, aucune donnée privée
                self.send_header("Access-Control-Allow-Origin", "*")
            elif re.fullmatch(r"http://(localhost|127\.0\.0\.1)(:\d+)?", origine):
                self.send_header("Access-Control-Allow-Origin", origine)
            self.send_header("Content-Type", type_)
            self.send_header("Content-Length", str(len(corps)))
            self.end_headers()
            self.wfile.write(corps)

        def do_GET(self):
            u = urlparse(self.path)
            q = {k: v[0] for k, v in parse_qs(u.query).items()}
            try:
                if u.path == "/voix":
                    return self.envoyer(200, "application/json", json.dumps({"voix": [{"id": d, "nom": d.replace("-", " ").replace("_", " ").title(), "genre": genre_de(d) or args.genre or "f", "langue": langue_de(d)} for d in voix]}).encode())
                texte = q.get("texte", "").strip()[:600]
                if u.path != "/dire" or q.get("voix") not in voix or not texte:
                    return self.envoyer(404, "text/plain", b"")
                cle = (q["voix"], texte)
                if cle not in cache:
                    if len(cache) > 400:
                        cache.clear()
                    cache[cle] = mp3(*moteurs[langue_de(q["voix"])].dire(voix[q["voix"]], texte))
                return self.envoyer(200, "audio/mpeg", cache[cle])
            except (BrokenPipeError, ConnectionResetError):
                return None
            except (RuntimeError, ValueError) as e:
                print("Raté :", e)
                return self.envoyer(500, "text/plain", b"")

        def log_message(self, *a):
            pass

    print(f"Voix prêtes ({', '.join(voix)}). Laisse cette fenêtre ouverte et recharge http://localhost:5173")
    try:
        ThreadingHTTPServer((os.environ.get("HOTE", "127.0.0.1"), args.port), Reponse).serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("commande", choices=["essai", "francais", "enregistrer", "servir", "exporter", "index"])
    a.add_argument("voix", nargs="*")
    a.add_argument("--modeles", action="store_true")
    a.add_argument("--anglais", action="store_true", help="la version anglaise")
    a.add_argument("--toutes", action="store_true", help="avec francais : essaie tous les lecteurs")
    a.add_argument("--genre", choices=["f", "m"], help="pour une voix venant d'un fichier")
    a.add_argument("--limite", type=int, help=argparse.SUPPRESS)
    a.add_argument("--part", help=argparse.SUPPRESS)
    a.add_argument("--suite", action="store_true", help=argparse.SUPPRESS)
    a.add_argument("--port", type=int, default=PORT, help=argparse.SUPPRESS)
    args = a.parse_args()
    {"essai": essai, "francais": francais, "enregistrer": enregistrer, "servir": servir, "exporter": exporter, "index": lambda a: SORTIE.is_dir() and ecrire_index(a.genre)}[args.commande](args)
