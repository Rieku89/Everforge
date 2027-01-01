from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('http://localhost:8765/',lambda r:r.fulfill(content_type='text/html',body=(Path(__file__).resolve().parents[1]/'index.html').read_text()));page.goto((Path(__file__).resolve().parents[1]/'index.html').as_uri());page.get_by_role('button',name='Choose Sword').click();page.get_by_role('button',name='Start combat').click();page.wait_for_timeout(500)
 page.evaluate("s.running=false;s.gold=1000;save();render()")
 page.get_by_role('button',name='Merchant',exact=True).click();page.get_by_role('button',name='Ore · 12g',exact=True).click();page.get_by_role('button',name='Equipment',exact=True).click();page.evaluate('s.items[0].sp=3;render()');page.get_by_role('button',name='Ore (1) · +2 Attack',exact=True).click();assert page.evaluate('s.materials.Ore===0');page.evaluate("s.items[0].level=5;s.items[0].stats.Attack=10;s.cores=1;s.gold=300;render()")
 page.get_by_role('button',name='Ironblade · Attack 22').click();assert page.evaluate("s.items[0].name==='Ironblade'")
 page.evaluate("s.items.push(item('Copper Ring','accessory'));s.equipped.push(3);s.selected=3;s.items[3].level=5;s.items[3].sp=5;s.materials.CopperDust=5;s.gold=1000;for(let j=0;j<5;j++)synth('CopperDust');evolve(0)");assert page.evaluate("bonus('Gold')===15")
 page.evaluate("s.running=true;s.floor=1;s.mode='farm';s.enemy=null;s.hp=vit();save();let x=JSON.parse(localStorage.getItem('everforge01'));x.savedAt-=120000;localStorage.setItem('everforge01',JSON.stringify(x))")
 # prevent pagehide overwriting simulated timestamp by injecting on next load
 page.add_init_script("let x=JSON.parse(localStorage.getItem('everforge01'));if(x){x.savedAt=Date.now()-120000;localStorage.setItem('everforge01',JSON.stringify(x))}")
 before=page.evaluate('s.kills');page.reload();assert page.evaluate('s.kills')>before;assert page.locator('#offlineDialog').is_visible();assert page.evaluate("s.items[0].name==='Ironblade' && s.items[3].name==='Merchant Ring'");page.get_by_role('button',name='Continue').click();assert not errors,errors
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');b.close();print('PASS: mobile Chromium controls, ring synthesis/evolution, offline reload rewards/report, save retention, no page errors or horizontal overflow')
