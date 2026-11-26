async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def shot(n): await pg.screenshot(path=f'/home/claude/game/test/u2_{n}.png')
    await ev("""(()=>{const M=__M,G=M.G; window.M=M; window.G=G; G.t=0.2; M.UI.help=false; ['twigs','grass','flint','log','stone','petals','berries','meat'].forEach((id,i)=>M.invAdd(id,[6,9,3,5,4,7,5,2][i]));
      G.tab='tools'; M.UI.craftSel='pickaxe'; M.draw(); })()""")
    await pg.mouse.move(900, 600); await ev("__M.draw()"); await shot('craft_tools')
    await ev("(()=>{ G.tab='build'; M.UI.craftSel='forge'; M.draw(); })()"); await shot('craft_build')
    await ev("(()=>{ G.tab='fight'; M.UI.craftSel='darts'; M.draw(); })()"); await shot('craft_fight')
    await ev("(()=>{ G.tab=null; const pot=M.mkObj('cookpot', G.p.x+1.2, G.p.y+0.4, {}); G.cookUI=pot; M.draw(); })()"); await shot('cookpot')
    await ev("(()=>{ G.cookUI=null; const ch=M.mkObj('chest', G.p.x-1.2, G.p.y+0.6, {store:new Array(12).fill(null)}); ch.store[0]={id:'silk',n:6}; ch.store[1]={id:'shell',n:3}; ch.store[2]={id:'honey',n:4}; G.chestUI=ch; M.draw(); })()"); await shot('chest')
    await ev("(()=>{ G.chestUI=null; M.UI.guide=true; M.draw(); })()"); await shot('guide')
    await ev("(()=>{ M.UI.guide=false; const t=M.spawnEnt('tuft', G.p.x+2, G.p.y-1, {hx:G.p.x+2, hy:G.p.y-1}); for(let i=0;i<3;i++) M.step(1/60); M.draw(); window.T=t; })()")
    pos = await ev("(()=>{ const c=M.P ? null : null; return null; })()")
    # hover the tuft: find its pick rect
    rect = await ev("(()=>{ M.draw(); const q=G.picks.find(q=>q.o===T); return q? [ (q.x0+q.x1)/2, (q.y0+q.y1)/2 ] : null; })()")
    if rect:
        await pg.mouse.move(rect[0], rect[1]); await ev("__M.draw()"); await shot('hover_tuft')
    print('ok', rect)
