"""Run tests/cases.js against the real data files using QuickJS.

    pip install quickjs
    python3 tests/run_tests.py

This exercises public/js/engine.js — the exact file the browser loads — so a
passing run means the classifier, the fee matching and the routing rules all
work on the shipped data.
"""
import json
import os
import sys

import quickjs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "public", "data")


def load(name):
    with open(os.path.join(DATA, name), encoding="utf-8") as f:
        return json.load(f)


def main():
    ctx = quickjs.Context()
    payload = {
        "catalog": load("catalog.json"),
        "fees": load("fees.json"),
        "model": load("model.json"),
        "factors": load("factors.json"),
    }
    ctx.eval("var __DATA__ = " + json.dumps(payload, ensure_ascii=False) + ";")
    with open(os.path.join(ROOT, "public", "js", "engine.js"), encoding="utf-8") as f:
        ctx.eval(f.read())
    ctx.eval("Binwise.load(__DATA__);")
    with open(os.path.join(ROOT, "tests", "cases.js"), encoding="utf-8") as f:
        raw = ctx.eval(f.read())
    results = json.loads(raw)

    failed = [r for r in results if not r["pass"]]
    for r in results:
        mark = "PASS" if r["pass"] else "FAIL"
        line = f"  [{mark}] {r['name']}"
        if r["detail"]:
            line += f"  — {r['detail']}"
        print(line)
    print(f"\n{len(results) - len(failed)}/{len(results)} passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
