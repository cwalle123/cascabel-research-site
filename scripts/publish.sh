#!/usr/bin/env bash
# Copy the latest build into this repo (index.html + version.json + a source snapshot), ready to commit and push.
# Usage: scripts/publish.sh [--build]   (--build rebuilds the site first)
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
SITE=/home/claude/site; FINAL=/home/claude/final
if [[ "${1:-}" == "--build" ]]; then
  python3 -I "$SITE/rd/apply.py" && (cd /home/claude && python3 -I site/build_site.py)
fi
cp "$FINAL/ABC_Drone_Box_Fit_Research.html" "$REPO/design/index.html"   # Design research section
cp "$FINAL/version.json" "$REPO/design/version.json"; cp "$FINAL/version.json" "$REPO/version.json"   # root copy for old downloaded pages; written by build_site.py with the same version as the page
touch "$REPO/.nojekyll"
# source snapshot (small text files) so every change is tracked in git
mkdir -p "$REPO/src/rd" "$REPO/src/r2" "$REPO/src/export"
cp "$SITE/site_template.html" "$SITE/build_site.py" "$REPO/src/"
cp "$SITE/rd/rd.js" "$SITE/rd/rd.css" "$SITE/rd/apply.py" "$REPO/src/rd/"
cp "$SITE/r2/r2.js" "$SITE/r2/site_r2.json" "$REPO/src/r2/"
cp "$SITE/export/build_exports.py" "$SITE/export/make_docx.js" "$SITE/export/render.py" "$REPO/src/export/"
python3 -I "$REPO/src/garage/build.py"   # Drone garage (src/garage -> garage/index.html + version.json)
python3 -c "import json,sys; v=json.load(open('$REPO/version.json')); print('ready to push version', v['version'], '-', '; '.join(v.get('notes', [])))"
echo "Next: cd $REPO && git add -A && git commit -m \"Site $(python3 -c "import json;print(json.load(open('$REPO/version.json'))['version'])")\" && git push"
