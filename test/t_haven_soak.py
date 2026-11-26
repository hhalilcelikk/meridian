async def run(pg):
    r = await pg.evaluate("""(()=>{const M=__M,G=M.G; M.UI.help=false; let errs=[]; const t0=performance.now();
      const f=M.mkObj('campfire', G.p.x+0.8, G.p.y+0.8, {fuel:100}); G.fires.push(f); G.flags.placed_campfire=true; const home=[G.p.x,G.p.y];
      let hitsInside=0, hitsTotal=0, maxHostile=0, nightFrames=0, safeFrames=0, waves=0, reloaded=false, maxWatch=0, last=G.p.hp;
      for(let i=0;i<240*60*4;i++){ const g=M.G;
        try { M.step(1/60); } catch(e){ errs.push(String(e).slice(0,160)); if(errs.length>5) break; }
        if (g.p.hp < last) { hitsTotal++; if (g.p.haven) hitsInside++; }
        g.p.hp=150; g.p.hunger=150; g.p.san=150; last=150;
        const ff=g.fires.find(q=>q.t==='campfire'); if(ff) ff.fuel=100;
        if (Math.hypot(g.p.x-home[0], g.p.y-home[1])>0.5){ g.p.x=home[0]; g.p.y=home[1]; g.p.target=null; g.p.path=null; g.p.moveTo=null; }
        if (g.night) { nightFrames++; if (g.p.haven) safeFrames++; if (g.p.haven) maxWatch=Math.max(maxWatch, g.p.haven.watch); }
        if (g.wave && g.wave.t < 0.02) waves++;
        maxHostile=Math.max(maxHostile, g.ents.filter(e=>['hollow','wisp','husk','hound'].includes(e.type)&&!e.dead).length);
        // save and load in the middle of the second night, with hunters circling
        if (!reloaded && g.day===3 && g.night && g.t>0.85) { const js=JSON.stringify(M.snapshot()); M.restoreSave(JSON.parse(js)); reloaded=true; }
      }
      const G2=M.G, bad=G2.ents.filter(e=>!isFinite(e.x)||!isFinite(e.y)||!isFinite(e.hp)).map(e=>e.type);
      return JSON.stringify({day:G2.day, ms:Math.round(performance.now()-t0), errs, bad, hitsInside, hitsTotal, maxHostile, maxWatch, nightFrames, safeFrames, reloaded, mode:G2.mode});})()""")
    print(r)
