import assert from 'node:assert/strict';
import {validatePlan,localPlan,sample,ACTIONS,BONES} from './motion.js';
import {generate} from './nvidia.js';
for(const action of ACTIONS.filter(a=>a!=='custom')){const step=validatePlan({steps:[{action,duration:3}]}).steps[0];for(let t=0;t<=3;t+=.1){const p=sample(step,t);assert.equal(Object.keys(p.bones).length,18);assert.ok(Object.values(p.bones).flat().every(Number.isFinite));assert.ok(p.offset.every(Number.isFinite));}}
assert.equal(localPlan('Marche puis saute et salue-moi').steps.length,3);
const s=validatePlan({steps:[{action:'custom',duration:2,frames:[{t:0,bones:{}},{t:2,bones:{head:[0,30,0]}}]}]}).steps[0];assert.equal(sample(s,1).bones.head[1],15);assert.throws(()=>validatePlan({steps:[{action:'eval'}]}));
const real=globalThis.fetch;globalThis.fetch=async (url,opt)=>{assert.equal(url,'https://integrate.api.nvidia.com/v1/chat/completions');assert.equal(opt.headers.Authorization,'Bearer fake');return Response.json({choices:[{message:{content:JSON.stringify({reply:'Salut !',steps:[{action:'wave',duration:3}]})}}]});};assert.equal((await generate('Salut','fake')).steps[0].action,'wave');globalThis.fetch=real;console.log('Tests OK : animations et NVIDIA simulé.');
assert.equal(localPlan('Saute deux fois puis tourne').steps.length,3);
assert.equal(localPlan('Saute 1,5 secondes').steps[0].duration,1.5);
assert.equal(localPlan('Salue avec le bras droit').steps[0].side,'R');
assert.throws(()=>validatePlan({steps:[{action:'custom',duration:2,frames:[{t:0},{t:1}]}]}));
assert.throws(()=>validatePlan({steps:[{action:'custom',duration:2,frames:[{t:0},null,{t:2}]}]}));
assert.throws(()=>validatePlan({steps:Array.from({length:12},()=>({action:'wave',duration:12}))}));
try {
 globalThis.fetch=async()=>new Response('',{status:401});await assert.rejects(generate('test','fake'),/Clé NVIDIA invalide/);
 globalThis.fetch=async()=>new Response('',{status:429});await assert.rejects(generate('test','fake'),/Quota/);
 globalThis.fetch=async()=>Response.json({choices:[{message:{content:'pas du JSON'}}]});await assert.rejects(generate('test','fake'),/JSON valide/);
 globalThis.fetch=async()=>{throw new TypeError('Failed to fetch')};await assert.rejects(generate('test','fake'),/CORS/);
 globalThis.fetch=async(url,opt)=>{assert.equal(opt.credentials,'omit');assert.equal(opt.redirect,'error');assert.equal(opt.cache,'no-store');if(opt.signal.aborted)throw new Error('aborted');return new Promise((_,reject)=>opt.signal.addEventListener('abort',()=>reject(new Error('aborted')),{once:true}));};
 const c=new AbortController();const pending=generate('test','fake',undefined,c.signal);c.abort();await assert.rejects(pending,/annulée/);
}finally{globalThis.fetch=real;}
console.log('Tests supplémentaires OK : répétition, durée, latéralité, validation, erreurs HTTP et annulation.');

// V3 — routage multi-modèles et repli automatique.
const {generateAuto,route}=await import('./nvidia.js');
const {CONFIG}=await import('./config.js');
const M=CONFIG.MODELS;
assert.equal(route('Salue-moi').models[0],M.fast);
assert.equal(route('Saute puis tourne').models[0],M.precise);
assert.equal(route('Invente une chorégraphie de karaté').models[0],M.advanced);
assert.equal(route('Salut',M.backup).models[0],M.backup);
assert.equal(new Set(route('Salut',M.backup).models).size,4);
const ok=()=>Response.json({choices:[{message:{content:JSON.stringify({reply:'OK',steps:[{action:'jump',duration:1.5}]})}}]});
let calls=[],events=[];
try {
 globalThis.fetch=async(url,opt)=>{const body=JSON.parse(opt.body);calls.push(body.model);assert.equal(opt.headers.Authorization,'Bearer fake');return calls.length===1?new Response('',{status:404}):calls.length===2?new Response('',{status:429}):calls.length===3?Response.json({choices:[{message:{content:'{ "steps": [{"action":"unknown"}]}'}}]}):ok();};
 const result=await generateAuto('Saute','fake','auto',undefined,e=>events.push(e));
 assert.equal(result.model,M.precise);assert.equal(result.failures.length,3);assert.equal(result.plan.steps[0].action,'jump');assert.equal(events.filter(e=>e.type==='failure').length,3);assert.equal(events.at(-1).type,'success');assert.equal(calls.length,4);
 for(const code of [401,402]){calls=[];globalThis.fetch=async(url,opt)=>{calls.push(JSON.parse(opt.body).model);return new Response('',{status:code});};await assert.rejects(generateAuto('Saute','fake'));assert.equal(calls.length,1);}
 calls=[];globalThis.fetch=async(url,opt)=>{calls.push(JSON.parse(opt.body).model);throw new TypeError('NetworkError');};await assert.rejects(generateAuto('Saute','fake'),/CORS/);assert.equal(calls.length,1);
 calls=[];globalThis.fetch=async(url,opt)=>{calls.push(JSON.parse(opt.body).model);if(calls.length===1)return new Promise((_,reject)=>opt.signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true}));return ok();};
 const timed=await generateAuto('Saute','fake','auto',undefined,()=>{},{...CONFIG,ATTEMPT_TIMEOUT_MS:20,TOTAL_TIMEOUT_MS:2000});assert.equal(timed.model,M.advanced);assert.equal(calls.length,2);
 calls=[];globalThis.fetch=async(url,opt)=>{calls.push(JSON.parse(opt.body).model);return new Response('',{status:500});};await assert.rejects(generateAuto('Saute','fake'),/Aucun modèle/);assert.equal(calls.length,4);
 calls=[];const aborter=new AbortController();globalThis.fetch=async(url,opt)=>{calls.push(JSON.parse(opt.body).model);return new Response('',{status:503});};await assert.rejects(generateAuto('Saute','fake','auto',aborter.signal,e=>{if(e.type==='failure')aborter.abort();}),/annulée/);assert.equal(calls.length,1);
 calls=[];globalThis.fetch=async(url,opt)=>{const b=JSON.parse(opt.body);calls.push(b.model);assert.equal(b.chat_template_kwargs.enable_thinking,false);return ok();};await generateAuto('Marche puis saute','fake','auto');assert.equal(calls[0],M.precise);
}finally{globalThis.fetch=real;}
console.log('V3 OK : routage 3 niveaux, mode manuel, repli 404/429/JSON/timeout, arrêt 401/402/CORS, limite et annulation.');
