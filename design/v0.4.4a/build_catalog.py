import json, pathlib, hashlib, sys
p=pathlib.Path(__file__).parent
grades=['Common','Uncommon','Rare','Superior','Unique','Ethereal','Mythical','Legendary','Deity']
common={'Sword':('Rusty Sword','Simple straight short steel blade with small notch, wood grip wrapped in dull brown cloth; minimal decoration.'),'Hammer':('Wooden Mallet','Plain barrel-shaped wooden mallet with iron hoops, a short stout handle and worn wood grain.'),'Bracelet':('Copper Bracelet','Plain narrow copper cuff, worn patina, small uncut dull stone, visibly wrist-sized open ring.')}
families={'Sword':(12,1.2,'Versatile; no innate advantage against armored/spirit classes.'),'Hammer':(20,2,'Smash innate family matchup advantage.'),'Bracelet':(10,1.5,'Exorcism innate family matchup advantage; arcane visual form.')}
branches=[]
rows=[]
def node(f, identity,g,name,visual,legacy=None):
 id=f'weapon.{f.lower()}.{identity.lower()}.g{g:02d}'
 parent=None if g==0 else f'weapon.{f.lower()}.{"base" if g==1 else identity.lower()}.g{g-1:02d}'
 return dict(id=id,parent_id=parent,family=f,identity=None if g==0 else identity,grade=g,rarity=grades[g],display_name_proposed=name,legacy_runtime_name=legacy,mechanics_status='implemented_grade' if g<=4 else 'future_unimplemented',art_status='not_generated',visual_description=visual,asset_master=f'art/weapons/{f.lower()}/{identity.lower()}/g{g:02d}.png',asset_game=f'assets/weapons/{f.lower()}/{identity.lower()}/g{g:02d}.webp')
for f,(name,visual) in common.items():rows.append(node(f,'base',0,name,visual,name))
lines=[x for x in (p/'lineages.txt').read_text().splitlines() if x and not x.startswith('#')]
assert len(lines)==81
for a in range(0,len(lines),9):
 f,i,sig,palette=lines[a].split('|')
 branches.append(dict(family=f,identity=i,signature=sig,palette=['#'+x for x in palette.split(',')]))
 root=lines[a+1].split('|')[0]
 for g,line in enumerate(lines[a+1:a+9],1):
  name,visual=line.split('|')
  legacy=root if g==1 else ('Greater '+root if g<=4 else None)
  rows.append(node(f,i,g,name,visual,legacy))
data={'schema':1,'design_status':'proposed_for_review','source_version':'0.4.3','source_git_blob':'91e3e25909c2760597fab563370988ea9dc6015b','grades':grades,'implemented_max_grade':4,'families':{k:dict(base_attack=v[0],attack_interval_s=v[1],role=v[2]) for k,v in families.items()},'lineages':branches,'nodes':rows}
(p/'weapon_catalog.json').write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
md=['# Everforge v0.4.4a — Weapon Evolution Atlas','Design review only. Art not generated. No runtime changes.','\n## Rarity ladder',' → '.join(grades),'The original archive established these nine grades; current source implements 0–4 only. All new display names and artwork descriptions are proposed; root and Uncommon names match production. Rare/Superior/Unique currently retain “Greater [Uncommon]” on ordinary evolution; legacy custom names may differ and must remain untouched.','']
for f in common:
 md += [f'## {f}',f'Common: **{common[f][0]}** — {common[f][1]}',f'Asset: `weapon.{f.lower()}.base.g00`','']
 for b in [x for x in branches if x['family']==f]:
  i=b['identity'];md += [f'### {i} lineage',b['signature']+'. Palette: '+', '.join(b['palette'])+'.','','| Rarity | Proposed display | Visual design | Asset ID |','|---|---|---|---|']
  for r in rows:
   if r['family']==f and r['identity']==i:md.append(f"| {r['rarity']}{' (future)' if r['grade']>4 else ''} | {r['display_name_proposed']} | {r['visual_description']} | `{r['id']}` |")
  md += ['']
(p/'WEAPON_ATLAS.md').write_text('\n'.join(md)+'\n')
# Graph and source compatibility checks.
assert len(rows)==75 and len({r['id'] for r in rows})==75
assert len({r['display_name_proposed'] for r in rows})==75
assert len({r['asset_master'] for r in rows})==75 and len({r['asset_game'] for r in rows})==75
ids={r['id']:r for r in rows}
for r in rows:
 if r['parent_id']:
  parent=ids[r['parent_id']];assert parent['grade']==r['grade']-1 and parent['family']==r['family'] and (parent['identity']==r['identity'] or parent['grade']==0)
 else:assert r['grade']==0
 assert r['art_status']=='not_generated'
 assert bool(r['legacy_runtime_name'])==(r['grade']<=4)
assert sum(r['grade']<=4 for r in rows)==39 and sum(r['grade']>4 for r in rows)==36
assert all(sum(r['family']==f for r in rows)==25 for f in common)
assert all(sum(r['family']==f and r['identity']==i for r in rows)==8 for f in common for i in ['Smash','Beast','Exorcism'])
source=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else p.parents[1]/'releases/v0.4.3/index.html'
if not source.exists():source=p.parent/'v0.4.3/index.html'
raw=source.read_bytes();assert hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()=='91e3e25909c2760597fab563370988ea9dc6015b'
src=raw.decode('utf-8')
for r in rows:
 if r['grade']<=1:assert ('"'+r['display_name_proposed']+'"' in src or "'"+r['display_name_proposed']+"'" in src)
print('PASS: 75 unique node IDs, names, master paths and game paths; 3 roots, 9 lineages, 72 parent links; 39 implemented-grade forms, 36 future forms; 12 exact source names; no generated art.')
