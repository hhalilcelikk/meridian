async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def shot(name): await pg.screenshot(path=f'/home/claude/game/test/u_{name}.png')
    await ev("(()=>{const M=__M,G=M.G; G.t=0.3; ['twigs','flint','grass','log'].forEach(id=>M.invAdd(id,5)); G.mode='pause'; M.UI.help=true; M.draw();})()"); await shot('help')
    await ev("(()=>{const M=__M,G=M.G; G.mode='play'; M.UI.help=false; G.tab='fight'; M.draw();})()"); await shot('craft')
    await ev("(()=>{const M=__M,G=M.G; G.tab=null; for(let i=0;i<600;i++){ G.p.x+=0.05; M.step(1/60);} M.UI.mapBig=true; M.draw();})()"); await shot('bigmap')
    await ev("(()=>{const M=__M,G=M.G; M.UI.mapBig=false; G.t=0.62; for(let i=0;i<5;i++) M.step(1/60); M.draw();})()"); await shot('dusk')
    # perf during the eclipse
    await ev("(()=>{const M=__M,G=M.G; const al=G.objects.find(o=>o.t==='altar'); G.p.x=al.x+1.3; G.p.y=al.y+1.3; M.cam.x=G.p.x; M.cam.y=G.p.y; M.startBoss(); for(let i=0;i<300;i++){M.step(1/60); G.p.hp=150;} G.boss.hp=400; for(let i=0;i<400;i++){M.step(1/60); G.p.hp=150;} })()")
    r = await ev("(()=>{const N=20; let t0=performance.now(); for(let i=0;i<N;i++){ __M.step(1/60); __M.draw(); } return ((performance.now()-t0)/N).toFixed(1)+' ms/frame, ents='+__M.G.ents.length;})()")
    print('eclipse frame', r); await shot('eclipse_late')
