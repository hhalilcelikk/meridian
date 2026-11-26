import json
BASE = 'file:///home/claude/game/dist/index.html'
SETUP = """(()=>{ const M=__M,G=M.G; M.UI.help=false; window.M=M;
  ['log','twigs','grass','flint','stone','rope','boards','silk','petals','berries','meat','honey','crystal','glimmer'].forEach(id=>M.invAdd(id,9));
  M.invAdd('spear',1); M.invAdd('torch',1); M.invAdd('salve',2);
  const wb=M.mkObj('workbench', G.p.x+1.4, G.p.y-0.8, {}); const ch=M.mkObj('chest', G.p.x-1.3, G.p.y+0.6, {store:new Array(12).fill(null)}); ch.store[0]={id:'log',n:12}; ch.store[5]={id:'fang',n:3};
  const cp=M.mkObj('cookpot', G.p.x+0.6, G.p.y+1.4, {}); window.CH=ch; window.CP=cp; M.step(1/60); })()"""
VIEWS = {
  'craft': "G.tab='build'; M.UI.craftSel='chest';",
  'survival': "G.tab='survival'; M.UI.craftSel='garden';",
  'inv': "M.openInv(null);",
  'inv_crate': "M.openInv(CH);",
  'cook': "G.cookUI=CP;",
  'journal': "M.UI.journal='story';",
  'guide': "M.UI.guide=true;",
  'help': "M.UI.help=true;",
  'map': "M.UI.mapBig=true;",
  'pause': "G.mode='pause';",
}
async def run(pg):
    for (w, h) in [(1024, 600), (1366, 768), (1920, 1080)]:
        await pg.set_viewport_size({'width': w, 'height': h})
        await pg.goto(BASE + '?test=1&seed=1234'); await pg.wait_for_timeout(500)
        await pg.evaluate(SETUP)
        for name, js in VIEWS.items():
            await pg.evaluate("(()=>{ const G=__M.G; G.tab=null; G.cookUI=null; G.chestUI=null; __M.UI.journal=null; __M.UI.guide=false; __M.UI.help=false; __M.UI.mapBig=false; __M.closeInv(); G.mode='play'; " + js + " __M.draw(); })()")
            await pg.wait_for_timeout(60)
            await pg.screenshot(path=f'/home/claude/game/test/lay_{w}_{name}.png')
    print('ok')
