"""Build from a local JSON array exported from pokemon5e.pokemon_moves 0.13.0."""
from catalog import ROOT, rows
import json,sys
from pathlib import Path
items=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
byname={i['name']:i for i in items}
rules={}
manual=set('curse dream-eater me-first stone-edge swift tachyon-cutter teatime teleport tidy-up transform weather-ball'.split())
for row in list(rows(29))[2:]:
 i=byname[row['B']]
 s=i['system']
 key=s['identifier']
 assert i['type']=='weapon' and s['type']['value']=='pokemon'
 rule=rules.setdefault(key,dict(id=i['_id'],acts={}))
 assert rule['id']==i['_id']
 aid=row['C']
 a=s['activities'][aid]
 typ=a.get('type','')
 flags=row['H'].split(', ')
 rec=dict(type=typ)
 if 'R1' in flags:
  r=a['range']
  assert typ=='attack' and a['attack']['type']['value']=='ranged' and r.get('override') and r['units']=='ft' and int(r['value'])>0
  assert not s['range'].get('value') and not s['range'].get('long') and 'thr' not in s['properties'] and 'melee attack' not in s['description']['value'].lower()
  rec['ft']=int(r['value'])
 if 'P1' in flags:
  assert not a['target']['affects'].get('type') and not a['target']['template'].get('type') and any(t['type']=='itemUses' and not t.get('target') for t in a['consumption']['targets'])
  rec['intent']='event' if a['activation']['type']=='reaction' else 'review' if key in manual else 'single'
  rec['distance']=int(a['range']['value'])
 if 'U1' in flags:
  assert typ=='cast' and a['name']=='Power (Move Ability)' and not a['consumption']['targets']
  rec['power']=True
 rule['acts'][aid]=rec
assert len(rules)==800 and sum(len(i['acts']) for i in rules.values())==916
(ROOT/'scripts/catalog.mjs').write_text('// pokemon5e 0.13.0 · Causas por atividade v2\nexport default '+json.dumps(rules,sort_keys=True,separators=(',',':')).replace('},"','},\n"')+';\n',encoding='utf8')
