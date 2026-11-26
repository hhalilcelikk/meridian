async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    for label, t in [('day', 0.2), ('night', 0.8)]:
        await ev(f"__M.G.t={t}; for(let i=0;i<5;i++) __M.step(1/60); __M.draw();")
        r = await ev("""(()=>{const N=20; let t0=performance.now(); for(let i=0;i<N;i++) __M.render(); const tr=(performance.now()-t0)/N;
          t0=performance.now(); for(let i=0;i<N;i++) __M.draw(); const td=(performance.now()-t0)/N; return 'render '+tr.toFixed(1)+' draw '+td.toFixed(1);})()""")
        print(label, r)
