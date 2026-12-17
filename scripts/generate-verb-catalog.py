"""Build the drill catalog from OpenJLPT vocab JSON and English JMdict JSON."""
import argparse
import json
import re
from collections import defaultdict
from pathlib import Path

LEVELS = ("n5", "n4", "n3", "n2", "n1")
GODAN = {"v5" + ending for ending in ("u", "k", "g", "s", "t", "n", "b", "m", "r")}
PATTERNS = {
    "v5k-s": ("godan", "iku"),
    "v5u-s": ("godan", "u-onbin"),
    "v5aru": ("godan", "honorific"),
    "v1-s": ("ichidan", "kureru"),
    "vk": ("irregular", "kuru"),
    "vs": ("irregular", "suru"),
}
KANA = re.compile(r"[ぁ-ゖー]+")
OBSOLETE = {"arch", "obs", "obsc", "rare"}


def hiragana(text):
    return "".join(chr(ord(char) - 96) if "ァ" <= char <= "ヶ" else char for char in text)


def applies(rule, text):
    return "*" in rule or text in rule


def forms(entry, *, common_only=False):
    for kana in entry["kana"]:
        if OBSOLETE.intersection(kana["tags"]):
            continue
        written = [item for item in entry["kanji"]
                   if applies(kana["appliesToKanji"], item["text"])
                   and not OBSOLETE.intersection(item["tags"])]
        if not common_only:
            yield kana["text"], kana["text"]
        elif kana["common"] and not any(item["common"] for item in written):
            yield kana["text"], kana["text"]
        for item in written:
            if not common_only or item["common"]:
                yield item["text"], kana["text"]


def candidates(entry, written, reading):
    grouped = defaultdict(list)
    for sense in entry["sense"]:
        if (OBSOLETE.intersection(sense["misc"])
                or not applies(sense["appliesToKana"], reading)
                or not applies(sense["appliesToKanji"], written)):
            continue
        tags = set(sense["partOfSpeech"])
        if "vs" in tags and "n" not in tags and not reading.endswith("する"):
            tags.remove("vs")
        for tag in sorted(tags & (GODAN | PATTERNS.keys() | {"v1", "vs-i"})):
            if tag == "vs-i" and written not in {"する", "為る"}:
                continue
            pattern = PATTERNS.get(tag)
            if pattern is None:
                pattern = ("irregular", "suru") if tag == "vs-i" else (
                    "ichidan" if tag == "v1" else "godan", None)
            grouped[pattern].append(sense)

    for (kind, pattern), senses in grouped.items():
        dictionary = written
        kana = hiragana(reading)
        if pattern == "suru" and not kana.endswith("する"):
            dictionary += "する"
            kana += "する"
        if pattern == "suru" and not dictionary.endswith("する"):
            if dictionary == "為る":
                dictionary = "する"
            else:
                continue
        if pattern == "kuru" and not dictionary.endswith(("来る", "くる")):
            continue
        if not KANA.fullmatch(kana) or hiragana(dictionary[-1]) != kana[-1]:
            continue
        if kind == "godan" and kana[-1] not in "うくぐすつぬぶむる":
            continue
        if kind == "ichidan" and not kana.endswith("る"):
            continue

        tags = {tag for sense in senses for tag in sense["partOfSpeech"]}
        transitivity = (
            "both" if {"vi", "vt"} <= tags else
            "transitive" if "vt" in tags else
            "intransitive" if "vi" in tags else
            "unspecified"
        )
        gloss = [item["text"] for item in senses[0]["gloss"]
                 if item["lang"] == "eng" and item["type"] != "explanation"][:3]
        if not gloss:
            continue
        verb = dict(dictionary=dictionary, kana=kana, meaning=", ".join(gloss),
                    type=kind, transitivity=transitivity)
        if pattern:
            verb["conjugation"] = pattern
        yield verb


def parse_args():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("openjlpt_vocab", type=Path)
    parser.add_argument("jmdict_json", type=Path)
    return parser.parse_args()


def key(word, reading):
    return hiragana(word), hiragana(reading)


def main():
    args = parse_args()
    root = Path(__file__).resolve().parents[1]
    catalog_dir = root / "lib/jlpt-verbs"
    existing = (catalog_dir / "list-n5.ts").read_text()
    used = {key(word, reading) for word, reading in re.findall(
        r'dictionary: "([^"]+)",\s+kana: "([^"]+)"', existing)}

    entries = json.loads(args.jmdict_json.read_text())["words"]
    jlpt_ids = set()
    jlpt_keys = set(used)
    levels = {}
    for level in LEVELS:
        levels[level] = json.loads((args.openjlpt_vocab / f"{level}.json").read_text())
        for row in levels[level]:
            if row.get("jmdict_id"):
                jlpt_ids.add(str(row["jmdict_id"]))
            for spelling in [row["word"], *row.get("other_forms", [])]:
                jlpt_keys.add(key(spelling, row["reading"]))
    by_id = {entry["id"]: entry for entry in entries if entry["id"] in jlpt_ids}

    # Match legacy N5 entries to JMdict aliases so alternate spellings stay in N5.
    legacy_ids = set()
    for entry in entries:
        for written, reading in forms(entry):
            if key(written, reading) in used or (
                key(written + "する", reading + "する") in used
                and any("vs" in sense["partOfSpeech"] for sense in entry["sense"])
            ):
                legacy_ids.add(entry["id"])
                break

    output = {}
    imported_ids = set(legacy_ids)
    for level, rows in levels.items():
        verbs = []
        for row in rows:
            entry = by_id.get(str(row.get("jmdict_id")))
            if entry is None or entry["id"] in imported_ids:
                continue
            reading = hiragana(row["reading"])
            spellings = [row["word"], *row.get("other_forms", [])]
            options = []
            for written, raw_reading in forms(entry):
                kana = hiragana(raw_reading)
                if reading not in {kana, kana + "する"}:
                    continue
                for verb in candidates(entry, written, raw_reading):
                    spelling_match = verb["dictionary"] in spellings or written in spellings
                    if not spelling_match:
                        continue
                    score = 2 * (verb["dictionary"] == row["word"]) + (written == row["word"])
                    options.append((score, verb))
            if not options:
                continue
            _, verb = max(options, key=lambda option: option[0])
            verb_key = key(verb["dictionary"], verb["kana"])
            if verb_key in used:
                continue
            if row["meanings"] and (
                verb.get("conjugation") != "suru" or verb["dictionary"] == row["word"]
            ):
                verb["meaning"] = "; ".join(row["meanings"][:3])
            verbs.append(verb)
            used.add(verb_key)
            imported_ids.add(entry["id"])
        output[level] = verbs

    common = []
    for entry in entries:
        if entry["id"] in jlpt_ids or entry["id"] in imported_ids:
            continue
        options = list(forms(entry, common_only=True))
        if not options:
            continue
        all_keys = {key(written, reading) for written, reading in forms(entry)}
        if all_keys & jlpt_keys or all_keys & used:
            continue
        for written, reading in options:
            verb = next(candidates(entry, written, reading), None)
            if not verb:
                continue
            verb_key = key(verb["dictionary"], verb["kana"])
            if verb_key in used or verb_key in jlpt_keys:
                continue
            common.append(verb)
            used.add(verb_key)
            break
    output["common"] = common

    for level, verbs in output.items():
        path = catalog_dir / f"catalog-{level}.json"
        with path.open("w") as file:
            file.write("[\n")
            for i, verb in enumerate(sorted(verbs, key=lambda row: (row["kana"], row["dictionary"]))):
                file.write("  " + json.dumps(verb, ensure_ascii=False) + ("," if i < len(verbs) - 1 else "") + "\n")
            file.write("]\n")
        print(level, len(verbs))


if __name__ == "__main__":
    main()
