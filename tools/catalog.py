import zipfile, xml.etree.ElementTree as ET
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
book=zipfile.ZipFile(ROOT / 'docs/catalogos/Catalogo-Pokemon-DAS-v2.xlsx')
def xml(name):return ET.fromstring(book.read('xl/'+name+'.xml'))
strings=[''.join(s.itertext()) for s in xml('sharedStrings')] if 'xl/sharedStrings.xml' in book.namelist() else []
def rows(n):
 for r in xml('worksheets/sheet'+str(n)).iterfind('.//{*}row'):
  row={}
  for c in r:
   v=c.findtext('{*}v','')
   row[c.get('r').rstrip('0123456789')]=strings[int(v)] if c.get('t')=='s' else v or ''.join(c.itertext())
  yield row
if __name__=='__main__':
 import json
 moves={row['B']:row['M'] for row in list(rows(21))[2:]}
 source=(ROOT/'scripts/catalog.mjs').read_text(encoding='utf8')
 index=json.loads(source.split('export default ',1)[1].strip().removesuffix(';'))
 assert len(moves)==800 and set(moves.values())==set(index)
 seen=set()
 for row in list(rows(29))[2:]:
  key,aid=moves[row['B']],row['C']
  entry=index[key]['acts'][aid]
  codes=row['H'].split(', ')
  for code,field in [('R1','ft'),('P1','intent'),('U1','power')]:
   assert (code in codes)==(field in entry),(key,aid,code)
  assert (key,aid) not in seen
  seen.add((key,aid))
 assert len(seen)==916 and seen=={(k,a) for k,v in index.items() for a in v['acts']}
 print('OK: 800 moves, 916 activities, R1/P1/U1')
