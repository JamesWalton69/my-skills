"""Dossier Room title-hook linter based on Month-1 YouTube performance (838 avg / 1,084 med vs 152 avg / 58 med).

Usage:
  python scripts/check_hook.py "What Would You Do If ..."
"""
import re, sys

BANNED_WORDS = ("scary", "ghost", "spooky", "creepy", "haunted", "horror")
STRONG_STARTERS = ("what ", "why ", "how ", "could ", "who ", "when ", "would ", "if ")

def lint_title(title: str):
    t = (title or "").strip()
    issues = []
    if not t:
        issues.append("Empty title.")
    if len(t) > 100:
        issues.append(f"Title too long ({len(t)} > 100 chars).")
    tl = t.lower()
    for bw in BANNED_WORDS:
        if re.search(rf"\b{bw}\b", tl):
            issues.append(f"Contains banned horror word '{bw}' (caps audience reach).")
    if not (tl.startswith(STRONG_STARTERS) or t.endswith("?")):
        issues.append(
            "Declarative title detected — Month-1 data shows What/Why/How/Could question hooks outperform declarative titles 5.5x-18.7x on Dossier Room."
        )
    return issues

def main():
    if len(sys.argv) < 2:
        sys.exit("Usage: python scripts/check_hook.py \"Title\"")
    title = " ".join(sys.argv[1:])
    issues = lint_title(title)
    if issues:
        print(f"FAIL: {title}")
        for i in issues:
            print(f"  - {i}")
        sys.exit(2)
    print(f"PASS: {title}")

if __name__ == "__main__":
    main()
