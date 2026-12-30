"""Build a non-runtime, approved-future catalog overlay from the immutable Instant registry."""
import json,re,hashlib
from pathlib import Path
p=Path(__file__).resolve().parent
source=p.parent/'EQUIPMENT_NAME_REGISTRY.md'
raw=source.read_bytes()
assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()=='548c6e9d3888f6bbe815e36fefb3708f7f6edc67'
txt=raw.decode()
renames={"Eclipse Crucible":"Violet Crucible","Chitin Covenant":"Chitin Aegis","The Broken Covenant":"The Forfeit","Sentinel's Hourglass":"Sentinel's Vigil","Mender's Rosette":"Mender's Rivet","Oasis Reverie":"Oasis in Bloom","The Dreaming Eclipse":"The Sleeping Cosmos","Runeknot Fetish":"Runeknot Effigy"}
slots=['head','torso','legs','hands','feet']
state='approved_future_unreleased'
sets,pieces,accessories,ingredients,cosmetics,components=[],[],[],[],[],[]
aliases=[]
def entry(id,name,**kwargs):
    display=renames.get(name,name)
    if id=='EF-ARM-M-T1-02-TORSO': display='Freeguard Hauberk'
    e=dict(id=id,name=display,status=state,**kwargs)
    if display!=name:
        e['historicalName']=name
        aliases.append(dict(id=id,old=name,new=display))
    return e
rows=[list(map(str.strip,l.strip('|').split('|'))) for l in txt.splitlines() if l.startswith('| EF-')]
restore={(r[0],r[2].lower()):(r[1],r[3]) for r in rows if r[0].startswith('EF-ARM-') and len(r)==4}
light={}
for line in txt.splitlines():
    if re.match(r'^T[123]-01 ',line):
        for match in re.finditer(r'(T[123]-0[123]) ([^;\.]+)',line):
            light[match[1]]=match[2].split('/')
for r in rows:
    id=r[0]; name=r[1]
    if id.startswith('EF-ARM-') and len(r)>=6:
        weight={'L':'light','M':'medium','H':'heavy'}[id.split('-')[2]]
        tier=int(id.split('-')[3][1])
        roleparts=r[6].split('; ') if len(r)>6 else light[id.split('-',3)[3]]
        assert len(roleparts)==5,(id,roleparts)
        members=[]
        for slot,old,role in zip(slots,r[3].split('; '),roleparts):
            assert restore[(id,slot)][0]==old,(id,slot)
            pid=id+'-'+slot.upper()
            pieces.append(entry(pid,old,parentSet=id,generation=tier,weight=weight,slot=slot,purpose=role,acquisition=restore[(id,slot)][1]))
            members.append(pid)
        sets.append(entry(id,name,generation=tier,weight=weight,purpose=r[2],synergy=r[4],visual=r[5],members=members))
    elif id.startswith('EF-ACC-'):
        category={'R':'ring','A':'amulet','C':'cloak','T':'talisman','B':'brooch'}[id.split('-')[2]]
        tier=int(id.split('-')[3][1])
        accessories.append(entry(id,name,generation=tier,category=category,purpose=r[2],designDetails=r[3:],signatureIngredient=id.replace('EF-ACC-','EF-ING-')))
    elif id.startswith('EF-ING-'):
        ingredients.append(entry(id,r[2],accessory=id.replace('EF-ING-','EF-ACC-'),historicalAccessoryName=name,sourceClass=r[3]))
    elif id.startswith(('EF-COS-','EF-ACH-')):
        cosmetics.append(entry(id,name,category='achievement' if id.startswith('EF-ACH-') else 'outfit',designDetails=r[2:]))
    elif id.startswith('EF-CMP-'):
        components.append(dict(id=id,root=name,name=r[2],historicalSourceClass=r[3],status='implemented_development_phase_04f',note='Runtime source and actual acquisition governed by Phase 04F/05B, not this historic source-class description.'))
assert tuple(map(len,(sets,pieces,accessories,ingredients,cosmetics,components,aliases)))==(27,135,54,54,38,12,9)
all_entries=sets+pieces+accessories+ingredients+cosmetics+components
assert len({x['id'] for x in all_entries})==len(all_entries)
assert len({x['name'].casefold() for x in sets+pieces+accessories+cosmetics})==27+135+54+38
assert set(restore)=={(x['parentSet'],x['slot']) for x in pieces}
assert all((x['historicalAccessoryName']==y.get('historicalName',y['name'])) for x,y in zip(ingredients,accessories)) if [x['accessory'] for x in ingredients]==[y['id'] for y in accessories] else all(next(y for y in accessories if y['id']==x['accessory']).get('historicalName',next(y for y in accessories if y['id']==x['accessory'])['name'])==x['historicalAccessoryName'] for x in ingredients)
assert {x['signatureIngredient'] for x in accessories}=={x['id'] for x in ingredients}
data=dict(schema=1,sourceRegistryGitBlob='548c6e9d3888f6bbe815e36fefb3708f7f6edc67',catalogPurpose='Approved future content; neither runtime definitions nor released/obtainable collection denominator. Numerical effects and source assignments require individual implementation tests.',armorSets=sets,armorPieces=pieces,accessories=accessories,signatureIngredients=ingredients,cosmetics=cosmetics,existingTierIIComponents=components,displayAliases=aliases,slotPlan=[
 dict(id=id,status='existing_category' if id in ['weapon-primary','weapon-secondary','armor-torso','armor-legs','accessory-ring-1'] else 'approved_future',unlockOrder=i)
 for i,id in enumerate(['weapon-primary','weapon-secondary','armor-torso','armor-legs','accessory-ring-1','armor-head','armor-hands','armor-feet','accessory-ring-2','accessory-amulet','accessory-cloak','accessory-talisman','accessory-brooch'])])
(p/'future-equipment-catalog.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('PASS source registry immutable verified Git blob')
print('PASS 27 armor sets, 135 exact piece/slot/restoration mappings, 54 accessories, 54 signature links, 38 cosmetics, 12 historical Tier II components; 9 scoped display aliases; 13-slot plan; unique IDs and equipment display labels')
print('PASS all unreleased records explicitly excluded from runtime and collection denominator')
