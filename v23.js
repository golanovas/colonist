'use strict';
/* Обновление 0.23: банки, инкогнито, вкладки журнала, кнопки «Назад» сверху,
   меньшие фигурки. Подключать ПОСЛЕДНИМ, после v22.js */

/* ───────── 1. Стили ───────── */
(function(){
  const s=document.createElement('style');
  s.textContent=`
  g[transform="scale(1.1)"]{transform:scale(.77)}
  g[transform="scale(-1.1,1.1)"]{transform:scale(-.77,.77)}
  .bk5 .tabs{gap:3px}
  .bk5 .tabs button{font-size:9.5px;padding-left:1px;padding-right:1px;min-width:0}
  .tback{position:sticky;top:0;z-index:2;flex:none;padding:4px 0;width:100%}
  .tback button{width:100%}

  /* вкладки журнала */
  #logp .phd{top:-7px}
  .phd .ltabs{display:flex;flex:none;gap:6px;margin:0 6px}
  .phd .ltabs button{width:auto;flex:none;min-height:32px;padding:0 9px;font-size:11.5px;white-space:nowrap}
  .phd .ltabs button.on{background:#eef3f8;color:#0b1d2d}

  /* окно банка: всё только внутри .sheet, чтобы не задеть верхнюю панель */
  .sheet .bkslots{display:flex;gap:6px;margin:8px 0}
  .sheet .bkslots button{flex:1;min-height:46px;border:1.5px dashed rgba(255,255,255,.25)}
  .sheet .bkslots button.full{border:1.5px solid var(--gold);opacity:1}
  .sheet .bkslots .ic{width:26px;height:26px}
  .sheet .bkr{display:grid;grid-template-columns:1fr 46px 46px 34px 46px;gap:6px;align-items:center;margin:5px 0;padding:0;background:none;color:inherit;border-radius:0}
  .sheet .bkr>span{display:flex;align-items:center;gap:6px;font-size:13px}
  .sheet .bkr .ic{width:22px;height:22px}
  .sheet .bkr>b,.sheet .bkr>i{text-align:center;font-style:normal;font-size:16px}
  .sheet .bkr.hd{font-size:11px;color:var(--mut)}
  .sheet .bkr.hd>span,.sheet .bkr.hd>i{font-size:10px}
  .sheet .bkr button{font-size:22px;min-height:42px}
  .sheet .bkl{display:flex;gap:6px;margin:8px 0}
  .sheet .bkl button{flex:1;min-height:46px}
  .sheet .bkl button.on{outline:2px solid var(--gold)}
  .sheet .bkl .ic{width:24px;height:24px}
  .sheet .bkbig{width:100%;margin:4px 0}
  .bknote{font-size:12px;color:var(--mut);margin:6px 0;line-height:1.35}
  .incrow small{display:block;color:var(--mut);font-size:11px}
  `;
  document.head.appendChild(s);
})();

/* ───────── 2. Банки: данные ─────────
   G.bk[v]=владелец, G.bs[p]=хранилище, G.ln[p]={r,n,t}=кредит.
   Банк занимает вершину в G.vo, но его уровень G.vl равен 0. */
const BKMAX=5;
COST.bank={r:1,b:1,t:1};
MODE_ASK.bank='где построить банк?';
ADDONS.push({k:'bank',n:'Банки',d:'хранилище на 5 ресурсов, кредит и новая постройка'});

const isBk=v=>!!(G&&G.bk&&G.bk[v]!==undefined&&G.vo[v]===G.bk[v]);
const bkHas=p=>!!(G&&G.bk)&&Object.keys(G.bk).some(v=>G.bk[v]===p);
const bkOpenFor=p=>!!(G&&G.bk)&&Object.keys(G.bk).some(v=>G.bk[v]===p&&G.vo[v]===p);
const bkStore=p=>(G&&G.bs&&G.bs[p])||zero();

/* выполнить f так, будто банков на поле нет */
function noBk(f){
  const g=G,h=[];
  if(g&&g.bk)Object.keys(g.bk).forEach(v=>{
    if(g.vo[v]===g.bk[v]){h.push(v);g.vo[v]=-1;}
  });
  try{return f();}
  finally{h.forEach(v=>{if(g.vo[v]===-1&&g.bk[v]!==undefined)g.vo[v]=g.bk[v];});}
}

const adNew23=adNew;
adNew=function(){
  adNew23();
  if(G.add.bank){G.bk={};G.bs={};G.ln={};}
};

/* очки, порты, добыча и её анимация банков не видят */
const score23=score;
score=function(i,secret){return noBk(()=>score23(i,secret));};
const rate23=rate;
rate=function(p,r){return noBk(()=>rate23(p,r));};
const rollDice23=rollDice;
rollDice=function(force){return noBk(()=>rollDice23(force));};
const prodFx23=prodFx;
prodFx=function(m,sum){return noBk(()=>prodFx23(m,sum));};
try{const f=wkGain;wkGain=function(m,s){return noBk(()=>f(m,s));};}catch(e){}
try{const f=unHasHome;unHasHome=function(i){return noBk(()=>f(i));};}catch(e){}
try{const f=mvOwn;mvOwn=function(v,p){return !isBk(v)&&f(v,p);};}catch(e){}

/* ───────── 3. Банки: правила ───────── */
function bkBuild(p,a){
  const P=G.players[p],v=a.v;
  if(!G.bk||!P||P.out||p!==G.cur||G.phase!=='main'||!B.verts[v])return;
  if(bkHas(p)||!can(P,COST.bank)||!vOk(v,p))return;
  pay(P,COST.bank);
  G.vo[v]=p;G.vl[v]=0;G.bk[v]=p;G.bs[p]=zero();
  if(G.un)unSettle();
  log(P.name+' строит банк',p);
}
function bkMove(p,a){
  const P=G.players[p];
  if(!G.bk||!P||P.out||p!==G.cur||G.phase!=='main'||!bkOpenFor(p))return;
  const S=G.bs[p]||(G.bs[p]=zero());
  if(a.all){R.forEach(r=>{P.res[r]+=S[r];S[r]=0;});return;}
  if(R.indexOf(a.r)<0)return;
  if(a.n===1){
    if(G.offer||!(P.res[a.r]>0)||sumR(S)>=BKMAX)return;
    P.res[a.r]--;S[a.r]++;
  }else if(a.n===-1){
    if(!(S[a.r]>0))return;
    S[a.r]--;P.res[a.r]++;
  }
}
function bkLoan(p,a){
  const P=G.players[p];
  if(!G.bk||!P||P.out||p!==G.cur||G.phase!=='main'||!bkOpenFor(p))return;
  if(G.ln[p]||R.indexOf(a.r)<0||bankLeft(a.r)<1)return;
  P.res[a.r]++;
  G.ln[p]={r:a.r,n:2,t:G.turns||0};
  log(P.name+' берёт в кредит: §'+a.r+' (вернуть нужно 2)',p,1);
}
/* взыскание долга: со следующего хода, как только ресурс появился */
function bkDebt(){
  if(!G||!G.ln||G.phase==='over'||G.phase==='discard')return;
  Object.keys(G.ln).forEach(k=>{
    const L=G.ln[k],P=G.players[k];
    if(!P||P.out){delete G.ln[k];return;}
    if(!((G.turns||0)>L.t)||!(P.res[L.r]>0))return;
    const n=Math.min(L.n,P.res[L.r]);
    P.res[L.r]-=n;L.n-=n;
    log('Банк забирает долг у игрока '+P.name+': '+('§'+L.r).repeat(n)
      +(L.n>0?' (осталось '+L.n+')':' — кредит закрыт'),+k);
    if(L.n<=0)delete G.ln[k];
  });
}
/* убрать записи об исчезнувших банках; затопленные сохраняются */
function bkFix(){
  if(!G||!G.bk)return;
  const fs=evFs();
  Object.keys(G.bk).forEach(v=>{
    const o=G.bk[v];
    if(G.vo[v]===o||(fs&&fs.v[v]&&fs.v[v][0]===o))return;
    delete G.bk[v];delete G.bs[o];
  });
}
const settle23=settle;
settle=function(){bkFix();bkDebt();settle23();};

const step23=step;
step=function(p,a){
  const t=a.t;
  if(t==='bank'){bkBuild(p,a);return;}
  if(t==='bst'){bkMove(p,a);return;}
  if(t==='loan'){bkLoan(p,a);return;}
  if(G.bk){
    const own=a.v!==undefined&&isBk(a.v);
    if(own&&['dome','raze','temple','post','mv'].indexOf(t)>=0)return;
    if(t==='rob'||t==='steal'||t==='raze'){noBk(()=>step23(p,a));return;}
    if(t==='tower'&&own){
      const n0=G.logN;
      step23(p,a);
      G.log.forEach(l=>{if(l.n>n0)l.t=l.t.replace('деревней','банком');});
      return;
    }
  }
  step23(p,a);
};

/* воин разрушает банк: хранилище целиком + 1 случайный из дерева/кирпича/камня */
const unStep23=unStep;
unStep=function(p,a){
  const v=a.v,o=(a.k==='w'&&isBk(v))?G.bk[v]:-1;
  if(o<0||o===p){unStep23(p,a);return;}
  const O=G.players[o],P=G.players[p],keep=O.res,n0=G.logN;
  O.res=zero();                    /* обычную кражу карты из руки отключаем */
  try{unStep23(p,a);}finally{if(!O.out)O.res=keep;}
  if(G.vo[v]===o)return;           /* башня или щит удержали банк */
  const S=bkStore(o);let got='';
  R.forEach(r=>{P.res[r]+=S[r];got+=('§'+r).repeat(S[r]);});
  delete G.bk[v];delete G.bs[o];
  if(!PRED){
    const q=['t','b','r'].filter(r=>bankLeft(r)>0);
    if(q.length){const r=pick(q);P.res[r]++;got+='§'+r;}
  }
  G.log.forEach(l=>{
    if(l.n>n0&&l.t.indexOf('разрушает')>=0)
      l.t='Воин игрока '+P.name+' разрушает банк игрока '+O.name+(got?' и забирает '+got:'');
  });
};

const dropPlayer23=dropPlayer;
dropPlayer=function(i,why){
  dropPlayer23(i,why);
  if(G&&G.bk&&G.players[i]&&G.players[i].out){
    Object.keys(G.bk).forEach(v=>{if(G.bk[v]===i)delete G.bk[v];});
    delete G.bs[i];delete G.ln[i];
  }
};

/* ───────── 4. Банки: поле и панель ───────── */
function bankSVG(c){
  const k='stroke="#0b1d2d" stroke-width="1.6" stroke-linejoin="round"';
  return '<rect x="-15" y="7" width="30" height="5" rx="1" fill="#d9d2bd" '+k+'/>'
    +'<rect x="-12" y="-6" width="24" height="13" fill="'+c+'" '+k+'/>'
    +[-10,-2,6].map(x=>'<rect x="'+x+'" y="-6" width="4" height="13" fill="#f4eeda" '+k+'/>').join('')
    +'<path d="M-16 -6L0 -18L16 -6Z" fill="'+c+'" '+k+'/>'
    +'<circle cx="0" cy="-10" r="3" fill="#f2c14e" '+k+'/>';
}
const bldHTML23=bldHTML;
bldHTML=function(){
  let s='';
  if(G.bk)Object.keys(G.bk).forEach(v=>{
    if(G.vo[v]!==G.bk[v])return;
    const V=B.verts[v];
    s+='<g id="bl'+v+'" transform="translate('+V.x+','+V.y+')"><g transform="scale(1.15)">'
      +bankSVG(pcl(G.bk[v]))+'</g></g>';
  });
  return s+noBk(()=>bldHTML23());
};
const adTaps23=adTaps;
adTaps=function(h,m){
  if(!G.bk)return adTaps23(h,m);
  h=ui.mode==='raze'?noBk(()=>adTaps23(h,m)):adTaps23(h,m);
  if(ui.mode==='bank'&&G.phase==='main'&&!bkHas(m))B.verts.forEach((V,i)=>{
    if(vOk(i,m))h+='<circle cx="'+V.x+'" cy="'+V.y+'" r="21" class="spot" onclick="tapBk('+i+')"/>';
  });
  return h;
};
function tapBk(v){ui.mode=null;act({t:'bank',v:v});}

const adBuild23=adBuild;
adBuild=function(h,m,P,main){
  h=adBuild23(h,m,P,main);
  if(!G.bk||!P)return h;
  const has=bkHas(m),ok=main&&!has&&can(P,COST.bank);
  const b=btn('<span class="lb"><svg class="uic" viewBox="-18 -20 36 34">'+bankSVG('#f2c14e')+'</svg>Банк</span>'
    +costH(COST.bank,P)+'<span class="bl">'+(has?'уже построен':'хранилище и кредит')+'</span>',
    "setMode('bank')",ok,'bbtn wide'+(ui.mode==='bank'?' sel':''));
  return h.replace(/<\/div>$/,()=>'<div class="bgrid" style="margin-top:6px">'+b+'</div></div>');
};

/* ───────── 5. Банки: окно ───────── */
function bkOpen(){ui.mode=null;ui.loan=null;ui.fresh=true;ui.modal={type:'bank'};render();}
function bkGoBuild(){closeModal();setMode('bank');}
function bkMv(r,n){act({t:'bst',r:r,n:n});}
function bkAll(){act({t:'bst',all:1});}
function bkPick(r){ui.loan=ui.loan===r?null:r;render();}
function bkTake(){const r=ui.loan;ui.loan=null;if(r)act({t:'loan',r:r});}

function bkModalHTML(m,P){
  const my=m===G.cur&&G.phase==='main'&&!P.out,open=bkOpenFor(m),has=bkHas(m);
  const S=bkStore(m),n=sumR(S),L=G.ln[m];
  let h='<h3>🏦 Банк</h3>';
  if(!open){
    h+='<p class="bknote">'+(has?'Банк затоплен. Хранилище откроется, когда вода уйдёт.'
      :'У тебя пока нет банка. Он прячет до 5 ресурсов от разбойника и сброса и даёт кредит.')+'</p>';
    if(!has)h+='<div>'+costH(COST.bank,P)+'</div>'
      +btn('Построить банк','bkGoBuild()',my&&can(P,COST.bank),'prim bkbig');
  }else{
    const sl=[];R.forEach(r=>{for(let i=0;i<S[r];i++)sl.push(r);});
    h+='<div class="bkslots">';
    for(let i=0;i<BKMAX;i++)h+=sl[i]
      ?btn(ri(sl[i]),"bkMv('"+sl[i]+"',-1)",my,'full'):btn('·','',false,'');
    h+='</div><div class="bkr hd"><span>Ресурс</span><i>в руке</i><i>забрать</i><i>банк</i><i>положить</i></div>';
    R.forEach(r=>{
      h+='<div class="bkr"><span>'+ri(r)+RN[r]+'</span><b>'+P.res[r]+'</b>'
        +btn('−',"bkMv('"+r+"',-1)",my&&S[r]>0,'')+'<i>'+S[r]+'</i>'
        +btn('+',"bkMv('"+r+"',1)",my&&!G.offer&&P.res[r]>0&&n<BKMAX,'')+'</div>';
    });
    h+=btn('Забрать всё ('+n+')','bkAll()',my&&n>0,'bkbig');
  }
  if(L)h+='<h3>Кредит</h3><p class="bknote">Осталось вернуть: '+ri(L.r).repeat(L.n)
    +'. Банк заберёт сам, как только ресурс появится у тебя в руке.</p>';
  else if(open){
    h+='<h3>Кредит</h3><p class="bknote">Возьми 1 ресурс сейчас. Со следующего хода банк заберёт 2 таких же.</p><div class="bkl">'
      +R.map(r=>btn(ri(r),"bkPick('"+r+"')",my&&bankLeft(r)>0,ui.loan===r?'on':'')).join('')+'</div>'
      +btn(ui.loan?'Взять: '+RN[ui.loan]+' (вернуть 2)':'Выбери ресурс','bkTake()',my&&!!ui.loan,'bkbig');
  }
  if(open&&!my)h+='<p class="bknote">Пользоваться банком можно в свой ход после броска кубиков.</p>';
  if(open&&my&&G.offer)h+='<p class="bknote">Пока открыт обмен, класть ресурсы нельзя.</p>';
  return '<div class="modal" onclick="if(event.target===this)closeModal()"><div class="sheet">'
    +h+btn('Закрыть','closeModal()',true,'bkbig')+'</div></div>';
}
const modalHTML23=modalHTML;
modalHTML=function(m,P){
  if(ui.modal&&ui.modal.type==='bank')return G.bk&&P?bkModalHTML(m,P):'';
  return modalHTML23(m,P);
};
const adPlRows23=adPlRows;
adPlRows=function(i,m,P){
  let h=adPlRows23(i,m,P);
  if(G.bk){
    const L=G.ln[i];
    h+='<p class="bknote">🏦 Банк: '+(bkHas(i)?'есть':'нет')+(L?' · долг: '+ri(L.r).repeat(L.n):'')+'</p>';
  }
  return h;
};
const adHelpHTML23=adHelpHTML;
adHelpHTML=function(){
  return adHelpHTML23()+'<h3>Банки</h3><p>Банк стоит 1 камень, 1 кирпич и 1 дерево. Он не тратит лимит '
    +'деревень, не даёт очков и не собирает ресурсы. Один банк на игрока. В нём хранится до 5 ресурсов: '
    +'их не считает сброс и не крадёт разбойник. Кредит — 1 ресурс, вернуть нужно 2 таких же. '
    +'Кто разрушит банк, получит всё хранилище и ещё дерево, кирпич или камень.</p>';
};

/* ───────── 6. Инкогнито ─────────
   В состоянии игры вместо имён лежат метки ⟦i⟧, имена хранит только хост. */
let INC=null,ALI={id:null,a:[]};
PC.x='#9fb3c6';                    /* нейтральный цвет чата */
const incOn=()=>!!(G&&G.inc&&G.phase!=='over');
function mix(a){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;
  }
  return a;
}
function hash23(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
/* у каждого зрителя своя нумерация, она не меняется при переподключении */
function aliasNum(i){
  if(ALI.id!==G.id){
    const o=G.players.map((p,k)=>k).filter(k=>G.players[k].u!==CID);
    const w=k=>hash23(CID+'|'+G.id+'|'+k+'|'+k*7919);
    o.sort((x,y)=>w(x)-w(y)||x-y);
    ALI={id:G.id,a:[]};o.forEach((k,n)=>{ALI.a[k]=n+1;});
  }
  return ALI.a[i]||0;
}
function myName(){
  const z=(net.lobby||[]).find(q=>q.u===CID);
  return (z&&z.n)||net.name||ls('bs_name')||'Ты';
}
function alias(i){
  const p=G&&G.players[i];
  if(!p)return 'Игрок';
  if(p.name.indexOf('⟦')<0)return p.name;
  return p.u===CID?myName():'Игрок '+aliasNum(i);
}
function unTok(s,raw){
  if(typeof s!=='string'||s.indexOf('⟦')<0)return s;
  return s.replace(/⟦(\d+)⟧/g,(z,i)=>raw?alias(+i):esc(alias(+i)));
}
/* в уведомлениях прячем и имена из списка комнаты */
function hideNm(s){
  s=unTok(s);
  if(typeof s==='string'&&incOn())(net.lobby||[]).forEach(z=>{
    if(z.u===CID||!z.n||z.n.length<2)return;
    const i=G.players.findIndex(p=>p.u===z.u);
    if(i>=0)s=s.split(z.n).join('Игрок '+aliasNum(i));
  });
  return s;
}
const newGame23=newGame;
newGame=function(list){
  if(!(net.mode==='host'&&SET.inc))return newGame23(list);
  const cs=mix(PC.map((c,i)=>i)),real=list.map(z=>z.n),names=[],to={};
  newGame23(list.map((z,k)=>Object.assign({},z,{n:'⟦L'+k+'⟧',c:cs[k]})));
  G.players.forEach((p,i)=>{
    const q=/⟦L(\d+)⟧/.exec(p.name),k=q?+q[1]:list.findIndex(z=>z.u===p.u);
    names[i]=real[k]||'Игрок';to[k]=i;p.name='⟦'+i+'⟧';
  });
  G.log.forEach(l=>{l.t=l.t.replace(/⟦L(\d+)⟧/g,(z,k)=>'⟦'+to[k]+'⟧');});
  G.inc=1;INC={id:G.id,n:names};
  lsSet('bs_inc',JSON.stringify(INC));
};
function incReveal(){
  if(!G||!G.inc||G.phase!=='over'||G.rv||net.mode==='join')return;
  if(!INC||INC.id!==G.id){try{INC=JSON.parse(ls('bs_inc'));}catch(e){INC=null;}}
  const ok=INC&&INC.id===G.id;
  G.players.forEach((p,i)=>{
    const z=(net.lobby||[]).find(q=>q.u===p.u);
    p.name=(ok&&INC.n[i])||(z&&z.n)||'Игрок '+(i+1);
  });
  G.rv=1;
}
const sync23=sync;
sync=function(){incReveal();sync23();};

/* чат: без имён и цветов */
const mskMsg=(z,own)=>Object.assign({},z,{n:own&&z.u===CID?'Ты':'Аноним',c:'x'});
const pubPut23=pubPut;
pubPut=function(key,valStr){
  if(key==='chat'&&incOn()){
    try{valStr=JSON.stringify(JSON.parse(valStr).map(z=>mskMsg(z,false)));}catch(e){return;}
  }
  return pubPut23(key,valStr);
};
const renderChat23=renderChat;
renderChat=function(){
  if(!incOn()||!net.chat)return renderChat23();
  const c=net.chat;
  net.chat=c.map(z=>mskMsg(z,true));
  try{return renderChat23();}finally{net.chat=c;}
};
const bubble23=bubble;
bubble=function(z){return bubble23(incOn()?mskMsg(z,true):z);};

const toast23=toast;
toast=function(m,kind,ms){return toast23(hideNm(m),kind,ms);};
const banner23=banner;
banner=function(text,color,delay){return banner23(hideNm(text),color,delay);};
const fxAdd23=fxAdd;
fxAdd=function(html,ms){return fxAdd23(unTok(html),ms);};
const confirm23=window.confirm.bind(window);
window.confirm=m=>confirm23(unTok(m,true));

/* комната: тумблер хозяина */
function togInc(){
  if(net.mode!=='host'||G)return;
  SET.inc=SET.inc?0:1;
  lobbyCast();
}
const optsHTML23=optsHTML;
optsHTML=function(s,edit,online){
  const h=optsHTML23(s,edit,online);
  if(!online)return h;
  const on=!!(s&&s.inc);
  return h.replace(/<\/div>$/,()=>'<div class="opt incrow"><span>🎭 Инкогнито<small>имена скрыты до конца партии, цвета случайные</small></span>'
    +(edit?btn(on?'✔ вкл':'выкл','togInc()',true,'adb'+(on?' on':'')):'<b>'+(on?'вкл':'выкл')+'</b>')+'</div></div>');
};
const menuHTML23=menuHTML;
menuHTML=function(){
  let h=menuHTML23();
  const s=net.mode==='host'?SET:net.rset;
  if(s&&s.inc&&h.indexOf('Твой цвет')>=0)
    h=h.replace(/<p class="sub">Твой цвет<\/p>\s*<div class="sws">[\s\S]*?<\/div>/,
      '<p class="sub">🎭 Инкогнито: цвета раздаст игра</p>')
     .replace(/<i class="dot" style="background:[^"]*"/g,'<i class="dot" style="background:#9fb3c6"');
  return h;
};

/* ───────── 7. Вкладки журнала ───────── */
function logTab(t){ui.logTab=t;render();}
function isMine(l,m){
  if(l.p===m)return true;
  if(l.x&&(l.x.a===m||l.x.b===m))return true;
  const nm=G.players[m]&&G.players[m].name,t=' '+l.t+' ';
  if(t.indexOf('⟦'+m+'⟧')>=0)return true;
  if(!nm)return false;
  for(let i=t.indexOf(nm);i>=0;i=t.indexOf(nm,i+1))
    if(!/[\p{L}\d]/u.test(t[i-1])&&!/[\p{L}\d]/u.test(t[i+nm.length]||' '))return true;
  return false;
}
function logPanel(h){
  const m=me(),my=ui.logTab==='my',i=h.indexOf('<div class="lr');
  let head=i<0?h:h.slice(0,i);
  head=head.replace('<b>Журнал</b>',()=>'<b>Журнал</b><span class="ltabs">'
    +btn('Мои события',"logTab('my')",true,my?'on':'')
    +btn('Все события',"logTab('all')",true,my?'':'on')+'</span>');
  if(i<0)return head;
  if(!my)return head+h.slice(i);
  const a=HIST.a.filter(l=>isMine(l,m));
  return head+(a.length?a.map(l=>logRow(l,m)).join('')
    :'<p class="bknote">Пока нет событий, связанных с тобой.</p>')+'</div>';
}

/* ───────── 8. Единая точка вывода ───────── */
function tabsBank(h){
  document.body.classList.toggle('bk5',!!G.bk);
  if(!G.bk)return h;
  const n=sumR(bkStore(me())),on=ui.modal&&ui.modal.type==='bank';
  const b='<button class="'+(on?'on':'')+'" onclick="bkOpen()"><svg class="ic" viewBox="-18 -20 36 34">'
    +bankSVG('#f2c14e')+'</svg>Банк'+(n?'<i class="badge on">'+n+'</i>':'')+'</button>';
  const i=h.indexOf("tabGo('menu')"),j=i<0?-1:h.lastIndexOf('<button',i);
  return j<0?h+b:h.slice(0,j)+b+h.slice(j);
}
function statsInc(h){
  const t='<h3>🎭 Кто за кем скрывался</h3><div class="res">'+G.players.map((p,i)=>
    '<div><span style="color:'+pcl(i)+'">'+esc(p.name)+'</span><b>'
    +(p.u===CID?'это ты':'был «Игрок '+aliasNum(i)+'»')+'</b></div>').join('')+'</div>';
  const k=h.indexOf('<div class="hist">');
  return k<0?h.replace('<div class="sheet">',()=>'<div class="sheet">'+t):h.slice(0,k)+t+h.slice(k);
}
const put23=put;
put=function(id,h){
  if(G&&typeof h==='string'){
    if(id==='gTabs')h=tabsBank(h);
    else if(id==='gPanel'&&h.indexOf('id="logp"')>=0)h=logPanel(h);
    else if(id==='gModal'&&G.inc&&G.rv&&ui.modal&&ui.modal.type==='stats')h=statsInc(h);
    h=unTok(h);
  }
  return put23(id,h);
};
/* страховка: метки, выведенные в обход put */
const render23=render;
render=function(){
  render23();
  if(!G||!G.inc)return;
  const e=$('app');
  if(!e||e.textContent.indexOf('⟦')<0)return;
  const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
  for(let n=w.nextNode();n;n=w.nextNode())
    if(n.data.indexOf('⟦')>=0)n.data=unTok(n.data,true);
};

/* ───────── 9. «Назад» сверху ───────── */
function topBack(h,to,label){
  const b='<div class="tback">'+btn(label,"setMenu('"+to+"')",1)+'</div>',i=h.indexOf('<h1');
  return i<0?h.replace(/^\s*<div[^>]*>/,z=>z+b):h.slice(0,i)+b+h.slice(i);
}
const newsHTML23=newsHTML;
newsHTML=function(){return topBack(newsHTML23(),'main','← Назад');};
const histHTML23=histHTML;
histHTML=function(){return topBack(histHTML23(),'main','← Назад');};
const histDetailHTML23=histDetailHTML;
histDetailHTML=function(){return topBack(histDetailHTML23(),'hist','← К списку');};

/* ───────── 10. Список изменений ───────── */
NEWS.unshift({v:'0.23',d:'30.12.2026',g:[
  {t:'🏦 Новое дополнение «Банки»',l:[
    'Банк строится за камень, кирпич и дерево и не тратит лимит деревень',
    'Хранит до 5 ресурсов: их не видят разбойник и сброс карт',
    'Кредит: 1 любой ресурс сейчас, вернуть нужно 2 таких же',
    'Разрушивший банк забирает всё хранилище и ещё 1 ресурс']},
  {t:'🎭 Инкогнито',l:[
    'Хозяин комнаты может скрыть имена и раздать цвета случайно',
    'Чат анонимный, а кто есть кто — видно в статистике после партии']},
  {t:'✨ Удобство',l:[
    'В журнале вкладки «Мои события» и «Все события»',
    'Кнопка «Назад» сверху в обновлениях и последних партиях',
    'Гонцы и воины стали на 30% меньше и не закрывают цифры']}
]});