async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    for label, t in [('day', 0.2), ('dusk', 0.62), ('night', 0.82)]:
        await ev(f"__M.G.t={t}; for(let i=0;i<5;i++) __M.step(1/60); __M.draw();")
        await pg.screenshot(path=f'/home/claude/game/test/shot_{label}.png')
    print('ok')
