async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    r = await ev("""(()=>{const M=__M,G=M.G; M.UI.help=false; let errs=[]; const t0=performance.now();
      for(let d=0; d<6; d++){ for(let i=0;i<240*60;i++){ try { M.step(1/60); } catch(e){ errs.push(String(e).slice(0,120)); if(errs.length>5) break; } G.p.hp=150; G.p.hunger=150; G.p.san=150;
          if (i%600===0) { const a=Math.random()*6.28; const nx=G.p.x+Math.cos(a)*6, ny=G.p.y+Math.sin(a)*6; if(M.walkable(nx,ny)) M.setTarget({x:nx,y:ny,t:'grass',ripe:false}); } } if(errs.length>5) break; }
      const bad=G.ents.filter(e=>!isFinite(e.x)||!isFinite(e.y)||!isFinite(e.hp)).map(e=>e.type);
      const c={}; G.ents.forEach(e=>c[e.type]=(c[e.type]||0)+1);
      return JSON.stringify({day:G.day, ms:Math.round(performance.now()-t0), errs, bad, c, kills:G.stats.kills, mode:G.mode});})()""")
    print(r)
    await ev("__M.draw()")
