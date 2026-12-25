/* liga cada jogo à loja, ao modo e ao jogador escolhidos na tela inicial */
(function(){
"use strict";
const GAME=document.currentScript.dataset.game;
/* ?teste no endereço: abre sem login, como partida rápida, e nada é salvo */
const TEST=/[?&]teste/.test(location.search);
const ctx=TEST?{game:GAME,mode:'quick',storeName:'Modo de teste'}:DBC.ls.get('dbc_ctx');
if(!TEST&&(!DBC.token()||!ctx||ctx.game!==GAME)){location.replace('index.html');return}
const el=id=>document.getElementById(id),ranked=ctx.mode==='rank';
/* rodada: o primeiro da fila é quem joga agora */
const round=ranked?DBC.ls.get('dbc_round'):null;
if(ranked&&(!round||round.store!==ctx.store||round.game!==GAME)){location.replace('index.html#players');return}
if(ranked&&!round.queue.length){location.replace('index.html#round');return}
if(ranked){ctx.player=round.queue[0].id;ctx.playerName=round.queue[0].name;DBC.ls.set('dbc_ctx',ctx)}
const name=ranked?ctx.playerName:'Participante';
const keepRound=()=>DBC.ls.set('dbc_round',round);
const go=h=>{location.href='index.html#'+h};
const board=()=>DBC.ranking(ctx.store,GAME);
const fill=()=>{el('pName').value=name};
/* o jogo limpa o nome ao voltar para o início: repõe sempre */
const originalHome=home;home=function(){DBFX.stop();originalHome();fill()};
/* abertura antes de cada partida */
el('bStart').onclick=()=>{audio();DBFX.intro(()=>GAME==='hair'?newMatch():register())};
/* recorde: melhor que todos os tempos já salvos na loja */
const beats=(time,list)=>ranked&&list.length>0&&time<list[0].time;
const input=el('pName');fill();
const who=document.createElement('p');who.className='claim';
who.textContent=TEST?'Modo de teste · sem login: nada é salvo.':ranked?`${ctx.storeName} · Vez de ${ctx.playerName} (${round.done.length+1} de ${round.done.length+round.queue.length})`:`${ctx.storeName} · Partida rápida (não entra no ranking)`;
input.before(who);
el('bRank').style.display=ranked?'':'none';
el('bClear').style.display='none';
el('bRank2').style.display=ranked?'':'none';
if(ranked){
  el('bHub').textContent='Pular a vez';
  el('bHub').style.display=round.queue.length>1?'':'none';
  el('bHub').onclick=()=>{round.queue.push(round.queue.shift());keepRound();location.reload()};
  const end=document.createElement('button');end.className='sec';end.textContent='Encerrar rodada';
  end.onclick=()=>go(round.done.length?'round':'players');el('bHub').parentNode.appendChild(end);
}else if(TEST){
  el('bHub').style.display='none';
}else{
  el('bHub').textContent='Trocar jogo';el('bHub').onclick=()=>go('games');
}
el('bAgain').textContent='Jogar de novo';
el('bAgain').onclick=()=>{
  if(!ranked)home();
  else if(round.queue.length)location.reload();
  else{
    const ok=round.done.filter(e=>e.time!=null).sort((a,b)=>a.time-b.time||a.moves-b.moves);
    if(round.done.length>1&&ok.length)DBFX.champion({name:ok[0].name,time:fmt(ok[0].time),hero:'fx/pira.webp'},()=>go('round'));
    else go('round');
  }
};
el('bYes').onclick=()=>{if(ranked||TEST)home();else go('games')};
const menu=document.createElement('button');menu.className='sec';el('bAgain').after(menu);
menu.textContent=ranked?'Encerrar rodada':'Menu';menu.onclick=()=>go(ranked?'round':'mode');if(TEST)menu.style.display='none';
/* registra a vez do jogador e prepara o botão do próximo */
function turnDone(time,moves){
  if(!round.queue.length||round.queue[0].id!==ctx.player)return;
  round.queue.shift();round.done.push({id:ctx.player,name,time,moves:moves||0});keepRound();
  const next=round.queue[0];
  el('bAgain').textContent=next?`Próximo: ${next.name}`:'Ver classificação da rodada';
  menu.style.display=next?'':'none';
}
function place(list){
  const i=list.findIndex(e=>e.id===ctx.player);
  return i<0?'':`${i+1}º lugar de ${list.length} na loja`;
}
const score=document.createElement('p');score.className='claim';el('fPlace').after(score);
function showPoints(time){
  if(!ranked||time==null){score.textContent='';return}
  const loja=DBC.score(ctx.store),me=loja.list.find(p=>p.id===ctx.player);
  score.textContent=`Esta partida: ${DBC.points(GAME,time)} pontos · ${name}: ${me?me.total:0} · Loja: ${loja.total.toLocaleString('pt-BR')}`;
}
function message(time,list){
  const best=list.find(e=>e.id===ctx.player);
  if(!best)return'';
  return time>best.time?`Seu melhor tempo continua ${fmt(best.time)} · ${place(list)}`:place(list);
}
if(GAME==='hair'){
  const original=finale;let entry=null;
  getRank=()=>board();
  setRank=v=>{entry=v.find(e=>e.name===name)||v[0]};
  finale=function(){
    if(saved)return;
    entry=null;const real=getRank;getRank=()=>[];original();getRank=real;
    const record=!!entry&&beats(entry.time,board());
    if(entry)DBFX.party({record,delay:1});
    if(ranked&&entry){
      DBC.addResult(ctx.player,GAME,entry.time,0);turnDone(entry.time,0);
      const list=board();$('fPlace').textContent=message(entry.time,list);showPoints(entry.time);renderRank($('fRank'),list,5,ctx.player);
    }else{$('fPlace').textContent=TEST?'Modo de teste: não entra no ranking.':'Partida rápida: não entra no ranking.';$('fRank').innerHTML='';showPoints(null)}
    if(!ranked)$('fName').textContent='Parabéns!';
  };
  where=()=>{};
  el('rWhere').textContent=`${ctx.storeName} · menor tempo vence.`;
}else{
  const originalWin=win,originalFinish=finish,originalOpen=openRank;let time=null,moved=0,concluded=false,record=false;
  win=function(){
    rank=[];originalWin();concluded=true;
    const e=rank[0];time=e.time;moved=e.moves;
    record=beats(e.time,board());
    if(ranked)DBC.addResult(ctx.player,GAME,e.time,e.moves);
    rank=ranked?board():[];
  };
  finish=function(){
    rank=ranked?board():[];
    originalFinish(ranked?ctx.player:null);
    if(concluded)DBFX.party({record});
    if(ranked)turnDone(concluded?time:null,moved);
    if(!ranked){$('fRank').innerHTML='';$('fPlace').textContent=TEST?'Modo de teste: não entra no ranking.':'Partida rápida: não entra no ranking.';if(concluded)$('fName').textContent='Parabéns!';else $('fName').textContent='Quase lá!'}
    else if(concluded)$('fPlace').textContent=message(time,rank);
    showPoints(ranked&&concluded?time:null);
    concluded=false;
  };
  openRank=function(from){rank=board();originalOpen(from)};
  el('rankv').querySelector('.txt').textContent=`${ctx.storeName} · menor tempo vence; no empate, menos jogadas.`;
}
document.documentElement.classList.add('pronto');
if(!TEST)DBC.sync();
})();
