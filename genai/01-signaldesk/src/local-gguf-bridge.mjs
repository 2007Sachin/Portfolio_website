/*
 * Optional verification adapter for a local GGUF model via node-llama-cpp.
 * Inactive by default. Supports just the one Ollama-compatible request used by
 * the portfolio's optional workflow. No network calls, tool access or storage.
 *
 * Install node-llama-cpp where this module lives.
 * SIGNAL_GGUF_PATH=/path/to/model.gguf SIGNAL_MODEL_ID=qwen2.5:0.5b node src/local-gguf-bridge.mjs
 * In the optional workflow set model to qwen2.5:0.5b and URL to localhost port 11437.
 */
import http from 'node:http';
import {getLlama,LlamaChatSession} from 'node-llama-cpp';

const {SIGNAL_GGUF_PATH: modelPath, SIGNAL_MODEL_ID: modelId='qwen2.5:0.5b'}=process.env;
if(!modelPath) throw new Error('Set SIGNAL_GGUF_PATH to a reviewed local model file.');
const llama=await getLlama({gpu:false,logLevel:'error'});
const model=await llama.loadModel({modelPath,gpuLayers:0});
const context=await model.createContext({contextSize:1024,threads:1});
let busy=false;
http.createServer(async(req,res)=>{
 function respond(code,result){res.writeHead(code,{'content-type':'application/json'}).end(JSON.stringify(result));}
 if(req.method!=='POST'||req.url!=='/api/generate') return respond(404,{error:'Only POST /api/generate'});
 let text='';for await (const part of req){text+=part;if(text.length>4096)return respond(413,{error:'Request too large'});}
 let body;
 try{body=JSON.parse(text);}catch{return respond(400,{error:'Invalid JSON'});}
 if(body.model!==modelId||body.stream!==false||typeof body.prompt!=='string'||body.prompt.length>2400) return respond(400,{error:'Invalid model or prompt'});
 if(busy) return respond(429,{error:'Busy'});
 busy=true;
 try{
  const session=new LlamaChatSession({contextSequence:context.getSequence(),systemPrompt:'You are a product feedback analyst. Suggest one short reasonable action grounded in the input. Do not invent data. No tools.'});
  let response;
  try{response=await session.prompt(body.prompt,{maxTokens:72,temperature:0});}finally{session.dispose();}
  return respond(200,{response,model:modelId});
 }catch{return respond(500,{error:'Local model inference failed'});}
 finally{busy=false;}
}).listen(11437,'127.0.0.1',()=>console.log('READY'));
