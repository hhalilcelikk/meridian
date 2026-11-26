import json
SETUP = """(()=>{ const M=__M,G=M.G; M.UI.help=false; window.M=M; window.G=G;
  G.inv.fill(null); M.invAdd('log',17); M.invAdd('twigs',9); M.invAdd('berries',6); M.invAdd('meat_c',3); M.invAdd('spear',1); M.invAdd('cloak',1); M.invAdd('salve',2); M.invAdd('rope',4); M.invAdd('darts',8);
  G.eq.hand={id:'axe',dur:41,n:1}; G.p.hunger=80; G.p.hp=90;
  const ch=M.mkObj('chest', G.p.x-1.2, G.p.y+0.5, {store:new Array(12).fill(null)}); ch.store[0]={id:'log',n:5}; ch.store[2]={id:'fang',n:3}; ch.store[3]={id:'helm',n:1,dur:300}; window.CH=ch;
  window.btn=(label)=>{ const r=M.UI.regions.filter(r=>r.label===label).pop(); return r?[r.x+r.w/2, r.y+r.h/2]:null; };
  M.step(1/60); M.draw(); })()"""
async def run(pg):
    async def ev(js): return await pg.evaluate(js)
    async def shot(n): await pg.screenshot(path=f'/home/claude/game/test/inv_{n}.png')
    async def slots(): return json.loads(await ev("JSON.stringify(M.UI.invSlots)"))
    def center(r): return (r['x'] + r['w']/2, r['y'] + r['h']/2)
    def find(ss, kind, i): return [r for r in ss if r['kind']==kind and r['i']==i][0]
    async def state(): return json.loads(await ev("JSON.stringify({inv:G.inv.slice(0,G.invSize).map(s=>s?s.id+':'+s.n:'-'), eq:Object.fromEntries(Object.entries(G.eq).map(([k,v])=>[k,v?v.id:null])), crate:CH.store.map(s=>s?s.id+':'+s.n:'-'), hunger:Math.round(G.p.hunger), hp:Math.round(G.p.hp), inv_open:M.UI.inv, sel:M.UI.invSel, crateOpen:!!G.chestUI})"))
    async def click_btn(label):
        p = json.loads(await ev(f"JSON.stringify(btn({json.dumps(label)}))"))
        if not p: print('  (no button', label, ')'); return False
        await pg.mouse.click(*p); await pg.wait_for_timeout(90); return True
    async def drag(a, b):
        await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(a[0]+12, a[1]+8, steps=3); await pg.mouse.move(*b, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(90)
    await ev(SETUP)
    hb = json.loads(await ev("(()=>{ const r=M.UI.regions.filter(r=>r.tip&&typeof r.tip==='object'); return JSON.stringify(r.slice(0,2).map(q=>[q.x+q.w/2,q.y+q.h/2])); })()"))
    await pg.mouse.move(*hb[0]); await pg.wait_for_timeout(120); await shot('hotbar_card')
    await pg.keyboard.press('KeyI'); await pg.wait_for_timeout(120); s = await state(); print('open', s['inv_open'], 'crate pane', s['crateOpen'], 'sel', s['sel'])
    ss = await slots()
    await pg.mouse.click(*center(find(ss,'bag',4))); await pg.wait_for_timeout(450); await shot('details_spear'); s = await state(); print('inspect spear sel', s['sel'], 'spear still there', s['inv'][4])
    await drag(center(find(ss,'bag',0)), center(find(ss,'bag',12))); s = await state(); print('drag log 0->12', s['inv'][0], s['inv'][12])
    m = center(find(ss,'bag',3)); h0 = s['hunger']; await pg.mouse.click(*m); await pg.wait_for_timeout(60); await pg.mouse.click(*m); await pg.wait_for_timeout(90)
    s = await state(); print('double-click eat meat', h0, '->', s['hunger'], s['inv'][3])
    await pg.mouse.click(*center(find(ss,'bag',2))); await pg.wait_for_timeout(450); await shot('details_berries')
    await click_btn('SPLIT'); s = await state(); print('split berries', [v for v in s['inv'] if v.startswith('berries')])
    await drag(center(find(ss,'bag',5)), center(find(ss,'eq','body'))); s = await state(); print('drag cloak->BODY', s['eq']['body'], 'slot5', s['inv'][5])
    si = s['inv'].index('spear:1'); await drag(center(find(ss,'bag',si)), center(find(ss,'eq','head'))); s = await state(); print('spear->HEAD refused', s['eq']['head'] is None and 'spear:1' in s['inv'])
    await drag(center(find(ss,'bag',si)), center(find(ss,'eq','hand'))); s = await state(); print('spear->HAND swaps axe out', s['eq']['hand'], 'axe:1' in s['inv'])
    await pg.mouse.click(*center(find(ss,'bag',6))); await pg.wait_for_timeout(450); hp0 = s['hp']; await click_btn('USE'); s = await state(); print('salve USE', hp0, '->', s['hp'])
    await click_btn('SORT'); s = await state(); print('sorted', s['inv']); await shot('sorted')
    await click_btn('OPEN CRATE'); await pg.wait_for_timeout(120); s = await state(); print('open crate pane', s['crateOpen'], 'size', len(s['crate'])); await shot('crate'); ss = await slots()
    li = [i for i,v in enumerate(s['inv']) if v.startswith('rope')][0]
    await pg.mouse.click(*center(find(ss,'bag',li))); await pg.wait_for_timeout(80)
    await pg.mouse.click(*center(find(ss,'crate',2)), button='right'); await pg.wait_for_timeout(80)
    s = await state(); print('store rope, take one fang', s['crate'][:6], [v for v in s['inv'] if v.startswith('fang') or v.startswith('rope')])
    await drag(center(find(ss,'crate',3)), center(find(ss,'eq','head'))); s = await state(); print('drag helm crate->HEAD', s['eq']['head'], s['crate'][3])
    await click_btn('QUICK STACK'); s = await state(); print('quick stack', s['crate'], s['inv'])
    await click_btn('STORE MATERIALS'); s = await state(); print('store materials', s['inv'])
    await click_btn('TAKE ALL'); s = await state(); print('take all', s['inv'], 'crate left', [v for v in s['crate'] if v != '-'])
    await shot('crate_after')
    r = await ev("(()=>{ G.p.x+=5; M.draw(); const a={inv:M.UI.inv, crate:!!G.chestUI}; G.p.x-=5; return JSON.stringify(a); })()"); print('walk away closes crate pane', r)
    await pg.keyboard.press('Tab'); await pg.wait_for_timeout(60); s = await state(); print('Tab closes', not s['inv_open'])
    await pg.keyboard.press('Tab'); await pg.wait_for_timeout(120); s = await state(); print('Tab opens', s['inv_open'])
    ss = await slots(); di = [i for i,v in enumerate(s['inv']) if v.startswith('twigs')][0]; d0 = await ev("G.ents.filter(e=>e.type==='drop').length")
    await drag(center(find(ss,'bag',di)), (20, 300)); d1 = await ev("G.ents.filter(e=>e.type==='drop').length"); s = await state(); print('drag out drops twigs', d1 - d0, [v for v in s['inv'] if v.startswith('twigs')])
    t0 = await ev("G.now"); await pg.wait_for_timeout(400); t1 = await ev("G.now"); print('world paused while open', round(t1 - t0, 3) == 0)
    await pg.mouse.click(15, 15); await pg.wait_for_timeout(300); s = await state(); t2 = await ev("G.now"); print('click outside closes', not s['inv_open'], 'world runs', t2 > t1)
    r = await ev("(()=>{ M.useObj(CH); M.draw(); return JSON.stringify({inv:M.UI.inv, crate:!!G.chestUI}); })()"); print('click crate in world opens both', r)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(60); s = await state(); print('Escape closes', not s['inv_open'], 'no crate', not s['crateOpen'])
