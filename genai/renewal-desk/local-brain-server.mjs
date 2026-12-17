import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {getLlama,LlamaChatSession} from 'node-llama-cpp';
const modelName='qwen2.5-0.5b-instruct';
const llama=await getLlama({gpu:false,logLevel:'error'});
const model=await llama.loadModel({modelPath:fileURLToPath(new URL('./qwen.gguf',import.meta.url))});
const context=await model.createContext({contextSize:2048,threads:3,sequences:1});
let busy=false;
const invoke=async (messages,maxTokens,temperature) => {
 const sequence=context.getSequence();
 try {
  const systemPrompt=messages.filter(m=>m.role==='system').map(m=>m.content).join('\n');
  const session=new LlamaChatSession({contextSequence:sequence,...(systemPrompt&&{systemPrompt})});
  const prompt=messages.filter(m=>m.role!=='system').map(m=>m.content).join('\n');
  return await session.prompt(prompt,{maxTokens,temperature});
 } finally {sequence.dispose();}
};
const reply=(res,n,obj)=>{res.writeHead(n,{'content-type':'application/json'});res.end(JSON.stringify(obj));};
createServer(async(req,res)=>{
 if(req.method==='GET'&&req.url==='/health')return reply(res,200,{model:modelName,status:'ok'});
 if(req.method!=='POST'||req.url!=='/v1/chat/completions')return reply(res,404,{error:'Not found'});
 while(busy)await new Promise(r=>setTimeout(r,25));
 busy=true;
 try {
  let body='';
  for await(const b of req){body+=b;if(body.length>32000)throw Error('Request too large');}
  const {messages,max_tokens=140,temperature=0}=JSON.parse(body);
  if(!Array.isArray(messages)||!messages.length||messages.some(m=>typeof m.content!=='string'||!['system','user'].includes(m.role)))throw Error('Use system and user message strings');
  const content=await invoke(messages,Math.max(1,Math.min(220,Number(max_tokens))),Math.min(1,Math.max(0,Number(temperature))));
  reply(res,200,{object:'chat.completion',model:modelName,choices:[{index:0,message:{role:'assistant',content},finish_reason:'stop'}]});
 }catch(e){reply(res,400,{error:String(e.message)});}finally{busy=false;}
}).listen(18151,'127.0.0.1',()=>console.log('Ready: http://127.0.0.1:18151/v1/chat/completions'));
