/* abertura, comemorações e sons gravados dos jogos */
(function(){
"use strict";
const files=['abertura','fogos','campeao','aplausos'],raw={},buffers={};
for(const n of files)raw[n]=fetch(`fx/${n}.mp3`).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
const frames=[1,2,3,4,5].map(i=>{const im=new Image();im.src=`fx/tocha${i}.webp`;return im});
const banner=new Image();banner.src='fx/faixa.webp';

const css=document.createElement('style');
css.textContent=`
.fx{position:fixed;inset:0;z-index:40;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2vh;text-align:center;color:#fff;background:linear-gradient(#2a0f63,#5b2bb5 55%,#220b52)}
.fx .k{font-size:14px;letter-spacing:3px;font-weight:700;color:#d9c8ff}
.fx .road{position:relative;width:100%;height:calc(var(--g)*.97)}
.fx .road img{position:absolute;left:0;top:0;width:var(--g);will-change:transform;visibility:hidden}
.fx .ban{width:min(62vw,300px,32vh);height:auto;filter:drop-shadow(0 6px 14px rgba(10,0,40,.5))}
.fx .n{font-size:min(30vw,18vh);font-weight:900;line-height:1.1;color:#ffd466;min-height:1.1em}
.fx .x{position:absolute;left:12px;top:max(10px,env(safe-area-inset-top))}
.fx .hero{height:30vh;max-width:90vw;object-fit:contain}
.fx h2{font-size:clamp(30px,9vw,52px);margin:0;padding:0 16px;overflow-wrap:anywhere}
.fx .t{font-size:26px;font-weight:900;color:#ffd466}
.fxc{position:fixed;inset:0;width:100%;height:100%;z-index:41;pointer-events:none}
.fxb{display:inline-block;flex:none;background:#ffd466;color:#2a0f63;font-weight:900;font-size:clamp(17px,5vw,24px);padding:10px 22px;margin:4px 0;border-radius:40px;box-shadow:0 8px 24px rgba(10,0,40,.55);animation:fxpop .5s cubic-bezier(.2,1.6,.4,1) both}
@keyframes fxpop{from{transform:scale(.3);opacity:0}}
#mute{z-index:45!important}`;
document.head.appendChild(css);
const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e};

/* som: passa pelo volume do jogo, então o botão de silenciar vale também aqui */
let playing=[],turn=0;
function play(name,delay=0,vol=1){
  const mine=turn,at=performance.now()+delay*1000;
  try{audio()}catch(e){}
  if(!ac||!master)return;
  const ready=buffers[name]||(buffers[name]=raw[name].then(b=>b&&new Promise((ok,no)=>ac.decodeAudioData(b.slice(0),ok,no))));
  ready.then(buf=>{
    if(!buf||mine!==turn)return;
    const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;g.gain.value=vol;s.connect(g);g.connect(master);
    s.start(ac.currentTime+Math.max(0,at-performance.now())/1000);playing.push(s);
  }).catch(()=>{delete buffers[name]});
}

let cleanup=[];
function stop(){
  turn++;
  for(const s of playing){try{s.stop()}catch(e){}}
  playing=[];
  for(const f of cleanup)f();
  cleanup=[];
}

/* ---------- abertura: a Sílvia atravessa a tela e conta 3, 2, 1 ---------- */
let running=false;
function intro(done){
  if(running)return;
  stop();running=true;
  const box=make('div','fx'),road=make('div','road'),img=make('img',''),num=make('div','n','3'),x=make('button','sec x','Cancelar');
  box.setAttribute('role','dialog');box.setAttribute('aria-label','Olimpíadas Neosil');
  img.alt='Sílvia correndo com a tocha das Olimpíadas Neosil';
  box.style.setProperty('--g',Math.min(innerWidth*.94,innerHeight*.5,520)+'px');
  road.appendChild(img);const ban=make('img','ban');ban.src=banner.src;ban.alt='Olimpíadas Neosil';box.append(x,ban,road,num);document.body.appendChild(box);
  let id=0,t0=0,last=-1;
  const close=()=>{cancelAnimationFrame(id);box.remove();running=false};
  cleanup.push(close);
  x.onclick=stop;
  play('abertura');
  function tick(now){
    if(!t0)t0=now;
    const t=(now-t0)/1000;
    if(t>=3.2){cleanup=cleanup.filter(f=>f!==close);close();done();return}
    const W=box.clientWidth,g=img.offsetWidth||parseFloat(box.style.getPropertyValue('--g')),mid=(W-g)/2;
    let px;
    if(t<.9)px=-g+(mid-20+g)*(1-Math.pow(1-t/.9,3));
    else if(t<2.3)px=mid-20+40*(t-.9)/1.4;
    else px=mid+20+(W-mid-20)*Math.pow(Math.min(1,(t-2.3)/.7),2.2);
    const f=Math.floor(t*9)%frames.length;
    if(f!==last&&frames[f].complete){img.src=frames[f].src;img.style.visibility='visible';last=f}
    img.style.transform=`translate(${px}px,${-Math.abs(Math.sin(t*4*Math.PI))*5}px)`;
    num.textContent=t<3?String(3-Math.floor(t)):'Já!';
    id=requestAnimationFrame(tick);
  }
  id=requestAnimationFrame(tick);
}

/* ---------- fogos e confetes ---------- */
const COLORS=['#ffd466','#ffffff','#c895ff','#ff8fd0','#7ff0a8','#8fd0ff'];
function sparks(big){
  const c=make('canvas','fxc'),g=c.getContext('2d'),d=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;
  c.width=W*d;c.height=H*d;g.scale(d,d);document.body.appendChild(c);
  const parts=[],rnd=(a,b)=>a+Math.random()*(b-a),pick=()=>COLORS[Math.floor(Math.random()*COLORS.length)];
  for(let i=0;i<(big?170:100);i++)parts.push({x:rnd(0,W),y:rnd(-H*.7,0),vx:rnd(-30,30),vy:rnd(90,220),g:30,c:pick(),w:rnd(6,11),a:rnd(0,6),life:4,paper:true});
  const boom=()=>{const x=rnd(W*.15,W*.85),y=rnd(H*.12,H*.5),col=pick();
    for(let i=0;i<54;i++){const a=i/54*6.283,v=rnd(90,big?300:230);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:160,c:i%4?col:'#fff',w:rnd(2,4),life:rnd(.7,1.2)})}};
  const shots=big?[0,.35,.8,1.3,1.8,2.4,3]:[0,.8,1.6,2.2];
  let id=0,t0=0,prev=0,n=0;
  const close=()=>{cancelAnimationFrame(id);c.remove()};
  cleanup.push(close);
  function tick(now){
    if(!t0){t0=prev=now}
    const t=(now-t0)/1000,dt=Math.min(.05,(now-prev)/1000);prev=now;
    while(n<shots.length&&t>=shots[n]){boom();n++}
    g.clearRect(0,0,W,H);
    for(const p of parts){
      if((p.life-=dt)<=0)continue;
      p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      g.globalAlpha=Math.min(1,p.life*2);g.fillStyle=p.c;
      if(p.paper){p.a+=dt*7;g.fillRect(p.x,p.y,p.w,p.w*.6*Math.abs(Math.sin(p.a))+1)}
      else{p.vx*=.97;p.vy*=.97;g.beginPath();g.arc(p.x,p.y,p.w,0,6.283);g.fill()}
    }
    if(t<4.2)id=requestAnimationFrame(tick);else close();
  }
  id=requestAnimationFrame(tick);
}

/* conclusão de um jogo; não bloqueia os botões da tela */
function party({record=false,delay=0}={}){
  stop();sparks(record);
  play('fogos',0,.8);
  if(record){
    play('campeao',delay);
    const b=make('div','fxb','🏆 Novo recorde da loja');b.setAttribute('role','status');
    document.getElementById('fPlace').before(b);
    cleanup.push(()=>b.remove());
  }else play('aplausos',delay);
}

/* fim da rodada */
function champion({name,time,hero},done){
  stop();
  const box=make('div','fx'),b=make('button','','Ver classificação');
  box.setAttribute('role','dialog');
  box.appendChild(make('div','k','CAMPEÃO DA RODADA'));
  if(hero){const im=make('img','hero');im.src=hero;im.alt='';box.appendChild(im)}
  box.append(make('h2','',name),make('div','t',time),b);document.body.appendChild(box);
  let gone=false;
  const close=()=>{gone=true;clearTimeout(timer);box.remove()};
  const next=()=>{if(gone)return;stop();done()};
  const timer=setTimeout(next,5000);
  cleanup.push(close);b.onclick=next;
  sparks(true);play('campeao');play('aplausos',1.4,.7);
}

window.DBFX={intro,party,champion,stop};
})();
