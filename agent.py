"""Build a traceable offline brief, optionally with a local Ollama model."""
import argparse
import json
import re
import urllib.request
from pathlib import Path

def retrieve(question):
    data = json.loads(Path(__file__).with_name("evidence.json").read_text(encoding="utf8"))
    words = set(re.findall(r"[a-z0-9]{3,}", question.lower())) - set("the for and are there what case does why how".split())
    def score(row):
        return sum(word in " ".join(row[1:]).lower() for word in words)
    return sorted(filter(score, data), key=score, reverse=True)[:6]

def synthesize(question, rows, model):
    payload = dict(model=model, stream=False, format="json",
        system='Use only supplied evidence. Return JSON {"findings":[{"claim":"short English observation","ids":["R1"]}],"limitation":"...","test":"..."}. Cite relevant IDs for each claim. Do not infer market prevalence.',
        prompt=json.dumps(dict(question=question, evidence=rows)))
    req = urllib.request.Request("http://127.0.0.1:11434/api/generate",json.dumps(payload).encode(),{"Content-Type":"application/json"})
    with urllib.request.urlopen(req, timeout=120) as response:
        obj = json.loads(json.load(response)["response"])
    valid = {r[0] for r in rows}
    if not obj["findings"] or any(not f["ids"] or not set(f["ids"]) <= valid for f in obj["findings"]):
        raise ValueError("Missing or unknown evidence IDs")
    return obj

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("question")
    parser.add_argument("--model", help="Installed local Ollama model name")
    args = parser.parse_args()
    rows = retrieve(args.question)
    if not rows:
        print("No matching evidence.")
    for key, source, quote in rows:
        print(f"[{key}] {source} — {quote}")
    if rows and args.model:
        try:
            print(json.dumps(synthesize(args.question, rows, args.model), indent=2, ensure_ascii=False))
        except (OSError, ValueError, KeyError, TypeError) as error:
            raise SystemExit(f"AI draft unavailable. Review the evidence above. {error}")
