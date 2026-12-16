from pathlib import Path
from urllib.parse import urldefrag
from concurrent.futures import ThreadPoolExecutor
import json,csv,base64,zlib,re
from urllib.request import urlopen
from functools import lru_cache
from referencing import Registry,Resource
from jsonschema.validators import validator_for
p=Path(__file__).parent
files=sorted(f for f in p.rglob('*') if f.suffix in ('.json','.pbip','.pbism','.pbir') and '$schema' in f.read_text())
@lru_cache(None)
def resource(uri):
 r=urlopen(urldefrag(uri)[0],timeout=12)
 return Resource.from_contents(json.load(r))
with ThreadPoolExecutor() as pool:list(pool.map(resource,{json.loads(f.read_text())['$schema'] for f in files}))
reg=Registry(retrieve=resource)
for f in files:
 data=json.loads(f.read_text()); schema=resource(data['$schema']).contents
 try:validator_for(schema)(schema,registry=reg).validate(data)
 except Exception as e:raise RuntimeError(f'{f.relative_to(p)}: {e}') from e
r=p/'Flight Deck.Report'; m=p/'Flight Deck.SemanticModel'
link=json.loads((r/'definition.pbir').read_text())['datasetReference']['byPath']['path']
assert (r/link).resolve()==m.resolve()
cols={}
for f in (m/'definition/tables').glob('*.tmdl'):
 s=f.read_text(); cols[f.stem]={k:set(re.findall(r"\t"+kind+r" '([^']+)'",s)) for k,kind in [('Column','column'),('Measure','measure')]}
 embedded=re.search(r'Binary.FromText\("([^"]+)',s)[1]
 if f.stem=='Models':
  rows=json.loads(zlib.decompress(base64.b64decode(embedded),-15))
  csv_path=p.parent/'models.csv'
  assert len(rows)==109 and len({x[0] for x in rows})==109
  if csv_path.exists():
   original=list(csv.DictReader(csv_path.open()))
   scaled={'overall','single','live','multi','missing_tool','missing_param','long_context','memory','search'}
   assert rows==[[x if k in ('model','org') else (float(x)/(100 if k in scaled else 1) if x else None) for k,x in r.items()] for r in original]
  population=[x for x in rows if x[-1]<=30]
  frontier=[a for a in population if not any(b[-2]<=a[-2] and b[2]>=a[2] and (b[-2]<a[-2] or b[2]>a[2]) for b in population)]
  assert (len(population),len(frontier))==(72,7)
for f in r.rglob('visual.json'):
 v=json.loads(f.read_text())['visual']
 for role in v.get('query',{}).get('queryState',{}).values():
  for pr in role['projections']:
   for k,b in pr['field'].items():assert b['Property'] in cols[b['Expression']['SourceRef']['Entity']][k], (f, pr)
print(f'PASS: {len(files)} Microsoft-schema-validated project/report files; all model projections resolve; 109 embedded rows')
