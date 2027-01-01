from pathlib import Path
import hashlib,json,re,sys
d=Path(__file__).resolve().parent
parent=(d/'../accessory-foundation/index.html').read_bytes()
assert hashlib.sha256(parent).hexdigest()==(d/'parent.sha256').read_text().strip()
html=parent.decode()
def one(a,b):
 global html
 assert html.count(a)==1,(a,html.count(a))
 html=html.replace(a,b,1)
def many(a,b):
 global html
 assert a in html,a
 html=html.replace(a,b)
one('Everforge — Accessory foundation candidate','Everforge — Playable alpha')
one('Isolated test · no production writes','Playable alpha · fresh expedition')
one('A5c · Accessory foundation','0.5.0-alpha.1')
one('Isolated candidate · updates disabled','Alpha 0.5.0-alpha.1 · refresh for updates')
one('Replace this isolated test account? Export it first if you need it. Production is never changed.','Replace this alpha account? Export it first if you need it. Your old v0.4.3 save is not changed.')
one('Imported into isolated candidate. Original file unchanged.','Imported into alpha. Original file unchanged.')
one('<meta charset="utf-8">','<meta charset="utf-8"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="/manifest.json"><link rel="apple-touch-icon" href="/assets/icon-180.png">')
reg=json.loads((d/'tier-i-display.json').read_text())
one('function itemLabel(i){return Slots.display(i)}','const TierDisplay='+json.dumps(reg,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';\n'+(d/'tier-ui.cjs').read_text())
# Use only display functions in UI; historical names stay in saved data and mechanics.
for var in ['i','x','w','b']:
 many('safe('+var+'.name)','safe(itemLabel('+var+'))')
# x may also be an untyped accessory-design row or crystal; itemLabel retains name for non-pilot entries.
many('safe(set.displayName)','safe(armorSetTitle(set))')
many('safe(q.displayName)','safe(armorSetTitle(q))')
many('safe(p.displayName)','safe(armorFormTitle(p.id,0,p.displayName))')
one('safe(piece.displayName)','safe(armorFormTitle(piece.id,0,piece.displayName))')
one('safe(x.displayName)','safe(designAccessoryTitle(x))')
one('safe(names[f])','safe(starterTitle(f))')
one('>Choose ${f}</button>','>Choose ${f} · ${safe(starterTitle(f))}</button>')
one('>Test ${f}</button>','>${safe(starterTitle(f))} · ${f} trial</button>')
one('identityNames(i).map((n,j)=>','identityNames(i).map((n,j)=>')
one('<b>${n}</b><p>${identityText(i,1,k)}</p>','<b>${safe(i.cat===\'weapon\'?weaponTitle(i.family,k,1,n):n)}</b><p>${identityText(i,1,k)}</p>')
# Replace runtime's old atlas. The wrapper keeps existing callers and exact progression.
a=html.index('function weaponRegistryUI(i){');b=html.index('\nfunction ',a+10);html=html[:a]+'function weaponRegistryUI(i){return tierWeaponPanel(i)}\n'+html[b:]
one('Same Tier, name and identity. No new trait.','Same Tier and identity; approved form name changes. No new trait.')
one("safe(q.purpose)+'</small>'+q.members.map(id=>","safe(q.purpose)+'</small>'+(tierArmorForms(q)??q.members.map(id=>")
one("+'</small></div>'}).join(''):'')).join('')+'</div>':'')","+'</small></div>'}).join('')):'')).join('')+'</div>':'')")
one("safe(x.purpose)+'</small>'+(accessoryOpen","safe(x.purpose)+'</small>'+(accessoryOpen")
one("safe(x.designDetails.join(' · '))+'</small><small>Signature:","safe(TierDisplay.accessories[x.id]?.visual||x.designDetails.join(' · '))+'</small>'+(TierDisplay.accessories[x.id]?.ability?'<small>Proposed ability: '+safe(TierDisplay.accessories[x.id].ability)+'</small>':'')+'<small>Signature:")
# Replace new event log presentations without changing mechanical matching or saved names.
many("log(i.name+","log(itemLabel(i)+")
many("log('Evolved '+i.name)","log('Evolved '+itemLabel(i))")
one('log("Evolved "+i.name)','log("Evolved "+itemLabel(i))')
# Avoid inert automatic update UI: existing manual refresh works; version.json exposes release marker.
output=d/'index.html'
if '--check' in sys.argv: assert output.read_text()==html
else: output.write_text(html)
print('PASS reproducible Tier I display-only release from pinned A5c parent')
