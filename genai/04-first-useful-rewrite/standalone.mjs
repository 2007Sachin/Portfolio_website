import {readFile,writeFile} from 'node:fs/promises';
const get=p=>readFile(new URL('./public/'+p,import.meta.url),'utf8');
const [html,css,model,sample,app]=await Promise.all(['index.html','style.css','model.mjs','sample-data.mjs','app.mjs'].map(get));
const code=model.replace(/^export /gm,'')+'\nconst sample = '+sample.replace(/^export default /m,'')+'\n'+app.replace(/^import .*?;\n/gm,'').replace("fetch('/api/config').then(r=>r.json()).then(value=>{cfg=value;$.modeSelect.hidden=!value.ollama;}).catch(()=>{});","// Standalone fixture has no API request.");
if(/<\/script/i.test(code))throw Error('Unexpected embedded script terminator');
const output=html.replace('<link rel="stylesheet" href="/style.css"><script type="module" src="/app.mjs"></script>','<style>'+css+'</style>').replace('<a href="/" class="brand">','<a href="#" class="brand">').replace('</body>','<script type="module">'+code+'</script>\n</body>');
await writeFile(new URL('./First_Useful_Rewrite_Demo.html',import.meta.url),output);
