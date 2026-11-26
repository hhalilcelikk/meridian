async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    r = await ev("""(()=>{const M=__M,G=M.G; M.UI.help=false; M.invAdd('grass',8); M.invAdd('twigs',4); M.craft(M.RECIPES.find(r=>r.id==='trap'));
      M.useSlot(G.inv.findIndex(s=>s&&s.id==='trap')); M.placeStructure(G.p.x+2, G.p.y+0.5); const tr=G.objects.find(o=>o.t==='trap');
      M.spawnEnt('hare', tr.x+0.05, tr.y+0.05, {}); for(let i=0;i<10;i++) M.step(1/60); const caught=tr.caught;
      M.setTarget(tr); const tg=!!G.p.target; const out=[]; for(let i=0;i<240;i++){ M.step(1/60); if(i%40==0) out.push([G.p.x.toFixed(2),G.p.y.toFixed(2),G.p.target?'T':'-',G.p.act?G.p.act.k:'-']); }
      return JSON.stringify({caught, tg, meat:M.invCount('meat'), uses:tr.uses, trapAt:[tr.x.toFixed(2),tr.y.toFixed(2)], out, toasts:G.toasts.map(t=>t.text)}); })()""")
    print(r)
