async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def shot(n): await pg.screenshot(path=f'/home/claude/game/test/g2_{n}.png')
    await ev("""(()=>{const M=__M,G=M.G,p=G.p; window.M=M; window.G=G; G.t=0.2; M.UI.help=false; G.banner=null;
      G.ents=G.ents.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)>12);
      const c=M.spawnEnt('cairn',p.x-2.5,p.y+1.5,{hx:p.x-2.5,hy:p.y+1.5}); c.st='slam'; c.t=0.7; c.done=false; c.cd=5;
      const t=M.spawnEnt('tuft',p.x+3,p.y-1,{hx:p.x+3,hy:p.y-1}); t.angry=10; t.st='wind'; t.t=0.3; t.ldx=-0.9; t.ldy=0.3;
      const r=M.spawnEnt('rock',p.x,p.y,{sx:p.x-2.5,sy:p.y+1.5,tx:p.x+1,ty:p.y+0.5,life:0.5,T0:1.1,r:0.2});
      for(let i=0;i<5;i++) M.hum=0; G.eq.hand={id:'sunlance',dur:300,n:1}; G.eq.head={id:'helm',dur:300,n:1}; G.eq.body={id:'shellmail',dur:500,n:1};
      M.draw(); })()""")
    await shot('telegraphs')
    await ev("""(()=>{const p=G.p; G.t=0.8; G.ents=G.ents.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)>12); for(let i=0;i<4;i++){ const h=M.spawnEnt('hound',p.x+3+Math.cos(i)*1.5,p.y-2+Math.sin(i)*1.5); }
      const w=M.spawnEnt('wisp',p.x-4,p.y-1); w.cast=0.3; M.spawnEnt('bolt',p.x-2,p.y-0.5,{vx:3,vy:0.5,life:3,r:0.15}); G.eq.hand={id:'lantern',dur:300,n:1};
      for(let i=0;i<20;i++) M.step(1/60); M.draw(); })()""")
    await shot('pack')
