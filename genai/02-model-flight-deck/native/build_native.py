from pathlib import Path
import base64,csv,zlib,hashlib,json,re
p=Path(__file__).resolve().parent
r=p/'Flight Deck.Report'; d=r/'definition'; m=p/'Flight Deck.SemanticModel'
root='https://developer.microsoft.com/json-schemas/fabric/'
def write(path,s):
 path.parent.mkdir(parents=True,exist_ok=True)
 path.write_text(s,encoding='utf-8')
def j(path,s,obj): write(path,json.dumps({'$schema':root+s+'/schema.json',**obj},indent=2)+'\n')
def report(path,s,obj): j(path,'item/report/'+s,obj)
j(p/'Model Flight Deck.pbip','pbip/pbipProperties/1.0.0',{'version':'1.0','artifacts':[{'report':{'path':r.name}}],'settings':{'enableAutoRecovery':True}})
report(r/'definition.pbir','definitionProperties/2.0.0',{'version':'4.0','datasetReference':{'byPath':{'path':'../'+m.name}}})
j(m/'definition.pbism','item/semanticModel/definitionProperties/1.0.0',{'version':'4.2','settings':{}})
write(m/'definition/database.tmdl','database\n\tcompatibilityLevel: 1600\n')
tables=['Models','ModelTasks','ScoreMetric','LatencyCap']
write(m/'definition/model.tmdl','model Model\n\tculture: en-US\n\tdefaultPowerBIDataSourceVersion: powerBI_V3\n\tsourceQueryCulture: en-US\n\tdataAccessOptions\n\t\tlegacyRedirects\n\t\treturnErrorValuesAsNull\n\n'+'\n'.join('ref table '+x for x in tables)+'\n')
write(m/'definition/relationships.tmdl','relationship c4da0b93-d099-411a-9443-4c468494a54e\n\tfromColumn: ModelTasks.model\n\ttoColumn: Models.model\n')
with (p.parent/'models.csv').open() as f: rows=list(csv.DictReader(f))
assert len(rows)==109
scores=['overall','single','live','multi','missing_tool','missing_param','long_context','search','memory']
fields={k:'string' if k in ('model','org') else 'double' for k in rows[0]}
m_types={'string':'text','double':'number','int64':'Int64.Type'}
def tmdl(name,cols,source,measures={}):
 lines=['table '+name]
 for k,typ in cols.items():
  lines+=['',f"\tcolumn '{k}'",f'\t\tdataType: {typ}',f'\t\tsourceColumn: {k}','\t\tsummarizeBy: none']
 for n,(expr,fmt) in measures.items():
  lines+=['',f"\tmeasure '{n}' = {expr}"]
  if fmt:lines+=['\t\tformatString: '+fmt]
 lines+=['',f'\tpartition {name} = m','\t\tmode: import','\t\tsource =']+['\t\t\t\t'+x for x in source.splitlines()]
 write(m/f'definition/tables/{name}.tmdl','\n'.join(lines)+'\n')
def literal_table(fields,vals):
 payload=json.dumps(vals,separators=(',',':'),ensure_ascii=True).encode()
 obj=zlib.compressobj(wbits=-15)
 encoded=base64.b64encode(obj.compress(payload)+obj.flush()).decode()
 cols=', '.join('"'+k+'"' for k in fields)
 types=', '.join('{"'+k+'", '+('type '+m_types[t] if t!='int64' else m_types[t])+'}' for k,t in fields.items())
 return f'let\n    Rows = Json.Document(Binary.Decompress(Binary.FromText("{encoded}", BinaryEncoding.Base64), Compression.Deflate)),\n    Data = Table.FromRows(Rows, {{{cols}}}),\n    Typed = Table.TransformColumnTypes(Data, {{{types}}}, "en-US")\nin\n    Typed'
vals=[[x if fields[k]=='string' else (None if not x else float(x)/(100 if k in scores else 1)) for k,x in row.items()] for row in rows]
s=(p.parent/'power-bi/measures.dax').read_text()
chunks=re.split(r'(?m)^(?=[A-Z])([\w ]+) =\s*',s[s.find('\n')+1:]); mm={chunks[i]:(' '.join(chunks[i+1].split()),'0.00%' if 'Accuracy' in chunks[i] else None) for i in range(1,len(chunks),2) if chunks[i]!='Task Accuracy'}
mm.update({'Plot Accuracy':('IF([In Latency Cap] = 1, [Selected Accuracy])','0.00%'),'Plot Cost':('IF([In Latency Cap] = 1, [Selected Cost])','$0.00'),'Frontier Accuracy':('IF([Frontier] = 1, [Selected Accuracy])','0.00%'),'Frontier Cost':('IF([Frontier] = 1, [Selected Cost])','$0.00'),'Frontier P95':('IF([Frontier] = 1, [Selected P95])','0.00'),'Frontier Color':('IF([Frontier] = 1, "#14665B", "#A785A0")',None)})
tmdl('Models',fields,literal_table(fields,vals),mm)
tasks={'single':'Offline calls','live':'Live tests','multi':'Multi-turn','missing_tool':'Missing tool','missing_param':'Missing parameter','long_context':'Long context'}
tmdl('ModelTasks',{'model':'string','task_label':'string','accuracy':'double'},literal_table({'model':'string','task_label':'string','accuracy':'double'},[[v['model'],lab,float(v[k])/100] for v in rows for k,lab in tasks.items() if v[k]]),{'Task Accuracy':('SELECTEDVALUE(ModelTasks[accuracy])','0.00%'),'Cell Color':('SWITCH(TRUE(), ISBLANK([Task Accuracy]), "#F7F5EF", [Task Accuracy] >= 0.75, "#87B5AA", [Task Accuracy] >= 0.50, "#B3CFC7", [Task Accuracy] >= 0.25, "#D7E3DA", "#EAE3EB")',None)})
tmdl('ScoreMetric',{'Metric':'string'},literal_table({'Metric':'string'},[[x] for x in ('Overall','Offline tool calls','Live tool-call tests','Multi-turn workflows')]))
tmdl('LatencyCap',{'Value':'int64'},literal_table({'Value':'int64'},[[x] for x in range(1,121)]))
def rd(path,typ,v): report(d/path,'definition/'+typ,v)
rd(Path('version.json'),'versionMetadata/1.0.0',{'version':'2.0.0'})
theme=json.loads((p.parent/'power-bi/theme.json').read_text())
theme['background']='#F7F5EF'
theme['foreground']='#202823'
theme['visualStyles']={'*':{'*':{'title':[{'fontFamily':'Segoe UI Semibold','fontSize':13}], 'background':[{'show':True,'color':{'solid':{'color':'#FFFDF8'}},'transparency':0}]}}}
write(r/'StaticResources/RegisteredResources/FlightDeck.json',json.dumps(theme,indent=2))
rd(Path('report.json'),'report/3.2.0',{'themeCollection':{'customTheme':{'name':'FlightDeck.json','reportVersionAtImport':{'visual':'2.6.0','report':'3.1.0','page':'2.3.0'},'type':'RegisteredResources'}},'resourcePackages':[{'name':'RegisteredResources','type':'RegisteredResources','items':[{'name':'FlightDeck.json','path':'FlightDeck.json','type':'CustomTheme'}]}]})
def ident(s):return hashlib.sha1(s.encode()).hexdigest()[:20]
pages=[(ident('choose'),'Choose a model'),(ident('compare'),'See where it breaks')]
rd(Path('pages/pages.json'),'pagesMetadata/1.0.0',{'pageOrder':[x for x,_ in pages],'activePageName':pages[0][0]})
def expr(v):return {'expr':{'Literal':{'Value':v}}}
def col(e,k,n=None,typ='Column'):
 return {'field':{typ:{'Expression':{'SourceRef':{'Entity':e}},'Property':k}},'queryRef':e+'.'+k,'nativeQueryRef':n or k}
def measure(e,k,n=None):return col(e,k,n,'Measure')
def props(k,**v):return {k:[{'properties':v}]}
def visuals(page,tag,typ,pos,query=None,objects=None,title=None):
 vid=ident(page+tag)
 v={'visualType':typ}
 if query: v['query']={'queryState':{k:{'projections':val} for k,val in query.items()}}
 if objects:v['objects']=objects
 if title:v['visualContainerObjects']=props('title',show=expr('true'),text=expr("'"+title+"'"))
 rd(Path(f'pages/{page}/visuals/{vid}/visual.json'),'visualContainer/2.9.0',{'name':vid,'position':dict(zip(('x','y','width','height','z'),pos)),'visual':v})
def tx(page,tag,content,pos,size=14,color='#202823',font='Segoe UI'):
 visuals(page,tag,'textbox',pos,objects=props('general',paragraphs=[{'textRuns':[{'value':content,'textStyle':{'fontFamily':font,'fontSize':str(size)+'px','color':color}}],'horizontalTextAlignment':'left'}]))
def slicer(page,tag,e,k,label,pos):
 visuals(page,tag,'slicer',pos,{'Values':[col(e,k,label)]},{**props('data',mode=expr("'Dropdown'")),**props('header',show=expr('true'),text=expr("'"+label+"'")),**props('selection',singleSelect=expr('true'))})
for page,label in pages:
 rd(Path(f'pages/{page}/page.json'),'page/2.1.0',{'name':page,'displayName':label,'displayOption':'FitToPage','height':800,'width':1280,'objects':props('background',color={'solid':{'color':expr("'#F7F5EF'")}},transparency=expr('0D'))})
 tx(page,'eyebrow','BENCHMARK INTELLIGENCE  /  BERKELEY BFCL V4   •   16 DEC 2026',(30,18,1180,38,1),15,'#14665B','Segoe UI Semibold')
 tx(page,'hero','Model Flight Deck',(26,54,1210,80,2),52,'#202823','Georgia')
 tx(page,'footer','Benchmark cost is run total, not price per request. p95 is benchmark latency, not a product SLA. Published zeroes may include unevaluated cases.',(28,752,1200,40,90),12,'#535B52')
a,b=[x for x,_ in pages]
tx(a,'sub','01  /  Shortlist models under constraints',(28,138,1200,49,3),26,'#202823','Georgia')
slicer(a,'task','ScoreMetric','Metric','Task accuracy',(28,197,242,80,10))
slicer(a,'cap','LatencyCap','Value','Maximum p95 seconds',(284,197,238,80,11))
tx(a,'hint','No selection defaults to overall accuracy and a 30-second p95 cap.',(540,219,685,55,12),13,'#535B52')
fill=lambda e,k:{'solid':{'color':{'expr':{**measure(e,k)['field']}}}}
visuals(a,'scatter','scatterChart',(28,290,790,443,20),{'Category':[col('Models','model','Model')],'X':[measure('Models','Plot Cost','Benchmark cost')],'Y':[measure('Models','Plot Accuracy','Benchmark accuracy')],'Tooltips':[measure('Models','Selected P95','p95 seconds')]},{**props('categoryAxis',axisScale=expr("'Log'")),'dataPoint':[{'properties':{'fill':fill('Models','Frontier Color')},'selector':{'data':[{'dataViewWildcard':{'matchingOption':1}}]}}]},'Benchmark cost vs. accuracy')
visuals(a,'frontier','tableEx',(834,290,410,443,21),{'Values':[col('Models','model','Model'),measure('Models','Frontier Accuracy','Accuracy'),measure('Models','Frontier Cost','Cost'),measure('Models','Frontier P95','p95')]},title='Cost–accuracy frontier')
tx(b,'sub','02  /  Find the task that breaks the shortlist',(28,138,1200,49,3),26,'#202823','Georgia')
slicer(b,'model','Models','model','Compare a model',(28,197,350,80,10))
tx(b,'hint','Read across the task profiles. A high overall score can conceal a multi-turn weakness.',(402,220,820,50,11),13,'#535B52')
visuals(b,'matrix','pivotTable',(28,290,1216,444,20),{'Rows':[col('Models','model','Model')],'Columns':[col('ModelTasks','task_label','Task')],'Values':[measure('ModelTasks','Task Accuracy','Accuracy')]},{'values':[{'properties':{'backColor':fill('ModelTasks','Cell Color')},'selector':{'data':[{'dataViewWildcard':{'matchingOption':1}}],'metadata':'ModelTasks.Task Accuracy'}}]},'Model × task accuracy')
