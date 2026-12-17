/* Invoice Check. No dependencies, network access, credentials, or payment actions. */
function invoiceCheck(input) {
 const headers={
  orders:['supplier','po','po_line','qty_ordered','unit_price','currency'],
  receipts:['supplier','po','po_line','receipt','receipt_line','qty_received'],
  invoices:['supplier','invoice','invoice_line','invoice_date','po','po_line','qty_billed','unit_price','currency']
 };
 function parse(text,columns,label){
  if(typeof text!=='string'||text.length>1_048_576)throw Error(label+': choose a UTF-8 CSV up to 1 MiB.');
  text=text.replace(/^\uFEFF/,'');if(text.includes('\0'))throw Error(label+': expected plain UTF-8 text.');
  let data=[],row=[],v='',state=0;
  const cell=()=>{row.push(v);v='';state=0;};
  const line=()=>{cell();if(row.some(x=>x.trim()!==''))data.push(row);row=[];if(data.length>5001)throw Error(label+': more than 5,000 rows.');};
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(state===1){if(c==='"'){if(text[i+1]==='"'){v+='"';i++;}else state=2;}else v+=c;continue;}
   if(c===',')cell();
   else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;line();}
   else if(state===2)throw Error(label+': unexpected character after a quoted field.');
   else if(c==='"'){if(v!=='')throw Error(label+': invalid quote in a field.');state=1;}
   else v+=c;
  }
  if(state===1)throw Error(label+': unclosed quoted field.');
  if(v||row.length||state===2)line();
  const h=(data.shift()??[]).map(x=>x.trim().toLowerCase());
  if(new Set(h).size!==h.length||columns.some(x=>!h.includes(x)))throw Error(label+': expected columns '+columns.join(', ')+'.');
  return data.map((values,i)=>{
   if(values.length!==h.length)throw Error(label+' row '+(i+2)+': wrong number of columns.');
   return Object.fromEntries(columns.map(k=>[k,values[h.indexOf(k)].trim()]));
  });
 }
 const id=(value,where)=>{
  if(!/^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,79}$/.test(value))throw Error(where+': invalid identifier (use letters/numbers and . _ / -).');
  return value;
 };
 const qty=(value,where)=>{
  if(!/^[1-9]\d{0,6}$/.test(value))throw Error(where+': quantity must be a positive whole number below 10 million.');
  return Number(value);
 };
 const money=(value,where)=>{
  if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(value))throw Error(where+': price must be nonnegative with at most two decimals.');
  const [a,b='']=value.split('.');return Number(a)*100+Number(b.padEnd(2,'0'));
 };
 const currency=(v,w)=>{if(!/^[A-Z]{3}$/.test(v))throw Error(w+': use a three-letter currency code.');return v;};
 const date=(v,w)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw Error(w+': use a valid YYYY-MM-DD date.');return v;};
 const key=(...v)=>JSON.stringify(v);
 function enrich(name,cb){
  return parse(input[name],headers[name],name).map((row,i)=>{
   const w=name+' row '+(i+2);
   for(const col of ['supplier','po','po_line'])id(row[col],w+' '+col);
   return {...row,sourceRow:i+2,match:key(row.supplier,row.po,row.po_line),...cb(row,w)};
  });
 }
 const orders=enrich('orders',(r,w)=>({q:qty(r.qty_ordered,w),c:money(r.unit_price,w),currency:currency(r.currency,w)}));
 const receipts=enrich('receipts',(r,w)=>({receipt:id(r.receipt,w),receipt_line:id(r.receipt_line,w),q:qty(r.qty_received,w)}));
 const invoices=enrich('invoices',(r,w)=>({invoice:id(r.invoice,w),invoice_line:id(r.invoice_line,w),invoice_date:date(r.invoice_date,w),q:qty(r.qty_billed,w),c:money(r.unit_price,w),currency:currency(r.currency,w)}));
 if(!invoices.length)throw Error('invoices: no invoice lines found.');
 const order=new Map(), received=new Map(), seenReceipt=new Set(), invoiceGroup=new Map(), uncertainPO=new Set(), cumulative=new Map();
 for(const r of orders){
  if(order.has(r.match))throw Error('orders row '+r.sourceRow+': duplicate supplier/PO/line.');
  order.set(r.match,r);
 }
 for(const r of receipts){
  const k=key(r.supplier,r.receipt,r.receipt_line);
  if(seenReceipt.has(k))throw Error('receipts row '+r.sourceRow+': duplicate receipt line.');
  seenReceipt.add(k); received.set(r.match,(received.get(r.match)??0)+r.q);
 }
 for(const r of invoices){
  const k=key(r.supplier,r.invoice,r.invoice_line);
  const bucket=invoiceGroup.get(k)??[];bucket.push(r);invoiceGroup.set(k,bucket);
 }
 for(const group of invoiceGroup.values())if(group.length>1)for(const r of group)uncertainPO.add(r.match);
 const num=c=>c===null?null:(c/100).toFixed(2);
 const rows=[...invoices].sort((a,b)=>a.invoice_date.localeCompare(b.invoice_date)||a.invoice.localeCompare(b.invoice,'en',{numeric:true})||a.invoice_line.localeCompare(b.invoice_line,'en',{numeric:true})||a.sourceRow-b.sourceRow).map(r=>{
  const po=order.get(r.match), arrived=received.get(r.match), flags=[];
  const duplicate=(invoiceGroup.get(key(r.supplier,r.invoice,r.invoice_line))??[]).length>1;
  if(duplicate)flags.push('DUPLICATE_INVOICE_LINE');
  else if(uncertainPO.has(r.match))flags.push('DUPLICATE_ON_SAME_PO_LINE');
  if(!po)flags.push('MISSING_PO_LINE');
  if(arrived===undefined)flags.push('NO_RECEIPT');
  let total=null,receiptGap=null,orderGap=null,priceGap=null;
  if(!uncertainPO.has(r.match)){
   const before=cumulative.get(r.match)??0;
   total=before+r.q;cumulative.set(r.match,total);
   const addedOverage=limit=>Math.max(0,total-limit)-Math.max(0,before-limit);
   if(arrived!==undefined&&(receiptGap=addedOverage(arrived))>0)flags.push('BILLED_ABOVE_RECEIPTS');
   if(po&&(orderGap=addedOverage(po.q))>0)flags.push('BILLED_ABOVE_ORDER');
  }
  if(po){
   if(po.currency!==r.currency)flags.push('CURRENCY_MISMATCH');
   else if((priceGap=r.c-po.c)!==0)flags.push('UNIT_PRICE_MISMATCH');
  }
  return {status:flags.length?'REVIEW':'MATCHED',supplier:r.supplier,invoice:r.invoice,invoice_line:r.invoice_line,invoice_date:r.invoice_date,
    po:r.po,po_line:r.po_line,currency:r.currency,ordered_qty:po?.q??null,received_qty:arrived??null,billed_qty:r.q,cumulative_billed:total,
    units_over_received_on_this_line:receiptGap,units_over_ordered_on_this_line:orderGap,po_unit_price:num(po?.c??null),invoice_unit_price:num(r.c),
    unit_price_difference:num(priceGap),reasons:flags.join(' | '),source_row:r.sourceRow};
 });
 const summary={total:rows.length,review:rows.filter(x=>x.status==='REVIEW').length,matched:rows.filter(x=>x.status==='MATCHED').length};
 // Keep negative decimal amounts as numbers; block formula prefixes in string fields.
 const encode=value=>{
  const str=String(value??'');
  const safe=/^[=+\-@\t\r\n]/.test(str)&&!(/^-\d+(?:\.\d{2})?$/.test(str))?"'"+str:str;
  return '"'+safe.replace(/"/g,'""')+'"';
 };
 const cols=Object.keys(rows[0]);const csv=[cols.join(','),...rows.map(row=>cols.map(c=>encode(row[c])).join(','))].join('\r\n')+'\r\n';
 return {summary,rows,csv,notes:['Matched means no exception in these files; it is not approval.','Submit every invoice line allocated to these same PO lines, including previously billed amounts, for a cumulative check. Use a single receipts snapshot.','No payments, ERP updates, tax, shipping, credits, currency conversion, or data beyond the supplied files. Review exceptions manually.']};
}
