'use strict';
/* =====================================================================
   ОБНОВЛЕНИЕ 0.22. Подключается САМЫМ ПОСЛЕДНИМ, после menu.js.
   1 общее · 2 сброс с минусами · 3 прикол «Перестановка» · 4 башни
   5 несколько воинов · 6 модельки и анимации · 7 интерфейс · 8 боты
   9 журнал обновлений
   ===================================================================== */

/* ===== 1. ОБЩЕЕ ===== */
const VERN='0.23';
const WMAX=3;                                   /* сколько воинов может быть у одного игрока */
ADDONS.push({k:'tow',n:'Башни',d:'башня защищает постройку от воина (включает и «Воинов»)'});
ADDONS.forEach(a=>{if(a.k==='war')a.d='до '+WMAX+' воинов у игрока: ходят по чужим дорогам и разрушают постройки';});
COST.tower={b:2,r:2};COST.wnew=COST.war;COST.wgo=COST.war;COST.wdrop={};
MODE_ASK.tower='над какой постройкой возвести башню?';
MODE_ASK.wnew='куда выйдет новый воин?';
MODE_ASK.wgo='выбери воина, потом угол. Шаг — 2 пшеницы и 2 овцы';
MODE_ASK.wdrop='какого воина распустить?';

/* башни без воинов бессмысленны, поэтому включаются вместе */
const togAdd22=togAdd;
togAdd=function(k){
  const A=SET.add,on=!A[k];
  if(k==='tow'&&on)A.war=1;
  if(k==='war'&&!on)A.tow=0;
  togAdd22(k);
};
const adNew22=adNew;
adNew=function(){
  if(G.add.tow)G.add.war=1;
  adNew22();
  if(G.un){G.un.ws=[];G.un.wid=0;}              /* ws — все воины: {id, p — чей, v — угол, sh — есть ли щит} */
  if(G.add.tow)G.tw={};                         /* tw — башни: угол → хозяин */
};
const wsL=()=>{const U=G&&G.un;if(!U)return [];if(!U.ws)U.ws=[];return U.ws;};
const wById=id=>wsL().find(w=>w.id===id)||null;
const wMine=p=>wsL().filter(w=>w.p===p);
const wKill=w=>{G.un.ws=wsL().filter(x=>x!==w);};
const wK=w=>w.sh?'w':'w0';
const hasTw=v=>!!G.tw&&G.tw[v]!==undefined;

/* ===== 2. СБРОС НА СЕМЁРКЕ: под каждым ресурсом минус ===== */
function discBack(r){
  if(!G||G.phase!=='discard'||!ui.disc)return;
  if(ui.disc[r]>0)ui.disc[r]--;
  render();
}
const handHTML22=handHTML;
handHTML=function(m,P,needMe,my,disc){
  if(!needMe||!ui.disc||G.phase==='over')return handHTML22(m,P,needMe,my,disc);
  const sel=sumR(ui.disc),full=sel>=G.need[m];
  return '<div class="hand dsc">'+R.map(r=>{
    const sn=ui.disc[r],left=P.res[r]-sn;
    return '<div class="dcol"><div id="rc-'+r+'" class="rc'+(P.res[r]?'':' zero')+(left>0&&!full?' pickme':'')+(sn?' upp':'')+'" onclick="discTap(\''+r+'\')" style="--bc:'+TC[r]+';--fc:'+TF[r]+'">'
      +ri(r)+'<b>'+left+'</b>'+(sn?'<span class="seln">−'+sn+'</span>':'')+'</div>'
      +btn('−',"discBack('"+r+"')",sn>0,'dmin')+'</div>';
  }).join('')+'</div>'+btn('Сбросить<br>'+sel+' из '+G.need[m],'discGo()',sel===G.need[m],'prim');
};

/* ===== 3. ПРИКОЛ «ПЕРЕСТАНОВКА» (вместо «Торгаша») ===== */
delete PERK.trade;
PERK.swap={n:'Перестановка',e:'🔄',d:'в начале первого хода можешь перенести одну свою деревню вместе с дорогой. Ресурсы остаются прежними'};
const T_MOVE=20;
const mvOwn=(v,p)=>G.vo[v]===p&&G.vl[v]===1&&!isT(v);
const mvEdge=e=>G.eo[e]<0&&eLand(e);
const mvSpot=(v,p)=>vFree(v)&&!wsL().some(w=>w.v===v&&w.p!==p)&&B.verts[v].es.some(mvEdge);
const rollDice22=rollDice;
rollDice=function(force){
  const p=G.cur,P=G.players[p];
  if(!force&&P&&!P.out&&P.pk==='swap'&&!P.mvd){
    P.mvd=1;
    if(G.vo.some((o,v)=>mvOwn(v,p))){
      G.phase='move';G.mv={s:'pick',v:-1};      /* s: pick — что убрать, post — куда деревню, route — куда дорогу */
      log(P.name+' может переставить деревню',p,1);
      return;
    }
  }
  rollDice22(force);
};
function mvEnd(){G.phase='roll';G.mv=null;if(!PRED)rollDice();}
function mvStep(p,a){
  const P=G.players[p],M=G.mv,v=a.v;
  if(!P||P.out||!M||p!==G.cur||G.phase!=='move')return;
  if(a.t==='mvx'){
    if(M.s!=='pick')return;
    log(P.name+' оставляет деревни на местах',p);mvEnd();return;
  }
  if(a.t==='mvr'){
    const e=a.e;
    if(M.s!=='route'||!B.edges[e]||!mvEdge(e)||B.verts[M.v].es.indexOf(e)<0)return;
    G.eo[e]=p;log(P.name+' прокладывает дорогу от новой деревни',p);mvEnd();return;
  }
  if(!B.verts[v])return;
  if(M.s==='pick'){
    if(!mvOwn(v,p))return;
    G.vo[v]=-1;G.vl[v]=0;
    B.verts[v].es.forEach(e=>{if(G.eo[e]===p)G.eo[e]=-1;});
    M.s='post';log(P.name+' снимает деревню с места',p);
  }else if(M.s==='post'){
    if(!mvSpot(v,p))return;
    G.vo[v]=p;G.vl[v]=1;M.v=v;M.s='route';
    log(P.name+' ставит деревню на новое место',p);
    if(G.un)unSettle();
  }
}
/* время вышло: деревню не выбрал — ничего не меняем, иначе доставляем сами */
function mvAuto(p){
  const M=G.mv;
  if(M.s==='pick')step(p,{t:'mvx'});
  else if(M.s==='post'){
    let b=-1,bs=-1;
    B.verts.forEach((V,v)=>{if(!mvSpot(v,p))return;const s=V.hs.reduce((x,h)=>x+pipOf(G.hn[h]),0)+Math.random();if(s>bs){bs=s;b=v;}});
    if(b>=0)step(p,{t:'mv',v:b});
  }else step(p,{t:'mvr',e:pick(B.verts[M.v].es.filter(mvEdge))});
}
const clock22=clock;
clock=function(){
  if(G.phase!=='move'){clock22();return;}
  const k='m'+G.turns+G.mv.s;
  if(k===G.dk)return;
  G.dk=k;G.dl=(!G.tt||PRED)?0:Date.now()+T_MOVE*1000;
};
const onTimeout22=onTimeout;
onTimeout=function(){
  if(G&&G.phase==='move'){mvAuto(G.cur);settle();sync();return;}
  onTimeout22();
};
function tapMv(v){act({t:'mv',v:v});}
function tapMvr(e){act({t:'mvr',e:e});}
function mvSkip(){act({t:'mvx'});}

/* ===== 4. БАШНИ ===== */
function twStep(p,a){
  const P=G.players[p],v=a.v;
  if(!P||P.out||!G.tw||p!==G.cur||G.phase!=='main'||!B.verts[v]||G.vo[v]!==p||hasTw(v)||!can(P,COST.tower))return;
  pay(P,COST.tower);G.tw[v]=p;
  if(G.un)unFx({t:'twup',v:v,p:p});
  log(P.name+' возводит башню над '+(isT(v)?'храмом':G.vl[v]===2?'полисом':'деревней'),p);
}
/* башня исчезает вместе с постройкой; под водой — ждёт отлива */
function twFix(){
  if(!G.tw)return;
  const fs=evFs();
  Object.keys(G.tw).forEach(v=>{
    const o=G.tw[v];
    if(G.vo[v]===o||(fs&&fs.v[v]&&fs.v[v][0]===o))return;
    delete G.tw[v];
  });
}
const settle22=settle;
settle=function(){twFix();settle22();};
function tapTw(v){ui.mode=null;act({t:'tower',v:v});}
/* полупрозрачный щит с зубцами: постройка видна сквозь него */
function towerSVG(c){
  const d='M-22 -30 h9 v6 h8 v-6 h10 v6 h8 v-6 h9 V2 Q22 16 0 24 Q-22 16 -22 2 Z';
  return '<path d="'+d+'" fill="#dfe6ec" fill-opacity=".34" stroke="#0b1d2d" stroke-width="5" stroke-linejoin="round"/>'
    +'<path d="M-20 -15 H20 M-20 -5 H20 M-20 5 H20 M-10 -24 V-15 M8 -24 V-15 M-2 -15 V-5 M14 -15 V-5 M-13 -5 V5 M6 -5 V5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>'
    +'<path d="'+d+'" fill="'+c+'" fill-opacity=".14" stroke="'+c+'" stroke-width="2.8" stroke-linejoin="round"/>';
}
const bldHTML22=bldHTML;
bldHTML=function(){
  let h=bldHTML22();
  if(G.tw)Object.keys(G.tw).forEach(v=>{
    const o=G.vo[v],V=B.verts[v];if(o<0)return;
    h+='<g transform="translate('+V.x+','+V.y+')">'+towerSVG(pcl(o))+'</g>';
  });
  return h;
};

/* ===== 5. НЕСКОЛЬКО ВОИНОВ ===== */
/* id — какой воин идёт; без id — выход нового */
unMoves=function(p,k,id){
  const U=G.un,W=wsL(),out=[],seen={},w=k==='w'&&id?wById(id):null;
  if(k==='w'&&id&&!w)return out;
  const cur=k==='w'?(w?w.v:-1):U.r[p];
  const from=cur>=0?[cur]:G.vo.map((o,v)=>o===p?v:-1).filter(v=>v>=0);
  from.forEach(o=>{B.verts[o].es.forEach(ei=>{
    const t=other(ei,o);if(seen[t])return;
    if(k==='r'){
      if(G.eo[ei]>=0&&G.eo[ei]!==p)return;
      if(G.vo[t]>=0)return;
      if(W.some(x=>x.v===t&&x.p!==p))return;
    }else{
      if(W.some(x=>x.v===t&&x.p===p))return;       /* двое своих на одном углу не стоят */
      if(cur<0&&G.vo[t]===p)return;
    }
    seen[t]=1;out.push(t);
  });});
  return out;
};
const unStep22=unStep;
unStep=function(p,a){
  if(a.k!=='w'){unStep22(p,a);return;}
  const U=G.un,P=G.players[p],v=a.v,id=+a.id||0;
  if(!U||!(G.add||{}).war||p!==G.cur||G.phase!=='main'||!B.verts[v]||!can(P,COST.war))return;
  let w=id?wById(id):null;
  if(id&&(!w||w.p!==p))return;
  if(!id&&wMine(p).length>=WMAX)return;
  if(unMoves(p,'w',id).indexOf(v)<0)return;
  const from=w?w.v:B.verts[v].es.map(ei=>other(ei,v)).filter(o=>G.vo[o]===p)[0];
  const ei=B.verts[v].es.filter(e=>other(e,v)===from)[0],swim=!eLand(ei);
  pay(P,COST.war);
  if(!w){
    U.wid=(U.wid||0)+1;w={id:U.wid,p:p,v:from,sh:1};wsL().push(w);
    log(P.name+' отправляет воина в поход',p);
  }
  if(swim)log('Воин игрока '+P.name+' переплывает '+(B.edges[ei].hs.every(h=>G.hr[h]==='L')?'озеро':'океан'),p);
  const foe=wsL().find(x=>x.v===v&&x.p!==p),o=G.vo[v];

  /* встреча с чужим воином: гибнут оба */
  if(foe){
    wKill(foe);wKill(w);
    unFx({t:'fight',v:v,a:from,p:p,k:wK(w),q:[foe.p],qk:[wK(foe)]});
    log('Воины сошлись в бою и пали: '+P.name+' и '+G.players[foe.p].name,p,1);
    return;
  }
  /* башня: со щитом — отступает, без щита — гибнет. Башня рушится в обоих случаях */
  if(o>=0&&o!==p&&hasTw(v)){
    const O=G.players[o];
    delete G.tw[v];unFx({t:'tower',v:v,p:o});
    if(w.sh){
      w.sh=0;w.v=from;
      unFx({t:'rep',id:w.id,p:p,a:from,v:v});
      log('Воин игрока '+P.name+' ломает башню игрока '+O.name+', теряет щит и отступает',p,1);
    }else{
      wKill(w);
      unFx({t:'fight',v:v,a:from,p:p,k:'w0',q:[],qk:[]});
      log('Воин игрока '+P.name+' без щита ломает башню игрока '+O.name+' и погибает',p,1);
    }
    return;
  }
  w.v=v;
  unFx({t:'mv',k:'w',id:w.id,p:p,a:from,b:v,s:swim?1:0});
  U.r.forEach((x,i)=>{
    if(x!==v||i===p)return;
    U.r[i]=-1;unFx({t:'die',k:'r',p:i,v:v});
    log('Воин игрока '+P.name+' зарубил гонца игрока '+G.players[i].name,p);
  });
  if(o<0)return;
  if(o===p)return;
  /* разрушение постройки */
  const O=G.players[o],lv=G.vl[v],tm=isT(v);
  G.vo[v]=-1;G.vl[v]=0;if(G.tm)delete G.tm[v];
  let rd=0;B.verts[v].es.forEach(e=>{if(G.eo[e]===o){G.eo[e]=-1;rd++;}});
  unFx({t:'raze',v:v,c:O.c,l:lv,tm:tm?1:0});
  let x=null;
  if(!PRED){const r=takeRandom(O);if(r){P.res[r]++;ST(p,'stole');ST(o,'robbed');x={a:p,b:o,r:r};}}
  log('Воин игрока '+P.name+' разрушает '+(tm?'храм':lv===2?'полис':'деревню')+' игрока '+O.name+(rd?' вместе с дорогами ('+rd+')':'')+(x?' и крадёт карту':''),p,1,x);
  if(!PRED&&!unHasHome(o)){
    const n0=G.logN;dropPlayer(o,'war');
    G.log.forEach(l=>{if(l.n>n0)l.t=l.t.replace(' вышел из игры',' разгромлен воинами');});
  }
};
/* роспуск выбранного воина: взамен одна овца или пшеница */
const unDrop22=unDrop;
unDrop=function(p,a){
  if(a.k!=='w'){unDrop22(p,a);return;}
  const w=wById(+a.id),P=G.players[p];
  if(!w||w.p!==p||p!==G.cur||G.phase!=='main')return;
  wKill(w);unFx({t:'die',k:wK(w),p:p,v:w.v,soft:1});
  let r='';
  if(!PRED){
    const pool=['w','s'].filter(z=>bankLeft(z)>0);
    if(pool.length){r=pick(pool);P.res[r]++;}
  }
  log(P.name+' распускает воина'+(r?' и получает §'+r+'×1':''),p);
};
const unBolt22=unBolt;
unBolt=function(p,a){
  if(a.k!=='w'){unBolt22(p,a);return;}
  const w=wById(+a.id),P=G.players[p];
  if(!w||w.p===p||p!==G.cur||G.phase!=='main'||boltsLeft(p)<=0||!can(P,COST.bolt))return;
  pay(P,COST.bolt);wKill(w);
  G.bolts={t:G.turns||0,n:boltsUsed()+1};ST(p,'bolts');
  unFx({t:'bolt',k:wK(w),p:w.p,v:w.v});
  log(P.name+' приносит в жертву §s×2, молния испепеляет воина игрока '+G.players[w.p].name,p,1);
};
const vOk22=vOk;
vOk=function(v,p){return !wsL().some(w=>w.v===v&&w.p!==p)&&vOk22(v,p);};
const pcsLeft22=pcsLeft;
pcsLeft=function(p,k){
  if(k==='tower'){let n=0;if(G.tw)G.vo.forEach((o,v)=>{if(o===p&&!hasTw(v))n++;});return n;}
  if(k==='wnew')return WMAX-wMine(p).length;
  if(k==='wgo'||k==='wdrop')return wMine(p).length;
  return pcsLeft22(p,k);
};
const dropPlayer22=dropPlayer;
dropPlayer=function(i,why){
  const P=G.players[i];
  if(G.un&&P&&!P.out&&G.phase!=='over')G.un.ws=wsL().filter(w=>w.p!==i);
  dropPlayer22(i,why);
};
const step22=step;
step=function(p,a){
  const t=a.t;
  if(t==='tower'){twStep(p,a);return;}
  if(t==='mv'||t==='mvr'||t==='mvx'){mvStep(p,a);return;}
  step22(p,a);
};
function tapWs(id){ui.wsel=id;render();}
function tapWm(id,v){
  if(!id){ui.mode='wgo';ui.wsel=0;}
  act({t:'unit',k:'w',id:id,v:v});
}
function tapWd(id){
  if(!confirm('Распустить этого воина? Взамен получишь 1 случайный ресурс: овцу или пшеницу.'))return;
  ui.mode=null;act({t:'unitx',k:'w',id:id});
}
function tapZW(id){ui.mode=null;act({t:'boltu',k:'w',id:id});}

/* ===== 6. МОДЕЛЬКИ И АНИМАЦИИ ===== */
/* k: r — гонец, w — воин со щитом, w0 — воин без щита */
unSVG=function(k,c,swim){
  const ink='#0b1d2d',o='stroke="'+ink+'" stroke-width="1.6" stroke-linejoin="round"',skin='#e8c39e',br='#dba43c';
  const ln=(d,col,w)=>'<path d="'+d+'" fill="none" stroke="'+ink+'" stroke-width="'+(w+2.2)+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const base=swim?'':'<ellipse cy="5" rx="15" ry="5.4" fill="'+ink+'"/><ellipse cy="5" rx="13" ry="4" fill="'+c+'" stroke="#fff" stroke-width="1.5"/>';
  const bot=swim?-6:5;
  let s='';
  if(k==='r'){
    s+=ln('M11 '+bot+' V-47','#8a5a2c',2);
    s+='<path d="M11 -49 L30 -43 L11 -36 Z" fill="'+c+'" '+o+'/>';
    if(!swim)s+=ln('M-1 -9 L-7 -3 L-10 3',skin,3.4)+ln('M2 -9 L6 -4 L5 4',skin,3.4);
    s+='<path d="M-6.4 -24 Q0 -27 6.4 -24 L9 -6 H-8.4 Z" fill="#fbf3df" '+o+'/>'
      +'<path d="M-5.6 -22.6 L7.4 -9.6" stroke="'+c+'" stroke-width="3.6"/>'
      +'<rect x="-13" y="-15" width="9" height="8" rx="1.8" fill="#9a6433" '+o+'/><path d="M-13 -12 H-4" stroke="'+ink+'" stroke-width="1"/>'
      +ln('M6 -22 L11 -16',skin,3.2)
      +'<circle cy="-30" r="5.6" fill="'+skin+'" '+o+'/><circle cx="2.2" cy="-29.6" r=".9" fill="'+ink+'"/>'
      +'<path d="M-6 -33 Q-5 -40 0 -40 Q5 -40 6 -33 Z" fill="#c98f40" '+o+'/><ellipse cy="-33" rx="9.6" ry="2.5" fill="#c98f40" '+o+'/>'
      +'<path d="M-5 -36 Q-13 -43 -14 -35 Q-10 -33 -6 -34 Z" fill="#fff" stroke="'+ink+'" stroke-width="1.2" stroke-linejoin="round"/>';
  }else{
    s+='<path d="M-6 -26 Q-15 -14 -12 '+(swim?-5:1)+' H8 L7 -26 Z" fill="'+c+'" '+o+'/><path d="M-6 -26 Q-15 -14 -12 '+(swim?-5:1)+' H8 L7 -26 Z" fill="#000" opacity=".28"/>';
    if(!swim)s+=ln('M-3.4 -7 L-4.6 3',skin,3.6)+ln('M3.6 -7 L4.8 3',skin,3.6)
      +'<path d="M-4.1 -1.8 L-4.6 3 M4.3 -1.8 L4.8 3" stroke="'+br+'" stroke-width="3.8" stroke-linecap="round"/>';
    s+='<path d="M-7 -13.5 H7 L9 -5 H-9 Z" fill="'+c+'" '+o+'/><path d="M-4 -12.5 L-4.8 -5.6 M0 -12.5 V-5.6 M4 -12.5 L4.8 -5.6" stroke="'+ink+'" stroke-opacity=".5" stroke-width="1"/>'
      +'<path d="M-7.8 -26 Q0 -29 7.8 -26 L6.8 -12.5 H-6.8 Z" fill="'+br+'" '+o+'/>'
      +'<path d="M-5 -21 Q-2.4 -18.4 0 -21 Q2.4 -18.4 5 -21 M0 -21 V-14" fill="none" stroke="#7a5310" stroke-width="1.1"/>'
      +'<path d="M-9 -36 Q-9 -49 2 -49 Q13 -48 11 -34 Q7 -42 0 -41 Q-5 -41 -9 -36 Z" fill="'+c+'" '+o+'/>'
      +'<circle cy="-31.5" r="5.4" fill="'+skin+'"/>'
      +'<path d="M-6.8 -28 Q-7.6 -40.4 0 -40.4 Q7.6 -40.4 6.8 -28 L4 -25.6 L2.4 -31.6 H-2.4 L-4 -25.6 Z" fill="'+br+'" '+o+'/>'
      +'<path d="M-4.6 -32.6 H-1.2 M1.2 -32.6 H4.6" stroke="'+ink+'" stroke-width="1.9" stroke-linecap="round"/>'
      +ln('M14 '+bot+' V-46','#8a5a2c',2.2)
      +'<path d="M14 -58 L10 -47 L14 -43.6 L18 -47 Z" fill="#f2f6f9" '+o+'/>'
      +ln('M7 -23.5 L14 -17',skin,3.6);
    if(k==='w0')s+=ln('M-7 -23.5 L-14 -17 L-16 -9',skin,3.6);
    else s+='<g transform="translate(-9,-15)">'+shieldSVG(c)+'</g>';
  }
  const g='<g transform="scale(.9)">';
  if(swim)return g+'<g transform="translate(0,9)">'+s+'</g><ellipse cy="5" rx="17" ry="5" fill="#3f9dba" stroke="#e9fbff" stroke-width="1.5"/><path d="M-11 5 q2.7 -2.6 5.5 0 t5.5 0 t5.5 0 t5.5 0" fill="none" stroke="#e9fbff" stroke-width="1.2"/></g>';
  return g+base+s+'</g>';
};
function shieldSVG(c){
  return '<circle r="12" fill="#f2c14e" stroke="#0b1d2d" stroke-width="1.8"/><circle r="9.4" fill="'+c+'" stroke="#0b1d2d" stroke-width="1"/>'
    +'<path d="M-4.6 5.4 L0 -6 L4.6 5.4" fill="none" stroke="#0b1d2d" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-4.6 5.4 L0 -6 L4.6 5.4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
}
const unIc22=k=>'<svg class="uic" viewBox="-20 -54 48 64">'+unSVG(k,'#f2c14e')+'</svg>';
/* где рисовать: k='r' — i номер игрока, k='w' — i номер воина */
unPos=function(k,i){
  const U=G.un,w=k==='w'?wById(i):null,v=k==='w'?w.v:U.r[i],V=B.verts[v],a=[];
  U.r.forEach((x,j)=>{if(x===v)a.push('r'+j);});
  wsL().forEach(x=>{if(x.v===v)a.push('w'+x.id);});
  const j=a.indexOf(k+i);
  return [f1(V.x+(j-(a.length-1)/2)*22),f1(V.y-(G.vo[v]>=0?17:0))];
};
unHTML=function(m){
  const U=G.un;let h='';
  const one=(k,i,art,p,v)=>{
    const q=unPos(k,i);
    h+='<g transform="translate('+q[0]+','+q[1]+')"><g class="uw" id="un'+k+i+'"><g transform="scale(1.1)">'+unSVG(art,pcl(p),!vLand(v))+'</g></g></g>';
  };
  if(U){
    U.r.forEach((v,i)=>{if(v>=0)one('r',i,'r',i,v);});
    wsL().forEach(w=>one('w',w.id,wK(w),w.p,w.v));
  }
  if(G.pk&&G.phase==='rob'&&G.cur===m)B.hexes.forEach((hx,i)=>{if(isLand(i)&&dogHex(i,m))h+='<text x="'+hx.cx+'" y="'+f1(hx.cy+8)+'" class="dogm">🐕</text>';});
  return h;
};
const unPlay22=unPlay;
unPlay=function(f){
  const V=B.verts[f.v!==undefined?f.v:f.b];if(!V)return;
  const at='<g transform="translate('+V.x+','+V.y+')">',A=B.verts[f.a];
  const go=(dx,dy)=>'<g class="uw go" style="--dx:'+f1(dx)+'px;--dy:'+f1(dy)+'px">';
  if(f.t==='mv'){
    const id=f.k==='w'?f.id:f.p,e=$('un'+f.k+id);
    if(e&&A){
      const q=unPos(f.k,id);
      e.style.setProperty('--dx',f1(A.x-q[0])+'px');e.style.setProperty('--dy',f1(A.y-q[1])+'px');
      e.classList.add(f.s?'sw':'go');
    }
    if(f.s&&A){fxAdd('<g transform="translate('+f1((A.x+V.x)/2)+','+f1((A.y+V.y)/2)+')">'+splash(0,.15,.8)+'</g>',1700);tone(240,.25,'sine',.05);tone(180,.3,'sine',.04,.2);}
    else [0,.18,.36].forEach(d=>tone(320,.05,'square',.03,d));
  }
  else if(f.t==='rep'){
    /* со щитом добегает, щит отлетает, сам возвращается уже без него */
    if(A)fxAdd(at+go(A.x-V.x,A.y-V.y)+'<g transform="scale(1.1)">'+unSVG('w',pcl(f.p))+'</g></g></g>',560);
    fxAdd(at+'<g class="shfly">'+shieldSVG(pcl(f.p))+'</g></g>',1900);
    const e=$('unw'+f.id);
    if(e&&wById(f.id)){
      const q=unPos('w',f.id);
      e.style.setProperty('--dx',f1(V.x-q[0])+'px');e.style.setProperty('--dy',f1(V.y-q[1])+'px');
      e.classList.add('back');
    }
    tone(760,.08,'square',.06,.5);tone(420,.2,'triangle',.06,.58);
  }
  else if(f.t==='tower'){
    fxAdd(at+'<g class="ucol">'+towerSVG(pcl(f.p))+'</g><circle r="9" class="udust"/><circle cx="-12" cy="3" r="7" class="udust"/><circle cx="12" cy="2" r="7" class="udust"/></g>',1900);
    tone(100,.5,'sawtooth',.1,.5);tone(62,.7,'square',.07,.6);
  }
  else if(f.t==='twup'){
    fxAdd(at+'<circle r="14" class="shock" stroke="'+pcl(f.p)+'"/></g>',1100);SFX.build();
  }
  else if(f.t==='fight'){
    const S0=A||V;let h=at;
    f.q.forEach((i,j)=>{h+='<g transform="translate(-14,0)"><g class="ufig"><g class="udie" style="animation-delay:1s"><g transform="scale(-1.1,1.1)">'+unSVG(f.qk[j],pcl(i))+'</g></g></g></g>';});
    h+='<g transform="translate(14,0)">'+go(S0.x-V.x-14,S0.y-V.y)+'<g class="ufig"><g class="udie" style="animation-delay:1s"><g transform="scale(1.1)">'+unSVG(f.k,pcl(f.p))+'</g></g></g></g></g>'
      +'<path d="M-4 -24 l-4 -8 M0 -26 v-9 M4 -24 l4 -8" class="uspk"/></g>';
    fxAdd(h,2300);
    [0,.12,.24,.36].forEach(d=>tone(700+Math.random()*500,.05,'square',.05,.5+d));tone(120,.5,'sawtooth',.07,1);
  }
  else unPlay22(f);
};

/* ===== 7. ИНТЕРФЕЙС ===== */
const adTaps22=adTaps;
adTaps=function(h,m){
  h=adTaps22(h,m);
  const md=ui.mode;
  const sp=(x,y,r,foe,js)=>'<circle cx="'+f1(x)+'" cy="'+f1(y)+'" r="'+r+'" class="spot'+(foe?' foe':'')+'" onclick="'+js+'"/>';
  if(G.phase==='move'&&G.mv){
    const M=G.mv;
    if(M.s==='route')B.verts[M.v].es.filter(mvEdge).forEach(i=>{
      const e=B.edges[i],a=B.verts[e.a],b=B.verts[e.b],xy='x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"';
      h+='<line '+xy+' class="ghost0"/><line '+xy+' class="ghost"/><line '+xy+' class="hit" onclick="tapMvr('+i+')"/>';
    });
    else B.verts.forEach((V,v)=>{
      if(M.s==='pick'?mvOwn(v,m):mvSpot(v,m))h+=sp(V.x,V.y,M.s==='pick'?25:21,0,'tapMv('+v+')');
    });
    return h;
  }
  if(G.phase!=='main')return h;
  if(md==='tower')G.vo.forEach((o,v)=>{if(o===m&&!hasTw(v))h+=sp(B.verts[v].x,B.verts[v].y,25,0,'tapTw('+v+')');});
  if(!G.un)return h;
  const mine=wMine(m),U=G.un;
  const on=(w,foe,fn)=>{const q=unPos('w',w.id);return sp(q[0],q[1]-20,21,foe,fn+'('+w.id+')');};
  const moves=id=>{
    unMoves(m,'w',id).forEach(v=>{
      const foe=(G.vo[v]>=0&&G.vo[v]!==m)||wsL().some(x=>x.v===v&&x.p!==m)||U.r.some((x,i)=>x===v&&i!==m);
      h+=sp(B.verts[v].x,B.verts[v].y,19,foe,'tapWm('+id+','+v+')');
    });
  };
  if(md==='wnew')moves(0);
  if(md==='wgo'){
    if(!mine.some(w=>w.id===ui.wsel))ui.wsel=mine.length===1?mine[0].id:0;
    mine.forEach(w=>{
      if(w.id!==ui.wsel){h+=on(w,0,'tapWs');return;}
      const q=unPos('w',w.id);h+='<circle cx="'+q[0]+'" cy="'+f1(q[1]-20)+'" r="25" class="wselr"/>';
    });
    if(ui.wsel)moves(ui.wsel);
  }
  if(md==='wdrop')mine.forEach(w=>{h+=on(w,1,'tapWd');});
  if(md==='bolt')wsL().forEach(w=>{if(w.p!==m)h+=on(w,1,'tapZW');});
  return h;
};
const askHTML22=askHTML;
askHTML=function(m,my,online,needMe,disc){
  if(G.phase!=='move'||!G.mv)return askHTML22(m,my,online,needMe,disc);
  const n=esc(G.players[G.cur].name),s=G.mv.s;
  if(!my)return '<div class="ask">'+n+' переставляет деревню</div>';
  return '<div class="ask">'+(online?'':n+': ')+(s==='pick'?'какую деревню переставить? '+btn('Не переставлять','mvSkip()',1)
    :s==='post'?'куда поставить деревню?':'проложи от неё дорогу')+'</div>';
};
adBuild=function(h,m,P,main){
  const U=G.un,A=G.add||{};let x='',g='',q='';
  const bb=(key,icon,name,note,ok,wide)=>btn('<span class="lb">'+icon+name+'</span>'+costH(COST[key],P)+'<span class="bl">'+note+'</span>',"setMode('"+key+"')",ok,'bbtn'+(wide?' wide':'')+(ui.mode===key?' sel':''));
  if(U&&A.run){
    const on=U.r[m]>=0,mv=main?unMoves(m,'r').length:0;
    g+=bb('run',unIc22('r'),'Гонец',(on?'на карте':'нет на карте')+' · цена за шаг'+(main&&!mv?' · идти некуда':''),main&&can(P,COST.run)&&mv>0,1);
    if(on)q+=btn('Отпустить гонца',"unQuit('r')",main,'gn');
  }
  if(U&&A.war){
    const W=wMine(m),c=main&&can(P,COST.war);
    g+=bb('wnew',unIc22('w'),'Новый воин','на карте '+W.length+' из '+WMAX,c&&W.length<WMAX&&unMoves(m,'w',0).length>0)
      +bb('wgo',unIc22('w'),'Ход воином',W.length?'со щитом '+W.filter(w=>w.sh).length+' из '+W.length+' · цена за шаг':'сначала вышли воина',c&&W.some(w=>unMoves(m,'w',w.id).length>0));
    if(W.length)q+=btn('Распустить воина',"setMode('wdrop')",main,'gn');
  }
  if(G.tw){
    const n=pcsLeft(m,'tower');
    g+=bb('tower','<svg class="uic" viewBox="-26 -34 52 62">'+towerSVG('#f2c14e')+'</svg>','Башня',n?'защищает постройку от воина · без башни: '+n:'все постройки уже под башнями',main&&can(P,COST.tower)&&n>0,1);
  }
  if(g)x+='<div class="bgrid" style="margin-top:6px">'+g+'</div>';
  if(q)x+='<div class="row" style="margin:6px 0 0">'+q+'</div>';
  const ok=main&&rzCount(m)>1;
  x+='<div class="row" style="margin:6px 0 0">'+btn('Снести свою постройку'+(main&&!ok?' (последнюю нельзя)':''),"setMode('raze')",ok,'gn')+'</div>';
  return h.replace(/<\/div>$/,()=>x+'</div>');
};
const adPlRows22=adPlRows;
adPlRows=function(i,m,P){
  let h=adPlRows22(i,m,P);
  const rw=(a,b)=>'<div><span>'+a+'</span><b>'+b+'</b></div>';
  if(G.un){
    const W=wMine(i);
    h=h.replace('Гонец / воин','Гонец').replace(' / нет</b>','</b>')
      +rw('Воинов',W.length+(W.length?' (со щитом '+W.filter(w=>w.sh).length+')':''));
  }
  if(G.tw)h+=rw('Башен',G.vo.filter((o,v)=>o===i&&hasTw(v)).length);
  return h;
};
const adHelpHTML22=adHelpHTML;
adHelpHTML=function(){
  const war='<h3>Дополнение «Воины»</h3><p>У игрока может быть до '+WMAX+' воинов. И выход, и каждый шаг стоят 2 пшеницы и 2 овцы. Воин ходит и по чужим дорогам, и через воду. Дошёл до чужой постройки — разрушил её вместе с примыкающими дорогами хозяина и украл случайную карту. Игрок без единой постройки выбывает.</p>'
    +'<p>Чужой гонец на том же углу погибает. Если встретились воины разных игроков, погибают оба. Двое своих воинов на одном углу стоять не могут. На углу с чужим воином строить нельзя, свой стройке не мешает. При роспуске выбираешь, какого воина отпустить, и получаешь 1 случайный ресурс: овцу или пшеницу.</p>';
  let h=adHelpHTML22().replace(/<h3>Дополнение «Воины»<\/h3><p>[\s\S]*?<\/p>/,()=>war);
    if(G.tw)h+='<h3>Дополнение «Башни»</h3><p>Башню за 2 кирпича и 2 камня можно поставить над любой своей деревней, храмом или полисом, по одной на постройку. Когда нападает воин со щитом, башня рушится, а он теряет щит и отступает туда, откуда пришёл. Воин без щита тоже ломает башню, но погибает. Постройка в обоих случаях цела. Потерянный щит не возвращается.</p>';
  return h;
};

/* ===== 8. БОТЫ ===== */
bUnitPath=function(p,k,val,maxd,id){
  const U=G.un,W=wsL(),w=k==='w'&&id?wById(id):null,cur=k==='w'?(w?w.v:-1):U.r[p],dist={},first={},q=[];let best=null;
  if(cur>=0){dist[cur]=0;q.push(cur);}
  else unMoves(p,k,0).forEach(v=>{dist[v]=1;first[v]=v;q.push(v);});
  while(q.length){
    const u=q.shift(),d=dist[u];
    if(d>0){const x=val(u);if(x>0){const s=x/d;if(!best||s>best.s)best={v:first[u],d:d,goal:u,s:s};}}
    if(d>=maxd||(k==='w'&&d>0&&G.vo[u]>=0&&G.vo[u]!==p))continue;
    B.verts[u].es.forEach(ei=>{
      const t=other(ei,u);if(dist[t]!==undefined)return;
      if(W.some(x=>x.v===t&&(x.p!==p||k==='w')))return;
      if(k==='r'&&((G.eo[ei]>=0&&G.eo[ei]!==p)||G.vo[t]>=0))return;
      dist[t]=d+1;first[t]=d===0?t:first[u];q.push(t);
    });
  }
  return best;
};
bWar=function(p){
  const P=G.players[p];
  if(!G.un||!(G.add||{}).war||!can(P,COST.war))return null;
  const goal=G.goal||10,mine=wMine(p);
  const val=sh=>v=>{
    const o=G.vo[v];if(o<0||o===p||bAlly(p,o))return 0;
    return (G.vl[v]*bHate(p,o)+(score(o,false)>=goal-2?3:0))*(hasTw(v)?(sh?.5:.2):1);
  };
  let best=null;
  mine.forEach(w=>{
    const t=bUnitPath(p,'w',val(w.sh),4,w.id);
    if(t&&(!best||t.s>best.s))best={s:t.s,a:{t:'unit',k:'w',id:w.id,v:t.v}};
  });
  if(mine.length<Math.min(2,WMAX)){
    const t=bUnitPath(p,'w',val(1),4,0),steps=Math.min(Math.floor(P.res.w/2),Math.floor(P.res.s/2));
    if(t&&t.d<=3&&steps>=Math.min(2,t.d)&&t.s>=.9&&(!best||t.s>best.s*1.5))best={s:t.s,a:{t:'unit',k:'w',id:0,v:t.v}};
  }
  return best?best.a:null;
};
bDefend=function(p){
  const P=G.players[p];if(!G.un)return null;
  const foe=wsL().find(w=>w.p!==p&&!bAlly(p,w.p)&&B.verts[w.v].es.some(e=>G.vo[other(e,w.v)]===p));
  if(!foe)return null;
  if(myTemples(p).length&&boltsLeft(p)>0&&can(P,COST.bolt))return {t:'boltu',k:'w',id:foe.id};
  if(!(G.add||{}).war||!can(P,COST.war))return null;
  const near=wMine(p).find(w=>unMoves(p,'w',w.id).indexOf(foe.v)>=0);
  if(near)return {t:'unit',k:'w',id:near.id,v:foe.v};
  return wMine(p).length<WMAX&&unMoves(p,'w',0).indexOf(foe.v)>=0?{t:'unit',k:'w',id:0,v:foe.v}:null;
};
const bBolt22=bBolt;
bBolt=function(p){
  const P=G.players[p];
  if(G.un&&myTemples(p).length&&boltsLeft(p)>0&&can(P,COST.bolt)&&P.res.s>=3){
    const w=wsL().find(x=>x.p!==p&&!bAlly(p,x.p)&&B.verts[x.v].es.some(e1=>{
      const a=other(e1,x.v);return G.vo[a]===p||B.verts[a].es.some(e2=>G.vo[other(e2,a)]===p);
    }));
    if(w)return {t:'boltu',k:'w',id:w.id};
  }
  return bBolt22(p);
};
/* башня: если рядом чужой воин или просто много камня и кирпича */
function bTower(p){
  const P=G.players[p];
  if(!G.tw||!can(P,COST.tower))return null;
  const rich=P.res.r>=5&&P.res.b>=3;let b=-1,bs=0;
  G.vo.forEach((o,v)=>{
    if(o!==p||hasTw(v))return;
    const V=B.verts[v],near=wsL().some(w=>w.p!==p&&!bAlly(p,w.p)&&Math.hypot(B.verts[w.v].x-V.x,B.verts[w.v].y-V.y)<150);
    const s=(near?3:0)+(rich?1:0);
    if(s&&s+G.vl[v]>bs){bs=s+G.vl[v];b=v;}
  });
  return b>=0?{t:'tower',v:b}:null;
}
const bMain22=bMain;
bMain=function(p){
  const a=bTower(p);
  if(a&&bDo(p,a))return;
  bMain22(p);
};
/* перестановка: худшая своя деревня против лучшего свободного угла */
function bMvInfo(p){
  const pr=bProd(p);let w=-1,ws=1e9,b=-1,bs=-1e9;
  B.verts.forEach((V,v)=>{
    if(mvOwn(v,p)){const s=bVal(v,pr);if(s<ws){ws=s;w=v;}}
    else if(mvSpot(v,p)){const s=bVal(v,pr);if(s>bs){bs=s;b=v;}}
  });
  return {w:w,b:b,gain:w>=0&&b>=0?bs-ws:-1};
}
function bMove(p){
  const M=G.mv,I=bMvInfo(p);
  if(M.s==='pick')return I.gain>1?{t:'mv',v:I.w}:{t:'mvx'};
  if(M.s==='post')return {t:'mv',v:I.b};
  const pr=bProd(p);let be=-1,bs=-1e9;
  B.verts[M.v].es.filter(mvEdge).forEach(e=>{
    const t=other(e,M.v);let s=Math.random()*.3;
    B.verts[t].es.forEach(e2=>{const u=other(e2,t);if(u!==M.v&&vFree(u))s=Math.max(s,bVal(u,pr));});
    if(s>bs){bs=s;be=e;}
  });
  return {t:'mvr',e:be};
}
const bPerk22=bPerk;
bPerk=function(p){
  if(bMvInfo(p).gain>2.5)return 'swap';
  const k=bPerk22(p);return PERK[k]?k:pick(['cheat','double','dog']);
};
const botAct22=botAct;
botAct=function(){
  if(G.phase==='move'){if(isBot(G.cur))dispatch(G.cur,bMove(G.cur));return;}
  botAct22();
};

/* ===== 9. ЖУРНАЛ ОБНОВЛЕНИЙ: новую версию добавляй первой в список ===== */
const NEWS=[
  {v:'0.22',d:'28.12.2026',g:[
    {t:'🏰 Новое дополнение «Башни»',l:[
      'Башня стоит 2 кирпича и 2 камня и ставится над любой своей постройкой.',
      'Воин со щитом ломает башню, но теряет щит и отступает.',
      'Воин без щита ломает башню и погибает.']},
    {t:'⚔️ Воины и гонцы',l:[
      'У игрока теперь может быть до '+WMAX+' воинов сразу.',
      'При роспуске выбираешь, какого воина отпустить, и получаешь овцу или пшеницу.',
      'Новые модельки: крупнее, с копьём, шлемом и заметным щитом.']},
    {t:'🎲 Стартовые приколы',l:[
      'Новый прикол «Перестановка»: перенеси деревню с дорогой в начале первого хода.',
      'Прикол «Торгаш» убран.']},
    {t:'✋ Сброс карт',l:[
      'Под каждым ресурсом появился минус: он возвращает карту, выбранную по ошибке.']},
    {t:'📜 Меню',l:['Появился журнал обновлений.']},
    {t:'🔧 Исправлено',l:[
      'Вернулись переключатели дополнений в комнате и в игре с ботами.',
      'Снова работает снос своей постройки.']}
  ]}
];
const SCROLL='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 3 H17 A2 2 0 0 1 19 5 V17 M6 3 A2 2 0 0 0 4 5 V7 H8 V19 A2 2 0 0 0 10 21 H19 A2 2 0 0 0 21 19 V17 H12 V19 A2 2 0 0 1 10 21 M8 7 V5 A2 2 0 0 0 6 3 M11.5 8 H16 M11.5 12 H16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function newsOpen(){lsSet('bs_news',VERN);ui.menu='news';render();}
function newsHTML(){
  return '<div class="menu"><div class="mea"></div><h1>Обновления</h1>'+NEWS.map(n=>
    '<div class="nwv"><div class="nwh"><b>Версия '+n.v+'</b><span>'+n.d+'</span></div>'
    +n.g.map(g=>'<h3>'+g.t+'</h3><ul>'+g.l.map(x=>'<li>'+x+'</li>').join('')+'</ul>').join('')+'</div>').join('')
    +btn('← Назад',"setMenu('main')",1)+'</div>';
}
mmFrame=function(body){
  return '<div class="mm"><div class="mmtop"><button class="arch'+(auOn('bs_mus')?'':' off')+'" onclick="musToggle()" aria-label="Музыка">♪</button>'
    +'<div class="mmr"><button class="arch" onclick="newsOpen()" aria-label="Обновления">'+SCROLL+(ls('bs_news')!==VERN?'<i class="nd"></i>':'')+'</button>'
    +'<button class="arch" onclick="histOpen()" aria-label="Архив игр">'+BOOK+'</button></div></div>'
    +'<div class="mmt"><h1>Боль Серёги</h1><div class="mea"></div></div>'
    +'<div class="mmb"><p class="mmq">'+MMQ+'</p>'+body+'</div></div>';
};
const menuHTML22=menuHTML;
menuHTML=function(){
  if(ui.menu==='news')return newsHTML();
  return menuHTML22().replace('версия '+VER+' ','версия '+VERN+' ');
};

/* стили обновления */
(function(){
  const s=document.createElement('style');
  s.textContent=`
.hand.dsc{padding-top:6px}
.dcol{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.dcol .rc{flex:none;transition:transform .15s}
.rc.upp{transform:translateY(-6px)}
button.dmin{min-height:34px;padding:0;font-size:21px;font-weight:800;background:#8c2f33;color:#fff}
button.dmin:disabled{background:var(--pn2);opacity:.35}
.uic{width:24px;height:30px;flex:none;margin:-4px 0}
.wselr{fill:none;stroke:#ffe27a;stroke-width:3.4;stroke-dasharray:7 5;pointer-events:none}
.uw.back{animation:uback .65s .55s ease-out both}
@keyframes uback{0%{opacity:0;transform:translate(var(--dx),var(--dy))}2%{opacity:1;transform:translate(var(--dx),var(--dy))}100%{opacity:1;transform:none}}
.shfly{opacity:0;transform-box:fill-box;transform-origin:center;animation:shfly 1.1s .55s ease-out both}
@keyframes shfly{0%{opacity:1;transform:translate(-9px,-15px)}60%{opacity:1;transform:translate(-38px,-46px) rotate(-300deg)}100%{opacity:0;transform:translate(-52px,8px) rotate(-520deg)}}
.mmr{display:flex;gap:8px}
.nd{position:absolute;right:-3px;top:-3px;width:11px;height:11px;border-radius:50%;background:#e5484d;border:2px solid #0b1d2d}
.nwv{background:#081622;border-radius:10px;padding:9px 12px;text-align:left}
.nwh{display:flex;justify-content:space-between;align-items:baseline}
.nwh b{font:800 18px var(--ser);color:var(--gold)}
.nwh span{font-size:11px;color:var(--mut)}
.nwv ul{margin:2px 0 6px;padding-left:18px;font-size:13px}
.nwv li{margin:3px 0}`;
  document.head.appendChild(s);
})();
render();