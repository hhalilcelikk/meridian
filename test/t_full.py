import json
async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def steps(n): await ev(f"for(let i=0;i<{n};i++) __M.step(1/60); __M.draw();")
    async def shot(name): await pg.screenshot(path=f'/home/claude/game/test/f_{name}.png')
    # ---------- setup ----------
    await ev("""(()=>{const M=__M,G=M.G; G.t=0.15; G.p.hp=150; G.p.hunger=60; M.UI.help=false;
      ['log','grass','twigs','stone','flint','meat','berries','petals','crystal'].forEach(id=>M.invAdd(id,10));
      window.slotOf=id=>G.inv.findIndex(s=>s&&s.id===id);
      window.place=id=>{const p=G.p; M.useSlot(slotOf(id)); for(let r=1.4;r<4;r+=0.5) for(let a=0;a<6.28;a+=0.4){const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r; if(M.placeValid(x,y)){M.placeStructure(x,y); return [x,y];}} return null;};
      window.craftId=id=>M.craft(M.RECIPES.find(r=>r.id===id));})()""")
    # ---------- campfire + cooking at fire ----------
    r = await ev("""(()=>{const M=__M,G=M.G; craftId('campfire'); const pos=place('campfire'); const f=G.fires.find(o=>o.t==='campfire'&&!o.dead);
      return JSON.stringify({pos, fire: f&&{fuel:f.fuel|0}});})()""")
    print('campfire', r)
    await ev("(()=>{const M=__M,G=M.G; G.sel=slotOf('meat'); M.setTarget(G.fires.find(o=>o.t==='campfire'&&!o.dead));})()")
    await steps(120)
    print('cooked meat:', await ev("__M.invCount('meat_c')"), 'raw left:', await ev("__M.invCount('meat')"))
    # ---------- cookpot via real mouse click ----------
    r = await ev("""(()=>{const M=__M,G=M.G; craftId('cookpot'); const pos=place('cookpot'); const pot=G.objects.find(o=>o.t==='cookpot'&&!o.dead); M.setTarget(pot); return JSON.stringify(pos);})()""")
    await steps(120)
    print('cookpot at', r, 'ui open:', await ev("!!__M.G.cookUI"))
    k = await ev("__M.UIK()")
    w = 2*300*k + 24*k; h = 80*k + ((await ev('__M.DISHES.length')) + 1)//2*68*k; x = 1280/2 - w/2; y = 720/2 - h/2 - 24*k
    await shot('cookpot_ui')
    await pg.mouse.click(x + 12*k + 100*k, y + 66*k + 30*k)
    print('pot cooking:', await ev("JSON.stringify(__M.G.objects.find(o=>o.t==='cookpot').cooking)"))
    await steps(400)
    r = await ev("""(()=>{const M=__M,G=M.G; const d=G.ents.find(e=>e.type==='drop'&&e.item==='stew'&&!e.dead); if(d) M.setTarget(d); return !!d;})()""")
    await steps(120)
    print('stew drop:', r, 'stew in inv:', await ev("__M.invCount('stew')"))
    print('hunger before eat:', await ev("__M.G.p.hunger|0"))
    await ev("__M.useSlot(slotOf('stew'))")
    print('hunger after eat:', await ev("__M.G.p.hunger|0"))
    # ---------- combat vs a Hollow (a daytime shade, so it does not dissolve) ----------
    await ev("""(()=>{const M=__M,G=M.G; craftId('spear'); M.useSlot(slotOf('spear')); G.p.hp=150;
      window.H=M.spawnEnt('hollow', G.p.x+2.5, G.p.y+0.5, {shade:true}); H.rise=1;})()""")
    log = []
    for sec in range(8):
        r = await ev("""(()=>{const M=__M,G=M.G,p=G.p; if(!H.dead && !p.act && !p.target) M.setTarget(H); for(let i=0;i<60;i++) M.step(1/60); M.draw();
            return [H.dead?'dead':H.st, H.hp|0, p.hp|0, +Math.hypot(H.x-p.x,H.y-p.y).toFixed(2), p.target?'T':'-', p.act?p.act.k:'-', p.path?p.path.length:'-', M.lightAt(H.x,H.y).toFixed(2), +p.x.toFixed(2), +p.y.toFixed(2)];})()""")
        log.append(r)
        if sec == 0: await shot('combat')
        if r[0] == 'dead': break
    print('combat log', log)
    await steps(60)
    r = await ev("""(()=>{const M=__M,G=M.G; const d=G.ents.find(e=>e.type==='drop'&&e.item==='essence'&&!e.dead); if(d) M.setTarget(d); return !!d;})()""")
    await steps(120)
    print('essence drop:', r, 'essence:', await ev("__M.invCount('essence')"))
    # ---------- boss ----------
    r = await ev("""(()=>{const M=__M,G=M.G; M.invAdd('essence',6); M.invAdd('rope',3); craftId('workbench'); place('workbench'); craftId('blade'); M.useSlot(slotOf('blade'));
      G.story.gnomon=true; const al=G.objects.find(o=>o.t==='altar'); G.p.x=al.x+1.3; G.p.y=al.y+1.3; M.cam.x=G.p.x; M.cam.y=G.p.y; G.p.hp=150; G.p.san=150; G.p.hunger=150;
      M.setTarget(al); for(let i=0;i<90;i++) M.step(1/60); M.draw(); return JSON.stringify({eclipse:G.eclipse, boss:!!G.boss, hand:G.eq.hand&&G.eq.hand.id, ess:M.invCount('essence')});})()""")
    print('boss start', r)
    await steps(60); await shot('boss_rise')
    seen = set(); log = []
    for sec in range(40):
        r = await ev("""(()=>{const M=__M,G=M.G,p=G.p,b=G.boss; if(!b) return ['gone',0,0,0,G.mode];
            for(let i=0;i<60;i++){ if(!p.act && !p.target && b.st!=='rise') M.setTarget(b); M.step(1/60); if(p.hp<60) p.hp=150; }
            M.draw(); return [b.st, b.hp|0, b.phase, p.hp|0, G.mode, !!G.erase, G.ents.filter(e=>e.type==='orb'&&!e.dead).length, G.ents.filter(e=>e.type==='hollow'&&!e.dead).length];})()""")
        log.append(r)
        if r[0] == 'gone' or r[4] != 'play': break
        if r[5] and 'erase' not in seen: seen.add('erase'); await shot('boss_erase')
        if r[6] and 'orbs' not in seen: seen.add('orbs'); await shot('boss_orbs')
        if r[2] == 2 and 'p2' not in seen: seen.add('p2'); await shot('boss_p2')
        if sec == 14 and r[1] > 500: await ev("__M.G.boss.hp = __M.G.boss.max*0.28")
        if sec == 24 and r[1] > 50: await ev("__M.G.boss.hp = 40")
    for row in log: print(' ', row)
    await steps(30); await shot('win')
    print('mode', await ev("__M.G.mode"), 'won', await ev("__M.G.won"))
    # ---------- death ----------
    await ev("""(()=>{const M=__M,G=M.G; G.mode='play'; G.eclipse=false; G.t=0.8; G.p.hp=10; G.p.dark=9; G.p.darkTick=0; G.fires.forEach(f=>f.fuel=0); G.eq.hand=null;})()""")
    await steps(200)
    print('after dark: mode', await ev("__M.G.mode"), 'cause', await ev("__M.G.cause"))
    await shot('dead')
    # ---------- title ----------
    await pg.goto('file:///home/claude/game/dist/index.html'); await pg.wait_for_timeout(1500)
    await shot('title')
    print('title mode', await ev("typeof __M"))
