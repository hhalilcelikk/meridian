import json
BASE = 'file:///home/claude/game/dist/index.html'
HELPERS = """(()=>{ const M=__M; window.M=M;
  window.tp=(x,y)=>{ const G=M.G; for(let r=0;r<4;r+=0.25) for(let a=0;a<6.28;a+=0.5){ const px=x+Math.cos(a)*r, py=y+Math.sin(a)*r; if(M.walkable(px,py)){ G.p.x=px; G.p.y=py; M.cam.x=px; M.cam.y=py; G.p.target=null; G.p.act=null; G.p.path=null; return; } } };
  window.step=(n)=>{ for(let i=0;i<n;i++) M.step(1/60); M.draw(); };
  window.nearObj=(t)=>{ const G=M.G; let best=null,bd=1e9; G.objects.forEach(o=>{ if(o.t===t&&!o.dead){ const d=Math.hypot(o.x-G.p.x,o.y-G.p.y); if(d<bd){bd=d;best=o;} } }); return best; };
  window.fp=()=>{ const G=M.G, cnt={}; G.objects.forEach(o=>cnt['o:'+o.t]=(cnt['o:'+o.t]||0)+1); G.ents.forEach(e=>{ if(['tortoise','kite','tuft','hum','snapper','weaver','cairn','drop'].includes(e.type)) cnt['e:'+e.type]=(cnt['e:'+e.type]||0)+1; });
    const sumObj=G.objects.reduce((a,o)=>a+o.x*0.37+o.y*0.11+(o.hp||0)+(o.fuel||0)+(o.ripe?1:0)+(o.regrow||0)*0.01+(o.petals?2:0),0);
    let g=0; for(let i=0;i<G.ground.length;i++) g=(g*31+G.ground[i])>>>0; let ex=0; for(let i=0;i<G.explored.length;i++) ex+=G.explored[i];
    const chest=G.objects.find(o=>o.t==='chest');
    return { day:G.day, t:+G.t.toFixed(3), seed:G.seed, run:G.run, p:[G.p.x,G.p.y,G.p.hp,G.p.hunger,G.p.san].map(v=>+v.toFixed(1)), inv:G.inv.map(s=>s?s.id+':'+s.n:'-').join(' '), eq:Object.values(G.eq).map(s=>s?s.id:'-').join(','),
      flags:Object.keys(G.flags).sort().join(','), stats:JSON.stringify(G.stats), story:JSON.stringify({ch:G.story.ch, fl:G.story.flames, echo:Object.keys(G.story.echo).sort(), vis:Object.keys(G.story.visited).sort(), gn:G.story.gnomon}),
      cnt:JSON.stringify(Object.entries(cnt).sort()), sumObj:+sumObj.toFixed(0), ground:g, explored:ex, fires:G.fires.map(f=>f.t+':'+Math.round(f.fuel)+(f.flame?':'+f.flame:'')).sort().join(','), uid:G.uid, tick:!!G.tick,
      colossus:(G.ents.find(e=>e.elite==='colossus')||{}).hp, homes:G.ents.filter(e=>e.type==='weaver'&&e.home).length, hives:G.ents.filter(e=>e.type==='hum'&&e.hive).length, cells:G.cell.reduce((a,c)=>a+(c?c.length:0),0),
      chest:chest?chest.store.filter(Boolean).map(s=>s.id+':'+s.n).join(' '):null, isles:G.islands.length, boss:!!G.boss_isle&&G.boss_isle.boss===true }; };
})()"""
def diff(a, b):
    out = []
    for k in a:
        if a[k] != b.get(k): out.append((k, a[k], b.get(k)))
    return out
async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def shot(n): await pg.screenshot(path=f'/home/claude/game/test/sv_{n}.png')
    await pg.goto(BASE + '?test=1&save=1&seed=1234'); await pg.wait_for_timeout(600); await ev(HELPERS)
    # the ground undersides rebuild exactly from the ground alone
    r = await ev("""(()=>{ const out={}; for(const sd of [1234,99,42]){ M.newGame(sd); const a=M.G.under, b=M.computeUnder(); let bad=0; for(let i=0;i<a.length;i++) if(Math.abs(a[i]-b[i])>1e-6) bad++; out[sd]=bad; } M.startPlay(1234); return JSON.stringify(out); })()""")
    print('under mismatches per seed', r)
    # build a lived-in world: tools, a camp, a stocked crate, chopped trees, picked bushes, story progress, a wounded Colossus, loot on the ground
    r = await ev("""(()=>{ const G=M.G; G.p.hp=150; ['twigs','grass','log','stone','flint','silk'].forEach(id=>M.invAdd(id,20));
      const c=id=>M.craft(M.RECIPES.find(r=>r.id===id)); c('rope'); c('rope'); c('rope'); c('rope'); c('axe'); c('spear'); c('workbench'); c('campfire');
      const slot=id=>G.inv.findIndex(s=>s&&s.id===id); const place=id=>{ if(slot(id)<0) return 'missing '+id; M.useSlot(slot(id)); const p=G.p; for(let r=1.5;r<4;r+=0.5) for(let a=0;a<6.28;a+=0.4){ const x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r; if(M.placeValid(x,y)){ M.placeStructure(x,y); return true; } } return false; };
      const pl=[place('workbench'), place('campfire')]; c('boards'); c('boards'); c('boards'); c('chest'); pl.push(place('chest')); const ch=G.objects.find(o=>o.t==='chest'); ch.store[0]={id:'log',n:7}; ch.store[3]={id:'silk',n:2};
      M.useSlot(slot('spear'));
      const pine=nearObj('pine'); pine.hp=1; const bush=nearObj('bush'); bush.ripe=false; bush.regrow=G.clock+300; const bl=nearObj('bloom'); bl.petals=false;
      G.story.flames.morning='held'; G.story.echo['Home Isle']=true; G.story.visited['Home Isle']=true; G.flags.spear=true;
      const col=G.ents.find(e=>e.elite==='colossus'); col.hp=512; M.spawnEnt('drop', G.p.x+1, G.p.y+0.5, {item:'fang', n:2, z:0, vz:0, r:0.2});
      G.day=3; G.t=0.42; G.stats.kills=7; G.p.hunger=101.5; G.p.san=88.25; step(30);
      return JSON.stringify({pl, inv:G.inv.filter(Boolean).map(s=>s.id+':'+s.n).join(' '), hand:G.eq.hand&&G.eq.hand.id, fires:G.fires.length}); })()""")
    print('setup', r)
    # in-memory round trip
    r = await ev("""(()=>{ const a=fp(); const t0=performance.now(); const snap=M.snapshot(); const t1=performance.now(); const js=JSON.stringify(snap); const t2=performance.now();
      M.restoreSave(JSON.parse(js)); const t3=performance.now(); M.G.run=a.run; const b=fp(); step(600); const c=fp();
      return JSON.stringify({a, b, sizeKB:+(js.length/1024).toFixed(1), parts:{objects:JSON.stringify(snap.objects).length, ents:JSON.stringify(snap.ents).length, ground:snap.ground.length, explored:snap.explored.length}, ms:{snapshot:+(t1-t0).toFixed(1), stringify:+(t2-t1).toFixed(1), restore:+(t3-t2).toFixed(1)}, after600:{day:c.day, hp:c.p[2], ents:c.cnt}}); })()""")
    d = json.loads(r)
    print('roundtrip size', d['sizeKB'], 'KB', d['parts'], 'timing ms', d['ms'])
    print('roundtrip diffs', diff(d['a'], d['b']))
    print('after 10s of play', d['after600']['day'], d['after600']['hp'])
    # write the real save, read the meta
    r = await ev("""(()=>{ const t0=performance.now(); const ok=M.saveWrite('save'); const ms=performance.now()-t0; return JSON.stringify({ok, ms:+ms.toFixed(1), meta:M.SAVE_META, bytes:localStorage.getItem('meridian.save').length, fp:fp()}); })()""")
    w = json.loads(r); print('saveWrite', w['ok'], w['ms'], 'ms', w['bytes'], 'chars', w['meta'])
    # reload the page and continue
    await pg.goto(BASE + '?test=1&save=1&cont=1'); await pg.wait_for_timeout(700); await ev(HELPERS)
    r = await ev("""(()=>JSON.stringify({mode:M.MODE, gmode:M.G.mode, fp:fp(), banner:M.G.banner&&M.G.banner.sub}))()""")
    c = json.loads(r); print('continued', c['mode'], c['gmode'], c['banner']); print('reload diffs', diff(w['fp'], c['fp']))
    await ev("step(90)"); await shot('continued')
    # autosave after 20 s, dawn checkpoint, death, rise at dawn
    r = await ev("""(()=>{ const G=M.G; G.t=0.1; step(2); const dawn=M.SAVE_META.dawn; const logs0=M.invCount ? 0 : 0; step(1250); const auto=!!M.SAVE_META.save && Date.now()-M.SAVE_META.save.at<3000;
      const kills0=G.stats.kills; G.stats.kills=999; const invDawn=JSON.stringify(G.inv.filter(Boolean).map(s=>s.id+':'+s.n)); G.p.hp=4; M.die('dark'); const afterDeath={mode:G.mode, save:!!localStorage.getItem('meridian.save'), dawn:!!localStorage.getItem('meridian.dawn')};
      M.draw(); return JSON.stringify({dawn, auto, kills0, invDawn, afterDeath}); })()""")
    print('dawn/auto/death', r)
    await shot('dead')
    r = await ev("""(()=>{ const ok=M.riseAtDawn(); const G=M.G; step(60); return JSON.stringify({ok, mode:G.mode, day:G.day, hp:G.p.hp|0, hunger:G.p.hunger|0, kills:G.stats.kills, inv:JSON.stringify(G.inv.filter(Boolean).map(s=>s.id+':'+s.n)), rises:G.stats.rises, saveBack:!!localStorage.getItem('meridian.save'), banner:G.banner&&G.banner.sub}); })()""")
    print('rise', r)
    # pause saves and shows status
    await ev("(()=>{ M.G.mode='pause'; M.draw(); })()"); await shot('pause')
    r = await ev("(()=>JSON.stringify({savedOnPause: Date.now()-M.SAVE_META.save.at < 2000}))()"); print('pause', r)
    await ev("(()=>{ M.G.mode='play'; })()")
    # nothing is written during the eclipse
    r = await ev("""(()=>{ const G=M.G; const before=M.SAVE_META.save.at; M.startBoss(); const can=M.canSave(); step(1300); const after=M.SAVE_META.save.at; G.eclipse=false; G.boss=null; G.ents.forEach(e=>{ if(e.type==='boss'||e.type==='orb') e.dead=true; }); return JSON.stringify({canSaveInEclipse:can, wroteDuringEclipse: after!==before}); })()""")
    print('eclipse', r)
    # the title screen with a save, outside test mode
    await pg.goto(BASE); await pg.wait_for_timeout(900); await shot('title')
    k = await pg.evaluate("Math.min(Math.max(Math.min(innerWidth/1180, innerHeight/680),0.62),1.2)")
    y = 720 * 0.47
    await pg.mouse.click(640, y + 92 * k + 22 * k); await pg.wait_for_timeout(150); await shot('title_confirm')
    await pg.mouse.click(640, y + 26 * k); await pg.wait_for_timeout(700); await shot('title_continue')
    # a brand new world wipes the old save
    await pg.goto(BASE + '?test=1&save=1&seed=77'); await pg.wait_for_timeout(600); await ev(HELPERS)
    r = await ev("""(()=>{ const m0=M.SAVE_META; step(3); return JSON.stringify({metaAfterNew:m0, dawnAfterFirstStep:M.SAVE_META&&M.SAVE_META.dawn&&M.SAVE_META.dawn.day, save:!!localStorage.getItem('meridian.save')}); })()""")
    print('new world', r)
