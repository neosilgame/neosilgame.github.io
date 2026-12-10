/* Desafio do Balcão: sessão, dados e ranking por loja (compartilhado entre as telas) */
(function(){
"use strict";
const URL_='https://lezoncuhfwwayqdjwcfu.supabase.co/rest/v1/rpc/';
const KEY='sb_publishable_ULfd5mtNli9LXBK3jHL4iQ_B8mZYVrf';
const mem={};
const ls={
  get(k){try{const v=localStorage.getItem(k);return v==null?(k in mem?mem[k]:null):JSON.parse(v)}catch(e){return k in mem?mem[k]:null}},
  set(k,v){mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
  del(k){delete mem[k];try{localStorage.removeItem(k)}catch(e){}}
};
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
async function rpc(fn,args){
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),12000);
  try{
    const r=await fetch(URL_+fn,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(args),signal:ctl.signal});
    if(!r.ok)return{status:'offline'};
    return await r.json();
  }catch(e){return{status:'offline'}}finally{clearTimeout(t)}
}
const session=()=>ls.get('dbc_session');
const token=()=>(session()||{}).token;
function toLogin(){ls.del('dbc_session');ls.del('dbc_data');ls.del('dbc_ctx');location.href='index.html'}
async function call(fn,args){
  const r=await rpc(fn,Object.assign({p_token:token()},args));
  if(r.status==='session')toLogin();
  return r;
}
const data=()=>ls.get('dbc_data')||{stores:[],players:[],results:[]};
const mine=()=>{const e=(session()||{}).email;return (ls.get('dbc_queue')||[]).filter(q=>q.email===e)};
let flushing=null;
function flush(){
  if(flushing)return flushing;
  flushing=(async()=>{
    for(const q of mine()){
      const r=await call('api_result',{p_id:q.id,p_player:q.player,p_game:q.game,p_time:q.time,p_moves:q.moves});
      if(r.status==='offline'||r.status==='session')break;
      /* enviado, ou o jogador não existe mais: sai da fila e entra na cópia local */
      ls.set('dbc_queue',(ls.get('dbc_queue')||[]).filter(x=>x.id!==q.id));
      if(r.status==='ok'){const d=data();d.results.push({player:q.player,game:q.game,time:q.time,moves:q.moves});ls.set('dbc_data',d)}
    }
  })().finally(()=>{flushing=null});
  return flushing;
}
async function sync(){
  await flush();
  const r=await call('api_data',{});
  if(r.status==='ok')ls.set('dbc_data',{stores:r.stores,players:r.players,results:r.results});
  return r.status==='ok';
}
/* melhor tempo de cada jogador da loja, em um jogo */
function ranking(storeId,game){
  const d=data(),names=new Map(d.players.filter(p=>p.store===storeId).map(p=>[p.id,p.name])),best=new Map();
  for(const r of d.results.concat(mine())){
    if(r.game!==game||!names.has(r.player))continue;
    const time=+r.time,moves=+r.moves||0,b=best.get(r.player);
    if(!b||time<b.time||(time===b.time&&moves<b.moves))best.set(r.player,{id:r.player,name:names.get(r.player),time,moves});
  }
  return [...best.values()].sort((a,b)=>a.time-b.time||a.moves-b.moves);
}
/* pontos: 100 por concluir + até 100 por rapidez.
   [segundos com bônus máximo, segundos a partir dos quais não há bônus] — valores provisórios, calibrar com tempos reais */
const SPEED={comp:[60,300],hair:[180,600],lab:[150,480],race:[70,240]};
function points(game,time){const [top,zero]=SPEED[game];return 100+Math.round(100*Math.max(0,Math.min(1,(zero-time)/(zero-top))))}
/* melhor pontuação de cada participante em cada jogo; a loja é a soma de todos */
function score(storeId){
  const people=new Map();
  for(const game of ['hair','lab','comp','race'])for(const e of ranking(storeId,game)){
    const p=people.get(e.id)||{id:e.id,name:e.name,total:0};
    p[game]=points(game,e.time);p.total+=p[game];people.set(e.id,p);
  }
  const list=[...people.values()].sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,'pt-BR'));
  return {list,total:list.reduce((s,p)=>s+p.total,0)};
}
function addResult(player,game,time,moves){
  const q=ls.get('dbc_queue')||[];
  q.push({id:uuid(),email:(session()||{}).email,player,game,time,moves:moves||0});
  ls.set('dbc_queue',q);flush();
}
window.addEventListener('online',()=>{if(token())flush()});
window.DBC={ls,uuid,rpc,call,session,token,toLogin,data,sync,flush,ranking,points,score,addResult,pending:()=>mine().length};
})();
