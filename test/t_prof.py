import json, collections, time
async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    await ev("""(()=>{const M=__M,G=M.G; G.t=0.12; M.UI.help=false; window.M=M; window.G=G;
      window.slotOf=id=>G.inv.findIndex(s=>s&&s.id===id); window.craftId=id=>M.craft(M.RECIPES.find(r=>r.id===id));
      window.near=(type)=>{ let best=null,bd=1e9; G.ents.forEach(e=>{ if(e.type===type&&!e.dead){ const d=Math.hypot(e.x-G.p.x,e.y-G.p.y); if(d<bd){bd=d;best=e;} } }); return best; };
      window.tp=(x,y)=>{ for(let r=0;r<4;r+=0.25) for(let a=0;a<6.28;a+=0.5){ const px=x+Math.cos(a)*r, py=y+Math.sin(a)*r; if(M.walkable(px,py)){ G.p.x=px; G.p.y=py; M.cam.x=px; M.cam.y=py; G.p.target=null; G.p.act=null; G.p.path=null; return; } } };
      window.run=(n,fn)=>{ for(let i=0;i<n;i++){ if(fn) fn(); M.step(1/60); if(G.p.hp<50) G.p.hp=150; } };
      ['twigs','grass','flint'].forEach(id=>M.invAdd(id,12)); craftId('spear'); M.useSlot(slotOf('spear'));
      const t=near('tuft'); tp(t.x+2,t.y); M.setTarget(t); run(240, ()=>{ if(!G.p.act&&!G.p.target&&!t.dead) M.setTarget(t); }); })()""")
    client = await pg.context.new_cdp_session(pg)
    await client.send('Profiler.enable'); await client.send('Profiler.setSamplingInterval', {'interval': 500}); await client.send('Profiler.start')
    t0 = time.time()
    for chunk in range(12):
        t1 = time.time()
        r = await ev("""(()=>{ if(!window.S0){ window.S0=near('snapper'); tp(S0.x+1.8,S0.y+0.6); } const s=S0; run(40, ()=>{ if(!G.p.act&&!G.p.target&&!s.dead) M.setTarget(s); }); const c={}; G.ents.forEach(e=>c[e.type]=(c[e.type]||0)+1); return JSON.stringify({st:s.st, hp:s.hp|0, dead:!!s.dead, n:G.ents.length, c, parts:G.particles.length, floats:G.floats.length}); })()""")
        print(chunk, round(time.time()-t1, 2), r, flush=True)
    print('120 steps took', round(time.time()-t0, 2), 's')
    prof = (await client.send('Profiler.stop'))['profile']
    nodes = {n['id']: n for n in prof['nodes']}; self_t = collections.Counter()
    dt = prof['timeDeltas']; samples = prof['samples']
    for i, sid in enumerate(samples): self_t[nodes[sid]['callFrame']['functionName'] or '(anon)'] += dt[i] if i < len(dt) else 0
    for name, us in self_t.most_common(14): print(f'{us/1000:8.1f} ms  {name}')
