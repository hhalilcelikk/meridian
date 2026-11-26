async def run(pg):
    await pg.goto('file:///home/claude/game/dist/index.html'); await pg.wait_for_timeout(1200)
    await pg.screenshot(path='/home/claude/game/test/i_title.png')
    await pg.mouse.click(640, 720*0.48 + 26); await pg.wait_for_timeout(900)
    await pg.screenshot(path='/home/claude/game/test/i_intro1.png')
    for i in range(3): await pg.mouse.click(640, 400); await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(800)
    await pg.screenshot(path='/home/claude/game/test/i_chapter1.png')
    print('ok')
