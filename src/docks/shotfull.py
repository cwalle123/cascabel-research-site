import sys, asyncio, pathlib
from playwright.async_api import async_playwright
H = pathlib.Path(__file__).resolve().parent; TH = H/'node_modules/three'
async def main(out, w, h, wait):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':w,'height':h}); logs=[]
        pg.on('console', lambda m: logs.append(m.text) if m.type=='error' else None); pg.on('pageerror', lambda e: logs.append(str(e.stack)[:600]))
        async def rt(route): await route.fulfill(path=str(TH/route.request.url.split('three@0.160.0/')[1]), content_type='application/javascript')
        await pg.route('**/three@0.160.0/**', rt); await pg.route('**/fonts.g*/**', lambda r: r.abort())
        await pg.goto((H/'out/index.html').as_uri()+(sys.argv[5] if len(sys.argv)>5 else '')); await pg.wait_for_timeout(wait)
        await pg.screenshot(path=out); print(logs[:8], await pg.evaluate('__DL.errors'))
        await b.close()
a=sys.argv; asyncio.run(main(a[1], int(a[2]), int(a[3]), int(a[4])))
