async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    for label, t in [('day', 0.2), ('night', 0.8)]:
        await ev(f"__M.G.t={t}; for(let i=0;i<5;i++) __M.step(1/60); __M.draw();")
        r = await ev("(()=>{const P=__M.PROF; P.on=true; P.t={}; const t0=performance.now(); for(let i=0;i<30;i++) __M.draw(); const tot=(performance.now()-t0)/30; P.on=false; const o={}; for(const k in P.t) o[k]=(P.t[k]/30).toFixed(1); return JSON.stringify({tot:tot.toFixed(1), parts:o, spr:__M.SPR.size});})()")
        print(label, r)
