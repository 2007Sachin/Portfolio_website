const fs=require('node:fs'),vm=require('node:vm'),{randomUUID}=require('node:crypto'),assert=require('node:assert/strict');
const engine=fs.readFileSync('engine.js','utf8');
const sample=Object.fromEntries(['orders','receipts','invoices'].map(x=>[x,fs.readFileSync(x+'.csv','utf8')]));
const context=vm.createContext({});
vm.runInContext(engine,context);
const r=context.invoiceCheck(sample);
assert.deepEqual(JSON.parse(JSON.stringify(r.summary)),{total:7,review:6,matched:1});
function reason(id,why){assert(r.rows.filter(x=>x.invoice===id).every(x=>x.reasons.includes(why)));}
reason('INV-190','BILLED_ABOVE_RECEIPTS');reason('INV-190','UNIT_PRICE_MISMATCH');
assert.equal(r.rows.find(x=>x.invoice==='INV-190').units_over_received_on_this_line,5);
assert.equal(r.rows.find(x=>x.invoice==='INV-190').unit_price_difference,'20.00');
assert.equal(r.rows.find(x=>x.invoice==='INV-202').units_over_received_on_this_line,1);
reason('INV-301','DUPLICATE_INVOICE_LINE');reason('INV-401','NO_RECEIPT');reason('INV-501','MISSING_PO_LINE');
const run=x=>context.invoiceCheck({...sample,...x});
assert.throws(()=>run({orders:sample.orders+sample.orders.split('\n')[1]+'\n'}),/duplicate supplier/);
assert.throws(()=>run({receipts:sample.receipts+sample.receipts.split('\n')[1]+'\n'}),/duplicate receipt/);
assert.throws(()=>run({invoices:sample.invoices.replace('2026-10-12','2026-02-30')}),/valid YYYY-MM-DD/);
assert.throws(()=>run({invoices:sample.invoices.replace('INV-190','=2+2')}),/invalid identifier/);
assert.throws(()=>run({invoices:sample.invoices.replace('120.00','120.001')}),/at most two decimals/);
const currency=run({invoices:sample.invoices.replace('120.00,INR','120.00,USD')}).rows.find(x=>x.invoice==='INV-190');
assert(currency.reasons.includes('CURRENCY_MISMATCH'));assert.equal(currency.unit_price_difference,null);
assert.equal(run({orders:'\ufeff'+sample.orders.replace(/SUP-01/,'"SUP-01"').replaceAll('\n','\r\n')}).summary.total,7);
fs.writeFileSync('sample-report.csv',r.csv);fs.writeFileSync('sample.js','globalThis.INVOICE_SAMPLE = '+JSON.stringify(sample,null,2)+';\n');
const node=(name,t,v,x,y,parameters,more={})=>({name,id:randomUUID(),type:'n8n-nodes-base.'+t,typeVersion:v,position:[x,y],parameters,...more});
const code=(name,x,y,jsCode)=>node(name,'code',2,x,y,{jsCode});
const sticky=(content)=>node('Instructions','stickyNote',1,0,-260,{width:720,height:205,color:4,content});
const wire=names=>Object.fromEntries(names.slice(0,-1).map((x,i)=>[x,{main:[[{node:names[i+1],type:'main',index:0}]]}]));
const create=(name,nodes,names)=>({name,nodes,connections:wire(names),active:false,pinData:{},settings:{executionOrder:'v1',executionTimeout:30,saveDataErrorExecution:'none',saveDataSuccessExecution:'none',saveManualExecutions:false,binaryMode:'separate'},tags:[]});
const returnReport=`const report=invoiceCheck(input);
const csvBinary={data:Buffer.from(report.csv,'utf8').toString('base64'),mimeType:'text/csv',fileName:'invoice-review.csv',fileExtension:'csv'};
return [{json:{...report},binary:{report:csvBinary}}];`;
const manual=create('Invoice Check — Try with sample CSVs',[
 node('Run manually','manualTrigger',1,0,0,{}),
 code('Input CSVs',225,0,'// These three strings are fictional CSV files. Edit them only inside your own secured n8n.\nreturn [{json:'+JSON.stringify(sample,null,2)+'}];'),
 code('Review report',450,0,engine+'\nconst input=$input.first().json;\n'+returnReport),
 sticky('## Invoice Check\n1. Select **Execute workflow** to run it with fictional data.\n2. Open **Review report → JSON** to see the decision and reason for each line.\n3. Open the **Binary** tab to download the report CSV. The workflow never approves or pays an invoice.')
],['Run manually','Input CSVs','Review report']);
const names={orders:'Purchase order CSV',receipts:'Goods received CSV',invoices:'Invoice lines CSV'};
const form=create('Invoice Check — Private CSV upload',[
 node('Private upload','formTrigger',2.8,0,0,{authentication:'basicAuth',formTitle:'Invoice Check',formDescription:'Compare three exports and download the review report. Upload only files you are allowed to process on this instance.',formFields:{values:Object.entries(names).map(([fieldName,fieldLabel])=>({fieldName,fieldLabel,fieldType:'file',acceptFileTypes:'.csv',multipleFiles:false,requiredField:true}))},responseMode:'lastNode',options:{appendAttribution:false}},{webhookId:randomUUID()}),
 code('Review report',225,0,engine+`\nconst input={};
try {
 for(const key of ['orders','receipts','invoices']){
   if(!$input.first().binary?.[key])throw Error('Upload all three CSV files.');
   const b=await this.helpers.getBinaryDataBuffer(0,key);
   if(b.length>1048576)throw Error('A CSV exceeds the 1 MiB workflow limit.');
   input[key]=new TextDecoder('utf-8',{fatal:true}).decode(b);
 }
 ${returnReport}
} catch(error) {
 const message='Check the file format: '+String(error.message??'Invalid CSV.').slice(0,350);
 const csv='status,message\\r\\nERROR,"'+message.replace(/"/g,'""')+'"\\r\\n';
 return [{json:{error:message},binary:{report:{data:Buffer.from(csv,'utf8').toString('base64'),mimeType:'text/csv',fileName:'invoice-check-error.csv',fileExtension:'csv'}}}];
}`),
 node('Download report','form',2.6,450,0,{operation:'completion',respondWith:'returnBinary',inputDataFieldName:'report',completionTitle:'Your report is ready',completionMessage:'Download the CSV. Matched means no exception was found in these files, not approval to pay.',options:{}},{webhookId:randomUUID()}),
 sticky('## Private upload template\nSet your own **HTTP Basic Auth** credential on the trigger first. Use only on a secured n8n instance with HTTPS or private-network access, and test with sample CSVs. Do not expose a live upload form on your public portfolio. The workflow has no payment or ERP connection.')
],['Private upload','Review report','Download report']);
for(const [file,w] of [['Invoice_Check_n8n.json',manual],['Invoice_Check_Private_Form_n8n.json',form]])fs.writeFileSync(file,JSON.stringify(w,null,2)+'\n');
console.log(JSON.stringify(r.summary), 'all direct checks passed');
