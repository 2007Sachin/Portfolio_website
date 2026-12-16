"""Rebuild normalized portfolio data and the standalone dashboard."""
from pathlib import Path
import csv,json,hashlib
home=Path(__file__).resolve().parent
src=home/'source-bfcl.csv'
src_rows=list(csv.DictReader(src.open()))
cols={'model':'Model','org':'Organization','overall':'Overall Acc','single':'Non-Live AST Acc','live':'Live Acc','multi':'Multi Turn Acc','missing_tool':'Multi Turn Miss Func','missing_param':'Multi Turn Miss Param','long_context':'Multi Turn Long Context','memory':'Memory Acc','search':'Web Search Acc','cost':'Total Cost ($)','p95':'Latency 95th Percentile (s)'}
def num(v):
 try:return float(v.strip('%').replace(',',''))
 except (TypeError,ValueError):return None
rows=[{k:(r[v] if k in ('model','org') else num(r[v])) for k,v in cols.items()} for r in src_rows]
assert len({r['model'] for r in rows})==len(rows)
assert all(0<=v<=100 for r in rows for k,v in r.items() if k not in ('model','org','cost','p95') and v is not None)
assert all(v>=0 for r in rows for k,v in r.items() if k in ('cost','p95') and v is not None)
with (home/'models.csv').open('w') as f:
 w=csv.DictWriter(f,fieldnames=cols);w.writeheader();w.writerows(rows)
report={ 'rows':len(rows),'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'missing':{k:sum(r[k] is None for r in rows) for k in cols},'zero':{k:sum(r[k]==0 for r in rows) for k in cols} }
(home/'validation.json').write_text(json.dumps(report,indent=2)+'\n')
p=home/'dashboard.template.html'
(home/'index.html').write_text(p.read_text().replace('/*__DATA__*/[]',json.dumps(rows,ensure_ascii=True).replace('<','\\u003c')))
print(json.dumps(report))
