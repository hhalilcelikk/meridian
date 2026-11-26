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
      window.inv=()=>G.inv.filter(Boolean).map(s=>s.id+':'+s.n).join(' '); window.fresh=(o)=>{ G.inv.fill(null); G.eq.hand=null; for(const k in o) M.invAdd(k,o[k]); };
      ['twigs','grass','log','stone','flint','reeds','feather','silk','petals'].forEach(id=>M.invAdd(id,12)); })()""")
    # --- stations chain
    r = await ev("""(()=>{ craftId('rope'); craftId('rope'); craftId('rope'); craftId('axe'); craftId('pickaxe'); craftId('workbench'); const wb=place('workbench');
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
    # --- snapper
    r = await ev("""(()=>{ const s=near('snapper'); tp(s.x+1.8,s.y+0.6); const st0=s.st; run(60); const st1=s.st; M.setTarget(s); run(400, ()=>{ if(!G.p.act&&!G.p.target&&!s.dead) M.setTarget(s); });
       return JSON.stringify({st0, st1, dead:s.dead, hp:s.hp|0}); })()""")
    print('snapper', r)
    # --- weaver nest
    r = await ev("""(()=>{ const n=nearObj('nest'); tp(n.x+3,n.y+1); run(60); const ws=G.ents.filter(e=>e.type==='weaver'&&e.home===n); const chasing=ws.filter(w=>w.st!=='idle').length;
       M.setTarget(n); run(600, ()=>{ if(!G.p.act&&!G.p.target&&!n.dead) M.setTarget(n); }); return JSON.stringify({weavers:ws.length, chasing, nestDead:n.dead, silkDrops:G.ents.filter(e=>e.type==='drop'&&e.item==='silk').length}); })()""")
    print('nest', r)
    await shot('nest')
    # --- hive harvest
    r = await ev("""(()=>{ fresh({twigs:4}); const h=nearObj('hive'); tp(h.x+1.5,h.y); h.honey=true; M.setTarget(h); run(90); const angry=G.ents.filter(e=>e.type==='hum'&&e.angry>0).length; return JSON.stringify({honey:M.invCount('honey'), angryHums:angry, hp:G.p.hp|0}); })()""")
    print('hive', r)
    await shot('hive')
    # --- cairn
    r = await ev("""(()=>{ fresh({spear:1}); M.useSlot(slotOf('spear')); const c=near('cairn'); tp(c.x+2.5,c.y); run(120); const st=c.st; c.hp=40; M.setTarget(c); run(300, ()=>{ if(!G.p.act&&!G.p.target&&!c.dead) M.setTarget(c); });
       return JSON.stringify({woke:st, dead:c.dead, heartDrops:G.ents.filter(e=>e.type==='drop'&&e.item==='heart').length}); })()""")
    print('cairn', r)
    await shot('cairn')
    # --- fishing
    r = await ev("""(()=>{ fresh({twigs:4, silk:4}); craftId('rod'); M.useSlot(slotOf('rod')); const rp=nearObj('ripple'); let land=null; for(let a=0;a<6.28;a+=0.3){ const x=rp.x+Math.cos(a)*1.1,y=rp.y+Math.sin(a)*1.1; if(M.walkable(x,y)){land=[x,y];break;} } if(land){ G.p.x=land[0]; G.p.y=land[1]; M.cam.x=land[0]; M.cam.y=land[1]; }
       M.setTarget(rp); run(600, ()=>{ if(!G.p.act&&!G.p.target&&rp.ripe) M.setTarget(rp); }); return JSON.stringify({fish:M.invCount('fish'), land:!!land, toasts:G.toasts.map(t=>t.text)}); })()""")
    print('fishing', r)
    # --- snare
    r = await ev("""(()=>{ fresh({twigs:4, grass:8}); craftId('trap'); const pos=place('trap'); const tr=G.objects.find(o=>o.t==='trap'); const h=M.spawnEnt('hare', tr.x+0.1, tr.y+0.1, {}); run(10); const caught=tr.caught; M.setTarget(tr); run(60); return JSON.stringify({caught, meat:M.invCount('meat'), uses:tr.uses}); })()""")
    print('snare', r)
    # --- gear: crown, helm, satchel
    r = await ev("""(()=>{ fresh({petals:8, grass:4, wool:4, silk:2, rope:2}); craftId('crown'); M.useSlot(slotOf('crown')); const crown=G.eq.head&&G.eq.head.id; const wbx=nearObj('workbench'); tp(wbx.x+1.2, wbx.y+0.8); craftId('satchel'); M.useSlot(slotOf('satchel'));
       return JSON.stringify({crown, invSize:G.invSize, head:G.eq.head}); })()""")
    print('gear', r)
    # --- night 2: wisps & hounds
    r = await ev("""(()=>{ fresh({spear:1}); M.useSlot(0); G.day=2; G.t=0.7; tp(G.spawn[0],G.spawn[1]); run(30); G.t=0.73; let maxH=0, wisps=0, bolts=0; run(60*40, ()=>{ const hs=G.ents.filter(e=>e.type==='hound').length; maxH=Math.max(maxH,hs); wisps=Math.max(wisps,G.ents.filter(e=>e.type==='wisp').length); bolts=Math.max(bolts,G.ents.filter(e=>e.type==='bolt').length); G.p.hp=150; });
       return JSON.stringify({maxHounds:maxH, wisps, bolts, wave:G.wave, mode:G.mode}); })()""")
    print('night2', r)
    await shot('night2')
