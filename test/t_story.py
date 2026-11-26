import time
async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def shot(n): await pg.screenshot(path=f'/home/claude/game/test/st_{n}.png')
    await ev("""(()=>{const M=__M,G=M.G; window.M=M; window.G=G; M.UI.help=false;
      window.slotOf=id=>G.inv.findIndex(s=>s&&s.id===id); window.craftId=id=>M.craft(M.RECIPES.find(r=>r.id===id));
      window.place=id=>{const p=G.p; if(slotOf(id)<0) return 'NO KIT'; M.useSlot(slotOf(id)); for(let r=1.4;r<4;r+=0.5) for(let a=0;a<6.28;a+=0.4){const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r; if(M.placeValid(x,y)){M.placeStructure(x,y); return [x,y];}} return null;};
      window.obj=(t,f)=>G.objects.find(o=>o.t===t&&(!f||f(o)));
      window.tp=(x,y)=>{ for(let r=0;r<4;r+=0.25) for(let a=0;a<6.28;a+=0.5){ const px=x+Math.cos(a)*r, py=y+Math.sin(a)*r; if(M.walkable(px,py)){ G.p.x=px; G.p.y=py; M.cam.x=px; M.cam.y=py; G.p.target=null; G.p.act=null; G.p.path=null; return; } } };
      window.run=(n,fn)=>{ for(let i=0;i<n;i++){ if(fn) fn(); M.step(1/60); if(G.p.hp<60) G.p.hp=150; G.p.hunger=Math.max(G.p.hunger,100); G.p.san=Math.max(G.p.san,100); } M.draw(); };
      window.fresh=(o)=>{ G.inv.fill(null); G.eq.hand=null; for(const k in o) M.invAdd(k,o[k]); };
      window.st=()=>JSON.stringify({ch:G.story.ch, flames:G.story.flames, gnomon:G.story.gnomon, echo:Object.keys(G.story.echo).length, tick:!!G.tick, line:G.tick&&G.tick.line, ms:Object.keys(G.story.ms)});
    })()""")
    # intro card (forced, since tests skip it)
    await ev("(()=>{ M.UI.intro={i:0,start:performance.now()-2000}; M.draw(); })()"); await shot('intro')
    await ev("(()=>{ M.UI.intro=null; G.t=0.12; run(30); })()"); await shot('ch1')
    # chapter I
    r = await ev("""(()=>{ fresh({twigs:6, flint:6, log:4, grass:6}); craftId('axe'); craftId('campfire'); place('campfire'); run(90); return st(); })()""")
    print('after fire', r); await shot('tick_meet')
    r = await ev("""(()=>{ G.day=2; G.t=0.05; run(90); return st(); })()"""); print('day2', r)
    # chapter II
    r = await ev("""(()=>{ fresh({twigs:6, flint:6, log:6, grass:9, stone:6}); craftId('spear'); craftId('rope'); craftId('rope'); craftId('workbench'); place('workbench'); run(60);
       const e=obj('echo',o=>o.isle==='Home Isle'); tp(e.x+1.2,e.y+0.6); M.readEcho(e); M.draw(); return st(); })()"""); print('ch2', r); await shot('echo')
    r = await ev("""(()=>{ M.UI.echoCard=null; run(90); return st(); })()"""); print('ch3?', r); await shot('ch3')
    # journal
    await ev("(()=>{ M.UI.journal='story'; M.draw(); })()"); await shot('journal_story')
    await ev("(()=>{ M.UI.journal='echoes'; M.draw(); })()"); await shot('journal_echoes')
    await ev("(()=>{ M.UI.journal='milestones'; M.draw(); })()"); await shot('journal_ms')
    await ev("(()=>{ M.UI.journal=null; })()")
    # morning offering
    r = await ev("""(()=>{ const s=obj('shrine',o=>o.kind==='morning'); tp(s.x+1.6,s.y+0.8); run(60); M.useShrine(s); M.draw(); return st()+' ui:'+!!G.shrineUI; })()"""); print('morning panel', r); await shot('shrine_panel')
    r = await ev("""(()=>{ M.invAdd('feather',3); M.invAdd('petals',6); M.invAdd('honey',3); M.draw(); M.offerMorning(); run(60); return st(); })()"""); print('morning', r); await shot('morning_flame')
    # noon: the Colossus
    r = await ev("""(()=>{ fresh({spear:1}); M.useSlot(0); const c=G.ents.find(e=>e.elite==='colossus'); tp(c.x+2.6,c.y+0.4); run(150); const woke=c.st; M.draw(); return woke+' '+c.hp; })()"""); print('colossus', r); await shot('colossus')
    r = await ev("""(()=>{ const c=G.ents.find(e=>e.elite==='colossus'); c.hp=30; M.setTarget(c); run(400, ()=>{ if(!G.p.act&&!G.p.target&&!c.dead) M.setTarget(c); }); return st()+' dead:'+c.dead; })()"""); print('noon', r)
    # dusk: the brood nest and queen
    r = await ev("""(()=>{ const b=obj('broodnest'); tp(b.x+1.6,b.y+0.8); M.setTarget(b); let maxW=0; run(900, ()=>{ maxW=Math.max(maxW,G.ents.filter(e=>e.type==='weaver'&&!e.dead&&Math.hypot(e.x-b.x,e.y-b.y)<10).length); if(!b.dead){ if(!G.p.act&&!G.p.target) M.setTarget(b);} }); const q=G.ents.find(e=>e.elite==='queen'); M.draw(); return 'nestDead:'+b.dead+' maxW:'+maxW+' queen:'+(q?q.hp:'none'); })()"""); print('brood', r); await shot('queen')
    r = await ev("""(()=>{ const q=G.ents.find(e=>e.elite==='queen'); if(!q) return 'no queen'; q.hp=30; M.setTarget(q); run(400, ()=>{ if(!G.p.act&&!G.p.target&&!q.dead) M.setTarget(q); }); return st(); })()"""); print('dusk', r)
    # midnight vigil
    r = await ev("""(()=>{ G.ents=G.ents.filter(e=>e.type!=='weaver'); const s=obj('shrine',o=>o.kind==='midnight'); tp(s.x+1.2,s.y+0.6); G.t=0.74; run(20); M.useShrine(s); const v=!!G.vigil; run(60*20); M.draw(); return 'vigil:'+v+' t:'+(G.vigil?G.vigil.t.toFixed(1):'-')+' spirits:'+G.ents.filter(e=>['hollow','wisp','husk'].includes(e.type)).length; })()"""); print('vigil', r); await shot('vigil')
    r = await ev("""(()=>{ const s=obj('shrine',o=>o.kind==='midnight'); run(60*30, ()=>{ G.p.x=s.x+1.2; G.p.y=s.y+0.6; }); return st(); })()"""); print('midnight', r)
    # chapter IV: the Sundial
    r = await ev("""(()=>{ const B=G.boss_isle; tp(B.cx+3,B.cy+3); G.t=0.3; run(60); const brs=G.objects.filter(o=>o.t==='brazier'); brs.forEach(b=>M.useObj(b)); run(200); M.draw(); return st()+' braziers:'+brs.map(b=>b.flame).join(','); })()"""); print('sundial', r); await shot('sundial')
    r = await ev("""(()=>{ fresh({blade:1}); M.useSlot(0); M.invAdd('essence',3); const al=obj('altar'); tp(al.x+1.2,al.y+1.2); M.setTarget(al); run(120); return 'eclipse:'+G.eclipse; })()"""); print('altar', r)
    r = await ev("""(()=>{ const b=G.boss; if(!b) return 'no boss'; run(200); b.hp=20; run(600, ()=>{ if(G.boss && !G.p.act && !G.p.target && G.boss.st!=='rise') M.setTarget(G.boss); }); run(200); return st()+' mode:'+G.mode+' won:'+G.won; })()"""); print('umbra', r)
    await ev("__M.draw()"); await shot('epilogue')
