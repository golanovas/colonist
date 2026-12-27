'use strict';
/* =====================================================================
   ДОПОЛНЕНИЯ-2 К «БОЛИ СЕРЁГИ». Подключается ПОСЛЕ game.js и events.js.
   1 общее · 2 защита слабых · 3 гонцы и воины · 4 стартовые приколы
   5 встройка в правила · 6 интерфейс
   ===================================================================== */

/* ===== 1. ОБЩЕЕ ===== */
ADDONS.push(
  {k:'weak',n:'Защита слабых',d:'каждые 4 круга самый слабый сам выбирает число на кубиках'},
  {k:'run',n:'Гонцы',d:'гонец за пшеницу и овцу идёт по углам и основывает деревни без дорог'},
  {k:'war',n:'Воины',d:'воин ходит по чужим дорогам и разрушает постройки'},
  {k:'perk',n:'Стартовые приколы',d:'после расстановки каждый выбирает себе бонус'}
);
COST.run={w:1,s:1};COST.war={w:2,s:2};
MODE_ASK.run='куда идёт гонец? Каждый шаг — пшеница и овца';
MODE_ASK.war='куда идёт воин? Каждый шаг — 2 пшеницы и 2 овцы';
const newGameA=newGame;
newGame=function(list){
  newGameA(list);
  const A=G.add||{},neg=()=>G.players.map(()=>-1);
  G.cy={c:0,cs:0,t:-1,last:-1};                       /* счётчик кругов, общий для всех дополнений */
  if(A.weak)G.wk={c:0,who:-1,last:-1,n:0};            /* who — кто сейчас под защитой */
  if(A.run||A.war)G.un={r:neg(),w:neg(),fx:[],n:0};   /* r/w — на каком углу стоит гонец/воин игрока */
  if(A.perk){G.pk=1;G.s2=neg();}                      /* s2 — где стоит вторая стартовая деревня */
};
/* на каком ходу (как на экране) начнётся круг nc */
function cyTurnOf(nc){const C=G.cy,a=alive();return C.c<1?a*(nc-1)+1:(C.cs||0)+a*(nc-C.c)+1;}
/* раз в ход: считаем круги, выбираем слабого, выдаём карту шулеру */
function adTurn(){
  const C=G.cy;if(!C||C.t===G.turns)return;
  C.t=G.turns;
  if(C.last<0||G.cur<=C.last){C.c++;C.cs=G.turns;}
  C.last=G.cur;
  const W=G.wk;
  if(W&&C.c>=5&&(C.c-1)%4===0&&W.c!==C.c){
    W.c=C.c;W.who=wkRank(true);W.n++;
    if(W.who>=0)log('Ангел-хранитель берёт под защиту игрока '+G.players[W.who].name+': в свой ход он сам выберет число на кубиках',W.who,1);
  }
  const P=G.players[G.cur];
  if(G.pk&&P&&!P.out){
    P.tn=(P.tn||0)+1;
    if(P.pk==='cheat'&&P.tn===2&&G.deck.length){P.fresh.push(G.deck.pop());log(P.name+' достаёт карту развития из рукава — шулер',G.cur);}
  }
}
const evTurnA=evTurn;
evTurn=function(){evTurnA();adTurn();};

/* ===== 2. ЗАЩИТА СЛАБЫХ ===== */
const ANGEL='<ellipse cx="24" cy="7" rx="7" ry="2.4" fill="none" stroke="#f2c14e" stroke-width="2"/><path d="M17 20 Q4 12 5 30 Q11 27 17 30 Z" fill="#eaf4ff" stroke="#0b1d2d" stroke-width="1.6" stroke-linejoin="round"/><path d="M31 20 Q44 12 43 30 Q37 27 31 30 Z" fill="#eaf4ff" stroke="#0b1d2d" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24" cy="15" r="5" fill="#e8c39e" stroke="#0b1d2d" stroke-width="1.6"/><path d="M17 22 Q24 19 31 22 L33 42 H15 Z" fill="#fbf7ec" stroke="#0b1d2d" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 26 L30 28.5 V34 Q30 38 24 40.5 Q18 38 18 34 V28.5 Z" fill="#7fb8ff" stroke="#0b1d2d" stroke-width="1.5" stroke-linejoin="round"/>';
/* постройки + дороги игрока (включая то, что временно под водой) */
function wkBuilds(i){
  let b=0;
  G.vo.forEach(o=>{if(o===i)b++;});
  G.eo.forEach(o=>{if(o===i)b++;});
  const fs=evFs();
  if(fs){
    Object.keys(fs.v).forEach(v=>{if(fs.v[v][0]===i&&G.vo[v]<0)b++;});
    Object.keys(fs.e).forEach(e=>{if(fs.e[e]===i&&G.eo[e]<0)b++;});
  }
  return b;
}
/* самый слабый: меньше очков → меньше построек → меньше карт на руках → случайно (rnd) */
function wkRank(rnd){
  const c=[];
  G.players.forEach((P,i)=>{if(!P.out)c.push({i:i,s:score(i,false),b:wkBuilds(i),h:tot(P),r:rnd?Math.random():i});});
  c.sort((x,y)=>x.s-y.s||x.b-y.b||x.h-y.h||x.r-y.r);
  return c.length?c[0].i:-1;
}
function wkNextTurn(){
  const C=G.cy,W=G.wk;let c=C.c;
  if(!(c>=5&&(c-1)%4===0&&W.c!==c)){c++;while(c<5||(c-1)%4)c++;}
  return cyTurnOf(c);
}
/* что получит игрок m, если выпадет s */
function wkGain(m,s){
  const g=zero();if(s===7)return g;
  B.hexes.forEach((h,i)=>{
    if(G.hn[i]!==s||i===G.rob||R.indexOf(G.hr[i])<0||evBlocks(i))return;
    h.vs.forEach(v=>{if(G.vo[v]===m)g[G.hr[i]]+=G.vl[v];});
  });
  return g;
}
function wkPick(s){act({t:'wroll',s:s});}
function wkInfo(){if(!G)return;ui.modal={type:'wk'};ui.fresh=true;ui.pop=false;ui.tab=null;render();}

/* ===== 3. ГОНЦЫ И ВОИНЫ ===== */
const unName=k=>k==='w'?'воин':'гонец';
function unFx(o){const U=G.un;o.n=++U.n;U.fx.push(o);if(U.fx.length>8)U.fx.shift();}
function unHasHome(i){
  if(G.vo.some(o=>o===i))return true;
  const fs=evFs();return !!fs&&Object.keys(fs.v).some(v=>fs.v[v][0]===i);
}
/* куда юнит может шагнуть (или выйти, если его ещё нет на карте) */
function unMoves(p,k){
  const U=G.un,cur=U[k][p],out=[],seen={};
  const from=cur>=0?[cur]:G.vo.map((o,v)=>o===p?v:-1).filter(v=>v>=0);
  from.forEach(o=>{B.verts[o].es.forEach(ei=>{
    const t=other(ei,o);if(seen[t])return;
    if(k==='r'){
      if(G.eo[ei]>=0&&G.eo[ei]!==p)return;              /* по чужой дороге гонец не ходит */
      if(G.vo[t]>=0)return;                              /* и в постройки не заходит */
      if(U.w.some((x,i)=>x===t&&i!==p))return;           /* и к чужому воину не суётся */
    }else if(cur<0&&G.vo[t]===p)return;
    seen[t]=1;out.push(t);
  });});
  return out;
}
function unStep(p,a){
  const U=G.un,P=G.players[p],k=a.k==='w'?'w':'r',v=a.v;
  if(!U||!(G.add||{})[k==='w'?'war':'run']||p!==G.cur||G.phase!=='main'||!B.verts[v])return;
  const c=k==='w'?COST.war:COST.run;
  if(!can(P,c)||unMoves(p,k).indexOf(v)<0)return;
  const cur=U[k][p];
  let from=cur;
  if(from<0)from=B.verts[v].es.map(ei=>other(ei,v)).filter(o=>G.vo[o]===p)[0];
  const ei=B.verts[v].es.filter(e=>other(e,v)===from)[0],swim=!eLand(ei);
  pay(P,c);U[k][p]=v;
  unFx({t:'mv',k:k,p:p,a:from,b:v,s:swim?1:0});
  if(cur<0)log(P.name+(k==='w'?' отправляет воина в поход':' высылает гонца'),p);
  if(swim)log((k==='w'?'Воин':'Гонец')+' игрока '+P.name+' переплывает '+(B.edges[ei].hs.every(h=>G.hr[h]==='L')?'озеро':'океан'),p);
  if(k==='w')unArrive(p,v,from);
}
/* воин пришёл на угол: драка с воинами, смерть гонцам, разрушение постройки */
function unArrive(p,v,from){
  const U=G.un,P=G.players[p],foes=[];
  U.w.forEach((x,i)=>{if(x===v&&i!==p)foes.push(i);});
  if(foes.length){
    foes.forEach(i=>{U.w[i]=-1;});U.w[p]=-1;
    unFx({t:'fight',v:v,a:from,p:p,q:foes});
    log('Воины сошлись в бою и пали: '+P.name+' и '+foes.map(i=>G.players[i].name).join(', '),p,1);
    return;
  }
  U.r.forEach((x,i)=>{
    if(x!==v||i===p)return;
    U.r[i]=-1;unFx({t:'die',k:'r',p:i,v:v});
    log('Воин игрока '+P.name+' зарубил гонца игрока '+G.players[i].name,p);
  });
  const o=G.vo[v];
  if(o<0||o===p)return;
  const O=G.players[o],lv=G.vl[v],tm=isT(v);
  G.vo[v]=-1;G.vl[v]=0;if(G.tm)delete G.tm[v];
  let rd=0;B.verts[v].es.forEach(ei=>{if(G.eo[ei]===o){G.eo[ei]=-1;rd++;}});
  unFx({t:'raze',v:v,c:O.c,l:lv,tm:tm?1:0});
  let x=null;
  if(!PRED){const r=takeRandom(O);if(r){P.res[r]++;ST(p,'stole');ST(o,'robbed');x={a:p,b:o,r:r};}}
  log('Воин игрока '+P.name+' разрушает '+(tm?'храм':lv===2?'полис':'деревню')+' игрока '+O.name+(rd?' вместе с дорогами ('+rd+')':'')+(x?' и крадёт карту':''),p,1,x);
  if(!PRED&&!unHasHome(o)){
    const n0=G.logN;dropPlayer(o,'war');
    G.log.forEach(l=>{if(l.n>n0)l.t=l.t.replace(' вышел из игры',' разгромлен воинами');});
  }
}
/* на углу с гонцом выросла постройка: гонец строителя становится жителем, чужие уходят ни с чем */
function unSettle(){
  const U=G.un;
  U.r.forEach((x,i)=>{
    if(x<0||G.vo[x]<0)return;
    U.r[i]=-1;
    if(G.vo[x]===i)log('Гонец игрока '+G.players[i].name+' основал поселение',i);
    else{unFx({t:'die',k:'r',p:i,v:x,soft:1});log('Гонец игрока '+G.players[i].name+' опоздал и ушёл ни с чем',i);}
  });
}
/* молния из храма по чужому гонцу или воину */
function unBolt(p,a){
  const U=G.un,P=G.players[p],k=a.k==='w'?'w':'r',who=a.who;
  if(!U||p!==G.cur||G.phase!=='main'||who===p||!G.players[who]||!(U[k][who]>=0)||boltsLeft(p)<=0||!can(P,COST.bolt))return;
  const v=U[k][who];
  pay(P,COST.bolt);U[k][who]=-1;
  G.bolts={t:G.turns||0,n:boltsUsed()+1};ST(p,'bolts');
  unFx({t:'bolt',k:k,p:who,v:v});
  log(P.name+' приносит в жертву §s×2, молния испепеляет '+(k==='w'?'воина':'гонца')+' игрока '+G.players[who].name,p,1);
}
/* отпустить своего гонца или распустить воина: ресурсы не возвращаются, зато можно выслать нового */
function unDrop(p,a){
  const U=G.un,k=a.k==='w'?'w':'r';
  if(!U||p!==G.cur||G.phase!=='main'||!(U[k][p]>=0))return;
  const v=U[k][p];U[k][p]=-1;
  unFx({t:'die',k:k,p:p,v:v,soft:1});
  log(G.players[p].name+(k==='w'?' распускает воина':' отпускает гонца'),p);
}
function unQuit(k){
  if(!confirm(k==='w'?'Распустить воина? Ресурсы за него не вернутся.':'Отпустить гонца? Ресурсы за него не вернутся.'))return;
  ui.mode=null;act({t:'unitx',k:k});
}
function tapU(k,v){act({t:'unit',k:k,v:v});}
function tapZU(k,who){ui.mode=null;act({t:'boltu',k:k,who:who});}

/* ===== 4. СТАРТОВЫЕ ПРИКОЛЫ ===== */
const PERK={
  dog:{n:'Сторожевой пёс',e:'🐕',d:'первые 12 ходов разбойника нельзя ставить на клетки рядом с твоими постройками'},
  double:{n:'Удвоение',e:'✌️',d:'ещё раз получаешь стартовые ресурсы за вторую деревню'},
  cheat:{n:'Шулер',e:'🃏',d:'на свой второй ход бесплатно получаешь карту развития (сыграть можно с третьего)'},
  trade:{n:'Торгаш',e:'⚖️',d:'первые 15 ходов меняешься с банком 3:1 любым ресурсом, даже без порта'}
};
/* клетка под охраной чужого пса? */
function dogHex(h,p){
  return !!G.pk&&(G.turns||0)<12&&!!B.hexes[h]&&B.hexes[h].vs.some(v=>{const o=G.vo[v];return o>=0&&o!==p&&G.players[o].pk==='dog';});
}
/* очередь следующего, кто ещё не выбрал */
function pkNext(){
  const i=G.players.findIndex(q=>!q.out&&!q.pk);
  if(i<0)return false;
  if(G.phase!=='perk')log('Стартовые приколы: каждый по очереди выбирает один',-1,1);
  G.phase='perk';G.cur=i;return true;
}
function pkBegin(){G.cur=Math.max(0,G.players.findIndex(q=>!q.out));log('Игра началась!',-1,1);startTurn();}
function pkPick(k){act({t:'perk',k:k});}
setupNext=function(){
  while(G.step<G.order.length&&G.players[G.order[G.step]].out)G.step++;
  if(G.step>=G.order.length){if(!(G.pk&&pkNext()))pkBegin();}
  else{G.cur=G.order[G.step];G.sub='post';}
};

/* ===== 5. ВСТРОЙКА В ПРАВИЛА ===== */
/* бросок: force — число, которое выбрал подзащитный */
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
    if(evOn('luck')&&a+b!==7){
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
const stepA=step;
step=function(p,a){
  const P=G.players[p],t=a.t;
  if(!P||P.out){stepA(p,a);return;}
  if(t==='wroll'){
    const s=Math.floor(+a.s);
    if(p!==G.cur||G.phase!=='wpick'||!(s>=2&&s<=12)||PRED)return;
    rollDice(s);return;
  }
  if(t==='perk'){
    if(p!==G.cur||G.phase!=='perk'||!PERK[a.k]||P.pk)return;
    P.pk=a.k;
    log(P.name+' выбирает прикол «'+PERK[a.k].n+'»',p);
    if(a.k==='double'){
      const v=G.s2?G.s2[p]:-1,g=zero();
      if(v>=0)B.verts[v].hs.forEach(h=>{const r=G.hr[h];if(R.indexOf(r)>=0&&bankLeft(r)>0){P.res[r]++;g[r]++;}});
      if(sumR(g))log(P.name+' удваивает стартовые ресурсы: '+fmtT(g),p);
    }
    if(!pkNext())pkBegin();
    return;
  }
  if(t==='unit'){unStep(p,a);return;}
  if(t==='unitx'){unDrop(p,a);return;}
  if(t==='boltu'){unBolt(p,a);return;}
  if(t==='rob'&&G.phase==='rob'&&p===G.cur&&dogHex(a.h,p))return;
  const s2=!!G.s2&&t==='post'&&G.phase==='setup'&&p===G.cur&&G.step>=G.players.length&&!!B.verts[a.v]&&G.vo[a.v]<0;
  stepA(p,a);
  if(s2&&G.vo[a.v]===p)G.s2[p]=a.v;
  if(G.un&&(t==='post'||t==='temple'))unSettle();
};
/* свои таймеры: 30 с на выбор прикола, 20 с на выбор числа */
const clockA=clock;
clock=function(){
  const ph=G.phase;
  if(ph!=='perk'&&ph!=='wpick'){clockA();return;}
  const k=ph==='perk'?'p'+G.cur:'w'+G.turns;
  if(k===G.dk)return;
  G.dk=k;G.dl=(!G.tt||PRED)?0:Date.now()+(ph==='perk'?30:20)*1000;
};
const onTimeoutA=onTimeout;
onTimeout=function(){
  if(G&&G.phase==='perk'){step(G.cur,{t:'perk',k:pick(Object.keys(PERK))});settle();sync();return;}
  if(G&&G.phase==='wpick'){rollDice();settle();sync();return;}          /* не выбрал — бросок обычный */
  onTimeoutA();
};
const rateA=rate;
rate=function(p,r){
  const x=rateA(p,r),P=G.players[p];
  return P&&P.pk==='trade'&&(G.turns||0)<15?Math.min(x,3):x;
};
const pcsLeftA=pcsLeft;
pcsLeft=function(p,k){return k==='run'||k==='war'?1:pcsLeftA(p,k);};
/* строить можно и там, где стоит свой гонец; нельзя — где стоит чужой воин */
const vOkA=vOk;
vOk=function(v,p){
  const U=G.un;
  if(U){
    if(U.w.some((x,i)=>x===v&&i!==p))return false;
      if(G.phase==='main'&&U.r[p]===v&&vFree(v)){
      const fs=evFs();
      return !fs||!B.verts[v].es.some(ei=>fs.v[other(ei,v)]!==undefined);
    }
  }
  return vOkA(v,p);
};
const dropPlayerA=dropPlayer;
dropPlayer=function(i,why){
  const pf=G.phase==='perk';
  if(G.un){G.un.r[i]=-1;G.un.w[i]=-1;}
  if(G.wk&&G.wk.who===i)G.wk.who=-1;
  if(pf&&i===G.cur)G.cur=-1;                 /* чтобы ядро не начало обычный ход посреди выбора приколов */
  dropPlayerA(i,why);
  if(G.cur<0)G.cur=Math.max(0,G.players.findIndex(q=>!q.out));
  if(pf&&G.phase==='perk'&&!pkNext())pkBegin();
};

/* ===== 6. ИНТЕРФЕЙС ===== */
function unSVG(k,c,swim){
  const o='stroke="#0b1d2d" stroke-linejoin="round"';
  const item=k==='w'
    ?'<path d="M8.5 5 V-25" stroke="#5a3b1c" stroke-width="1.7" stroke-linecap="round"/><path d="M8.5 -30 L6.3 -24 H10.7 Z" fill="#dfe5ea" '+o+' stroke-width=".9"/>'
    :'<path d="M7 5 V-25" stroke="#5a3b1c" stroke-width="1.7" stroke-linecap="round"/><path d="M7 -25 L17.5 -21.5 L7 -17.5 Z" fill="'+c+'" '+o+' stroke-width="1.2"/>';
  const body='<path d="M-4 -11.5 H4 L5 -2 H-5 Z" fill="'+(k==='w'?c:'#f4ecd8')+'" '+o+' stroke-width="1.3"/><circle cy="-15" r="4.2" fill="#e8c39e" '+o+' stroke-width="1.3"/>'
    +(k==='w'?'<path d="M-4.6 -15.6 A4.6 4.6 0 0 1 4.6 -15.6 Z" fill="#b8c0c8" '+o+' stroke-width="1.1"/><path d="M-1 -20 Q4 -25 7 -19" fill="none" stroke="'+c+'" stroke-width="2.4" stroke-linecap="round"/><circle cx="-5.5" cy="-6" r="5.2" fill="'+c+'" '+o+' stroke-width="1.4"/><circle cx="-5.5" cy="-6" r="1.6" fill="#f2c14e"/>'
      :'<path d="M-4 -9.5 H4" stroke="'+c+'" stroke-width="2.2"/>');
  if(swim)return '<g transform="translate(0,7)">'+item+body+'</g><ellipse cx="0" cy="4" rx="12.5" ry="4.2" fill="#3f9dba" stroke="#e9fbff" stroke-width="1.2"/><path d="M-8 4 q2 -2 4 0 t4 0 t4 0 t4 0" fill="none" stroke="#e9fbff" stroke-width="1"/>';
  return '<ellipse cx="0" cy="5" rx="8" ry="2.4" fill="#000" opacity=".3"/><path d="M-2 -2.5 L-3.6 4.6 M2 -2.5 L3.6 4.6" stroke="#0b1d2d" stroke-width="2.6" stroke-linecap="round"/>'+item+body;
}
const unIc=k=>'<svg class="ic" viewBox="-14 -32 34 40">'+unSVG(k,'currentColor')+'</svg>';
/* где рисовать юнита: если на углу их несколько, раздвигаем; над постройкой — приподнимаем */
function unPos(k,i){
  const U=G.un,v=U[k][i],V=B.verts[v],a=[];
  ['r','w'].forEach(z=>U[z].forEach((x,j)=>{if(x===v)a.push(z+j);}));
  const j=a.indexOf(k+i);
  return [f1(V.x+(j-(a.length-1)/2)*14),f1(V.y-(G.vo[v]>=0?17:0))];
}
function unHTML(m){
  const U=G.un;let h='';
  if(U)['r','w'].forEach(k=>U[k].forEach((v,i)=>{
    if(v<0)return;const q=unPos(k,i);
    h+='<g transform="translate('+q[0]+','+q[1]+')"><g class="uw" id="un'+k+i+'"><g transform="scale(1.1)">'+unSVG(k,pcl(i),!vLand(v))+'</g></g></g>';
  }));
  if(G.pk&&G.phase==='rob'&&G.cur===m)B.hexes.forEach((hx,i)=>{if(isLand(i)&&dogHex(i,m))h+='<text x="'+hx.cx+'" y="'+f1(hx.cy+8)+'" class="dogm">🐕</text>';});
  return h;
}
function unPlay(f){
  const V=B.verts[f.v!==undefined?f.v:f.b];if(!V)return;
  const at='<g transform="translate('+V.x+','+V.y+')">';
  if(f.t==='mv'){
    const e=$('un'+f.k+f.p),A=B.verts[f.a];
    if(e&&A){
      const q=unPos(f.k,f.p);
      e.style.setProperty('--dx',f1(A.x-q[0])+'px');e.style.setProperty('--dy',f1(A.y-q[1])+'px');
      e.classList.add(f.s?'sw':'go');
    }
    if(f.s&&A){fxAdd('<g transform="translate('+f1((A.x+V.x)/2)+','+f1((A.y+V.y)/2)+')">'+splash(0,.15,.8)+'</g>',1700);tone(240,.25,'sine',.05);tone(180,.3,'sine',.04,.2);}
    else{tone(330,.05,'square',.03);tone(300,.05,'square',.03,.18);tone(330,.05,'square',.03,.36);}
  }
  else if(f.t==='die'){
    fxAdd(at+'<g class="'+(f.soft?'ufade':'udie')+'"><g transform="scale(1.1)">'+unSVG(f.k,pcl(f.p))+'</g></g></g>',1900);
    if(!f.soft)tone(160,.3,'sawtooth',.06,.5);
  }
  else if(f.t==='fight'){
    const A=B.verts[f.a]||V;let h=at;
    f.q.forEach((i,j)=>{h+='<g transform="translate('+(-9-j*10)+',0)"><g class="ufig"><g class="udie" style="animation-delay:1s">'+unSVG('w',pcl(i))+'</g></g></g>';});
    h+='<g transform="translate(9,0)"><g class="uw go" style="--dx:'+f1(A.x-V.x-9)+'px;--dy:'+f1(A.y-V.y)+'px"><g class="ufig"><g class="udie" style="animation-delay:1s"><g transform="scale(-1,1)">'+unSVG('w',pcl(f.p))+'</g></g></g></g></g>'
      +'<path d="M-3 -16 l-3 -6 M0 -18 v-7 M3 -16 l3 -6" class="uspk"/></g>';
    fxAdd(h,2300);
    [0,.12,.24,.36].forEach(d=>tone(700+Math.random()*500,.05,'square',.05,.5+d));tone(120,.5,'sawtooth',.07,1);
  }
  else if(f.t==='raze'){
    const c=PC[f.c||0];
    fxAdd(at+'<g class="ucol"><g transform="scale(1.22)">'+(f.tm?templeSVG(c):bld(c,f.l))+'</g></g><circle r="9" class="udust"/><circle cx="-9" cy="3" r="6" class="udust"/><circle cx="9" cy="2" r="7" class="udust"/><circle r="12" class="shock" stroke="#ff8a1f" style="animation-delay:.5s"/></g>',1900);
    tone(90,.5,'sawtooth',.1,.5);tone(60,.7,'square',.07,.6);
  }
  else if(f.t==='bolt'){
    const top=view.y-VB.h/view.k/2;
    let d='M'+f1(V.x+26)+' '+f1(top);
    for(let i=1;i<6;i++){const t=i/6;d+='L'+f1(V.x+26*(1-t)+(i%2?-1:1)*(8+Math.random()*10))+' '+f1(top+(V.y-12-top)*t);}
    d+='L'+V.x+' '+f1(V.y-12);
    fxAdd('<path d="'+d+'" class="ubolt" stroke="#8fc4ff" stroke-width="14" style="opacity:.4"/><path d="'+d+'" class="ubolt" stroke="#ffd93d" stroke-width="6"/><path d="'+d+'" class="ubolt" stroke="#fff" stroke-width="2.4"/>'
      +at+'<g class="udie" style="animation-delay:.3s"><g transform="scale(1.1)">'+unSVG(f.k,pcl(f.p))+'</g></g><circle r="14" class="shock" stroke="#ffe27a"/></g>',1900);
    tone(1400,.08,'square',.05);tone(95,.8,'sawtooth',.12,.03);tone(58,1,'square',.08,.1);
  }
}
const tapHTMLA=tapHTML;
tapHTML=function(m,my){
  let h=tapHTMLA(m,my);
  if(!my)return h;
  const md=ui.mode,main=G.phase==='main',U=G.un;
  if(G.pk&&G.phase==='rob')B.hexes.forEach((hx,i)=>{
    if(dogHex(i,m))h=h.replace('<polygon points="'+HP+'" transform="translate('+hx.cx+','+hx.cy+')" class="hl tap" onclick="tapH('+i+')"/>','');
  });
  if(U&&main&&(md==='run'||md==='war')){
    const k=md==='war'?'w':'r';
    unMoves(m,k).forEach(v=>{
      const V=B.verts[v],foe=k==='w'&&((G.vo[v]>=0&&G.vo[v]!==m)||U.w.some((x,i)=>x===v&&i!==m)||U.r.some((x,i)=>x===v&&i!==m));
      h+='<circle cx="'+V.x+'" cy="'+V.y+'" r="19" class="spot'+(foe?' foe':'')+'" onclick="tapU(\''+k+'\','+v+')"/>';
    });
  }
  if(U&&main&&md==='bolt')['r','w'].forEach(k=>U[k].forEach((v,i)=>{
    if(v<0||i===m)return;const q=unPos(k,i);
    h+='<circle cx="'+q[0]+'" cy="'+f1(q[1]-10)+'" r="17" class="spot foe" onclick="tapZU(\''+k+'\','+i+')"/>';
  }));
  return h;
};
const askHTMLA=askHTML;
askHTML=function(m,my,online,needMe,disc){
  if(G.phase==='perk'||G.phase==='wpick'){
    if(my)return '';
    return '<div class="ask">'+esc(G.players[G.cur].name)+(G.phase==='perk'?' выбирает стартовый прикол':' под защитой ангела — выбирает число на кубиках')+'</div>';
  }
  return askHTMLA(m,my,online,needMe,disc);
};
const buildPanelA=buildPanel;
buildPanel=function(m,P,main,ups){
  const h=buildPanelA(m,P,main,ups),U=G.un,A=G.add||{};
  if(!U)return h;
  const bb=(key,k,name)=>{
    const on=U[k][m]>=0,mv=main?unMoves(m,k).length:0;
    return btn('<span class="lb">'+unIc(k)+name+'</span>'+costH(COST[key],P)+'<span class="bl">'+(on?'на карте · цена за шаг':'нет на карте · цена за шаг')+(main&&!mv?' · идти некуда':'')+'</span>',"setMode('"+key+"')",main&&can(P,COST[key])&&mv>0,'bbtn'+(ui.mode===key?' sel':''));
  };
  const xx=(k,name)=>U[k][m]>=0?btn(name,"unQuit('"+k+"')",main,'gn'):'';
  const quit=(A.run?xx('r','Отпустить гонца'):'')+(A.war?xx('w','Распустить воина'):'');
  return h.replace(/<\/div>$/,'<div class="bgrid" style="margin-top:6px">'+(A.run?bb('run','r','Гонец'):'')+(A.war?bb('war','w','Воин'):'')+'</div>'
    +(quit?'<div class="row" style="margin:6px 0 0">'+quit+'</div>':'')+'</div>');
};
const helpHTMLA=helpHTML;
helpHTML=function(){
  let h=helpHTMLA();const A=G.add||{};
  if(G.wk)h+='<h3>Дополнение «Защита слабых»</h3><p>Каждые четыре круга (в начале 5-го, 9-го, 13-го…) ангел-хранитель выбирает самого слабого игрока: меньше всего открытых очков, при равенстве — меньше построек, потом — меньше карт на руках, потом — случайно. В свой ближайший ход подзащитный получает случайный ресурс из банка и вместо броска сам выбирает число от 2 до 12, включая семёрку. На выбор 20 секунд, иначе кубики бросятся как обычно. Значок с ангелом справа сверху показывает, кто сейчас самый слабый и на каком ходу будет выбор.</p>';
  if(A.run)h+='<h3>Дополнение «Гонцы»</h3><p>У каждого игрока может быть один гонец. Он выходит на любой угол рядом с твоей постройкой и ходит по одному углу за шаг; и выход, и каждый шаг стоят 1 пшеницу и 1 овцу, шагов за ход — сколько хватит ресурсов. Дороги за ним не остаётся. Там, где стоит гонец, можно построить деревню или храм за обычную цену, если рядом нет других построек, — гонец при этом становится жителем. Гонец не ходит по чужим дорогам, не заходит в постройки и не встаёт рядом с чужим воином, зато может плыть через озёра и океан. Два гонца могут стоять на одном углу: кто первый построился, тот и остался.</p>';
  if(A.war)h+='<h3>Дополнение «Воины»</h3><p>У каждого игрока может быть один воин. Ходит как гонец, но шаг стоит 2 пшеницы и 2 овцы, зато ему открыты чужие дороги. Дошёл до чужой постройки — разрушил её вместе с дорогами хозяина, которые к ней примыкают, и украл у него случайную карту. Игрок, оставшийся без единой постройки, выбывает и становится зрителем: он видит карты остальных. Чужой гонец на том же углу погибает; два воина разных игроков, встретившись, оба погибают. Свой воин стройке не мешает: если к углу подведена дорога или там стоит гонец, деревню или храм можно ставить прямо под ним, и воин остаётся. На углу, где стоит чужой воин, строить нельзя.</p>';
  if(G.pk)h+='<h3>Дополнение «Стартовые приколы»</h3><p>После расстановки каждый по очереди выбирает один бонус (можно одинаковые):</p>'
    +Object.keys(PERK).map(k=>'<div class="dk"><b>'+PERK[k].e+'</b><div>'+PERK[k].n+'<small>'+PERK[k].d+'</small></div></div>').join('');
  return h;
};
const modalHTMLA=modalHTML;
modalHTML=function(m,P){
  const md=ui.modal;
  if(md&&md.type==='wk'&&G.wk){
    const W=G.wk,now=(G.turns||0)+1,nt=wkNextTurn(),c=wkRank(false);
    let h='<div class="modal mid" onclick="if(event.target===this)closeModal()"><div class="sheet evs" style="--ec:#9fd0ff"><div class="mea"></div><svg viewBox="0 0 48 48" class="evci eva-rise">'+ANGEL+'</svg><h3 style="color:#9fd0ff">Защита слабых</h3>'
      +'<div class="evpo">Кто отстал — тому Олимп пошлёт крылатого хранителя:\nон шепнёт костям число и сунет в руку малый дар.\nНе стыдись, что ты последний: и у слабого есть зрители,\nа удача любит тех, кому нужнее её жар.</div><ul class="evru">';
    if(W.who>=0)h+='<li><b style="color:'+pcl(W.who)+'">'+esc(G.players[W.who].name)+'</b> под защитой: в свой ближайший ход получит случайный ресурс и сам выберет число на кубиках.</li>';
    else if(c>=0)h+='<li>Сейчас самый слабый — <b style="color:'+pcl(c)+'">'+esc(G.players[c].name)+'</b> (очков '+score(c,false)+', построек и дорог '+wkBuilds(c)+', карт '+tot(G.players[c])+'). До выбора всё ещё может поменяться.</li>';
    h+='<li>'+(W.who>=0?'Следующий выбор':'Окончательный выбор')+' — в начале хода <b>'+nt+'</b>'+(G.phase==='setup'?'':' (через '+hod(Math.max(1,nt-now))+')')+'.</li>'
      +'<li>Слабого определяют так: меньше открытых очков → меньше построек → меньше карт на руках → случайно.</li>'
      +'<li>Выбрать можно любое число от 2 до 12, в том числе семёрку. На выбор 20 секунд.</li></ul>';
    return h+'<button style="width:100%;margin-top:10px" onclick="closeModal()">Закрыть</button></div></div>';
  }
  let h=modalHTMLA(m,P);
  if(md&&md.type==='pl'&&G.players[md.i]){
    const i=md.i,q=G.players[i],rw=(a,b)=>'<div><span>'+a+'</span><b>'+b+'</b></div>';let x='';
    if(q.pk&&PERK[q.pk])x+=rw('Стартовый прикол',PERK[q.pk].e+' '+PERK[q.pk].n);
    if(G.un)x+=rw('Гонец / воин',(G.un.r[i]>=0?'в пути':'нет')+' / '+(G.un.w[i]>=0?'в походе':'нет'));
    if(P.out&&!q.out&&i!==m){                     /* зритель видит чужие карты */
      x+=rw('Ресурсы',R.filter(r=>q.res[r]>0).map(r=>chip(r)+'×'+q.res[r]).join(' ')||'пусто');
      const cs=q.cards.concat(q.fresh);
      x+=rw('Карты развития',cs.length?cs.map(c=>CN[c]).join(', '):'нет');
    }
    if(x)h=h.replace('</div><p></p>',x+'</div><p></p>');
  }
  return h;
};
let WKI=null,ADP=null,UNL=null,UFX={id:null,n:0};
let ADH=false,ADK='';
function adHide(){ADH=true;render();}
function adShow(){ADH=false;render();}
function adUI(){
  const bw=document.querySelector('#app .bdw'),bd=$('bd');if(!bw||!bd)return;
  const m=me(),P=G.players[m];if(!P)return;
  let rt=$('rtBox');
  if(!rt){
    rt=document.createElement('div');rt.id='rtBox';
    rt.innerHTML='<div id="wkBox" style="display:none"><button id="wkIco" onclick="wkInfo()"></button><span id="wkLbl" onclick="wkInfo()"></span></div>';
    bw.appendChild(rt);
    const pk=document.createElement('div');pk.id='adPick';bw.appendChild(pk);
    WKI=null;ADP=null;
  }
  const eb=$('evBox');if(eb&&eb.parentNode!==rt)rt.insertBefore(eb,rt.firstChild);   /* значки событий и ангела — одной колонкой */
  /* значок ангела */
  const W=G.wk,wb=$('wkBox');
  if(!W)wb.style.display='none';
  else{
    let lt,bn;
    if(W.who>=0){lt='под защитой: '+G.players[W.who].name;bn='★';}
    else{
      const c=wkRank(false),nt=wkNextTurn(),now=(G.turns||0)+1;
      lt='слабый: '+(c>=0?G.players[c].name:'—')+' · выбор на ходу '+nt;
      bn=G.phase==='setup'?nt:Math.max(1,nt-now);
    }
    if(bn+'|'+lt!==WKI){WKI=bn+'|'+lt;$('wkIco').innerHTML='<svg viewBox="0 0 48 48">'+ANGEL+'</svg><i>'+bn+'</i>';$('wkLbl').textContent=lt;}
    wb.style.display='';$('wkIco').className=W.who>=0?'on':'';
  }
  /* окно выбора: стартовый прикол или число на кубиках */
  let ph='';
  if(G.cur===m&&!P.out&&(G.phase==='perk'||G.phase==='wpick')){
    const key=G.phase+'|'+G.turns+'|'+m,perk=G.phase==='perk';
    if(key!==ADK){ADK=key;ADH=false;}
    if(ADH)ph='<button class="opill" onclick="adShow()"><span class="lb">'+(perk?'Выбор прикола':'Ангел ждёт число')+' — открыть</span></button>';
    else if(perk)ph='<div class="ow"><div class="oh"><span>Выбери стартовый прикол</span>'+btn('Скрыть','adHide()',1)+'</div><div class="pkl">'
      +Object.keys(PERK).map(k=>btn('<span class="lb">'+PERK[k].e+' '+PERK[k].n+'</span><span class="bl">'+PERK[k].d+'</span>',"pkPick('"+k+"')",1,'bbtn wide')).join('')+'</div></div>';
    else{
      ph='<div class="ow"><div class="oh"><span>Ангел спрашивает: какое число выпадет?</span>'+btn('Скрыть','adHide()',1)+'</div><div class="wkg">';
      for(let s=2;s<=12;s++){
        const g=wkGain(m,s);let cs='';
        R.forEach(r=>{for(let j=0;j<Math.min(4,g[r]);j++)cs+=chip(r);});
        ph+=btn('<b>'+s+'</b>'+(s===7?'<small>разбойник</small>':cs?'<span class="cs">'+cs+'</span>':'<small>—</small>'),'wkPick('+s+')',1,'wkb'+(s===7?' gn':''));
      }
      ph+='</div><div class="info" style="margin-top:6px">Под числом — что получишь именно ты</div></div>';
    }
  }
  if(ph!==ADP){ADP=ph;$('adPick').innerHTML=ph;}
  /* слой с человечками */
  let L=$('lyUn');
  if(!L){L=document.createElementNS(NS,'g');L.id='lyUn';L.setAttribute('pointer-events','none');bd.insertBefore(L,$('lyRob'));UNL=null;}
  const uh=unHTML(m);
  if(uh!==UNL){UNL=uh;L.innerHTML=uh;}
  /* пометки на плашках игроков: прикол и ангел */
  G.players.forEach((q,i)=>{
    const b=document.querySelector('#pl'+i+' .p1 b');if(!b)return;
    const t=(q.pk&&PERK[q.pk]?PERK[q.pk].e:'')+(W&&W.who===i?'👼':'');
    let s=b.querySelector('.pke');
    if(!t){if(s)s.remove();return;}
    if(!s){s=document.createElement('span');s.className='pke';b.appendChild(s);}
    if(s.textContent!==t)s.textContent=t;
  });
  /* анимации человечков */
  const U=G.un;
  if(!U){UFX={id:G.id,n:0};return;}
  if(UFX.id!==G.id)UFX={id:G.id,n:U.n};
  if(U.n<UFX.n)UFX.n=U.n;
  U.fx.forEach(f=>{if(f.n>UFX.n){try{unPlay(f);}catch(e){}}});
  UFX.n=U.n;
}
const renderA=render;
render=function(){
  renderA();
  if(G&&scene==='game'){try{adUI();}catch(e){}}
};
render();
/* ===== 7. КИДАЛКИ: в чате выбираешь снаряд, на карте — чужой дом. Раз в минуту, в любой момент ===== */
const FUN=['💩','🍅','🥚','🌹'],FUN_CD=60000,FUNC={'💩':'#5c2f0c','🍅':'#ff2d2d','🥚':'#ffe600','🌹':'#ff3d9a'};
let funAt=0,funPick=null,FUNP={id:null,n:0},FUNL=null,FUNH=null;
function funStep(p,a){
  const P=G.players[p],to=B.verts[a.v]?G.vo[a.v]:-1,T=G.players[to];
  if(!P||!T||to===p||FUN.indexOf(a.e)<0)return;
  if(!G.fun)G.fun={n:0,list:[],at:{}};
  const F=G.fun;
  if(!PRED){const now=Date.now();if(now-(F.at[p]||0)<FUN_CD-5000)return;F.at[p]=now;}
  F.n++;F.list.push({n:F.n,p:p,to:to,e:a.e,v:a.v});if(F.list.length>6)F.list.shift();
  log(P.name+' кидает '+a.e+' в дом игрока '+T.name,p);
}
const stepF=step;
step=function(p,a){if(a.t==='fun'){funStep(p,a);return;}stepF(p,a);};
const funWait=()=>FUN_CD-(Date.now()-funAt);
/* шаг 1: выбрали снаряд в чате */
function funChoose(e){
  if(!G||G.phase==='over')return;
  const w=funWait();
  if(w>0)return toast('Кидаться можно раз в минуту — ещё '+Math.ceil(w/1000)+' с','note',1800);
  const m=me();
  if(!G.vo.some(o=>o>=0&&o!==m))return toast('На карте нет чужих домов','note');
  funPick=e;ui.modal=null;ui.pop=false;ui.tab=null;
  if(ui.chatOpen)closeChat();
  render();
}
/* шаг 2: нажали на дом */
function funHit(v){
  const e=funPick;funPick=null;
  if(!e||!G||G.phase==='over'||funWait()>0){render();return;}
  funAt=Date.now();
  act({t:'fun',e:e,v:v});
}
function funCancel(){funPick=null;render();}
function funPlay(f){
  const V=B.verts[f.v];if(!V)return;
  const own=[],col=FUNC[f.e]||'#fff',up=5,ring=pcl(f.to);let ox=view.x,oy=view.y+VB.h/view.k/2;
  G.vo.forEach((o,v)=>{if(o===f.p)own.push(v);});
  if(own.length){const O=B.verts[own[f.n%own.length]];ox=O.x;oy=O.y;}
  let dr='';
  for(let i=0;i<10;i++)dr+='<circle r="'+f1(2.2+Math.random()*2.4)+'" class="drp" style="fill:'+col+';stroke:#0b1d2d;stroke-width:.9;--dl:.85s;--x:'+f1((i-4.5)*7)+'px;--y:'+f1(-(12+Math.random()*20))+'px"/>';
  /* снаряд садится прямо на дом: белый кружок для контраста, кольцо — цвета хозяина дома */
  fxAdd('<g transform="translate('+V.x+','+f1(V.y-up)+')"><circle r="12" class="shock" stroke="'+col+'" style="stroke-width:5;animation-delay:.85s"/>'+dr
    +'<g class="fthr" style="--dx:'+f1(ox-V.x)+'px;--dy:'+f1(oy-V.y+up)+'px"><circle r="17.5" fill="#0b1d2d"/><circle r="15.5" fill="'+ring+'"/><circle r="12" fill="#fff"/><text y="8" style="font-size:22px">'+f.e+'</text></g></g>',11500);
  tone(520,.3,'sine',.04);tone(380,.3,'sine',.04,.3);
  if(f.e==='🌹'){tone(880,.2,'triangle',.06,.85);tone(1320,.3,'triangle',.05,1);}
  else{tone(110,.25,'sawtooth',.09,.85);tone(70,.3,'square',.06,.9);}
  const who=G.players[f.p]?G.players[f.p].name:'';
  if(net.mode!=='local'&&f.to===net.me)toast(who+(f.e==='🌹'?' дарит тебе ':' кидает в тебя ')+f.e,f.e==='🌹'?'note':'',3000);
  const pl=$('pl'+f.to);
  if(pl&&pl.animate)pl.animate([{transform:'none'},{transform:'translate(-4px,2px)'},{transform:'translate(4px,-2px)'},{transform:'translate(-2px,1px)'},{transform:'none'}],{duration:350,delay:850});
}
function funUI(){
  const bw=document.querySelector('#app .bdw'),bd=$('bd');if(!bw||!bd)return;
  /* подсветка чужих домов и подсказка, пока выбираем цель */
  let L=$('lyFun'),hint=$('funAsk');
  if(!L){L=document.createElementNS(NS,'g');L.id='lyFun';bd.insertBefore(L,$('lyFx'));FUNL=null;}
  if(!hint){hint=document.createElement('div');hint.id='funAsk';bw.appendChild(hint);FUNH=null;}
  if(funPick&&G.phase==='over')funPick=null;
  let h='',a='';
  if(funPick){
    const m=me();
    G.vo.forEach((o,v)=>{if(o>=0&&o!==m){const V=B.verts[v];h+='<circle cx="'+V.x+'" cy="'+V.y+'" r="23" class="spot foe" onclick="funHit('+v+')"/>';}});
    a='<div class="ask" style="bottom:auto;top:6px">В какой дом кинуть '+funPick+'? '+btn('Отмена','funCancel()',1)+'</div>';
  }
  if(h!==FUNL){FUNL=h;L.innerHTML=h;}
  if(a!==FUNH){FUNH=a;hint.innerHTML=a;}
  /* показываем новые броски */
  const F=G.fun;if(!F){FUNP={id:G.id,n:0};return;}
  if(FUNP.id!==G.id)FUNP={id:G.id,n:F.n};
  if(F.n<FUNP.n)FUNP.n=F.n;
  F.list.forEach(f=>{if(f.n>FUNP.n){try{funPlay(f);}catch(e){}}});
  FUNP.n=F.n;
}
/* строка «Кинуть» в окне чата */
function funRow(){
  const el=$('funRow');if(!el)return;
  if(!G||G.phase==='over'){el.innerHTML='';return;}
  el.innerHTML='<div class="info" style="text-align:left;margin:8px 0 4px">Кинуть в чужой дом (раз в минуту) — выбери чем, потом нажми на дом на карте:</div><div class="quick">'
    +FUN.map(e=>'<button onclick="funChoose(\''+e+'\')" style="font-size:18px">'+e+'</button>').join('')+'</div>';
}
(function(){const q=$('quick');if(q&&!$('funRow')){const d=document.createElement('div');d.id='funRow';q.parentNode.insertBefore(d,q.nextSibling);}})();
const openChatF=openChat;
openChat=function(){openChatF();funRow();};
const renderF=render;
render=function(){
  renderF();
  if(G&&scene==='game'){try{funUI();}catch(e){}}
};
render();
/* ===== 8. СНОС СВОЕЙ ПОСТРОЙКИ: бесплатно, взамен 1 случайный ресурс (за полис — 2) ===== */
COST.raze={};
MODE_ASK.raze='какую свою постройку снести?';
const rzCount=p=>{let n=0;G.vo.forEach(o=>{if(o===p)n++;});return n;};
function rzStep(p,a){
  const P=G.players[p],v=a.v;
  if(!P||P.out||p!==G.cur||G.phase!=='main'||!B.verts[v]||G.vo[v]!==p||rzCount(p)<2)return;
  const lv=G.vl[v],tm=isT(v),g=zero();
  G.vo[v]=-1;G.vl[v]=0;if(G.tm)delete G.tm[v];
  if(G.un)unFx({t:'raze',v:v,c:P.c,l:lv,tm:tm?1:0});
  if(!PRED)for(let i=0;i<lv;i++){
    const pool=['t','b','s','w'].filter(r=>bankLeft(r)>0);
    if(pool.length){const r=pick(pool);P.res[r]++;g[r]++;}
  }
  log(P.name+' сносит '+(tm?'свой храм':lv===2?'свой полис':'свою деревню')+(sumR(g)?' и получает '+fmtT(g):''),p);
}
const stepZ=step;
step=function(p,a){if(a.t==='raze'){rzStep(p,a);return;}stepZ(p,a);};
const pcsLeftZ=pcsLeft;
pcsLeft=function(p,k){return k==='raze'?rzCount(p)-1:pcsLeftZ(p,k);};
/* нажали на свою постройку: переспрашиваем, чтобы случайный тык ничего не сломал */
function tapRz(v){
  const lv=G.vl[v],what=isT(v)?'храм':lv===2?'полис':'деревню';
  if(!confirm('Снести '+what+'? Взамен получишь '+(lv===2?'2 случайных ресурса':'1 случайный ресурс')+' (дерево, кирпич, овца или пшеница). Вернуть постройку будет нельзя.'))return;
  ui.mode=null;act({t:'raze',v:v});
}
const tapHTMLZ=tapHTML;
tapHTML=function(m,my){
  let h=tapHTMLZ(m,my);
  if(my&&G.phase==='main'&&ui.mode==='raze')G.vo.forEach((o,v)=>{
    if(o!==m)return;const V=B.verts[v];
    h+='<circle cx="'+V.x+'" cy="'+V.y+'" r="24" class="spot foe" onclick="tapRz('+v+')"/>';
  });
  return h;
};
const buildPanelZ=buildPanel;
buildPanel=function(m,P,main,ups){
  const ok=main&&rzCount(m)>1;
  return buildPanelZ(m,P,main,ups).replace(/<\/div>$/,'<div class="row" style="margin:6px 0 0">'
    +btn('Снести свою постройку'+(main&&!ok?' (последнюю нельзя)':''),"setMode('raze')",ok,'gn')+'</div></div>');
};
const helpHTMLZ=helpHTML;
helpHTML=function(){return helpHTMLZ()+'<h3>Снос своей постройки</h3><p>В свой ход можно бесплатно снести свою деревню, храм или полис (кнопка во вкладке «Стройка»). За деревню или храм получишь 1 случайный ресурс, за полис — 2: дерево, кирпич, овцу или пшеницу. Последнюю постройку снести нельзя. Дороги остаются на месте.</p>';};
render();