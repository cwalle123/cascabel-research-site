#!/usr/bin/env python3
"""Headless check + contact sheet.
Usage: python3 -I test.py A            -> builds out/test_A.html, checks every A concept, writes out/sheet_A.png
       python3 -I test.py A A03 A04    -> only those ids
Sheet: one row per concept, columns = 5 moments of its timeline (label shows step name). Errors printed."""
import sys, asyncio, pathlib, subprocess
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
H = pathlib.Path(__file__).resolve().parent
TH = H / 'node_modules/three'
fam = sys.argv[1]; ids = sys.argv[2:]
subprocess.run([sys.executable, '-I', str(H / 'build.py'), fam], check=True)
HTML = H / 'out' / f'test_{fam}.html'
FR = [.12, .35, .5, .7, .9]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width': 760, 'height': 520})
        logs = []
        pg.on('console', lambda m: logs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: logs.append('PAGEERR ' + str(e)))
        async def rt(route):
            u = route.request.url.split('three@0.160.0/')[1]
            await route.fulfill(path=str(TH / u), content_type='application/javascript')
        await pg.route('**/three@0.160.0/**', rt)
        await pg.route('**/fonts.g*/**', lambda r: r.abort())
        await pg.add_init_script('window.__TEST__=1')
        await pg.goto(HTML.as_uri())
        try: await pg.wait_for_function('window.__DL', timeout=40000)
        except Exception: print('LOAD FAIL', logs[:10]); await b.close(); return
        await pg.evaluate("document.querySelector('aside').style.display='none';document.querySelector('main').style.gridTemplateColumns='1fr';document.getElementById('info').style.display='none';window.dispatchEvent(new Event('resize'))")
        all_ids = await pg.evaluate('__DL.ids()')
        run = ids or [i for i in all_ids if i.startswith(fam)]
        rows = []
        for cid in run:
            await pg.evaluate(f'__DL.show("{cid}")')
            info = await pg.evaluate('({T:__DL.total(), s:__DL.steps()})')
            print(cid, 'T=%.1fs' % info['T'], ' | '.join(s[0] for s in info['s']))
            row = []
            for f in FR:
                lab = await pg.evaluate(f'(()=>{{__DL.frac({f});__DL.render();return document.querySelector("#cap b")?.textContent||""}})()')
                fn = H / 'out' / f'_s_{fam}_{__import__("os").getpid()}.png'
                await pg.locator('#view').screenshot(path=str(fn))
                im = Image.open(fn).convert('RGB').resize((380, 260)); d = ImageDraw.Draw(im)
                d.rectangle([0, 0, 380, 18], fill=(0, 0, 0)); d.text((4, 3), f'{cid} {f:.2f} {lab}', fill=(255, 255, 255))
                row.append(im)
            rows.append(row)
        errs = await pg.evaluate('__DL.errors')
        for e in (errs + logs)[:30]: print('ERR', e)
        await b.close()
    if rows:
        sh = Image.new('RGB', (380 * len(FR), 260 * len(rows)), 'white')
        for i, r in enumerate(rows):
            for j, im in enumerate(r): sh.paste(im, (j * 380, i * 260))
        n = '_'.join(ids) if ids else fam
        sh.save(H / 'out' / f'sheet_{n}.png'); print('sheet', H / 'out' / f'sheet_{n}.png')
asyncio.run(main())
