#!/usr/bin/env python3
"""One version for the whole site. Usage: python3 scripts/stamp.py "note about this change"
Writes version.json (root, read by every section's Update button) + design/version.json, stamps the
Design research page, and rebuilds Home, Drone garage and Build & manufacturing with the same version."""
import json, sys, re, os, datetime, hashlib, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
note = sys.argv[1] if len(sys.argv) > 1 else "Site update"
old = json.load(open(os.path.join(R, "version.json"), encoding="utf-8"))
# keep "built" strictly increasing (older builds were stamped in local time), so every page sees the new one as newer
now = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0, tzinfo=None)
prev = datetime.datetime.strptime(old["built"], "%Y-%m-%dT%H:%M:%SZ")
now = max(now, prev + datetime.timedelta(minutes=1))
ver = now.strftime("%Y.%m.%d-%H%M") + "-" + hashlib.sha1((note + now.isoformat()).encode()).hexdigest()[:6]
V = {"version": ver, "built": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "notes": [note] + old.get("notes", [])[:2]}
for p in ("version.json", "design/version.json", "garage/version.json", "garage/uno/version.json"):
    json.dump(V, open(os.path.join(R, p), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
p = os.path.join(R, "design/index.html"); t = open(p, encoding="utf-8").read()
t, n = re.subn(r'const BUILD = \{.*?\};', lambda m: "const BUILD = " + json.dumps(V, ensure_ascii=False) + ";", t, count=1)
assert n == 1; open(p, "w", encoding="utf-8").write(t)
for b in ("src/build/build.py", "src/garage/build.py", "src/garage/uno/build.py", "src/home/build.py"):
    subprocess.run([sys.executable, "-I", os.path.join(R, b)], check=True)
print("stamped", ver)
