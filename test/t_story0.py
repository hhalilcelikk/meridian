async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    r = await ev("""(()=>{const G=__M.G; const o={}; G.objects.forEach(x=>{ if(['shrine','echo','broodnest'].includes(x.t)) (o[x.t]=o[x.t]||[]).push((x.kind||x.isle||'')+'@'+Math.round(x.x)+','+Math.round(x.y)); });
      const el=G.ents.filter(e=>e.elite).map(e=>e.elite+' hp'+e.hp+' sc'+e.sc); return JSON.stringify({o, el, ch:G.story.ch, tick:!!G.tick});})()""")
    print(r)
    for i in range(3):
        await ev("for(let i=0;i<60;i++) __M.step(1/60); __M.draw();")
    await pg.screenshot(path='/home/claude/game/test/s_start.png')
