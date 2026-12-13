# Cascabel ABC drone research site

Research site for Cascabel's delivery drone on Aruba, Curaçao and Bonaire: market → requirements → concepts → sensitivity → POC (P2) → Alternatives (autonomy variants) → V1.

**Live:** https://cwalle123.github.io/cascabel-research-site/ (GitHub Pages, branch `main`, folder `/`).

## What is in this repo
| Path | What |
|---|---|
| `index.html` | The whole site in one standalone file (data, 3D, map, exports embedded). Works offline too. |
| `manufacturing/index.html` | Separate page: build routes and manufacturing research for Santanero Uno (6 build routes, suppliers, workshops near Delft, 13-step build, test ladder), with its own tutorial. Linked from the top bar (**Build routes ↗**) on every tab, the Overview and POC → Next steps. Built by `python3 src/manufacturing/build.py` (content in `build.py`, styles in `style.css`, tabs + tutorial in `app.js`, links in `sources.json`). |
| `version.json` | `{version, built, notes}` of the current build. The site's **Update** button reads this. |
| `.nojekyll` | Serve files as-is on Pages. |
| `src/` | Source snapshot: template, build script, redesign layer (`rd/`), design data and cards (`r2/`), export generator (`export/`). |
| `scripts/publish.sh` | Copies the latest build and sources into this repo. |

## How the Update button works
Each build gets a version like `2026.12.07-1827-b666d7` and a UTC build time, embedded in the page and written to `version.json`.
On open (and when you click **Update**, top right) the page fetches `version.json` from GitHub Pages without cache.
If it is newer: on the live site, **Get the update** reloads the newest version; in a downloaded copy, **Open latest online** or **Download latest HTML**.
Offline it says so and keeps working. The footer shows the current version.

## Updating the site
1. Change the sources and build: `scripts/publish.sh --build` (or build separately, then `scripts/publish.sh`).
2. `git add -A && git commit -m "…" && git push` — Pages redeploys in about a minute; open copies show *Update available*.

## Exports
Each drone card (P2, P1, V1-1…3) has **Export**: a Word (.docx, editable, opens in Google Docs) and PDF parts-and-build pack with a rendered image of the drone, specs, the full parts list with buy links, cost totals, route L2, requirement levels, risks and sources. They are generated at build time from the same data (`src/export/`), so they always match the site.
