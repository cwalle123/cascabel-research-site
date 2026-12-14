import asyncio, pathlib
from playwright.async_api import async_playwright
H=pathlib.Path(__file__).resolve().parent; TH=H/'node_modules/three'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':900,'height':600}); logs=[]
        pg.on('console',lambda m: logs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: logs.append(str(e)))
        async def rt(r): await r.fulfill(path=str(TH/r.request.url.split('three@0.160.0/')[1]),content_type='application/javascript')
        await pg.route('**/three@0.160.0/**',rt); await pg.route('**/fonts.g*/**',lambda r:r.abort())
        await pg.add_init_script('window.__TEST__=1'); await pg.goto((H/'out/index.html').as_uri()); await pg.wait_for_function('window.__DL',timeout=60000)
        r=await pg.evaluate('(()=>{const o=[];for(const id of __DL.ids()){__DL.show(id);for(const f of [.1,.3,.5,.7,.9])__DL.frac(f);o.push(id+":"+__DL.total().toFixed(0))}return o.join(" ")})()')
        print(r); print([l for l in logs if 'ERR_FAILED' not in l][:10], (await pg.evaluate('__DL.errors'))[:10]); await b.close()
asyncio.run(main())
