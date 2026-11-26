async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    await ev("__M.invAdd('axe',1); (()=>{const G=__M.G; const i=G.inv.findIndex(s=>s&&s.id==='axe'); __M.useSlot(i);})()")
    await ev("(()=>{const G=__M.G,p=G.p; let best=null,bd=99; G.objects.forEach(o=>{if(o.t==='pine'){const d=Math.hypot(o.x-p.x,o.y-p.y); if(d<bd){bd=d;best=o;}}}); window._pine=best; __M.setTarget(best);})()")
    for i in range(8):
        r = await ev("(()=>{for(let i=0;i<30;i++) __M.step(1/60); const G=__M.G,p=G.p; return JSON.stringify({p:[p.x.toFixed(2),p.y.toFixed(2)], pine:[_pine.x.toFixed(2),_pine.y.toFixed(2),_pine.hp,!!_pine.dead], tgt:!!p.target, act:p.act&&p.act.k, stuck:p.stuck.toFixed(2), toasts:G.toasts.map(t=>t.text)});})()")
        print(r)
