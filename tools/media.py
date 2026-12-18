"""Generate runtime policies from Mídia v2. Optional Git tree JSON: metadata only."""
import json, sys, re
from collections import Counter
from catalog import ROOT, rows

index=json.loads((ROOT/'scripts/catalog.mjs').read_text().split('export default ',1)[1].strip().removesuffix(';'))
names={r['B']:r['M'] for r in list(rows(21))[2:]}
media={names[r['B']]:r for r in list(rows(24))[2:]}
assert len(media)==800 and set(media)==set(index)
# Only facts about filenames, never the files.
reference=ROOT/'docs/catalogos/PokeRogue-index.json'
if len(sys.argv)>1:
    tree=json.load(open(sys.argv[1]))
    assert not tree['truncated']
    paths={i['path'] for i in tree['tree']}
    norm=lambda s:re.sub('[^a-z0-9]','',s.lower())
    sounds={norm(re.sub(r'\d+$','',p.split('/')[-1].rsplit('.',1)[0].removeprefix('PRSFX- '))) for p in paths if p.startswith('audio/battle_anims/')}
    refs={'sha':tree['sha'],'missingJson':sorted(k for k in index if f'battle-anims/{k}.json' not in paths),
          'missingAudioName':sorted(k for k in index if norm(k) not in sounds)}
    reference.write_text(json.dumps(refs,indent=2)+'\n')
refs=json.loads(reference.read_text())
special=dict(zip('ember flamethrower thunderbolt water-gun vine-whip tackle sleep-powder poison-powder synthesis confuse-ray skull-bash take-down'.split(),
                 'ember flame bolt water vine tackle sleep poison heal confuse bash slam'.split(),strict=True))
special.update({'razor-leaf':'leaf','magical-leaf':'leaf','leaf-storm':'leaf',
    'growl':'roar','roar':'roar','hyper-voice':'roar','screech':'roar','boomburst':'roar',
    'struggle':'contact','power-whip':'vine','solar-beam':'sunbeam','solar-blade':'sunbeam',
    'seed-bomb':'seed','leech-seed':'seed','bullet-seed':'seed','leaf-blade':'vine'})
def recipe(k,a,r):
    if a.get('power') or not a.get('type'):return '-'
    if k in special:return special[k]
    if a['type']=='heal' or r['C']=='Cura':return 'heal'
    if re.search(r'(^|-)(bite|fang|crunch)($|-)',k):return 'bite'
    if re.search(r'(^|-)(claw|scratch|slash|cut)($|-)',k):return 'claw'
    mode='aura' if r['I']=='aura' else 'hit'
    if r['I']=='projétil' or r['C'] in ('Feixe','Carga e disparo','Rajada'):mode='shot'
    elif r['I']=='contato':mode='strike'
    elif r['C'] in ('Área','Cone','Campo persistente'):mode='burst'
    return mode+'-'+r['J']
out={}
counts=Counter()
for k,m in sorted(index.items()):
    r=media[k]
    acts={aid:recipe(k,a,r) for aid,a in m['acts'].items()}
    counts.update(acts.values())
    out[k]=acts
assert sum(counts.values())==916 and all(set(v.values())-{"-"} for v in out.values())
target=ROOT/'scripts/media-data.mjs'
target.write_text('// tools/media.py • Mídia v2 • "-" = sem execução\nexport default '+json.dumps(out,sort_keys=True,separators=(',',':'))+';\n')
print('moves',sum(any(v!='-' for v in acts.values()) for acts in out.values()),'activities',916-counts['-'],counts)
print('PokéRogue candidates:',800-len(refs['missingJson']),800-len(refs['missingAudioName']))

# Review sheet, kept out of the distributable. Join by pack identifier and activity.
import csv, subprocess
recipes=json.loads(subprocess.check_output(['node','--input-type=module','-e',
    'import {recipes} from "./scripts/media-recipes.mjs";console.log(JSON.stringify(recipes))'],cwd=ROOT))
with (ROOT/'docs/catalogos/Midia-G14.csv').open('w',encoding='utf8',newline='') as file:
    writer=csv.writer(file,lineterminator='\n')
    writer.writerow(['pokemon5e.pokemon_moves','ID','Atividade','Tipo','Família v2','Geometria','JSON por nome','Som por nome','Receita','Fases','Vídeo por prioridade','Som por prioridade','Estado','Em jogo'])
    for k,acts in out.items():
        m=index[k]
        for aid,key in acts.items():
            a=m['acts'][aid]
            phases=recipes[key] if key!='-' else []
            state='condicional' if phases else 'Power' if a.get('power') else 'sem tipo'
            writer.writerow([k,m['id'],aid,a['type'],media[k]['C'],media[k]['I'],
                int(k not in refs['missingJson']),int(k not in refs['missingAudioName']),key,
                ' | '.join(p['kind'] for p in phases) or '—',
                *[' | '.join(' > '.join(p[channel]) or '—' for p in phases) or '—' for channel in ['visual','sound']],
                state,'não testado'])
