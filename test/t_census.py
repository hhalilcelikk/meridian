async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    r = await ev("""(()=>{const G=__M.G, e={}, o={}; G.ents.forEach(x=>e[x.type]=(e[x.type]||0)+1); G.objects.forEach(x=>o[x.t]=(o[x.t]||0)+1); return JSON.stringify({ents:e, objs:o, base:G.base, shores:G.shores.length});})()""")
    print(r)
    await ev("for(let i=0;i<600;i++) __M.step(1/60); __M.draw();")
    r = await ev("""(()=>{const G=__M.G, e={}; G.ents.forEach(x=>e[x.type]=(e[x.type]||0)+1); return JSON.stringify(e)+' mode='+G.mode+' hp='+G.p.hp;})()""")
    print('after 10s', r)
