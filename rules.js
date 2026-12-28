'use strict';
/* =====================================================================
   ВСТРОЙКА ДОПОЛНЕНИЙ В ИГРУ. Подключается после game.js, events.js, addons.js.
   Единственное место, где правила и экран ядра заменяются или дополняются.
   Каждая функция ядра изменена здесь ровно один раз.
   1 партия и ход · 2 действия и проверки · 3 таймеры · 4 интерфейс
   ===================================================================== */

/* ===== 1. ПАРТИЯ И ХОД ===== */
const newGame0=newGame;
newGame=function(list){
  newGame0(list);
  G.add=Object.assign({},SET.add);
  if(G.add.ev)G.ev=evNew();
  adNew();
};
/* раз в ход, в том числе пропущенный: события, круги, слабый, шулер */
function turnTick(){evTurn();adTurn();}
startTurn=function(base){
  G.phase='roll';G.played=false;G.free=0;G.r7=0;
  const b=base||resSnap();
  if(!PRED)turnTick();
  G.base=b;
  if(!PRED)rollDice();
};
/* переход хода: выбывшие, «Остракизм» и те, кого целиком затопило, пропускаются */
nextTurn=function(){
  const n=G.players.length;
  if(G.offer)closeOffer('cancel');
  for(let k=0;k<n;k++){
    G.cur=(G.cur+1)%n;const Q=G.players[G.cur];
    if(Q.out)continue;
    G.turns=(G.turns||0)+1;
    const snap=resSnap();
    if(!PRED)turnTick();
    if(Q.skip){Q.skip=0;log(Q.name+' пропускает ход — остракизм',G.cur,1);continue;}
    if(evHomeless(G.cur)&&G.players.some((q,i)=>!q.out&&!evHomeless(i))){log(Q.name+' пережидает наводнение и пропускает ход',G.cur);continue;}
    startTurn(snap);return;
  }
  startTurn();
};
/* после расстановки — выбор стартовых приколов, если они включены */
setupNext=function(){
  while(G.step<G.order.length&&G.players[G.order[G.step]].out)G.step++;
  if(G.step>=G.order.length){if(!(G.pk&&pkNext()))pkBegin();}
  else{G.cur=G.order[G.step];G.sub='post';}
};
/* бросок кубиков. force — число, которое выбрал подзащитный ангела */
rollDice=function(force){
  const p=G.cur,P=G.players[p],W=G.wk;
  if(!force&&W&&W.who===p&&!P.out){
    W.who=-1;W.last=p;
    const pool=R.filter(r=>bankLeft(r)>0),r=pool.length?pick(pool):'';
    log(P.name+' под защитой ангела и сам выбирает число на кубиках',p,1);
    if(r){P.res[r]++;log(P.name+' получает §'+r+'×1 — дар ангела',p);}
    G.phase='wpick';return;
  }
  let a,b;
  if(force){const lo=Math.max(1,force-6),hi=Math.min(6,force-1);a=lo+Math.floor(Math.random()*(hi-lo+1));b=force-a;}
  else{
    a=d6();b=d6();
    if(evOn('luck')&&a+b!==7){                       /* «Неудачная удача»: шансы зеркально */
      const s0=a+b,s1=s0<7?8-s0:20-s0,lo=Math.max(1,s1-6),hi=Math.min(6,s1-1);
      a=lo+Math.floor(Math.random()*(hi-lo+1));b=s1-a;
    }
  }
  G.dice=[a,b];G.rolls=(G.rolls||0)+1;G.short=[];G.rt=Date.now();
  const s=a+b;
  if(G.st)G.st.dice[s]++;
  log(P.name+(force?' выбирает число: ':' бросает кости: ')+a+'+'+b+' = '+s,p,1);
  if(s===7){
    const lim=G.lim||7;
    G.need=G.players.map(q=>!q.out&&tot(q)>lim?Math.floor(tot(q)/2):0);
    G.ret='main';G.r7=1;G.phase=G.need.some(z=>z>0)?'discard':'rob';
    return;
  }
  const dem={},got=G.players.map(()=>zero());let blocked='',evb=false;
  R.forEach(r=>{dem[r]=G.players.map(()=>0);});
  B.hexes.forEach((h,hi)=>{
    if(G.hn[hi]!==s||!dem[G.hr[hi]])return;
    if(evBlocks(hi)){if(h.vs.some(v=>G.vo[v]>=0))evb=true;return;}
    if(hi===G.rob){if(h.vs.some(v=>G.vo[v]>=0))blocked=G.hr[hi];return;}
    h.vs.forEach(v=>{if(G.vo[v]>=0)dem[G.hr[hi]][G.vo[v]]+=G.vl[v];});
  });
  const miss=[];
  R.forEach(r=>{
    const tt=dem[r].reduce((x,y)=>x+y,0),left=bankLeft(r);if(!tt)return;
    if(tt<=left){dem[r].forEach((n,i)=>{got[i][r]=n;});}
    else{
      const who=[];dem[r].forEach((n,i)=>{if(n>0)who.push(i);});
      if(who.length===1)got[who[0]][r]=Math.max(0,left);else G.short.push(r);
      miss.push('§'+r);
    }
  });
  let any=false;
  got.forEach((g,i)=>{const n=sumR(g);if(!n)return;any=true;ST(i,'got',n);R.forEach(r=>{G.players[i].res[r]+=g[r];});log(G.players[i].name+' получает '+fmtT(g),i);});
  if(!any)log('Никто ничего не получил');
  if(miss.length)log('В банке не хватило '+miss.join(' '));
  if(blocked)log('Разбойник не дал собрать §'+blocked);
  if(evb)log('Событие «'+EV[G.ev.id].n+'» оставило клетки без урожая');
  G.phase='main';
};

/* ===== 2. ДЕЙСТВИЯ И ПРОВЕРКИ ===== */
/* действия дополнений разбираем здесь, остальное отдаём ядру */
const step0=step;
step=function(p,a){
  const t=a.t;
  if(t==='raze'){rzStep(p,a);return;}
  if(t==='fun'){funStep(p,a);return;}
  evApply();
  const P=G.players[p];
  if(!P||P.out){step0(p,a);return;}
  if(t==='wroll'){wkStep(p,a);return;}
  if(t==='perk'){pkStep(p,a);return;}
  if(t==='unit'){unStep(p,a);return;}
  if(t==='unitx'){unDrop(p,a);return;}
  if(t==='boltu'){unBolt(p,a);return;}
  if(t==='rob'&&G.phase==='rob'&&p===G.cur&&dogHex(a.h,p))return;       /* сторожевой пёс */
  const s2=!!G.s2&&t==='post'&&G.phase==='setup'&&p===G.cur&&G.step>=G.players.length&&!!B.verts[a.v]&&G.vo[a.v]<0;
  step0(p,a);
  if(s2&&G.vo[a.v]===p)G.s2[p]=a.v;                                     /* запоминаем вторую деревню для «Удвоения» */
  if(G.un&&(t==='post'||t==='temple'))unSettle();
};
/* курс обмена: пираты закрывают все порты, наводнение — порты на затопленных клетках, «Торгаш» даёт 3:1 */
rate=function(p,r){
  let best=4;
  if(!evOn('pir')){
    const fl=G.ev&&G.ev.fl;
    G.ports.forEach(pt=>{
      if(fl&&fl[pt.h]!==undefined)return;
      const e=B.edges[pt.e];if(G.vo[e.a]!==p&&G.vo[e.b]!==p)return;
      if(pt.t===r)best=Math.min(best,2);else if(pt.t==='*')best=Math.min(best,3);
    });
  }
  const P=G.players[p];
  return P&&P.pk==='trade'&&(G.turns||0)<15?Math.min(best,3):best;
};
/* очки за затопленные постройки сохраняются */
const score0=score;
score=function(i,secret){
  let s=score0(i,secret);const fs=evFs();
  if(fs)Object.keys(fs.v).forEach(v=>{if(fs.v[v][0]===i&&G.vo[v]<0)s+=fs.v[v][1];});
  return s;
};
/* самая длинная дорога и победа считаются так, будто воды нет: на время подсчёта возвращаем спрятанное */
const settle0=settle;
settle=function(){
  const fs=evFs();
  if(!fs){settle0();return;}
  const pv=[],pe=[];
  Object.keys(fs.v).forEach(v=>{if(G.vo[v]<0){G.vo[v]=fs.v[v][0];G.vl[v]=fs.v[v][1];pv.push(v);}});
  Object.keys(fs.e).forEach(e=>{if(G.eo[e]<0){G.eo[e]=fs.e[e];pe.push(e);}});
  try{settle0();}
  finally{pv.forEach(v=>{G.vo[v]=-1;G.vl[v]=0;});pe.forEach(e=>{G.eo[e]=-1;});}
};
/* запас: гонец, воин и снос — свои правила; затопленные дома и дороги по-прежнему заняты */
const pcsLeft0=pcsLeft;
pcsLeft=function(p,k){
  if(k==='raze')return rzCount(p)-1;
  if(k==='run'||k==='war')return 1;
  let n=pcsLeft0(p,k);const fs=evFs();
  if(fs){
    if(k==='route'||k==='bridge')Object.keys(fs.e).forEach(e=>{if(fs.e[e]===p&&G.eo[e]<0)n--;});
    else{const l=k==='dome'?2:1;Object.keys(fs.v).forEach(v=>{const s=fs.v[v];if(s[0]===p&&s[1]===l&&G.vo[v]<0)n--;});}
  }
  return n;
};
/* угол v связан дорогами игрока p с его постройкой (в том числе затопленной)? */
function roadHome(v,p){
  const seen={},st=[v],fs=evFs();seen[v]=1;
  while(st.length){
    const u=st.pop();
    if(G.vo[u]===p||(fs&&fs.v[u]&&fs.v[u][0]===p))return true;
    B.verts[u].es.forEach(ei=>{if(G.eo[ei]!==p)return;const t=other(ei,u);if(!seen[t]){seen[t]=1;st.push(t);}});
  }
  return false;
}
/* можно ли ставить деревню или храм на угол: все условия в одном месте */
vOk=function(v,p){
  if(!vFree(v))return false;
  const U=G.un,fs=evFs(),main=G.phase==='main';
  if(U&&U.w.some((x,i)=>x===v&&i!==p))return false;                           /* на углу чужой воин */
  if(fs&&B.verts[v].es.some(ei=>fs.v[other(ei,v)]!==undefined))return false;   /* рядом затопленная постройка */
  if(G.phase==='setup')return G.sub==='post';
  if(main&&U&&U.r[p]===v)return true;                                          /* гонец строит где стоит */
  if(!vLinked(v,p))return false;
  return !main||roadHome(v,p);                                                 /* оборванный кусок дороги не годится */
};
/* дорогу и мост можно тянуть только от той части сети, что связана с твоей постройкой */
const eOk0=eOk;
eOk=function(ei,p){
  if(!eOk0(ei,p))return false;
  if(G.phase!=='main')return true;
  const e=B.edges[ei];
  return [e.a,e.b].some(v=>G.vo[v]===p||(G.vo[v]<0&&vLinked(v,p)&&roadHome(v,p)));
};
const brOk0=brOk;
brOk=function(ei,p){
  if(!brOk0(ei,p))return false;
  const e=B.edges[ei];
  return [e.a,e.b].some(v=>vLinked(v,p)&&(G.vo[v]<0||G.vo[v]===p)&&roadHome(v,p));
};
/* выбывший игрок забирает юнитов, защиту ангела и то, что лежало под водой */
const dropPlayer0=dropPlayer;
dropPlayer=function(i,why){
  const pf=G.phase==='perk',fs=evFs();
  if(G.un){G.un.r[i]=-1;G.un.w[i]=-1;}
  if(G.wk&&G.wk.who===i)G.wk.who=-1;
  if(pf&&i===G.cur)G.cur=-1;                 /* чтобы ядро не начало обычный ход посреди выбора приколов */
  if(fs){
    Object.keys(fs.v).forEach(v=>{if(fs.v[v][0]===i)delete fs.v[v];});
    Object.keys(fs.e).forEach(e=>{if(fs.e[e]===i)delete fs.e[e];});
  }
  dropPlayer0(i,why);
  if(G.cur<0)G.cur=Math.max(0,G.players.findIndex(q=>!q.out));
  if(pf&&G.phase==='perk'&&!pkNext())pkBegin();
};

/* ===== 3. ТАЙМЕРЫ: 30 с на выбор прикола, 20 с на выбор числа ===== */
const clock0=clock;
clock=function(){
  const ph=G.phase;
  if(ph!=='perk'&&ph!=='wpick'){clock0();return;}
  const k=ph==='perk'?'p'+G.cur:'w'+G.turns;
  if(k===G.dk)return;
  G.dk=k;G.dl=(!G.tt||PRED)?0:Date.now()+(ph==='perk'?30:20)*1000;
};
const onTimeout0=onTimeout;
onTimeout=function(){
  if(G&&G.phase==='perk'){step(G.cur,{t:'perk',k:pick(Object.keys(PERK))});settle();sync();return;}
  if(G&&G.phase==='wpick'){rollDice();settle();sync();return;}          /* не выбрал — бросок обычный */
  onTimeout0();
};

/* ===== 4. ИНТЕРФЕЙС ===== */
const optsHTML0=optsHTML;
optsHTML=function(s,edit,online){return optsHTML0(s,edit,online).replace(/<\/div>$/,addOptsHTML(s,edit)+'</div>');};
/* летящие иконки ресурсов — только с клеток, которые действительно сработали */
prodFx=function(m,sum){
  let q=0;const sh=G.short||[];
  B.hexes.forEach((hx,i)=>{
    if(G.hn[i]!==sum||i===G.rob||!isLand(i)||evBlocks(i))return;
    const tk=$('tk'+i);if(tk){tk.classList.add('hit');setTimeout(()=>tk.classList.remove('hit'),1900);}
    fxAdd('<polygon points="'+HP+'" transform="translate('+hx.cx+','+hx.cy+')" class="flash"/>',2200);
    if(sh.indexOf(G.hr[i])>=0)return;
    hx.vs.forEach(v=>{
      const o=G.vo[v];if(o<0)return;
      for(let n=0;n<G.vl[v];n++)flyIcon(G.hr[i],rectOf('hx'+i),rectOf(o===m?'rc-'+G.hr[i]:'pl'+o),1000+(q++)*90);
    });
  });
};
/* порты затопленных клеток не рисуем */
const portHTML0=portHTML;
portHTML=function(m){
  const fl=G.ev&&G.ev.fl;if(!fl)return portHTML0(m);
  const all=G.ports;G.ports=all.filter(pt=>fl[pt.h]===undefined);
  const h=portHTML0(m);G.ports=all;return h;
};
const tapHTML0=tapHTML;
tapHTML=function(m,my){const h=tapHTML0(m,my);return my?adTaps(h,m):h;};
const askHTML0=askHTML;
askHTML=function(m,my,online,needMe,disc){
  if(G.phase==='perk'||G.phase==='wpick'){
    if(my)return '';
    return '<div class="ask">'+esc(G.players[G.cur].name)+(G.phase==='perk'?' выбирает стартовый прикол':' под защитой ангела — выбирает число на кубиках')+'</div>';
  }
  return askHTML0(m,my,online,needMe,disc);
};
const buildPanel0=buildPanel;
buildPanel=function(m,P,main,ups){return adBuild(buildPanel0(m,P,main,ups),m,P,main);};
const helpHTML0=helpHTML;
helpHTML=function(){
  return helpHTML0()+evHelpHTML()+adHelpHTML()
    +'<h3>Оборванные дороги</h3><p>Строить можно только от той части своих дорог, которая связана хотя бы с одной твоей постройкой. Если воин или молния оставили кусок дороги без связи с твоими домами, у него нельзя ставить ни деревню, ни храм, ни новые дороги и мосты. Чтобы вернуть такой кусок в дело, дотяни до него дорогу от своих построек.</p>';
};
const modalHTML0=modalHTML;
modalHTML=function(m,P){
  const md=ui.modal;
  if(md&&md.type==='ev')return evModalHTML();
  if(md&&md.type==='wk'&&G.wk)return wkModalHTML();
  let h=modalHTML0(m,P);
  if(md&&md.type==='pl'&&G.players[md.i]){
    const x=adPlRows(md.i,m,P);
    if(x)h=h.replace('</div><p></p>',x+'</div><p></p>');
  }
  return h;
};
const openChat0=openChat;
openChat=function(){openChat0();funRow();};
/* после каждой отрисовки ядра дорисовываем события, дополнения и кидалки */
const render0=render;
render=function(){
  if(G)evApply();
  render0();
  if(G&&scene==='game'){
    try{evUI();}catch(e){}
    try{adUI();}catch(e){}
    try{funUI();}catch(e){}
  }
};