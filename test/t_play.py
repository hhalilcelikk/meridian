async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def steps(n):  # advance the simulation n frames, then draw
        await ev(f"(()=>{{for(let i=0;i<{n};i++) __M.step(1/60); __M.draw();}})()")
    # 1) gather starter items by targeting nearest pickables
    out = []
    for i in range(12):
        await ev("__M.actNearest()")
        await steps(90)
    out.append(await ev("JSON.stringify(__M.G.inv.filter(Boolean).map(s=>s.id+':'+s.n))"))
    # 2) craft axe + equip
    await ev("__M.invAdd('twigs',4); __M.invAdd('flint',4); __M.craft(__M.RECIPES[0]);")
    out.append(await ev("JSON.stringify(__M.G.inv.filter(Boolean).map(s=>s.id+':'+s.n))"))
    await ev("(()=>{const G=__M.G; const i=G.inv.findIndex(s=>s&&s.id==='axe'); __M.useSlot(i);})()")
    out.append(await ev("JSON.stringify(__M.G.eq)"))
    # 3) chop nearest pine
    await ev("(()=>{const G=__M.G,p=G.p; let best=null,bd=99; G.objects.forEach(o=>{if(o.t==='pine'){const d=Math.hypot(o.x-p.x,o.y-p.y); if(d<bd){bd=d;best=o;}}}); window._pine=best; __M.setTarget(best);})()")
    for i in range(10): await steps(60)
    out.append(await ev("'pine dead? '+(!!_pine.dead)+' logs='+__M.invCount('log')"))
    await steps(60)
    out.append(await ev("'logs after pickup='+__M.invCount('log')+' pos='+__M.G.p.x.toFixed(1)+','+__M.G.p.y.toFixed(1)"))
    await pg.screenshot(path='/home/claude/game/test/shot_chop.png')
    # 4) campfire: craft, place in front of player, add fuel
    await ev("__M.invAdd('log',4); __M.invAdd('grass',6); __M.craft(__M.RECIPES.find(r=>r.id==='campfire'));")
    await ev("(()=>{const G=__M.G; const i=G.inv.findIndex(s=>s&&s.id==='campfire'); __M.useSlot(i); __M.placeStructure(G.p.x+1.2,G.p.y+1.2); })()")
    out.append(await ev("'fires='+__M.G.fires.filter(f=>f.t==='campfire').length+' fuel='+(__M.G.fires.find(f=>f.t==='campfire')||{}).fuel"))
    # 5) night: jump the clock to night and run 25s
    await ev("__M.G.t=0.74")
    for i in range(25): await steps(60)
    out.append(await ev("'night='+__M.G.night+' hollows='+__M.G.ents.filter(e=>e.type==='hollow').length+' hp='+__M.G.p.hp.toFixed(0)+' san='+__M.G.p.san.toFixed(0)"))
    await pg.screenshot(path='/home/claude/game/test/shot_night.png')
    # perf: time 60 renders
    t = await ev("(()=>{const t0=performance.now(); for(let i=0;i<60;i++) __M.draw(); return ((performance.now()-t0)/60).toFixed(2);})()")
    out.append('render ms/frame (night) = ' + str(t))
    print('\n'.join(out))
