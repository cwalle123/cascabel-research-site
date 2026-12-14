import sys, asyncio, pathlib
from playwright.async_api import async_playwright
HTML = pathlib.Path('/home/claude/cascabel-research-site/garage/index.html')
TH = pathlib.Path('/home/claude/t/node_modules/three')
async def main(out, js, w=1440, h=900):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':int(w),'height':int(h)})
        logs=[]
        pg.on('console', lambda m: logs.append(m.type+': '+m.text) if m.type in ('error','warning') else None)
        pg.on('pageerror', lambda e: logs.append('PAGEERR '+str(e)))
        async def rt(route):
            u = route.request.url.split('three@0.160.0/')[1]
            await route.fulfill(path=str(TH/u), content_type='application/javascript')
        await pg.route('**/three@0.160.0/**', rt)
        await pg.route('**/fonts.g*/**', lambda r: r.abort())
        await pg.route('**/version.json*', lambda r: r.abort())
        await pg.add_init_script('window.__TEST__=1')
        await pg.goto(HTML.as_uri())
        await pg.wait_for_function('window.__thumbsDone', timeout=120000)
        r = await pg.evaluate('async()=>{'+js+'}')
        if r is not None: print('JS:', str(r)[:3000])
        if not (isinstance(r,str) and r.startswith('NR')): await pg.evaluate('window.__garage.renderOnce()')
        await pg.wait_for_timeout(250)
        await pg.screenshot(path=out)
        for l in logs[:15]: print(l)
        await b.close()
a=sys.argv; asyncio.run(main(a[1], a[2] if len(a)>2 else '', *(a[3:5])))
