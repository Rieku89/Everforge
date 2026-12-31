from pathlib import Path
import json,zipfile,collections,argparse
parser=argparse.ArgumentParser();parser.add_argument('--repo-root',type=Path,default=Path(__file__).resolve().parents[3]);parser.add_argument('--archive',type=Path,required=True);parser.add_argument('--output',type=Path,required=True);args=parser.parse_args()
out=args.output;out.mkdir(parents=True,exist_ok=True);p=args.archive
with zipfile.ZipFile(p) as z:j=json.loads(z.read('Everforge_Master_Bestiary_v2.json'))['entries']
r=json.loads((args.repo_root/'design/presentation/consolidated_bestiary_registry.json').read_text())
assert len(j)==130 and len(set(x['id'] for x in j))==130
source={x['id']:x for x in j if x['status']=='registered-existing'}
assert len(source)==56 and len(r['existing'])==56
fields=['id','name','kind','biome','firstFloor','classes','weak','resist','magic','material']
existing=[]
for a in r['existing']:
    s=a['source']; v=source[s['id']]['originalDraft']; assert all(s.get(k)==v.get(k) for k in fields),s['id']
    existing.append({'id':s['id'],'archiveNumber':a['archiveNumber'],'candidateName':s['name'],'presentationName':a['designName'],'biome':s['biome'],'sourceMechanicalFieldsMatch':True})
drafts=[x for x in j if x['status']=='approved-design-only']; assert len(drafts)==73
rows=[];used=set(); unmatched=[]
for a in r['expansion']:
    match=[x for x in drafts if x['biome']==a['biome'] and x['plannedName'].casefold()==a['designName'].casefold()]
    if len(match)==1:
        x=match[0];used.add(x['id']);rows.append({'id':x['id'],'basis':'exact name and biome','archiveNumber':a['archiveNumber'],'approvedV2Name':x['plannedName'],'originalDraftName':x['originalName'],'presentationName':a['designName'],'biome':a['biome'],'v2FloorDraft':x['firstFloor'],'presentationFloorDraft':a['proposedFirstFloor']})
    else:unmatched.append(a)
remaining=[x for x in drafts if x['id'] not in used]
for a in unmatched:
    candidates=[x for x in remaining if x['biome']==a['biome']]
    if len(candidates)==1:
        x=candidates[0]
    else:
        names={'Ironfin Skyshark':'draft.enemy.ironfin-sky-ray','Nimbus Sail':'draft.enemy.nimbus-jelly'}
        x=next(x for x in candidates if x['id']==names[a['designName']])
    rows.append({'id':x['id'],'basis':'likely correspondence only — name differs; unresolved until design review','archiveNumber':a['archiveNumber'],'approvedV2Name':x['plannedName'],'originalDraftName':x['originalName'],'presentationName':a['designName'],'biome':a['biome'],'v2FloorDraft':x['firstFloor'],'presentationFloorDraft':a['proposedFirstFloor']});remaining.remove(x)
assert not remaining and len(rows)==73 and len(set(x['id'] for x in rows))==73
status={'registeredSourceFieldMatches':len(existing),'expandedExactNameBiomeMatches':len(used),'expandedUnresolvedAliasPairs':len(unmatched),'expandedDifferentFloorProposals':sum(x['v2FloorDraft']!=x['presentationFloorDraft'] for x in rows),'held':1}
(out/'BESTIARY_CROSSWALK.json').write_text(json.dumps({'purpose':'Reconciliation overlay only; existing source fields match between presentation and saved design-v2 archive; 73 design-only additions stay inactive. Five differing labels are provisional candidate mappings, not authorized identity or floor changes. Existing 56 use registered IDs. Realm III separately has 60 future concepts, not activation.','counts':status,'existing':existing,'expansion':sorted(rows,key=lambda x:x['archiveNumber']),'held':{'id':'draft.enemy.the-amalgamation','status':'unapproved_reserved'}},indent=2)+'\n')
print(status)
