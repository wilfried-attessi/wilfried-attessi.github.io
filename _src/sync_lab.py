"""Sync the aggregate lab snapshot from a trusted analytics-case-studies checkout."""

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("projects", type=Path, help="Path to analytics-case-studies")
    parser.add_argument("--check", action="store_true", help="Fail if the current snapshot differs")
    args = parser.parse_args()
    payload = subprocess.check_output(
        [sys.executable, "-B", "export_demo.py"], cwd=args.projects, text=True
    )
    data = json.loads(payload)
    if set(data) != {"pipeline", "business", "fraud"}:
        raise ValueError("Unexpected project keys")
    code = ("// Aggregated synthetic results from analytics-case-studies/export_demo.py\n"
            "const labData = " + json.dumps(data, indent=2, allow_nan=False) + ";\n")
    target = ROOT / "lab-data.js"
    if args.check:
        if code != target.read_text(encoding="utf8"):
            raise SystemExit("Lab metrics differ from project outputs")
        print("Lab metrics match all three projects")
    else:
        target.write_text(code, encoding="utf8")


if __name__ == "__main__":
    main()
