async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def shot(n): await pg.screenshot(path=f'/home/claude/game/test/g_{n}.png')
    await ev("""(()=>{const M=__M,G=M.G,p=G.p; G.t=0.2; M.UI.help=false;
      // clear the area
      G.objects.slice().forEach(o=>{ if(Math.hypot(o.x-p.x,o.y-p.y)<9 && o.t!=='stump') { o.dead=true; } });
      G.objects=G.objects.filter(o=>!o.dead); G.cell=G.cell.map(a=>a?a.filter(o=>!o.dead):a);
      G.ents=G.ents.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)>12);
      const put=(t,dx,dy,ex)=>{ if(M.placeValid) {} return M.mkObj(t,p.x+dx,p.y+dy,ex||{}); };
      ['reeds','redcap','bluecap','vein','bramble','nest','hive','plume','trap','workbench','forge','hearth','sunlamp','ward'].forEach((t,i)=>{ const o=put(t, -4+ (i%5)*2.2, -5 + Math.floor(i/5)*2.4, {fuel:60, honey:true, caught: t==='trap'?'kite':null, vis: t==='trap'?'kite':''}); if(t==='hearth'||t==='sunlamp') G.fires.push(o); });
      const sp=(t,dx,dy,ex)=>{ const e=M.spawnEnt(t,p.x+dx,p.y+dy,ex||{}); return e; };
      sp('tuft',3,2,{hx:p.x+3,hy:p.y+2}); sp('weaver',-2,3,{}); sp('hum',0.5,3.5,{hive:null}); sp('snapper',4,-1,{hx:p.x+4,hy:p.y-1}).st='chase'; sp('snapper',5,1,{hx:p.x+5,hy:p.y+1});
      sp('cairn',-4,1,{hx:p.x-4,hy:p.y+1}); const c2=sp('cairn',-6,4,{hx:p.x-6,hy:p.y+4}); c2.st='chase'; sp('kite',2,5,{}); const k2=sp('kite',-1,5,{}); k2.st='fly'; k2.z=1.5; k2.tx=p.x+5; k2.ty=p.y+5;
      M.cam.x=p.x; M.cam.y=p.y+0.5; for(let i=0;i<3;i++) M.step(1/60); M.draw(); })()""")
    await shot('day')
    await ev("""(()=>{const M=__M,G=M.G,p=G.p; G.t=0.8; G.ents=G.ents.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)>12); const sp=(t,dx,dy,ex)=>M.spawnEnt(t,p.x+dx,p.y+dy,ex||{});
      sp('wisp',3,-2); sp('hound',-3,2); sp('hound',-2,3.5); const h=sp('husk',2,3); h.rise=1; sp('hollow',-3,-2).rise=1; for(let i=0;i<3;i++) M.step(1/60); M.draw(); })()""")
    await shot('night')
