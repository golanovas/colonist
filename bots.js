'use strict';
/* =====================================================================
   БОТЫ ДЛЯ «БОЛИ СЕРЁГИ». Подключается ПОСЛЕ game.js, events.js, addons.js.
   0 правило про «висящие» дороги · 1 режим и меню · 2 оценка позиции
   3 решения бота · 4 обмены · 5 гонцы, воины, молния · 6 главный цикл
   Боты ходят теми же действиями, что и люди: ресурсы только с кубиков.
   ===================================================================== */

/* ===== 0. ПРАВИЛО: дом можно ставить только у дороги, которая по твоим дорогам связана с твоей постройкой ===== */
function roadHome(v,p){
  const seen={},st=[v],fs=evFs();seen[v]=1;
  while(st.length){
    const u=st.pop();
    if(G.vo[u]===p||(fs&&fs.v[u]&&fs.v[u][0]===p))return true;
    B.verts[u].es.forEach(ei=>{if(G.eo[ei]!==p)return;const t=other(ei,u);if(!seen[t]){seen[t]=1;st.push(t);}});
  }
  return false;
}
const vOkB=vOk;
vOk=function(v,p){
  if(!vOkB(v,p))return false;
  if(G.phase!=='main')return true;
  if(G.un&&G.un.r[p]===v)return true;          /* гонец строит где стоит */
  return roadHome(v,p);
};
/* дорогу и мост тоже можно тянуть только от той части сети, что связана с твоей постройкой */
const eOkB=eOk;
eOk=function(ei,p){
  if(!eOkB(ei,p))return false;
  if(G.phase!=='main')return true;
  const e=B.edges[ei];
  return [e.a,e.b].some(v=>G.vo[v]===p||(G.vo[v]<0&&vLinked(v,p)&&roadHome(v,p)));
};
const brOkB=brOk;
brOk=function(ei,p){
  if(!brOkB(ei,p))return false;
  const e=B.edges[ei];
  return [e.a,e.b].some(v=>vLinked(v,p)&&(G.vo[v]<0||G.vo[v]===p)&&roadHome(v,p));
};
const helpHTMLB=helpHTML;
helpHTML=function(){return helpHTMLB()+'<h3>Оборванные дороги</h3><p>Строить можно только от той части своих дорог, которая связана хотя бы с одной твоей постройкой. Если воин или молния оставили кусок дороги без связи с твоими домами, у него нельзя ставить ни деревню, ни храм, ни новые дороги и мосты. Чтобы вернуть такой кусок в дело, дотяни до него дорогу от своих построек.</p>';};

/* ===== 1. РЕЖИМ И МЕНЮ ===== */
const BOT={turn:-1,acts:0,offTurn:{},offAt:0,funAt:0};
let BOTC=Math.min(PC.length-1,Math.max(0,+ls('bs_col')||0));
const isBot=i=>!!(G&&G.players[i])&&String(G.players[i].u).indexOf('bot')===0;
function botCol(){lsSet('bs_name',val('bn')||ls('bs_name'));BOTC=(BOTC+1)%PC.length;lsSet('bs_col',String(BOTC));render();}
function botBegin(list){
  net=freshNet();net.mode='bot';net.chatInit=true;
  newGame(list);
  G.tt=0;G.dl=0;G.dk='';                           /* таймеров в игре с ботами нет */
  net.me=Math.max(0,G.players.findIndex(p=>p.u===CID));
  BOT.turn=-1;BOT.offTurn={};BOT.funAt=0;
  ui.modal=null;sync();
}
function botStart(){
  const name=val('bn')||'Игрок';lsSet('bs_name',name);
  const cs=[0,1,3,6,4,5,7,2].filter(c=>c!==BOTC);
  botBegin([{n:name,u:CID,c:BOTC},{n:'Егор',u:'bot1',c:cs[0]},{n:'Максим',u:'bot2',c:cs[1]}]);
}
/* боты в онлайн-комнате: добавляет хозяин, считаются на его устройстве */
const BOTN=['Егор','Максим','Гоша','Тимур'];
function addBot(){
  if(net.mode!=='host'||G||net.lobby.length>=5)return;
  const name=BOTN.filter(n=>!net.lobby.some(z=>z.n===n))[0];if(!name)return;
  let k=1;while(net.lobby.some(z=>z.u==='bot'+k))k++;
  net.lobby.push({n:name,u:'bot'+k,col:freeCol(-1)});
  lobbyCast();
}
const menuHTMLB=menuHTML;
menuHTML=function(){
  if(ui.menu==='bot')return '<div class="menu"><div class="mea"></div><h1>Боль Серёги</h1><p class="sub">Ты против Егора и Максима. Они считают вероятности и играют на победу.</p>'
    +'<div class="nmr"><button class="cdot" style="background:'+PC[BOTC]+'" onclick="botCol()"></button><input id="bn" maxlength="12" placeholder="Твоё имя" value="'+esc(ls('bs_name'))+'"></div>'
    +'<p class="hint">Кружок слева меняет твой цвет. Времени на ход нет — думай сколько хочешь.</p>'
    +optsHTML(SET,true,false)+btn('Начать','botStart()',1,'big')+btn('← Назад',"setMenu('main')",1)+'</div>';
  const h=menuHTMLB();
  if(ui.menu==='lobby'&&net.mode==='host'&&!G){
    const key=btn('Отправить ссылку друзьям','shareRoom()',1);
    const free=net.lobby.length<5&&BOTN.some(n=>!net.lobby.some(z=>z.n===n));
    return h.replace(key,btn('🤖 Добавить бота','addBot()',free)+key);
  }
  if(ui.menu!=='main')return h;
  const key=btn('На одном телефоне',"setMenu('local')",1);
  return h.replace(key,btn('Игра с ботами',"setMenu('bot')",1,'big')+key);
};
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
    net.me=Math.max(0,G.players.findIndex(p=>p.u===CID));BOT.turn=-1;BOT.funAt=0;render();return;
  }
  resumeB();
};
/* чат в игре с ботами: твои сообщения остаются на устройстве, боты иногда огрызаются */
const BOTSAY=['Ходи уже 🙄','Математика на моей стороне','Это было больно?','Я всё посчитал','Спасибо за ресурсы 😏','Сейчас будет семёрка','Не плачь','GG заранее','Хороший ход. Для человека','Обменяю совесть на камень'];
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
const BW={w:1.05,s:1,b:1.05,t:1.05,r:1.1};                 /* относительная ценность ресурсов */
const bMiss=(P,c)=>Object.keys(c).reduce((s,r)=>s+Math.max(0,c[r]-P.res[r]),0);
/* сколько «точек вероятности» каждого ресурса даёт игроку его застройка */
function bProd(p){
  const g=zero();
  G.vo.forEach((o,v)=>{if(o===p)B.verts[v].hs.forEach(h=>{const r=G.hr[h];if(R.indexOf(r)>=0)g[r]+=pipOf(G.hn[h])*G.vl[v];});});
  return g;
}
/* ценность угла под деревню: вероятности, новые для игрока ресурсы, порты */
function bVal(v,pr){
  let s=0;const seen={};
  B.verts[v].hs.forEach(h=>{
    const r=G.hr[h];if(R.indexOf(r)<0)return;
    s+=pipOf(G.hn[h])*BW[r];
    if(!seen[r]){seen[r]=1;s+=pr[r]?.3:1.5;}
  });
  G.ports.forEach(pt=>{const e=B.edges[pt.e];if(e.a===v||e.b===v)s+=pt.t==='*'?1:(pr[pt.t]>=5?2.5:.8);});
  return s;
}
/* лучший угол, где можно строить прямо сейчас */
function bSpot(p){
  const pr=bProd(p);let b=-1,bs=-1;
  B.verts.forEach((V,v)=>{if(!vOk(v,p))return;const s=bVal(v,pr);if(s>bs){bs=s;b=v;}});
  return b;
}
/* лучшая деревня под полис */
function bCity(p){
  let b=-1,bs=-1;
  G.vo.forEach((o,v)=>{
    if(o!==p||G.vl[v]!==1||isT(v))return;
    const s=B.verts[v].hs.reduce((x,h)=>x+(R.indexOf(G.hr[h])>=0?pipOf(G.hn[h])*BW[G.hr[h]]:0),0);
    if(s>bs){bs=s;b=v;}
  });
  return b;
}
/* куда тянуть дорогу: ищем в 3 шагах лучший свободный угол и возвращаем первый участок пути */
function bPlan(p){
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
  const P=G.players[p],c=[];
  if(pcsLeft(p,'post')>0&&bSpot(p)>=0)c.push(COST.post);
  if(pcsLeft(p,'dome')>0&&upCount(p)>0)c.push(COST.dome);
  if(!c.length){
    const pl=pcsLeft(p,'route')>0&&pcsLeft(p,'post')>0?bPlan(p):null;
    c.push(pl?(eLand(pl.e)?COST.route:COST.bridge):COST.tech);
  }
  c.sort((a,b)=>bMiss(P,a)-bMiss(P,b));
  return c[0];
}

/* ===== 3. РЕШЕНИЯ БОТА ===== */
const bSig=()=>G.logN+'|'+(G.un?G.un.n:0)+'|'+G.phase+'|'+G.cur+'|'+(G.offer?G.offer.id:'')+'|'+G.players.map(q=>tot(q)).join(',');
/* сделать действие и сказать, изменилось ли что-нибудь */
function bDo(p,a){const s=bSig();dispatch(p,a);return bSig()!==s;}
function bSetup(p){
  const pr=bProd(p);
  if(G.sub==='post'){
    let b=-1,bs=-1;
    B.verts.forEach((V,v)=>{if(!vOk(v,p))return;const s=bVal(v,pr)+Math.random()*.3;if(s>bs){bs=s;b=v;}});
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
  let bs=7,bv=0;
  for(let s=2;s<=12;s++){
    if(s===7)continue;
    const g=wkGain(p,s);let v=0;R.forEach(r=>{v+=g[r]*BW[r];});
    if(v>bv){bv=v;bs=s;}
  }
  return bs;
}
/* разбойник: бьём по самой доходной клетке лидеров, свои клетки не трогаем */
function bRob(p){
  const my=score(p,false);let bh=-1,bs=-1e9,any=-1;
  B.hexes.forEach((hx,h)=>{
    if(!isLand(h)||h===G.rob)return;
    if(any<0)any=h;
    if(typeof dogHex==='function'&&dogHex(h,p))return;
    let s=Math.random()*.2;
    hx.vs.forEach(v=>{
      const o=G.vo[v];if(o<0)return;
      if(o===p){s-=50;return;}
      s+=pipOf(G.hn[h])*G.vl[v]*(1+Math.max(0,score(o,false)-my)*.25)+(tot(G.players[o])>0?.5:0);
    });
    if(s>bs){bs=s;bh=h;}
  });
  return bh>=0?bh:any;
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
/* карты развития: играем, когда это что-то даёт */
function bCard(p){
  const P=G.players[p],has=k=>P.cards.indexOf(k)>=0;
  if(G.played)return null;
  if(has('up')&&upCount(p)>0&&pcsLeft(p,'dome')>0)return {t:'card',k:'up',v:bCity(p)};
  if(has('scout')){
    const hit=G.hn[G.rob]>0&&B.hexes[G.rob].vs.some(v=>G.vo[v]===p);
    const army=G.fleet!==p&&P.scouts+1>=3&&(G.fleet<0||P.scouts+1>G.players[G.fleet].scouts);
    if(hit||army||Math.random()<.3)return {t:'card',k:'scout'};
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
      let n=0;G.players.forEach((q,i)=>{if(i!==p)n+=q.res[r];});
      const w=n+((g[r]||0)>P.res[r]?1.5:0);
      if(n>0&&w>bn){bn=w;br=r;}
    });
    if(br&&bn>=3)return {t:'card',k:'mono',r:br};
  }
  if(has('routes')&&pcsLeft(p,'route')>=2&&bRoad(p,true))return {t:'card',k:'routes'};
  if(has('skip')){
    let b=-1,bs=-1;
    G.players.forEach((q,i)=>{if(i===p||q.out||q.skip)return;const s=score(i,false);if(s>bs){bs=s;b=i;}});
    if(b>=0&&bs>=score(p,false))return {t:'card',k:'skip',who:b};
  }
  return null;
}

/* ===== 4. ОБМЕНЫ ===== */
/* отвечаем на чужое предложение: берём, если оно приближает к цели, и не помогаем тому, кто вот-вот победит */
function bAnswer(i){
  const o=G.offer,P=G.players[i];
  if(!can(P,o.get)||score(G.cur,false)>=(G.goal||10)-2)return false;
  const g=bGoal(i),sim={res:Object.assign({},P.res)};
  R.forEach(r=>{sim.res[r]+=(o.give[r]||0)-(o.get[r]||0);});
  const before=bMiss(P,g),after=bMiss(sim,g);
  return after<before||(after===before&&sumR(o.give)>sumR(o.get));
}
/* своё предложение: не хватает одной карты, а лишнее есть (раз за ход) */
function bOffer(p){
  if(BOT.offTurn[p]===G.id+'|'+G.turns)return null;
  const P=G.players[p],g=bGoal(p);
  if(bMiss(P,g)!==1)return null;
  const x=R.filter(r=>P.res[r]<(g[r]||0))[0];
  if(!G.players.some((q,i)=>i!==p&&!q.out&&q.res[x]>0))return null;
  let y='',ys=0;
  R.forEach(r=>{const s=P.res[r]-(g[r]||0);if(r!==x&&s>ys){ys=s;y=r;}});
  if(!y)return null;
  BOT.offTurn[p]=G.id+'|'+G.turns;BOT.offAt=Date.now();
  const give={},get={};give[y]=ys>=3?2:1;get[x]=1;
  return {t:'offer',give:give,get:get};
}
/* обмен с банком — только если после него цель действительно становится по карману */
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

/* ===== 5. ГОНЦЫ, ВОИНЫ, МОЛНИЯ ===== */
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
/* воин идёт к ближайшей ценной постройке: полисы и дома лидера — в первую очередь */
function bWar(p){
  const U=G.un,P=G.players[p];
  if(!U||!(G.add||{}).war||!can(P,COST.war))return null;
  const my=score(p,false),goal=G.goal||10;
  const path=bUnitPath(p,'w',v=>{
    const o=G.vo[v];if(o<0||o===p)return 0;
    const so=score(o,false);return G.vl[v]+(so>=my?1:0)+(so>=goal-2?3:0);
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
    if(foe>=0||v<0||i===p)return;
    if(B.verts[v].es.some(e=>G.vo[other(e,v)]===p)){foe=i;fv=v;}
  });
  if(foe<0)return null;
  if(myTemples(p).length&&boltsLeft(p)>0&&can(P,COST.bolt))return {t:'boltu',k:'w',who:foe};
  if(!(G.add||{}).war||!can(P,COST.war))return null;
  const cur=U.w[p];
  if(cur<0)return unMoves(p,'w').indexOf(fv)>=0?{t:'unit',k:'w',v:fv}:null;
  if(B.verts[cur].es.some(e=>other(e,cur)===fv))return {t:'unit',k:'w',v:fv};
  return typeof unDrop==='function'?{t:'unitx',k:'w'}:null;     /* свой воин далеко — распускаем, чтобы выслать нового прямо к врагу */
}
/* гонец — когда дорогами до хорошего места не дотянуться, а пшеница и овцы есть */
function bRun(p){
  const U=G.un,P=G.players[p];
  if(!U||!(G.add||{}).run||pcsLeft(p,'post')<=0||!can(P,COST.run))return null;
  const cur=U.r[p];
  if(cur>=0&&vFree(cur))return null;                 /* уже стоит на месте стройки — ждёт ресурсов */
  if(bSpot(p)>=0)return null;
  const pr=bProd(p),path=bUnitPath(p,'r',v=>vFree(v)?Math.max(0,bVal(v,pr)-3):0,3);
  if(!path)return null;
  if(cur<0&&(path.d>2||P.res.w<path.d||P.res.s<path.d||(P.res.b>=1&&P.res.t>=1&&bPlan(p))))return null;
  return {t:'unit',k:'r',v:path.v};
}
/* молния: по воину у своих стен или по самой длинной дороге лидера */
function bBolt(p){
  const P=G.players[p];
  if(!myTemples(p).length||boltsLeft(p)<=0||!can(P,COST.bolt)||P.res.s<3)return null;
  const U=G.un;
  if(U)for(let i=0;i<U.w.length;i++){
    const v=U.w[i];if(v<0||i===p)continue;
    const near=B.verts[v].es.some(e1=>{const a=other(e1,v);return G.vo[a]===p||B.verts[a].es.some(e2=>G.vo[other(e2,a)]===p);});
    if(near||G.vo[v]===p)return {t:'boltu',k:'w',who:i};
  }
  const h=G.longest;
  if(h>=0&&h!==p&&score(h,false)>=score(p,false)){
    let be=-1,bl=longestOf(h);
    G.eo.forEach((o,e)=>{if(o!==h)return;G.eo[e]=-1;const l=longestOf(h);G.eo[e]=h;if(l<bl){bl=l;be=e;}});
    if(be>=0&&(bl<5||bl<=(P.len||0)))return {t:'bolt',e:be};
  }
  return null;
}

/* ===== 6. ГЛАВНЫЙ ЦИКЛ ===== */
/* один шаг в свой ход: что выгоднее всего прямо сейчас */
function bMain(p){
  const P=G.players[p];let a;
  if(G.free>0&&(a=bRoad(p,true))&&a.t==='route'&&bDo(p,a))return;
  if((a=bDefend(p))&&bDo(p,a))return;
  if((a=bCard(p))&&bDo(p,a))return;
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
  dispatch(p,{t:'end'});
}
/* иногда боты кидаются какашками — в человека или друг в друга */
function botFun(now){
  if(typeof funStep!=='function')return;
  if(!BOT.funAt){BOT.funAt=now+30000+Math.random()*60000;return;}
  if(now<BOT.funAt)return;
  BOT.funAt=now+45000+Math.random()*75000;
  const bs=[];G.players.forEach((q,i)=>{if(isBot(i)&&!q.out)bs.push(i);});if(!bs.length)return;
  const b=pick(bs),vs=[];
  G.vo.forEach((o,v)=>{if(o>=0&&o!==b)vs.push(v);});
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
    const wait=G.players.some((q,i)=>i!==own&&!isBot(i)&&!q.out&&o.yes.indexOf(i)<0&&o.no.indexOf(i)<0);
    if(wait&&now-BOT.offAt<6000)return;                           /* человеку — 6 секунд на ответ */
    if(o.yes.length){
      const who=o.yes.slice().sort((a,b)=>score(a,false)-score(b,false))[0];
      dispatch(own,{t:'confirm',who:who});
    }else dispatch(own,{t:'cancel'});
    return;
  }
  const p=G.cur;
  if(!isBot(p)||G.players[p].out)return;
  if(ph==='setup')dispatch(p,bSetup(p));
  else if(ph==='perk')dispatch(p,{t:'perk',k:bPerk(p)});
  else if(ph==='wpick')dispatch(p,{t:'wroll',s:bWeak(p)});
  else if(ph==='rob')dispatch(p,{t:'rob',h:bRob(p)});
  else if(ph==='steal')dispatch(p,{t:'steal',who:G.victims.slice().sort((a,b)=>tot(G.players[b])-tot(G.players[a]))[0]});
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
render();
/* ===== 7. ПОСЛЕДНИЕ ИГРЫ: доигранные партии пишутся в общую базу, в меню видно 20 последних ===== */
function histPost(){
  const base=dbBase();if(!base)return;
  const rec={t:Date.now(),map:MAPS[G.map]?MAPS[G.map].n:'',mode:net.mode,goal:G.goal||10,turns:G.turns||0,w:G.winner,
    ps:G.players.map((p,i)=>({n:p.name,c:p.c,s:score(i,true),b:isBot(i)?1:0,o:p.out?1:0}))};
  fetch(base+'/rooms/hist.json',{method:'POST',body:JSON.stringify(rec)}).catch(()=>{});
}
/* запись делает тот, кто ведёт партию (хозяин комнаты или одиночный игрок), один раз */
const syncH=sync;
sync=function(){
  if(G&&G.phase==='over'&&!G.hs&&net.mode!=='join'){G.hs=1;try{histPost();}catch(e){}}
  syncH();
};
const HS={load:false,err:'',list:[]};
function histOpen(){
  ui.menu='hist';HS.load=true;HS.err='';render();
  const base=dbBase();
  if(!base){HS.load=false;HS.err='Не указан адрес базы';render();return;}
  fetch(base+'/rooms/hist.json?orderBy=%22%24key%22&limitToLast=20',{cache:'no-store'})
    .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
    .then(d=>{
      HS.list=d?Object.keys(d).sort().reverse().map(k=>d[k]).filter(x=>x&&x.ps):[];
      HS.load=false;if(ui.menu==='hist')render();
    })
    .catch(()=>{HS.load=false;HS.err='Не удалось загрузить — проверь интернет';if(ui.menu==='hist')render();});
}
function histHTML(){
  const MODE={host:'онлайн',bot:'с ботами',local:'один телефон'};
  let h='<div class="menu"><div class="mea"></div><h1>Последние игры</h1>';
  if(HS.load)h+='<p class="sub">Загружаю…</p>';
  else if(HS.err)h+='<p class="sub">'+esc(HS.err)+'</p>';
  else if(!HS.list.length)h+='<p class="sub">Пока никто не доиграл ни одной партии.</p>';
  else h+='<div class="hgl">'+HS.list.map(g=>{
    const ps=(g.ps||[]).slice().sort((a,b)=>(+b.s||0)-(+a.s||0)),w=g.ps[g.w],d=new Date(+g.t||0);
    const when=d.toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
    return '<div class="hg"><div class="hgh"><b>🏆 '+esc(w?w.n:'—')+'</b><span>'+esc(when)+'</span></div>'
      +'<div class="hgm">'+esc(g.map||'')+' · '+(MODE[g.mode]||'')+' · до '+(+g.goal||10)+' · ходов '+(+g.turns||0)+'</div>'
      +'<div class="hgp">'+ps.map(p=>'<span><i class="dot" style="background:'+(PC[+p.c]||'#888')+'"></i>'+esc(p.n)+(p.b?' 🤖':'')+' — <b>'+(+p.s||0)+'</b>'+(p.o?' (выбыл)':'')+'</span>').join('')+'</div></div>';
  }).join('')+'</div>';
  return h+btn('Обновить','histOpen()',!HS.load)+btn('← Назад',"setMenu('main')",1)+'</div>';
}
const menuHTMLH=menuHTML;
menuHTML=function(){
  if(ui.menu==='hist')return histHTML();
  const h=menuHTMLH();
  return ui.menu==='main'?h.replace('<div class="ver">',btn('Последние игры','histOpen()',1)+'<div class="ver">'):h;
};
render();