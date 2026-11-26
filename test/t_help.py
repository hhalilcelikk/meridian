async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    await ev("(()=>{const M=__M,G=M.G; G.mode='pause'; M.UI.help=true; M.draw();})()")
    await pg.screenshot(path='/home/claude/game/test/h_help.png')
    await ev("(()=>{const M=__M,G=M.G; G.mode='play'; M.UI.help=false; G.tab='refine'; M.UI.craftSel='ingot'; M.draw();})()")
    await pg.screenshot(path='/home/claude/game/test/h_refine.png')
