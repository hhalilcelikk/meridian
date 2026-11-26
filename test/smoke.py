# Loads the game in test mode, runs scripted steps, prints console errors, saves screenshots.
import asyncio, sys, json, os
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + ROOT + '/dist/index.html'
async def main():
    script = sys.argv[1] if len(sys.argv) > 1 else ''
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
        pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto(URL + '?test=1&seed=' + (sys.argv[2] if len(sys.argv) > 2 else '1234'))
        await pg.wait_for_timeout(800)
        if script:
            exec(open(script).read().replace('/home/claude/game', ROOT), globals())
            await run(pg)
        else:
            await pg.screenshot(path=ROOT + '/test/shot_start.png')
        for l in logs[:40]: print(l)
        await b.close()
asyncio.run(main())
