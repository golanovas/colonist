'use strict';
/* =====================================================================
   БОТЫ. Подключается после game.js, events.js, addons.js, rules.js.
   1 режим · 2 оценка позиции · 3 кто враг и кто союзник · 4 решения
   5 обмены · 6 юниты и молния · 7 главный цикл
   Боты ходят теми же действиями, что и люди: ресурсы только с кубиков.
   ===================================================================== */

/* ===== 1. РЕЖИМ ===== */
const BOTN=['Егор','Максим','Валентина','Бибинур'];
const BOT={turn:'',acts:0,offTurn:{},offAt:0,offKind:'own',funAt:0,memo:{k:'',v:{}}};
let BOTC=Math.min(PC.length-1,Math.max(0,+ls('bs_col')||0));
let BOTK=Math.min(4,Math.max(1,+ls('bs_botn')||2));            /* сколько ботов в одиночной игре */
const isBot=i=>!!(G&&G.players[i])&&String(G.players[i].u).indexOf('bot')===0;
const botKeep=()=>lsSet('bs_name',val('bn')||ls('bs_name'));
function botCol(){botKeep();BOTC=(BOTC+1)%PC.length;lsSet('bs_col',String(BOTC));render();}
function botNum(d){botKeep();BOTK=Math.min(4,Math.max(1,BOTK+d));lsSet('bs_botn',String(BOTK));render();}
function botBegin(list){
  net=freshNet();net.mode='bot';net.chatInit=true;
  newGame(list);
  G.tt=0;G.dl=0;G.dk='';                           /* таймеров в игре с ботами нет */
  net.me=Math.max(0,G.players.findIndex(p=>p.u===CID));
  BOT.turn='';BOT.offTurn={};BOT.funAt=0;
  ui.modal=null;sync();
}
function botStart(){
  const name=val('bn')||'Игрок';lsSet('bs_name',name);
  const cs=[0,1,3,6,4,5,7,2].filter(c=>c!==BOTC),list=[{n:name,u:CID,c:BOTC}];
  for(let i=0;i<BOTK;i++)list.push({n:BOTN[i],u:'bot'+(i+1),c:cs[i]});
  botBegin(list);
}
/* боты в онлайн-комнате: добавляет хозяин, считаются на его устройстве */
function addBot(){
  if(net.mode!=='host'||G||net.lobby.length>=5)return;
  const name=BOTN.filter(n=>!net.lobby.some(z=>z.n===n))[0];if(!name)return;
  let k=1;while(net.lobby.some(z=>z.u==='bot'+k))k++;
  net.lobby.push({n:name,u:'bot'+k,col:freeCol(-1)});
  lobbyCast();
}
const rematchB=rematch;
rematch=function(){
  if(net.mode!=='bot'||!G){rematchB();return;}
  botBegin(G.players.map(p=>({n:p.name,u:p.u,c:p.c})));
};
const resumeB=resume;
resume=function(){
  let s=null;try{s=JSON.parse(localStorage.getItem(SAVE));}catch(e){}
  if(s&&s.G&&s.mode==='bot'){
    net=freshNet();net.mode='bot';net.chatInit=true;G=s.G;G.tt=0;G.dl=0;G.dk='';
    net.me=Math.max(0,G.players.findIndex(p=>p.u===CID));BOT.turn='';BOT.funAt=0;render();return;
  }
  resumeB();
};
/* чат в игре с ботами: твои сообщения остаются на устройстве, боты иногда огрызаются */
const BOTSAY=['Ходи уже 🙄','Математика на моей стороне','Это было больно?','Я всё посчитал','Спасибо за ресурсы 😏','Сейчас будет семёрка','Не плачь','GG заранее','Хороший ход. Для человека','Обменяю совесть на камень','Мы тут посовещались…'];
const chatSendB=chatSend;
chatSend=function(text){
  if(net.mode!=='bot'){chatSendB(text);return;}
  const el=$('chatin'),t=String(text||el.value||'').trim().slice(0,140);if(!t)return;
  if(!text)el.value='';
  const P=G?G.players[net.me]:null;
  net.chat.push({m:++net.chatId,u:CID,c:P?P.c:0,n:P?P.name:'Ты',t:t});
  if(net.chat.length>40)net.chat.shift();
  chatChanged();
  if(G&&Math.random()<.7)setTimeout(()=>{
    if(net.mode!=='bot'||!G)return;
    const bs=[];G.players.forEach((q,i)=>{if(isBot(i)&&!q.out)bs.push(i);});if(!bs.length)return;
    const b=G.players[pick(bs)];
    net.chat.push({m:++net.chatId,u:b.u,c:b.c,n:b.name,t:pick(BOTSAY)});chatChanged();
  },1200+Math.random()*1600);
};

/* ===== 2. ОЦЕНКА ПОЗИЦИИ ===== */
const bSig=()=>G.logN+'|'+(G.un?G.un.n:0)+'|'+G.phase+'|'+G.cur+'|'+(G.offer?G.offer.id:'')+'|'+G.players.map(q=>tot(q)).join(',');
/* тяжёлые расчёты считаем один раз на состояние игры */
function bMemo(key,fn){
  const k=G.id+bSig();if(BOT.memo.k!==k)BOT.memo={k:k,v:{}};
  const v=BOT.memo.v;return key in v?v[key]:(v[key]=fn());
}
const bMiss=(P,c)=>Object.keys(c).reduce((s,r)=>s+Math.max(0,c[r]-P.res[r]),0);
/* ценность ресурсов: чем реже ресурс на этой карте, тем он дороже */
function bW(){
  return bMemo('w',()=>{
    const t=zero(),base={w:1.05,s:1,b:1.05,t:1.05,r:1.1},w={};
    B.hexes.forEach((h,i)=>{const r=G.hr[i];if(R.indexOf(r)>=0)t[r]+=pipOf(G.hn[i]);});
    const avg=sumR(t)/5||1;
    R.forEach(r=>{w[r]=base[r]*Math.sqrt(avg/Math.max(1,t[r]));});
    return w;
  });
}
/* сколько «точек вероятности» каждого ресурса даёт игроку его застройка */
function bProd(p){
  return bMemo('pr'+p,()=>{
    const g=zero();
    G.vo.forEach((o,v)=>{if(o===p)B.verts[v].hs.forEach(h=>{const r=G.hr[h];if(R.indexOf(r)>=0)g[r]+=pipOf(G.hn[h])*G.vl[v];});});
    return g;
  });
}
/* ценность угла под деревню: вероятности, новые ресурсы, разные числа, порты */
function bVal(v,pr){
  const W=bW(),seen={},nums={};let s=0;
  B.verts[v].hs.forEach(h=>{
    const r=G.hr[h];if(R.indexOf(r)<0)return;
    const n=G.hn[h];
    s+=pipOf(n)*W[r]*(nums[n]?.85:1);nums[n]=1;
    if(!seen[r]){seen[r]=1;s+=pr[r]?.3:1.5;}
  });
  G.ports.forEach(pt=>{const e=B.edges[pt.e];if(e.a===v||e.b===v)s+=pt.t==='*'?1:(pr[pt.t]>=5?2.5:.8);});
  return s;
}
/* лучший угол, где можно строить прямо сейчас */
function bSpot(p){
  return bMemo('sp'+p,()=>{
    const pr=bProd(p);let b=-1,bs=-1;
    B.verts.forEach((V,v)=>{if(!vOk(v,p))return;const s=bVal(v,pr);if(s>bs){bs=s;b=v;}});
    return b;
  });
}
/* лучшая деревня под полис */
function bCity(p){
  const W=bW();let b=-1,bs=-1;
  G.vo.forEach((o,v)=>{
    if(o!==p||G.vl[v]!==1||isT(v))return;
    const s=B.verts[v].hs.reduce((x,h)=>x+(R.indexOf(G.hr[h])>=0?pipOf(G.hn[h])*W[G.hr[h]]:0),0);
    if(s>bs){bs=s;b=v;}
  });
  return b;
}
/* куда тянуть дорогу: лучший свободный угол в 3 шагах и первый участок пути к нему */
function bPlan(p){
  return bMemo('pl'+p,()=>{
    const pr=bProd(p),dist={},first={},q=[];let best=null;
    B.verts.forEach((V,v)=>{if(G.vo[v]===p||(G.vo[v]<0&&vLinked(v,p))){dist[v]=0;q.push(v);}});
    while(q.length){
      const u=q.shift(),d=dist[u];
      if(d>0&&vFree(u)){const val=bVal(u,pr)-d*1.5;if(!best||val>best.val)best={e:first[u],v:u,d:d,val:val};}
      if(d>=3)continue;
      B.verts[u].es.forEach(ei=>{
        if(G.eo[ei]>=0)return;
        const t=other(ei,u);if(dist[t]!==undefined||(G.vo[t]>=0&&G.vo[t]!==p))return;
        if(d===0){if(!(eLand(ei)?eOk(ei,p):brOk(ei,p)))return;}
        else if(!eLand(ei)&&!isBridge(ei))return;
        dist[t]=d+1;first[t]=d===0?ei:first[u];q.push(t);
      });
    }
    return best&&best.val>3?best:null;
  });
}
/* участок, который сильнее всего удлиняет самую длинную дорогу */
function bLong(p){
  const base=longestOf(p);let be=-1,bg=0;
  B.edges.forEach((_,e)=>{
    if(!eLand(e)||!eOk(e,p))return;
    G.eo[e]=p;const g=longestOf(p)-base;G.eo[e]=-1;
    if(g>bg){bg=g;be=e;}
  });
  return be;
}
/* ближайшая цель покупки — под неё бот копит и торгуется */
function bGoal(p){
  return bMemo('go'+p,()=>{
    const P=G.players[p],c=[];
    if(pcsLeft(p,'dome')>0&&upCount(p)>0)c.push(COST.dome);
    if(pcsLeft(p,'post')>0&&bSpot(p)>=0)c.push(COST.post);
    if(!c.length){
      const pl=pcsLeft(p,'route')>0&&pcsLeft(p,'post')>0?bPlan(p):null;
      c.push(pl?(eLand(pl.e)?COST.route:COST.bridge):COST.tech);
    }
    c.sort((a,b)=>bMiss(P,a)-bMiss(P,b));
    return c[0];
  });
}

/* ===== 3. КТО ВРАГ И КТО СОЮЗНИК ===== */
/* главный противник. В одиночной игре это человек, пока он лидирует или отстаёт не больше чем на очко;
   если человек сильно отстал — боты грызутся между собой и бьют лидера */
function bEnemy(p){
  return bMemo('en'+p,()=>{
    let lead=-1,top=-1;
    G.players.forEach((q,i)=>{if(i===p||q.out)return;const s=score(i,false);if(s>top){top=s;lead=i;}});
    if(net.mode==='bot'){
      const h=net.me,H=G.players[h];
      if(H&&!H.out&&h!==p){
        let tb=0;G.players.forEach((q,i)=>{if(isBot(i)&&!q.out)tb=Math.max(tb,score(i,false));});
        if(score(h,false)>=tb-1)return h;
      }
    }
    return lead;
  });
}
/* союзник: другой бот, пока общая цель — человек */
const bAlly=(p,i)=>net.mode==='bot'&&i!==p&&isBot(i)&&!G.players[i].out&&bEnemy(p)===net.me;
/* насколько выгодно вредить игроку o */
function bHate(p,o){
  if(bAlly(p,o))return .12;
  if(o===bEnemy(p))return 2.2;
  return 1+Math.max(0,score(o,false)-score(p,false))*.25;
}

/* ===== 4. РЕШЕНИЯ ===== */
/* сделать действие и сказать, изменилось ли что-нибудь */
function bDo(p,a){const s=bSig();dispatch(p,a);return bSig()!==s;}
function bSetup(p){
  const pr=bProd(p);
  if(G.sub==='post'){
    let b=-1,bs=-1;
    B.verts.forEach((V,v)=>{
      if(!vOk(v,p))return;
      let s=bVal(v,pr)+Math.random()*.3,fut=0;      /* fut — куда можно будет расшириться отсюда */
      V.es.forEach(e1=>{const a=other(e1,v);if(G.vo[a]>=0)return;B.verts[a].es.forEach(e2=>{const u=other(e2,a);if(u!==v&&vFree(u))fut=Math.max(fut,bVal(u,pr));});});
      s+=fut*.2;
      if(s>bs){bs=s;b=v;}
    });
    return {t:'post',v:b};
  }
  let be=-1,bs=-1e9;
  B.edges.forEach((E,e)=>{
    if(!eOk(e,p))return;
    const t=other(e,G.lastV);let s=Math.random()*.3;
    B.verts[t].es.forEach(e2=>{if(e2===e||G.eo[e2]>=0||!eLand(e2))return;const u=other(e2,t);if(vFree(u))s=Math.max(s,bVal(u,pr));});
    if(s>bs){bs=s;be=e;}
  });
  return {t:'route',e:be};
}
function bPerk(p){
  const v=G.s2?G.s2[p]:-1;let n=0;
  if(v>=0)B.verts[v].hs.forEach(h=>{if(R.indexOf(G.hr[h])>=0)n++;});
  return n>=3?'double':pick(['trade','cheat','double','dog']);
}
function bWeak(p){
  const W=bW();let bs=7,bv=0;
  for(let s=2;s<=12;s++){
    if(s===7)continue;
    const g=wkGain(p,s);let v=0;R.forEach(r=>{v+=g[r]*W[r];});
    if(v>bv){bv=v;bs=s;}
  }
  return bs;
}
/* разбойник: самая доходная клетка главного противника; заодно смотрим, у кого украсть нужное */
function bRob(p){
  const P=G.players[p],g=bGoal(p),need=R.filter(r=>P.res[r]<(g[r]||0));
  let bh=-1,bs=-1e9,any=-1;
  B.hexes.forEach((hx,h)=>{
    if(!isLand(h)||h===G.rob)return;
    if(any<0)any=h;
    if(dogHex(h,p))return;
    let s=Math.random()*.2,own=false;const seen={};
    hx.vs.forEach(v=>{
      const o=G.vo[v];if(o<0)return;
      if(o===p){own=true;return;}
      const k=bHate(p,o);
      s+=pipOf(G.hn[h])*G.vl[v]*k;
      if(!seen[o]){
        seen[o]=1;const Q=G.players[o],n=tot(Q);
        if(n>0){let hit=0;need.forEach(r=>{hit+=Q.res[r];});s+=(.6+1.2*hit/n)*k;}
      }
    });
    if(own)s-=60;
    if(s>bs){bs=s;bh=h;}
  });
  return bh>=0?bh:any;
}
function bSteal(p){
  const P=G.players[p],g=bGoal(p),need=R.filter(r=>P.res[r]<(g[r]||0));
  const f=i=>{const Q=G.players[i],n=tot(Q)||1;let hit=0;need.forEach(r=>{hit+=Q.res[r];});return bHate(p,i)*(.4+hit/n);};
  return G.victims.slice().sort((a,b)=>f(b)-f(a))[0];
}
/* сброс на семёрке: оставляем то, что нужно для ближайшей цели */
function bDiscard(i){
  const P=G.players[i],g=bGoal(i),left=Object.assign({},P.res),out=zero();
  for(let n=G.need[i];n>0;n--){
    let br='',bv=-1e9;
    R.forEach(r=>{if(left[r]<=0)return;const v=left[r]-(g[r]||0)*3;if(v>bv){bv=v;br=r;}});
    if(!br)break;
    left[br]--;out[br]++;
  }
  return out;
}
function bRoad(p,free){
  if(pcsLeft(p,'route')<=0)return null;
  const P=G.players[p],spot=bSpot(p),plan=pcsLeft(p,'post')>0&&spot<0?bPlan(p):null;
  if(plan){
    if(!eLand(plan.e)){if(!free&&can(P,COST.bridge))return {t:'bridge',e:plan.e};}
    else if(free||can(P,COST.route))return {t:'route',e:plan.e};
  }
  if(!free&&!can(P,COST.route))return null;
  const mine=longestOf(p);let top=0;
  G.players.forEach((q,i)=>{if(i!==p&&!q.out)top=Math.max(top,q.len||0);});
  const race=G.longest!==p?(mine>=3&&mine+2>=top):top>=mine-1;
  if(free||(race&&(spot<0||(P.res.b>1&&P.res.t>1)))){
    const e=bLong(p);if(e>=0)return {t:'route',e:e};
  }
  if(free){for(let e=0;e<B.edges.length;e++)if(eLand(e)&&eOk(e,p))return {t:'route',e:e};}
  return null;
}
/* рывок за самой длинной дорогой: если хватает на 1–2 участка и этого достаточно — берём +2 очка */
function bRace(p){
  if(G.longest===p||pcsLeft(p,'route')<=0)return null;
  const P=G.players[p],k=Math.min(P.res.b,P.res.t,2,pcsLeft(p,'route'));if(k<1)return null;
  let top=4;G.players.forEach((q,i)=>{if(i!==p&&!q.out)top=Math.max(top,q.len||0);});
  if(longestOf(p)+k<=top)return null;
  const e=bLong(p);return e>=0?{t:'route',e:e}:null;
}
/* карты развития: играем, когда это что-то даёт */
function bCard(p){
  const P=G.players[p],has=k=>P.cards.indexOf(k)>=0,en=bEnemy(p);
  if(G.played)return null;
  if(has('up')&&upCount(p)>0&&pcsLeft(p,'dome')>0)return {t:'card',k:'up',v:bCity(p)};
  if(has('scout')){
    const hit=G.hn[G.rob]>0&&B.hexes[G.rob].vs.some(v=>G.vo[v]===p);
    const army=G.fleet!==p&&P.scouts+1>=3&&(G.fleet<0||P.scouts+1>G.players[G.fleet].scouts);
    const rich=en>=0&&tot(G.players[en])>=5;
    if(hit||army||rich||Math.random()<.4)return {t:'card',k:'scout'};
  }
  const g=bGoal(p);
  if(has('supply')){
    const need=[];R.forEach(r=>{for(let k=P.res[r];k<(g[r]||0);k++)need.push(r);});
    if(need.length>=1&&need.length<=2){
      const a=need[0];let b=need[1];
      if(!b)b=R.filter(r=>bankLeft(r)>(r===a?1:0)).sort((x,y)=>P.res[x]-P.res[y])[0];
      if(b&&(a===b?bankLeft(a)>=2:bankLeft(a)>=1&&bankLeft(b)>=1))return {t:'card',k:'supply',r:a,r2:b};
    }
  }
  if(has('mono')){
    let br='',bn=0;
    R.forEach(r=>{
      let n=0,w=0;
      G.players.forEach((q,i)=>{if(i===p||!q.res[r])return;n+=q.res[r];w+=q.res[r]*(i===en?1.5:bAlly(p,i)?.4:1);});
      if((g[r]||0)>P.res[r])w+=1.5;
      if(n>0&&w>bn){bn=w;br=r;}
    });
    if(br&&bn>=3)return {t:'card',k:'mono',r:br};
  }
  if(has('routes')&&pcsLeft(p,'route')>=2&&bRoad(p,true))return {t:'card',k:'routes'};
  if(has('skip')&&en>=0&&!G.players[en].skip&&score(en,false)>=score(p,false)-1)return {t:'card',k:'skip',who:en};
  return null;
}

/* ===== 5. ОБМЕНЫ ===== */
/* ответ на чужое предложение: союзнику помогаем, с главным противником — только с наваром */
function bAnswer(i){
  const o=G.offer,P=G.players[i],own=G.cur;
  if(!can(P,o.get))return false;
  const g=bGoal(i),sim={res:Object.assign({},P.res)};
  R.forEach(r=>{sim.res[r]+=(o.give[r]||0)-(o.get[r]||0);});
  const before=bMiss(P,g),after=bMiss(sim,g),gn=sumR(o.give),ln=sumR(o.get);
  if(bAlly(i,own))return after<=before&&gn>=ln&&ln<=2;
  if(score(own,false)>=(G.goal||10)-2)return false;
  if(own===bEnemy(i))return after<=before&&gn>ln;
  return after<before||(after===before&&gn>ln);
}
/* своё предложение (раз за ход): либо мне не хватает одной карты, либо её не хватает союзнику, а у меня лишняя */
function bOffer(p){
  const tk=G.id+'|'+G.turns;if(BOT.offTurn[p]===tk)return null;
  const P=G.players[p],g=bGoal(p),sur=(Q,c,r)=>Q.res[r]-(c[r]||0);
  let give=null,get=null,kind='own';
  if(bMiss(P,g)===1){
    const x=R.filter(r=>P.res[r]<(g[r]||0))[0];
    if(G.players.some((q,i)=>i!==p&&!q.out&&q.res[x]>0)){
      let y='',ys=0;R.forEach(r=>{const s=sur(P,g,r);if(r!==x&&s>ys){ys=s;y=r;}});
      if(y){give={};get={};give[y]=ys>=3?2:1;get[x]=1;}
    }
  }
  for(let i=0;i<G.players.length&&!give;i++){
    if(!bAlly(p,i))continue;
    const A=G.players[i],ga=bGoal(i);if(bMiss(A,ga)!==1)continue;
    const x=R.filter(r=>A.res[r]<(ga[r]||0))[0];if(sur(P,g,x)<1)continue;
    let y='',ys=0;R.forEach(r=>{const s=sur(A,ga,r);if(r!==x&&s>ys){ys=s;y=r;}});
    if(!y)continue;
    give={};get={};give[x]=1;get[y]=1;kind='ally';
  }
  if(!give)return null;
  BOT.offTurn[p]=tk;BOT.offAt=Date.now();BOT.offKind=kind;
  return {t:'offer',give:give,get:get};
}
/* обмен с банком — только если после него цель становится по карману */
function bBank(p){
  const P=G.players[p],g=bGoal(p),m=bMiss(P,g);if(!m)return null;
  const sur={};let cnt=0;
  R.forEach(r=>{sur[r]=Math.max(0,P.res[r]-(g[r]||0));cnt+=Math.floor(sur[r]/rate(p,r));});
  if(cnt<m)return null;
  const x=R.filter(r=>P.res[r]<(g[r]||0)&&bankLeft(r)>0)[0];if(!x)return null;
  let y='',yb=-1;
  R.forEach(r=>{const k=rate(p,r);if(sur[r]>=k&&sur[r]-k>yb){yb=sur[r]-k;y=r;}});
  if(!y)return null;
  const give={},get={};give[y]=rate(p,y);get[x]=1;
  return {t:'bankm',give:give,get:get};
}
/* на руках больше, чем переживёт семёрка (или скоро «Потеря потерь») — превращаем лишнее в нужное */
function bDump(p){
  const P=G.players[p];
  if(tot(P)<=(G.lim||7)&&!evOn('loss'))return null;
  const g=bGoal(p),x=R.filter(r=>P.res[r]<(g[r]||0)&&bankLeft(r)>0)[0];if(!x)return null;
  let y='',yb=0;
  R.forEach(r=>{const k=rate(p,r),s=P.res[r]-(g[r]||0);if(s>=k&&s>yb){yb=s;y=r;}});
  if(!y)return null;
  const give={},get={};give[y]=rate(p,y);get[x]=1;
  return {t:'bankm',give:give,get:get};
}

/* ===== 6. ГОНЦЫ, ВОИНЫ, МОЛНИЯ ===== */
/* путь юнита до лучшей цели: val(угол) — насколько цель хороша; возвращает первый шаг */
function bUnitPath(p,k,val,maxd){
  const U=G.un,cur=U[k][p],dist={},first={},q=[];let best=null;
  if(cur>=0){dist[cur]=0;q.push(cur);}
  else unMoves(p,k).forEach(v=>{dist[v]=1;first[v]=v;q.push(v);});
  while(q.length){
    const u=q.shift(),d=dist[u];
    if(d>0){const x=val(u);if(x>0){const s=x/d;if(!best||s>best.s)best={v:first[u],d:d,goal:u,s:s};}}
    if(d>=maxd||(k==='w'&&d>0&&G.vo[u]>=0&&G.vo[u]!==p))continue;
    B.verts[u].es.forEach(ei=>{
      const t=other(ei,u);if(dist[t]!==undefined)return;
      if(U.w.some((x,i)=>x===t&&i!==p))return;
      if(k==='r'&&((G.eo[ei]>=0&&G.eo[ei]!==p)||G.vo[t]>=0))return;
      dist[t]=d+1;first[t]=d===0?t:first[u];q.push(t);
    });
  }
  return best;
}
/* воин идёт на постройки главного противника; союзников не трогает */
function bWar(p){
  const U=G.un,P=G.players[p];
  if(!U||!(G.add||{}).war||!can(P,COST.war))return null;
  const goal=G.goal||10;
  const path=bUnitPath(p,'w',v=>{
    const o=G.vo[v];if(o<0||o===p||bAlly(p,o))return 0;
    return G.vl[v]*bHate(p,o)+(score(o,false)>=goal-2?3:0);
  },4);
  if(!path)return null;
  const steps=Math.min(Math.floor(P.res.w/2),Math.floor(P.res.s/2));
  if(U.w[p]<0&&(path.d>3||steps<Math.min(2,path.d)||path.s<.9))return null;
  return {t:'unit',k:'w',v:path.v};
}
/* защита: чужой воин встал вплотную к моей постройке — убираем его молнией или своим воином */
function bDefend(p){
  const U=G.un,P=G.players[p];if(!U)return null;
  let foe=-1,fv=-1;
  U.w.forEach((v,i)=>{
    if(foe>=0||v<0||i===p||bAlly(p,i))return;
    if(B.verts[v].es.some(e=>G.vo[other(e,v)]===p)){foe=i;fv=v;}
  });
  if(foe<0)return null;
  if(myTemples(p).length&&boltsLeft(p)>0&&can(P,COST.bolt))return {t:'boltu',k:'w',who:foe};
  if(!(G.add||{}).war||!can(P,COST.war))return null;
  const cur=U.w[p];
  if(cur<0)return unMoves(p,'w').indexOf(fv)>=0?{t:'unit',k:'w',v:fv}:null;
  if(B.verts[cur].es.some(e=>other(e,cur)===fv))return {t:'unit',k:'w',v:fv};
  return {t:'unitx',k:'w'};                         /* свой воин далеко — распускаем, чтобы выслать нового прямо к врагу */
}
/* гонец — когда дорогами до хорошего места не дотянуться, а пшеница и овцы есть */
function bRun(p){
  const U=G.un,P=G.players[p];
  if(!U||!(G.add||{}).run||pcsLeft(p,'post')<=0||!can(P,COST.run))return null;
  const cur=U.r[p];
  if(cur>=0&&vFree(cur))return null;                /* уже стоит на месте стройки — ждёт ресурсов */
  if(bSpot(p)>=0)return null;
  const pr=bProd(p),path=bUnitPath(p,'r',v=>vFree(v)?Math.max(0,bVal(v,pr)-3):0,3);
  if(!path)return null;
  if(cur<0&&(path.d>2||P.res.w<path.d||P.res.s<path.d||(P.res.b>=1&&P.res.t>=1&&bPlan(p))))return null;
  return {t:'unit',k:'r',v:path.v};
}
/* молния: по чужому воину рядом, по гонцу противника у хорошего места, по длинной дороге противника */
function bBolt(p){
  const P=G.players[p];
  if(!myTemples(p).length||boltsLeft(p)<=0||!can(P,COST.bolt)||P.res.s<3)return null;
  const U=G.un,en=bEnemy(p);
  if(U){
    for(let i=0;i<U.w.length;i++){
      const v=U.w[i];if(v<0||i===p||bAlly(p,i))continue;
      const near=B.verts[v].es.some(e1=>{const a=other(e1,v);return G.vo[a]===p||B.verts[a].es.some(e2=>G.vo[other(e2,a)]===p);});
      if(near||G.vo[v]===p)return {t:'boltu',k:'w',who:i};
    }
    if(en>=0&&U.r[en]>=0&&vFree(U.r[en]))return {t:'boltu',k:'r',who:en};
  }
  const h=G.longest;
  if(h>=0&&h!==p&&!bAlly(p,h)&&(h===en||score(h,false)>=score(p,false))){
    let be=-1,bl=longestOf(h);
    G.eo.forEach((o,e)=>{if(o!==h)return;G.eo[e]=-1;const l=longestOf(h);G.eo[e]=h;if(l<bl){bl=l;be=e;}});
    if(be>=0&&(bl<5||bl<=(P.len||0)))return {t:'bolt',e:be};
  }
  return null;
}

/* ===== 7. ГЛАВНЫЙ ЦИКЛ ===== */
/* один шаг в свой ход: что выгоднее всего прямо сейчас */
function bMain(p){
  const P=G.players[p];let a;
  if(G.free>0&&(a=bRoad(p,true))&&a.t==='route'&&bDo(p,a))return;
  if((a=bDefend(p))&&bDo(p,a))return;
  if((a=bCard(p))&&bDo(p,a))return;
  if((a=bRace(p))&&bDo(p,a))return;
  if(pcsLeft(p,'dome')>0&&upCount(p)>0&&can(P,COST.dome)&&bDo(p,{t:'dome',v:bCity(p)}))return;
  const sp=pcsLeft(p,'post')>0?bSpot(p):-1;
  if(sp>=0){
    if(!myTemples(p).length&&can(P,COST.temple)&&(evOn('bolt')||tot(P)>=11)&&bDo(p,{t:'temple',v:sp}))return;
    if(can(P,COST.post)&&bDo(p,{t:'post',v:sp}))return;
  }
  if((sp<0||(P.res.b>1&&P.res.t>1))&&(a=bRoad(p,false))&&bDo(p,a))return;
  if((a=bBolt(p))&&bDo(p,a))return;
  if((a=bWar(p))&&bDo(p,a))return;
  if((a=bRun(p))&&bDo(p,a))return;
  if((a=bOffer(p))&&bDo(p,a))return;
  if((a=bBank(p))&&bDo(p,a))return;
  const g=bGoal(p);
  if(G.deck.length&&can(P,COST.tech)&&(g===COST.tech||bMiss(P,g)>1||tot(P)>=(G.lim||7)||evOn('loss'))&&bDo(p,{t:'buy'}))return;
  if((a=bDump(p))&&bDo(p,a))return;
  dispatch(p,{t:'end'});
}
/* иногда боты кидаются: в одиночной игре чаще всего в человека */
function botFun(now){
  if(!BOT.funAt){BOT.funAt=now+30000+Math.random()*60000;return;}
  if(now<BOT.funAt)return;
  BOT.funAt=now+45000+Math.random()*75000;
  const bs=[];G.players.forEach((q,i)=>{if(isBot(i)&&!q.out)bs.push(i);});if(!bs.length)return;
  const b=pick(bs),hu=net.mode==='bot'&&Math.random()<.7?net.me:-1,vs=[];
  G.vo.forEach((o,v)=>{if(o>=0&&o!==b&&(hu<0||o===hu))vs.push(v);});
  if(vs.length)dispatch(b,{t:'fun',e:Math.random()<.6?'💩':pick(['🍅','🥚','🌹']),v:pick(vs)});
}
function botAct(){
  const now=Date.now(),ph=G.phase;
  if(ph==='over')return;
  botFun(now);
  if(G.rt&&now-G.rt<2600&&ph!=='setup'&&ph!=='perk')return;      /* даём доиграть анимации кубиков */
  if(ph==='discard'){
    for(let i=0;i<G.players.length;i++)if(isBot(i)&&G.need[i]>0){dispatch(i,{t:'discard',give:bDiscard(i)});return;}
    return;
  }
  if(G.offer){
    const o=G.offer,own=G.cur;
    for(let i=0;i<G.players.length;i++){
      if(i===own||!isBot(i)||G.players[i].out||o.yes.indexOf(i)>=0||o.no.indexOf(i)>=0)continue;
      dispatch(i,{t:bAnswer(i)?'accept':'decline'});return;
    }
    if(!isBot(own))return;
    const wait=BOT.offKind!=='ally'&&G.players.some((q,i)=>i!==own&&!isBot(i)&&!q.out&&o.yes.indexOf(i)<0&&o.no.indexOf(i)<0);
    if(wait&&now-BOT.offAt<6000)return;                           /* людям — 6 секунд на ответ */
    const rank=i=>bAlly(own,i)?0:i===bEnemy(own)?2:1;
    const who=o.yes.slice().sort((a,b)=>rank(a)-rank(b)||score(a,false)-score(b,false))[0];
    if(who===undefined||(rank(who)===2&&(BOT.offKind==='ally'||score(who,false)>=(G.goal||10)-2)))dispatch(own,{t:'cancel'});
    else dispatch(own,{t:'confirm',who:who});
    return;
  }
  const p=G.cur;
  if(!isBot(p)||G.players[p].out)return;
  if(ph==='setup')dispatch(p,bSetup(p));
  else if(ph==='perk')dispatch(p,{t:'perk',k:bPerk(p)});
  else if(ph==='wpick')dispatch(p,{t:'wroll',s:bWeak(p)});
  else if(ph==='rob')dispatch(p,{t:'rob',h:bRob(p)});
  else if(ph==='steal')dispatch(p,{t:'steal',who:bSteal(p)});
  else if(ph==='main'){
    const tk=G.id+'|'+G.turns;if(BOT.turn!==tk){BOT.turn=tk;BOT.acts=0;}
    if(++BOT.acts>60){dispatch(p,{t:'end'});return;}              /* страховка от зацикливания */
    bMain(p);
  }
}
function botTick(){
  if((net.mode!=='bot'&&net.mode!=='host')||!G)return;
  try{botAct();}
  catch(e){try{if(G&&G.phase==='main'&&isBot(G.cur))dispatch(G.cur,{t:'end'});}catch(e2){}}
}
setInterval(botTick,700);