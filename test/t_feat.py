import json
async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def shot(n): await pg.screenshot(path=f'/home/claude/game/test/ft_{n}.png')
    await ev("""(()=>{ const M=__M,G=M.G; M.UI.help=false; window.M=M; window.G=G; G.t=0.25; G.p.hp=150; G.p.hunger=120;
      window.btn=(label)=>{ const r=M.UI.regions.filter(r=>r.label===label).pop(); return r?[r.x+r.w/2, r.y+r.h/2]:null; };
      window.place=(id)=>{ const i=G.inv.findIndex(s=>s&&s.id===id); if(i<0) return 'missing '+id; M.useSlot(i); for(let r=1.4;r<4;r+=0.4) for(let a=0;a<6.28;a+=0.4){ const x=G.p.x+Math.cos(a)*r,y=G.p.y+Math.sin(a)*r; if(M.placeValid(x,y)){ M.placeStructure(x,y); return true; } } return 'no spot'; };
      window.lastObj=(t)=>G.objects.filter(o=>o.t===t&&!o.dead).pop(); M.step(1/60); })()""")
    # 1) the garden: craft at a workbench, plant, grow, harvest
    r = await ev("""(()=>{ G.inv.fill(null); ['log','grass','stone','rope','twigs'].forEach(id=>M.invAdd(id,12)); const c=id=>M.craft(M.RECIPES.find(r=>r.id===id));
      c('workbench'); const pw=place('workbench'); c('garden'); const pg=place('garden'); const g=lastObj('garden'); const ckCost=M.RECIPES.find(r=>r.id==='garden');
      M.useGarden(g); const noSeed=G.toasts.map(t=>t.text).pop();
      M.invAdd('seeds',3); M.useGarden(g); const planted=g.plantedAt!=null, seedsLeft=M.invCount('seeds');
      for(let i=0;i<30;i++) M.step(1/60); M.draw();
      return JSON.stringify({pw, pg, tab:ckCost.tab, st:ckCost.st, noSeed, planted, seedsLeft, q0:+M.gardenQ(g).toFixed(3), growT:M.GROW_T}); })()""")
    print('garden', r)
    await ev("(()=>{ const g=lastObj('garden'); M.cam.x=g.x; M.cam.y=g.y; G.clock=g.plantedAt+M.GROW_T*0.15; M.draw(); })()"); await shot('garden_sprout')
    await ev("(()=>{ const g=lastObj('garden'); G.clock=g.plantedAt+M.GROW_T*0.6; M.draw(); })()"); await shot('garden_leafy')
    r = await ev("""(()=>{ const g=lastObj('garden'); M.useGarden(g); const mid=G.toasts.map(t=>t.text).pop(); G.clock=g.plantedAt+M.GROW_T*1.01; M.draw();
      const js=JSON.stringify(M.snapshot()); M.restoreSave(JSON.parse(js)); window.G=M.G; const g2=M.G.objects.filter(o=>o.t==='garden').pop(); const qAfterLoad=M.gardenQ(g2); M.draw(); return JSON.stringify({mid, qAfterLoad}); })()""")
    print('growing', r); await shot('garden_ripe')
    r = await ev("""(()=>{ const g=lastObj('garden'); M.UI.hoverObj=g; const root0=M.invCount('sunroot'); M.setTarget(g); for(let i=0;i<120;i++) M.step(1/60); return JSON.stringify({sunroot:M.invCount('sunroot')-root0, seeds:M.invCount('seeds'), replantable:g.plantedAt==null, harvests:G.stats.harvests}); })()""")
    print('harvest', r)
    # 2) seeds from berry bushes
    r = await ev("""(()=>{ let picks=0, seeds0=M.invCount('seeds'); const bushes=G.objects.filter(o=>o.t==='bush'); for(const b of bushes.slice(0,25)){ b.ripe=true; G.p.x=b.x+0.6; G.p.y=b.y+0.3; M.setTarget(b); for(let i=0;i<90;i++) M.step(1/60); picks++; } return JSON.stringify({picks, seedsGained:M.invCount('seeds')-seeds0}); })()""")
    print('bush seeds', r)
    # 3) the new dishes cook
    r = await ev("""(()=>{ M.invAdd('sunroot',6); M.invAdd('meat',2); M.invAdd('berries',4); const out={}; for(const id of ['hash','rootpie']){ const d=M.DISHES.find(q=>q.id===id); const pot={cooking:null}; const ok=Object.keys(d.cost).every(k=>M.invCount(k)>=d.cost[k]); out[id]=ok; } out.items=['hash','rootpie','sunroot_c'].map(id=>M.ITEMS[id].n); out.cookable=M.ITEMS.sunroot.cook; return JSON.stringify(out); })()""")
    print('dishes', r)
    # 4) dodge roll: through a hound's lunge, into a pond's edge, cooldown, inventory blocks it
    r = await ev("""(()=>{ G.t=0.3; G.ents.forEach(e=>{ if(e.type==='hound'||e.type==='hollow') e.dead=true; }); const p=G.p; let x0=p.x, y0=p.y;
      M.setKeys({}); const ok1=M.tryRoll(); let steps=0; while(G.p.roll && steps<60){ M.step(1/60); steps++; } const moved=Math.hypot(p.x-x0,p.y-y0);
      const cd=M.tryRoll(); for(let i=0;i<60;i++) M.step(1/60); const ok2=M.tryRoll(); for(let i=0;i<30;i++) M.step(1/60);
      M.openInv(null); const inInv=M.tryRoll(); M.closeInv(); for(let i=0;i<60;i++) M.step(1/60);
      // a hound mid-lunge: roll at the right moment and take nothing
      const h=M.spawnEnt('hound', p.x+1.2, p.y); let hp0=p.hp, rolled=false, minHp=p.hp, dodged=false; for(let i=0;i<240;i++){ if(!rolled && (h.st==='lunge'||h.st==='wind')){ rolled=M.tryRoll(); } M.step(1/60); if(G.floats.some(f=>f.s==='Dodged')) dodged=true; if(G.p.roll==null && rolled) break; }
      h.dead=true; return JSON.stringify({ok1, steps, moved:+moved.toFixed(2), cdBlocked:!cd, ok2, inInvBlocked:!inInv, rolledAtHound:rolled, dodged, hpLost:hp0-p.hp, rolls:G.stats.rolls}); })()""")
    print('roll', r)
    r = await ev("""(()=>{ const p=G.p; const pond=G.objects.find(o=>o.t==='ripple'); let px=null; for(let r=1;r<6&&!px;r+=0.25) for(let a=0;a<6.28;a+=0.2){ const x=pond.x+Math.cos(a)*r,y=pond.y+Math.sin(a)*r; if(M.walkable(x,y)){ px=[x,y,a]; break; } }
      p.x=px[0]; p.y=px[1]; M.cam.x=p.x; M.cam.y=p.y; for(let i=0;i<70;i++) M.step(1/60); const dx=Math.cos(px[2]+Math.PI), dy=Math.sin(px[2]+Math.PI); p.fx=dx; p.fy=dy; M.UI.mx=640+(dx-dy)*200; M.UI.my=360+(dx+dy)*120; M.tryRoll(); let i=0; while(p.roll&&i<60){ M.step(1/60); i++; } return JSON.stringify({walkableAfter:M.walkable(p.x,p.y), ground:M.walkable(p.x,p.y)}); })()""")
    print('roll into pond edge', r)
    # roll mid-screenshot (afterimages)
    await ev("(()=>{ const p=G.p; M.UI.mx=900; M.UI.my=300; for(let i=0;i<60;i++) M.step(1/60); M.tryRoll(); for(let i=0;i<7;i++) M.step(1/60); M.draw(); })()"); await shot('roll')
    # 5) map pins
    r = await ev("""(()=>{ M.UI.mapBig=true; M.draw(); const reg=M.UI.regions.filter(r=>r.fn && r.w<1200 && r.h<700 && r.w>200).pop(); return JSON.stringify(reg?[reg.x,reg.y,reg.w,reg.h]:null); })()""")
    rect = json.loads(r); print('map rect', rect)
    cx, cy = rect[0] + rect[2]/2, rect[1] + rect[3]/2
    await pg.mouse.click(cx, cy); await pg.wait_for_timeout(80); await pg.mouse.click(cx + 40, cy + 30); await pg.wait_for_timeout(80)
    n2 = await ev("(G.pins||[]).length")
    pin = json.loads(await ev("JSON.stringify(G.pins[0])")); print('pins after 2 clicks', n2, pin)
    await shot('map_pins')
    sx = await ev("Math.min(innerWidth*0.42, innerHeight*0.75)/220"); top = await ev("innerHeight/2 - Math.min(innerWidth*0.42, innerHeight*0.75)*0.58")
    px = 640 + (pin['x'] - pin['y']) * sx; py = top + (pin['x'] + pin['y']) * sx * 0.58 - 9 * 1.2 * await ev("__M.UIK()")
    await pg.mouse.click(px, py); await pg.wait_for_timeout(80); n3 = await ev("(G.pins||[]).length"); print('pins after clicking pin 1', n3)
    r = await ev("(()=>{ const js=JSON.stringify(M.snapshot()); M.restoreSave(JSON.parse(js)); return JSON.stringify({pinsAfterLoad:(M.G.pins||[]).length}); })()"); print('pins saved', r)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(60)
    await ev("(()=>{ M.UI.help=true; M.draw(); })()"); await shot('help')
