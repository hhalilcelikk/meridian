import json, random
# Random real input across every screen, with world perturbations, checking invariants as it goes.
CHECK = """(()=>{ const M=__M, G=M.G, bad=[]; if(!G) return ['no G'];
  const IT=M.ITEMS;
  G.inv.forEach((s,i)=>{ if(!s) return; if(!IT[s.id]) bad.push('inv '+i+' unknown '+s.id); else { const st=IT[s.id].stack||1; if(!(s.n>=1)) bad.push('inv '+i+' n='+s.n+' '+s.id); if(s.n>st) bad.push('inv '+i+' over stack '+s.id+' '+s.n+'/'+st); if(IT[s.id].dur && !IT[s.id].thrown && !(s.dur>0)) bad.push('inv '+i+' dur '+s.dur+' '+s.id); } });
  for(let i=G.invSize;i<G.inv.length;i++) if(G.inv[i]) bad.push('item beyond invSize '+i);
  if(G.inv.length<G.invSize) bad.push('inv shorter than invSize');
  ['hand','head','body'].forEach(k=>{ const e=G.eq[k]; if(!e) return; if(!IT[e.id]) bad.push('eq '+k+' unknown'); else if(IT[e.id].slot!==k) bad.push('eq '+k+' wrong slot '+e.id); if(IT[e.id] && IT[e.id].thrown && !(e.n>=1)) bad.push('eq thrown n '+e.n); });
  const p=G.p; ['x','y','hp','hunger','san'].forEach(k=>{ if(!isFinite(p[k])) bad.push('player '+k+' '+p[k]); });
  if(p.hp>150.001||p.hunger>150.001||p.san>150.001) bad.push('stat over max '+[p.hp,p.hunger,p.san]);
  G.ents.forEach(e=>{ if(!isFinite(e.x)||!isFinite(e.y)) bad.push('ent NaN '+e.type); });
  G.objects.forEach(o=>{ if(!isFinite(o.x)||!isFinite(o.y)) bad.push('obj NaN '+o.t); if(o.store) o.store.forEach((s,i)=>{ if(s && (!IT[s.id]||!(s.n>=1)||s.n>(IT[s.id].stack||1))) bad.push('crate slot bad '+JSON.stringify(s)); }); });
  if(!isFinite(G.t)||!isFinite(G.now)) bad.push('time NaN');
  return bad; })()"""
PERTURB = [
  "G.t=Math.random();",
  "G.t=0.75+Math.random()*0.2;",
  "['log','twigs','grass','flint','stone','crystal','rope','boards','bricks','silk','wool','feather','reeds','petals','berries','meat','fish','honey','essence','glimmer','sunstone','ingot','heart','shell','stinger','fang'].forEach(id=>M.invAdd(id, 1+Math.floor(Math.random()*15)));",
  "['axe','pickaxe','spear','blade','torch','lantern','cloak','plate','crown','helm','plumehat','coat','darts','flask','rod','sunlance','cleaver','satchel','bedroll','salve','stew','campfire','chest','workbench','cookpot','tent','trap','hearth','forge','ward','sunlamp'].sort(()=>Math.random()-0.5).slice(0,4).forEach(id=>M.invAdd(id, 1+Math.floor(Math.random()*3)));",
  "G.p.hp=Math.random()*150; G.p.hunger=Math.random()*150; G.p.san=Math.random()*150;",
  "for(let i=0;i<3;i++){ const t=['hollow','hound','wisp','husk','tuft','weaver','snapper','cairn','hum'][Math.floor(Math.random()*9)]; const a=Math.random()*6.28; M.spawnEnt(t, G.p.x+Math.cos(a)*5, G.p.y+Math.sin(a)*5); }",
  "{ const s=G.islands[Math.floor(Math.random()*G.islands.length)]; for(let r=0;r<6;r+=0.5){ const a=Math.random()*6.28, x=s.cx+Math.cos(a)*r, y=s.cy+Math.sin(a)*r; if(M.walkable(x,y)){ G.p.x=x; G.p.y=y; M.cam.x=x; M.cam.y=y; G.p.path=null; G.p.target=null; break; } } }",
  "{ const f=M.mkObj('campfire', G.p.x+1.2, G.p.y+0.6, {fuel: Math.random()*100}); G.fires.push(f); }",
  "{ const c=M.mkObj('chest', G.p.x-1.2, G.p.y+0.4, {store:new Array(12).fill(null)}); G.chestUI=c; }",
  "{ const c=M.mkObj('cookpot', G.p.x+0.4, G.p.y-1.3, {}); G.cookUI=c; }",
  "{ const w=M.mkObj('workbench', G.p.x-0.6, G.p.y-1.4, {}); }",
  "G.sel=Math.floor(Math.random()*G.invSize); M.useSlot(G.sel);",
  "for(let i=0;i<G.invSize;i++) if(Math.random()<0.3) M.useSlot(i);",
  "M.craft(M.RECIPES[Math.floor(Math.random()*M.RECIPES.length)]);",
  "for(let i=0;i<240;i++) M.step(1/60);",
  "for(let i=0;i<900;i++) M.step(1/60);",
  "M.unequip(['hand','head','body'][Math.floor(Math.random()*3)]);",
  "M.actNearest();",
  "M.UI.mapBig=!M.UI.mapBig;",
  "M.UI.journal=['story','echoes','milestones'][Math.floor(Math.random()*3)];",
  "M.UI.guide=!M.UI.guide;",
  "G.tab=M.RECIPES[Math.floor(Math.random()*M.RECIPES.length)].tab;",
  "M.restoreSave(JSON.parse(JSON.stringify(M.snapshot())));",
  "G.p.hp=0.5; M.hurtPlayer(5,'hollow');",
  "if(!G.eclipse && Math.random()<0.3){ M.invAdd('essence',3); M.startBoss(); }",
  "{ const ids=['campfire','chest','workbench','trap','hearth','ward','sunlamp','tent','cookpot','forge']; const id=ids[Math.floor(Math.random()*ids.length)]; M.invAdd(id,1); const i=G.inv.findIndex(s=>s&&s.id===id); if(i>=0){ M.useSlot(i); for(let k=0;k<12;k++){ const x=G.p.x+(Math.random()-0.5)*7, y=G.p.y+(Math.random()-0.5)*7; if(G.place && M.placeValid(x,y)){ M.placeStructure(x,y); break; } } G.place=null; } }",
  "{ const os=[]; M.objsNear(G.p.x,G.p.y,7,o=>{ if(!o.dead) os.push(o); }); const o=os[Math.floor(Math.random()*os.length)]; if(o) M.setTarget(o); for(let i=0;i<400;i++) M.step(1/60); }",
  "{ const es=G.ents.filter(e=>!e.dead && Math.hypot(e.x-G.p.x,e.y-G.p.y)<9); const e=es[Math.floor(Math.random()*es.length)]; if(e) M.setTarget(e); for(let i=0;i<300;i++) M.step(1/60); }",
  "G.day+=1+Math.floor(Math.random()*4);",
  "M.openInv(Math.random()<0.5 ? M.nearCrate() : null);",
  "{ const c=G.objects.find(o=>o.t==='chest'&&!o.dead); if(c){ G.p.x=c.x+0.8; G.p.y=c.y+0.4; M.openInv(c); for(let i=0;i<8;i++){ const a={kind:Math.random()<0.5?'bag':'crate', i:Math.floor(Math.random()*14)}, b={kind:['bag','crate','eq'][Math.floor(Math.random()*3)], i:0}; b.i=b.kind==='eq'?['hand','head','body'][Math.floor(Math.random()*3)]:Math.floor(Math.random()*14); M.invMove(a,b); } if(Math.random()<0.5) M.quickStack(); if(Math.random()<0.5) M.takeAll(); M.closeInv(); } }",
  "for(let i=0;i<6;i++){ const a={kind:'bag', i:Math.floor(Math.random()*G.invSize)}, b={kind:Math.random()<0.7?'bag':'eq', i:0}; b.i=b.kind==='eq'?['hand','head','body'][Math.floor(Math.random()*3)]:Math.floor(Math.random()*G.invSize); M.invMove(a,b); }",
  "M.sortStore(G.inv, G.invSize); M.splitSlot(Math.floor(Math.random()*G.invSize));",
  "for(let i=0;i<4;i++){ M.tryRoll(); for(let j=0;j<20;j++) M.step(1/60); }",
  "{ M.invAdd('garden',1); M.invAdd('seeds',3); const i=G.inv.findIndex(s=>s&&s.id==='garden'); if(i>=0){ M.useSlot(i); for(let k=0;k<12;k++){ const x=G.p.x+(Math.random()-0.5)*6, y=G.p.y+(Math.random()-0.5)*6; if(G.place && M.placeValid(x,y)){ M.placeStructure(x,y); break; } } G.place=null; } const g=G.objects.find(o=>o.t==='garden'&&!o.dead); if(g){ M.useGarden(g); G.clock+=Math.random()*300; M.useGarden(g); } }",
  "M.UI.mapBig=true; M.draw(); G.pins=(G.pins||[]); if(G.pins.length<12) G.pins.push({x:Math.random()*220, y:Math.random()*220});",
]
KEYS = ['KeyH','ShiftLeft','ShiftLeft','KeyI','Digit1','Digit2','Digit3','Digit5','Digit9','Digit0','KeyQ','Space','KeyE','KeyC','KeyG','KeyJ','KeyM','KeyX','KeyP','Escape','Enter','Tab','KeyI','KeyW','KeyA','KeyS','KeyD','ShiftLeft','KeyF','KeyR','KeyB']
async def run(pg):
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    seed = random.randrange(1, 10**6); random.seed(seed); print('fuzz seed', seed)
    await pg.evaluate("(()=>{ window.M=__M; window.G=__M.G; __M.UI.help=false; })()")
    W, H = 1280, 720
    viol = []
    for it in range(int(__import__('os').environ.get('FUZZ_N','1600'))):
        r = random.random()
        try:
            if r < 0.30:
                await pg.mouse.click(random.randrange(W), random.randrange(H), button=random.choice(['left','left','left','right']))
            elif r < 0.55:
                k = random.choice(KEYS)
                if k in ('KeyW','KeyA','KeyS','KeyD'):
                    await pg.keyboard.down(k); await pg.wait_for_timeout(random.randrange(30,200)); await pg.keyboard.up(k)
                else:
                    await pg.keyboard.press(k)
            elif r < 0.62:
                await pg.mouse.move(random.randrange(W), random.randrange(H)); await pg.mouse.wheel(0, random.choice([-200, 200]))
            elif r < 0.92:
                js = random.choice(PERTURB)
                await pg.evaluate("(()=>{ const M=__M, G=M.G; if(M.MODE!=='game'||!G) return; try{ " + js + " }catch(e){ window.__perr=(window.__perr||[]); window.__perr.push(String(e).slice(0,200)); } })()")
            else:
                # resurrect / leave screens so the run keeps exercising play
                await pg.evaluate("(()=>{ const M=__M, G=M.G; if(G.mode==='dead'||G.mode==='win'){ G.mode='play'; G.p.hp=150; } if(G.mode==='pause') G.mode='play'; M.UI.help=false; })()")
        except Exception as e:
            errs.append('driver: ' + str(e)[:200])
        if it % 25 == 0:
            await pg.evaluate("(()=>{ const M=__M; if(M.MODE==='game'){ for(let i=0;i<30;i++) M.step(1/60); M.draw(); } })()")
            bad = await pg.evaluate(CHECK)
            if bad: viol.append((it, bad[:4]))
            perr = await pg.evaluate("window.__perr||[]")
            if perr: errs.extend(['perturb: ' + p for p in perr]); await pg.evaluate("window.__perr=[]")
    print('page errors', len(errs))
    seen = {}
    for e in errs:
        key = e[:120]
        if key in seen: continue
        seen[key] = 1; print('  ERR', e)
    print('invariant violations', len(viol))
    for v in viol[:12]: print('  VIOL', v)
    st = await pg.evaluate("(()=>{ const G=__M.G; return JSON.stringify({mode:G.mode, day:G.day, inv:G.inv.filter(Boolean).length, ents:G.ents.length, objs:G.objects.length}); })()")
    print('end state', st)
