/* liga cada jogo à loja, ao modo e ao jogador escolhidos na tela inicial */
(function(){
"use strict";
const GAME=document.currentScript.dataset.game,ctx=DBC.ls.get('dbc_ctx');
if(!DBC.token()||!ctx||ctx.game!==GAME){location.replace('index.html');return}
const el=id=>document.getElementById(id),ranked=ctx.mode==='rank',name=ranked?ctx.playerName:'Participante';
const go=h=>{location.href='index.html#'+h};
const board=()=>DBC.ranking(ctx.store,GAME);
const fill=()=>{el('pName').value=name};
const input=el('pName');input.style.display='none';el('pWarn').style.display='none';fill();
const who=document.createElement('p');who.className='claim';
who.textContent=ranked?`${ctx.storeName} · Ranqueada · ${ctx.playerName}`:`${ctx.storeName} · Partida rápida (não entra no ranking)`;
input.before(who);
el('bRank').style.display=ranked?'':'none';
el('bHub').textContent=ranked?'Trocar jogador':'Trocar jogo';
el('bHub').onclick=()=>go(ranked?'players':'games');
el('bClear').style.display='none';
el('bRank2').style.display=ranked?'':'none';
el('bAgain').textContent=ranked?'Próximo jogador':'Jogar de novo';
el('bAgain').onclick=()=>{if(ranked)go('players');else{home();fill()}};
el('bYes').onclick=()=>go(ranked?'players':'games');
const menu=document.createElement('button');menu.className='sec';menu.textContent='Menu';menu.onclick=()=>go('mode');el('bAgain').after(menu);
function place(list){
  const i=list.findIndex(e=>e.id===ctx.player);
  return i<0?'':`${i+1}º lugar de ${list.length} na loja`;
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
    if(ranked&&entry){
      DBC.addResult(ctx.player,GAME,entry.time,0);
      const list=board();$('fPlace').textContent=message(entry.time,list);renderRank($('fRank'),list,5,ctx.player);
    }else{$('fPlace').textContent='Partida rápida: não entra no ranking.';$('fRank').innerHTML=''}
    if(!ranked)$('fName').textContent='Parabéns!';
  };
  where=()=>{};
  el('rWhere').textContent=`${ctx.storeName} · menor tempo vence.`;
}else{
  const originalWin=win,originalFinish=finish,originalOpen=openRank;let time=null,concluded=false;
  win=function(){
    rank=[];originalWin();concluded=true;
    const e=rank[0];time=e.time;
    if(ranked)DBC.addResult(ctx.player,GAME,e.time,e.moves);
    rank=ranked?board():[];
  };
  finish=function(){
    rank=ranked?board():[];
    originalFinish(ranked?ctx.player:null);
    if(!ranked){$('fRank').innerHTML='';$('fPlace').textContent='Partida rápida: não entra no ranking.';if(concluded)$('fName').textContent='Parabéns!';else $('fName').textContent='Quase lá!'}
    else if(concluded)$('fPlace').textContent=message(time,rank);
    concluded=false;
  };
  openRank=function(from){rank=board();originalOpen(from)};
  el('rankv').querySelector('.txt').textContent=`${ctx.storeName} · menor tempo vence; no empate, menos jogadas.`;
}
DBC.sync();
})();
