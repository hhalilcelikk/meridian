import json
async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def shot(n): await pg.screenshot(path=f'/home/claude/game/test/hv_{n}.png')
    await ev("""(()=>{const M=__M,G=M.G; M.UI.help=false; window.M=M; window.G=G;
      window.tp=(x,y)=>{ for(let r=0;r<4;r+=0.25) for(let a=0;a<6.28;a+=0.5){ const px=x+Math.cos(a)*r, py=y+Math.sin(a)*r; if(M.walkable(px,py)){ G.p.x=px; G.p.y=py; M.cam.x=px; M.cam.y=py; G.p.target=null; G.p.act=null; G.p.path=null; G.p.moveTo=null; return; } } };
      window.ring=(x,y,r,a0)=>{ for(let a=a0||0;a<a0+6.28;a+=0.2){ const px=x+Math.cos(a)*r, py=y+Math.sin(a)*r; if(M.walkable(px,py)) return [px,py]; } return [x+r,y]; };
      window.step=(n,fn)=>{ for(let i=0;i<n;i++){ if(fn) fn(i); M.step(1/60); } M.draw(); };
      G.day=4; G.t=0.75; G.p.hp=150; G.p.san=150; G.p.hunger=150; G.ents=G.ents.filter(e=>!['tuft','weaver','hum','snapper','cairn','kite'].includes(e.type)||Math.hypot(e.x-G.p.x,e.y-G.p.y)>30);
      const f=M.mkObj('campfire', G.p.x+0.8, G.p.y+0.8, {fuel:100}); G.fires.push(f); window.F=f; G.flags.placed_campfire=true; M.step(1/60); })()""")
    # 1) a full night crowd around a fed fire: nobody gets in, nobody lands a hit
    r = await ev("""(()=>{ const f=F, p=G.p; tp(f.x-0.9,f.y-0.6); const types=['hound','hound','hound','hollow','hollow','hollow','husk','wisp','wisp']; const made=[];
       types.forEach((t,i)=>{ const q=ring(f.x,f.y,10+(i%3),i*0.7); const e=M.spawnEnt(t,q[0],q[1], t==='hollow'?{}:{}); if(t==='hollow'||t==='husk') e.rise=1; made.push(e); });
       const hp0=p.hp; let minD={}, prowl=0, maxWatch=0, hurt=0, havenFrames=0, ex={};
       step(1500, (i)=>{ p.hp=Math.max(p.hp,1); if(G.p.haven) havenFrames++; if(G.p.haven) maxWatch=Math.max(maxWatch,G.p.haven.watch);
         made.forEach(e=>{ if(e.dead) return; const h=G.p.haven; if(!h) return; const d=Math.hypot(e.x-h.x,e.y-h.y)-(h.r+(e.r||0.3)); minD[e.type]=Math.min(minD[e.type]??99,d); if(e.prowl) prowl++; }); });
       const alive=made.filter(e=>!e.dead), atRim=alive.filter(e=>{ const h=G.p.haven; return h && Math.hypot(e.x-h.x,e.y-h.y) < h.r+4; }).length;
       return JSON.stringify({hpLost:hp0-p.hp, haven:!!G.p.haven, havenR:G.p.haven&&+G.p.haven.r.toFixed(2), havenFrames, maxWatch, alive:alive.length, atRim, prowlFrames:prowl,
         minGapToRing:Object.fromEntries(Object.entries(minD).map(([k,v])=>[k,+v.toFixed(2)])), urgent:(()=>{try{return null}catch(e){return null}})(), toasts:G.toasts.map(t=>t.text), tick:G.tick&&G.tick.line, seenHaven:!!G.story.seen.haven}); })()""")
    print('crowd', r)
    await shot('crowd')
    # 2) step out of the ring: the hounds come for you
    r = await ev("""(()=>{ const f=F, p=G.p, h=G.p.haven; const out=ring(f.x,f.y,h.r+3.2, Math.atan2(p.y-f.y,p.x-f.x)); tp(out[0],out[1]); const hp0=p.hp; let hits=0, last=p.hp;
       step(360, ()=>{ if(p.hp<last) hits++; last=p.hp; if(p.hp<40) p.hp=150; }); const back=ring(f.x,f.y,0.9,0); tp(back[0],back[1]); step(30);
       return JSON.stringify({hitsOutside:hits, havenNow:!!G.p.haven}); })()""")
    print('outside', r)
    # 3) the fire burns low: the ring shrinks and it warns you
    r = await ev("""(()=>{ const f=F; tp(f.x-0.7,f.y-0.5); const r0=G.p.haven&&G.p.haven.r; f.fuel=13; step(60); const r1=G.p.haven&&G.p.haven.r; const warned=G.toasts.some(t=>/fading/.test(t.text));
       f.fuel=0.05; let hits=0,last=G.p.hp; step(420, ()=>{ if(G.p.hp<last) hits++; last=G.p.hp; if(G.p.hp<40) G.p.hp=150; });
       return JSON.stringify({r0:+r0.toFixed(2), r1:r1&&+r1.toFixed(2), warned, havenAfterOut:!!G.p.haven, hitsAfterFireDied:hits}); })()""")
    print('lowfire', r)
    # 4) relight; an angry tuft herd at night circles a moment, then gives up and goes back to grazing
    r = await ev("""(()=>{ const f=F; f.fuel=100; G.ents.forEach(e=>{ if(['hound','hollow','husk','wisp','bolt'].includes(e.type)) e.dead=true; }); step(2); G.wave=null; G.hollowT=999;
       tp(f.x-0.7,f.y-0.5); const tufts=[]; for(let i=0;i<3;i++){ const q=ring(f.x,f.y,7+i,i*1.1); tufts.push(M.spawnEnt('tuft',q[0],q[1],{herd:999,hx:q[0],hy:q[1],angry:12})); }
       let minGap=99, hp0=G.p.hp; step(600, ()=>{ G.hollowT=999; const h=G.p.haven; tufts.forEach(t=>{ if(h) minGap=Math.min(minGap, Math.hypot(t.x-h.x,t.y-h.y)-h.r); }); });
       return JSON.stringify({hpLost:hp0-G.p.hp, minGap:+minGap.toFixed(2), calm:tufts.map(t=>+(t.calm||0).toFixed(1)), angry:tufts.map(t=>+(t.angry||0).toFixed(1)), st:tufts.map(t=>t.st)}); })()""")
    print('tufts', r)
    # 5) exemptions: a vigil spirit and the Colossus walk straight in
    r = await ev("""(()=>{ const f=F; G.t=0.76; G.ents.forEach(e=>{ if(e.type==='tuft') e.dead=true; }); step(2); tp(f.x-0.7,f.y-0.5); const q=ring(f.x,f.y,6,2.0); const v=M.spawnEnt('hollow',q[0],q[1],{vig:true}); v.rise=1; v.hp=v.max=9999;
       const q2=ring(f.x,f.y,7,4.0); const c=M.spawnEnt('cairn',q2[0],q2[1],{elite:'colossus',hx:q2[0],hy:q2[1],angry:5}); let vmin=99,cmin=99;
       step(600, ()=>{ G.hollowT=999; G.p.hp=150; const h=G.p.haven; if(!h) return; vmin=Math.min(vmin,Math.hypot(v.x-h.x,v.y-h.y)-h.r); cmin=Math.min(cmin,Math.hypot(c.x-h.x,c.y-h.y)-h.r); });
       v.dead=true; c.dead=true; step(2); return JSON.stringify({vigilSpiritGap:+vmin.toFixed(2), colossusGap:+cmin.toFixed(2)}); })()""")
    print('exempt', r)
    # 6) a wisp bolt fizzles at the ring; a hound struck from inside slinks away
    r = await ev("""(()=>{ G.t=0.76; step(2); const f=F, p=G.p; tp(f.x-0.7,f.y-0.5); step(2); const h=G.p.haven; const q=ring(f.x,f.y,h.r+3,1.0); const b=M.spawnEnt('bolt',q[0],q[1],{vx:(p.x-q[0])/3*3.6, vy:(p.y-q[1])/3*3.6, life:4, r:0.15}); const hp0=p.hp; step(120);
       const hd=M.spawnEnt('hound', ...ring(f.x,f.y,h.r+1.0,0.3)); step(90); const d0=Math.hypot(hd.x-h.x,hd.y-h.y); M.hitEnt(hd, 5, p.x, p.y); const shy=hd.shy; step(60); const d1=Math.hypot(hd.x-h.x,hd.y-h.y); step(240); const d2=Math.hypot(hd.x-h.x,hd.y-h.y);
       return JSON.stringify({boltDead:b.dead, hpLost:hp0-p.hp, shy:+(shy||0).toFixed(1), houndDist:[+d0.toFixed(2),+d1.toFixed(2),+d2.toFixed(2)], ringR:+h.r.toFixed(2)}); })()""")
    print('bolt+shy', r)
    # 7) daytime: the ring is gone, a dawn hound fades as before
    r = await ev("""(()=>{ G.t=0.99; step(200); const n=G.ents.filter(e=>e.type==='hound'&&!e.dead).length; G.t=0.2; step(300); return JSON.stringify({havenAtNoon:!!G.p.haven, ringCount:0, houndsAtDawn:n, houndsAtNoon:G.ents.filter(e=>e.type==='hound'&&!e.dead).length}); })()""")
    print('day', r)
