/* resposta a cada acerto e erro: texto que sobe do ponto da jogada, sequência de acertos, tremida no erro */
(function(){
"use strict";
const css=document.createElement('style');
css.textContent=`
.jpop{position:fixed;z-index:60;left:0;top:0;pointer-events:none;font:900 21px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;white-space:nowrap;text-shadow:0 2px 0 #1b0a45,0 0 12px rgba(27,10,69,.85);will-change:transform,opacity}
.jpop.ok{color:#ffd466}.jpop.bad{color:#ff8095}
.jstreak{position:fixed;left:50%;top:24%;z-index:61;pointer-events:none;font:900 clamp(28px,8vw,46px) -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;color:#ffd466;text-shadow:0 3px 0 #b7862a,0 0 20px rgba(255,212,102,.65);white-space:nowrap}
@keyframes jshake{0%,100%{transform:translate(0,0)}20%{transform:translate(-8px,3px)}40%{transform:translate(7px,-4px)}60%{transform:translate(-5px,-2px)}80%{transform:translate(4px,3px)}}
.jshake{animation:jshake .32s ease}
@keyframes jbump{0%{transform:scale(1)}35%{transform:scale(1.03)}100%{transform:scale(1)}}
.jbump{animation:jbump .26s ease}
@media (prefers-reduced-motion:reduce){.jshake,.jbump{animation:none}}`;
document.head.appendChild(css);
let streak=0,lastBanner=null;
function pop(x,y,text,ok){
  const d=document.createElement('div');d.className='jpop '+(ok?'ok':'bad');d.textContent=text;document.body.appendChild(d);
  const w=d.offsetWidth,h=d.offsetHeight,left=Math.max(6,Math.min(innerWidth-w-6,x-w/2)),top=y-h/2;
  const at=(dy,k)=>`translate(${left}px,${top+dy}px) scale(${k})`;
  d.animate([{transform:at(0,.5),opacity:0},{transform:at(-12,1.15),opacity:1,offset:.18},{transform:at(-20,1),opacity:1,offset:.45},{transform:at(-70,1),opacity:0}],{duration:1100,easing:'ease-out',fill:'forwards'}).onfinish=()=>d.remove();
}
function banner(text){
  if(lastBanner)lastBanner.remove();
  const d=document.createElement('div');d.className='jstreak';d.textContent=text;document.body.appendChild(d);lastBanner=d;
  d.animate([{transform:'translate(-50%,-50%) scale(.4) rotate(-6deg)',opacity:0},{transform:'translate(-50%,-50%) scale(1.15) rotate(2deg)',opacity:1,offset:.2},{transform:'translate(-50%,-50%) scale(1) rotate(0)',opacity:1,offset:.7},{transform:'translate(-50%,-80%) scale(.95)',opacity:0}],{duration:1300,easing:'ease-out',fill:'forwards'}).onfinish=()=>{d.remove();if(lastBanner===d)lastBanner=null};
}
function cls(el,c){if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),420)}
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
/* acerto: texto dourado, leve pulo do tabuleiro e, a partir de 2 seguidos, a faixa da sequência */
function good(x,y,text,el){streak++;pop(x,y,text,true);cls(el,'jbump');buzz(15);if(streak>=2)banner(`${streak} seguidos!`)}
/* erro: texto vermelho, tremida e a sequência volta a zero */
function bad(x,y,text,el){streak=0;pop(x,y,text,false);cls(el,'jshake');buzz(60)}
window.JUICE={good,bad,pop,banner,shake:el=>cls(el,'jshake'),bump:el=>cls(el,'jbump'),reset(){streak=0}};
})();
