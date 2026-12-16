# Cascabel site: Home + Design research + Build & manufacturing + Drone garage

Home page (Cascabel · Home) plus three sections for Cascabel's delivery drone on Aruba, Curaçao and Bonaire.

**Live:** https://cwalle123.github.io/cascabel-research-site/ (GitHub Pages, branch `main`, folder `/`).

| Section | URL | Route |
|---|---|---|
| Home | `/` | One button per section, how they connect, latest updates |
| **Design research** | `/design/` | Island market → requirements → concepts → sensitivity → POC → Alternatives → V1 |
| **Build & manufacturing** | `/build/` | Parts → a flying Santanero Uno: build plan, routes, suppliers, workshops, testing (own tutorial) |
| **Drone garage** | `/garage/` | 3D configurator: swap parts on Santanero Uno / P2 / H1 / V1, see cost, timeline, risks and mission (own tutorial, **?** button) |
| **Drone engineering** | `/garage/uno/` | Right-click Santanero Uno in the garage. Design switcher (16 designs), payload slider 0-2.5 kg, Compare tab; per design: 3D model + BOM/materials, load cases + Mohr circles, own CFD, power vs speed per wind, PX4 control + 6-DOF sims, vibration, camera coverage, landing-spot logic, LTE link budget |
| **Dock Lab** | `/garage/docks/` | 85 animated V1 dock concepts, best six first, ratings (own tutorial) |

Old links still work: `/#poc` etc. forward to `/design/#poc`, and `/manufacturing/` forwards to `/build/`.
The repo keeps its name on purpose: renaming it would change the Pages address and break saved links and the Update button in downloaded copies.

## What is in this repo
| Path | What |
|---|---|
| `index.html` | Home page. Built by `python3 src/home/build.py`. |
| `design/index.html` | Design research: the whole section in one standalone file (data, 3D, map, exports embedded). Works offline too. |
| `design/version.json`, `version.json` | `{version, built, notes}` of the current Design research build; the **Update** button reads it (root copy for older downloaded pages). |
| `build/index.html` | Build & manufacturing. Built by `python3 src/build/build.py` (content in `build.py`, styles `style.css`, tabs + tutorial `app.js`, links `sources.json`). |
| `garage/index.html`, `garage/version.json` | Drone garage. Built by `python3 src/garage/build.py` (`app.html`, `scene.js`, `ui.js`, `update.js`, data in `src/garage/data/`); version copied from root `version.json`. |
| `garage/uno/` | Drone engineering page + `data/<id>.json` per design. Engine: `src/garage/eng/` (designs.py → designs/*.json, engine.py one design → full analysis, run_all.py all designs + payload sweeps + compare.json; CFD `lbm.c`). Rebuild: `cd src/garage/eng && python3 designs.py && python3 run_all.py && python3 -I ../uno/build.py`. |
| `garage/docks/index.html` | Dock Lab. Built by `cd src/docks && python3 -I build.py site`. |
| `src/common/tour.js` | Shared spotlight tutorial engine for the garage and Dock Lab; steps in `src/garage/tour.js` and `src/docks/tour.js`. |
| `manufacturing/index.html` | Redirect to `/build/`. |
| `src/` | Sources: Design research template, build script, redesign layer (`rd/`), design data and cards (`r2/`), export generator (`export/`); `build/` and `home/` generators. |
| `scripts/publish.sh` | Copies the latest Design research build and sources into this repo. |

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
