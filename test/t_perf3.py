async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    for label, t in [('day', 0.2), ('night', 0.8)]:
        await ev(f"__M.G.t={t}; for(let i=0;i<5;i++) __M.step(1/60); __M.draw();")
        r = await ev("""(()=>{const N=30; let t0=performance.now(); for(let i=0;i<N;i++) __M.step(1/60); const ts=(performance.now()-t0)/N;
          t0=performance.now(); for(let i=0;i<N;i++) __M.draw(); const td=(performance.now()-t0)/N; return 'step '+ts.toFixed(2)+' ms, draw '+td.toFixed(1)+' ms, ents '+__M.G.ents.length;})()""")
        print(label, r)
    await ev("window.__fr=0; (function f(){ window.__fr++; requestAnimationFrame(f); })(); __M.G.t=0.2;"); await pg.wait_for_timeout(4000)
    print('live day fps', round(await ev("window.__fr")/4, 1))
