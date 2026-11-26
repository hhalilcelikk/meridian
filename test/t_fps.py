async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    await ev("window.__fr=0; (function f(){ window.__fr++; requestAnimationFrame(f); })();")
    for label, t in [('day', 0.2), ('night', 0.8)]:
        await ev(f"__M.G.t={t}; __M.G.p.hp=150; window.__fr=0;"); await pg.wait_for_timeout(5000)
        fr = await ev("window.__fr"); print(label, 'fps', round(fr/5, 1), 'hollows', await ev("__M.G.ents.filter(e=>e.type==='hollow').length"))
    await ev("window.__fr=0; __M.G.mode='pause';"); await pg.wait_for_timeout(3000); print('paused fps', round(await ev("window.__fr")/3,1))
