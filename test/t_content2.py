import json
import time
async def run(pg):
    T=[time.time()]
    async def ev(js):
        r = await pg.evaluate(js); print(f'  [{time.time()-T[0]:.1f}s]', flush=True); T[0]=time.time(); return r
    async def shot(n): await pg.screenshot(path=f'/home/claude/game/test/c_{n}.png')
    await ev("""(()=>{const M=__M,G=M.G; G.t=0.12; M.UI.help=false; window.M=M; window.G=G;
      window.slotOf=id=>G.inv.findIndex(s=>s&&s.id===id);
      window.craftId=id=>M.craft(M.RECIPES.find(r=>r.id===id));
      window.place=id=>{const p=G.p; if(slotOf(id)<0) return 'NO KIT'; M.useSlot(slotOf(id)); for(let r=1.4;r<4;r+=0.5) for(let a=0;a<6.28;a+=0.4){const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r; if(M.placeValid(x,y)){M.placeStructure(x,y); return [x,y];}} return null;};
      window.near=(type)=>{ let best=null,bd=1e9; G.ents.forEach(e=>{ if(e.type===type&&!e.dead){ const d=Math.hypot(e.x-G.p.x,e.y-G.p.y); if(d<bd){bd=d;best=e;} } }); return best; };
      window.nearObj=(t)=>{ let best=null,bd=1e9; G.objects.forEach(o=>{ if(o.t===t&&!o.dead){ const d=Math.hypot(o.x-G.p.x,o.y-G.p.y); if(d<bd){bd=d;best=o;} } }); return best; };
      window.tp=(x,y)=>{ for(let r=0;r<4;r+=0.25) for(let a=0;a<6.28;a+=0.5){ const px=x+Math.cos(a)*r, py=y+Math.sin(a)*r; if(M.walkable(px,py)){ G.p.x=px; G.p.y=py; M.cam.x=px; M.cam.y=py; G.p.target=null; G.p.act=null; G.p.path=null; return; } } };
      window.run=(n,fn)=>{ for(let i=0;i<n;i++){ if(fn) fn(); M.step(1/60); if(G.p.hp<50) G.p.hp=150; } M.draw(); };
      window.inv=()=>G.inv.filter(Boolean).map(s=>s.id+':'+s.n).join(' ');
      ['twigs','grass','log','stone','flint','reeds','feather','silk','petals'].forEach(id=>M.invAdd(id,12)); })()""")
    # --- stations chain
    r = await ev("""(()=>{ craftId('rope'); craftId('rope'); craftId('rope'); craftId('axe'); craftId('pickaxe'); const wb=place('workbench');
       ['bricks','bricks','bricks','boards'].forEach(x=>craftId(x)); const ok=M.canCraft(M.RECIPES.find(r=>r.id==='hearth')); craftId('hearth'); const h=place('hearth');
       return JSON.stringify({wb, hearth:h, canHearth:ok, fires:G.fires.filter(f=>f.t==='hearth').length, inv:inv()}); })()""")
    print('stations', r)
    # --- mine a sunstone vein
    r = await ev("""(()=>{ const v=nearObj('vein'); tp(v.x+1.2,v.y+0.6); M.useSlot(slotOf('pickaxe')); M.setTarget(v); run(400, ()=>{ if(!G.p.act && !G.p.target && !v.dead) M.setTarget(v); });
       const d=G.ents.filter(e=>e.type==='drop'&&e.item==='sunstone'); d.forEach(x=>{x.x=G.p.x;x.y=G.p.y;x.z=0;}); run(30); return JSON.stringify({veinDead:v.dead, sunstone:M.invCount('sunstone')}); })()""")
    print('vein', r)
    # --- darts at a kite
    r = await ev("""(()=>{ craftId('darts'); craftId('darts'); M.useSlot(slotOf('darts')); const k=near('kite'); tp(k.x+5,k.y); const hp0=k.hp; M.setTarget(k); run(120);
       const fe=G.ents.filter(e=>e.type==='drop'&&e.item==='feather'&&Math.hypot(e.x-G.p.x,e.y-G.p.y)<12).length; return JSON.stringify({hand:G.eq.hand, kiteDead:k.dead, kiteSt:k.st, featherDrops:fe}); })()""")
    print('darts', r)
    await shot('darts')
    # --- tuftback herd
    r = await ev("""(()=>{ M.invAdd('flint',4); M.invAdd('twigs',4); craftId('spear'); M.useSlot(slotOf('spear')); const t=near('tuft'); tp(t.x+2,t.y); M.setTarget(t); let hp0=G.p.hp, minHp=150, angry=0;
       run(240, ()=>{ minHp=Math.min(minHp,G.p.hp); if(!G.p.act&&!G.p.target&&!t.dead) M.setTarget(t); }); G.ents.forEach(e=>{ if(e.type==='tuft'&&e.herd===t.herd&&e.angry>0) angry++; });
       return JSON.stringify({dead:t.dead, hp:t.hp|0, herdAngry:angry, playerMin:minHp|0}); })()""")
    print('tuft', r)
    await shot('tuft')
    for chunk in range(10):
        t1 = time.time()
        r = await ev("""(()=>{ if(!window.S0){ window.S0=near('snapper'); tp(S0.x+1.8,S0.y+0.6); } const s=S0; run(40, ()=>{ if(!G.p.act&&!G.p.target&&!s.dead) M.setTarget(s); }); const c={}; G.ents.forEach(e=>c[e.type]=(c[e.type]||0)+1); return JSON.stringify({st:s.st, hp:s.hp|0, n:G.ents.length, c, tgt:G.p.target&&(G.p.target.type||G.p.target.t), act:G.p.act&&G.p.act.k, path:G.p.path&&G.p.path.length}); })()""")
        print(chunk, round(time.time()-t1, 2), r, flush=True)
