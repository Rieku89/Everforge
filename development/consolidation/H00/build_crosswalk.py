from pathlib import Path
import json,re,collections,argparse
parser=argparse.ArgumentParser();parser.add_argument('--repo-root',type=Path,default=Path(__file__).resolve().parents[3]);parser.add_argument('--output',type=Path,required=True);args=parser.parse_args()
g=args.repo_root/'development/gameplay-first'; w=args.repo_root/'design/future/weapons'; out=args.output;out.mkdir(parents=True,exist_ok=True)
orig=json.loads((g/'phase-03c/weapon-registry.json').read_text()); t2=json.loads((g/'phase-04f/config.json').read_text()); hy=json.loads((g/'phase-05b/hybrid-config.json').read_text())
html=(g/'phase-05b/index.html').read_text()
for k,conf in [('T2_CONFIG',t2),('HYBRID_CONFIG',hy)]:
    embedded=json.loads(re.search(r'const '+k+r'=(\{.*?\});\n',html).group(1))
    assert embedded=={key:conf[key] for key in embedded},(k,'embedded config differs')
    if k=='HYBRID_CONFIG':assert embedded==conf
grades=orig['grades']; print('grades',grades)
registry={}
for n in orig['nodes']:
    registry[n['id']]={'catalogId':n['id'],'family':n['family'],'generation':1,'grade':n['grade'],'branch':n['identity'] or 'base','candidateStoredName':n['runtime_name'],'existingCatalogLabel':n['proposed_display_name'],'state':'candidate_implemented','source':'development/gameplay-first/phase-03c/weapon-registry.json'}
for src,kind,gen in [(t2['names'],'tier2',2),(hy['nodes'],'hybrid',1)]:
    for id,name in src.items():
        _,_,fam,branch,grade=id.split('.')
        registry[id]={'catalogId':id,'family':fam.title(),'generation':gen,'grade':int(grade[1:]),'branch':branch,'candidateStoredName':name,'existingCatalogLabel':name,'state':'candidate_implemented','source':'development/gameplay-first/'+('phase-04f/config.json' if kind=='tier2' else 'phase-05b/hybrid-config.json')}
assert len(registry)==189
jobs=[('W01-A_MORTAL_LANCE.md','Lance',1,'smash-lead'),('W01-B_MORTAL_LANCE.md','Lance',1,None),('W01-CD_RESONANT_LANCE.md','Lance',2,None),('W02_MORTAL_SCYTHE.md','Scythe',1,None),('W02-B_RESONANT_SCYTHE.md','Scythe',2,None),('W03-A_MORTAL_BOW.md','Bow',1,None),('W03-B_RESONANT_BOW.md','Bow',2,None),('W04_TIER_II_SWORD.md','Sword',2,None),('W05_TIER_II_HAMMER.md','Hammer',2,None),('W06_TIER_II_BRACELET.md','Bracelet',2,None)]
mapped=0;future=0
for filename,fam,gen,branch in jobs:
    hybrid=fam in hy['families']; p=w/filename
    for line in p.read_text().splitlines():
        if line.startswith('## '):
            b=line[3:].lower().split(' ')[0].split('—')[0]
            if b=='balanced':branch=b
            elif b.split('-')[0] in ('smash','beast','exorcism'): branch=b.split('-')[0]+('-lead' if hybrid else '')
        if not line.startswith('| '):continue
        parts=[v.strip() for v in line.strip('|').split('|')]; grade=parts[0]
        if grade not in grades:continue
        gr=grades.index(grade); b='base' if gr==0 else branch
        if not b:raise ValueError((filename,line))
        key=('weapon.hybrid.' if hybrid and gen==1 else 'weapon.t2.' if gen==2 and not hybrid else 'draft.weapon.t2.hybrid.')+fam.lower()+'.'+b+'.g'+str(gr).zfill(2)
        draft={'name':parts[1],'construction':parts[2],'lore':parts[3],'source':'design/future/weapons/'+filename}
        if key in registry:
            assert 'laterDraft' not in registry[key]
            registry[key]['laterDraft']=draft;mapped+=1
        else:
            registry[key]={'catalogId':None,'draftCrosswalkKey':key,'family':fam,'generation':gen,'grade':gr,'branch':b,'state':'future_draft_not_runtime','laterDraft':draft};future+=1
assert (len(registry),mapped,future)==(300,114,111),(len(registry),mapped,future)
# A concept label is distinct from legacy reused stored names. Group normalized active catalog labels and draft alternatives separately.
labels=collections.defaultdict(set)
for key,rec in registry.items():
    for name in [rec.get('existingCatalogLabel'),rec.get('laterDraft',{}).get('name')]:
        if name: labels[name.casefold()].add(key)
collisions=[{'normalizedLabel':k,'keys':sorted(v)} for k,v in sorted(labels.items()) if len(v)>1]
patterns=re.compile(r'echo|resonan|veil|liminal|astral|covenant|meridian|parallax|sovereign',re.I)
flagged=[{'key':key,'candidateCatalogLabel':r.get('existingCatalogLabel'),'laterDraftName':r.get('laterDraft',{}).get('name')} for key,r in registry.items() if any(patterns.search(s or '') for s in [r.get('existingCatalogLabel'),r.get('laterDraft',{}).get('name')])]
obj={'purpose':'H00 recovery crosswalk, not a catalog activation, save migration, or approved renaming. DraftCrosswalkKey is bookkeeping only, not a stable runtime ID. Candidate stored names and original stable IDs unchanged. Draft descriptions/names only alternatives until global naming audit; exact-name collisions are NOT resolved by overwriting IDs. Original stored labels may intentionally recur by grade.','counts':{'candidateImplemented':189,'inCandidateWithLaterDraftAlternatives':mapped,'futureDraftOnly':future,'totalStructuralSlots':len(registry),'crossNodeLabelCollisions':len(collisions),'buzzwordFlaggedSlots':len(flagged)},'rows':list(registry.values()),'labelCollisions':collisions,'buzzwordFlags':flagged}
(out/'WEAPON_CROSSWALK.json').write_text(json.dumps(obj,indent=2,ensure_ascii=False)+'\n')
print(json.dumps(obj['counts'],indent=2));print('collisions',collisions)
