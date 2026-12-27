'use strict';
/* =====================================================================
   БОЛЬ СЕРЁГИ
   1 настройки · 2 сетка · 3 состояние · 4 звук · 5 фоны · 6 генерация карты
   7 правила · 8 таймеры · 9 сеть · 10 чат · 11 камера · 12 кнопки
   13 эффекты · 14 море · 15 отрисовка · 16 запуск
   ===================================================================== */

/* ====== СЮДА ВСТАВЬ АДРЕС СВОЕЙ БАЗЫ FIREBASE (между кавычками) ====== */
const DB_URL='https://painofsergey-default-rtdb.europe-west1.firebasedatabase.app';
const VER='0.21';

/* ===== 1. НАСТРОЙКИ ===== */
const S=50,RAD=4,BANK=19,R=['w','s','b','t','r'];
const RN={w:'Пшеница',s:'Овцы',b:'Кирпич',t:'Дерево',r:'Камень'};
const TC={w:'#edc84b',s:'#a7d66b',b:'#e2793a',t:'#2f7d46',r:'#9aa1a9',d:'#dccfa6'};
const GR={w:['#f6d965','#e3b63b'],s:['#bde589','#97ca5c'],b:['#ef9560','#d76b31'],t:['#3f945a','#28703f'],r:['#b3b9c0','#8b929a'],d:['#ede2c0','#d6ca9e'],L:['#8ad6e6','#3f9dba']};
const TF={w:'#3d2f05',s:'#24330f',b:'#ffffff',t:'#ffffff',r:'#1d2329'};
const PC=['#e5484d','#3b82f6','#f1ede2','#a855f7','#14b8a6','#ff7ac0','#ff8c1a','#a0703c'];
const COST={route:{b:1,t:1},bridge:{b:2,t:2},post:{b:1,t:1,w:1,s:1},temple:{t:2,b:2,s:2,w:2},dome:{r:3,w:2},tech:{r:1,s:1,w:1},bolt:{s:2}};
const LIM={route:15,post:5,dome:4},BOLTMAX=2;
const DECK=[['scout',14],['vp',5],['up',4],['routes',2],['supply',2],['mono',2],['skip',2]];
const CN={scout:'Гоплит',routes:'Строители',supply:'Дары Деметры',mono:'Дань',up:'Зодчий',vp:'Оракул',skip:'Остракизм'};
const CD={scout:'передвинь разбойника и укради карту у соседа',routes:'2 дороги бесплатно (мосты не входят)',supply:'возьми 2 любых ресурса из банка',mono:'забери у всех один вид ресурса',up:'бесплатно преврати свою деревню в полис',vp:'+1 очко, тайно, играть не нужно',skip:'выбери игрока — он пропустит свой следующий ход и даже не бросит кубики'};
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const NUMS=[2,3,3,3,4,4,4,4,5,5,5,5,6,6,6,6,8,8,8,8,9,9,9,9,10,10,10,10,11,11,11,12,12];
const QUICK=['👍','😂','Меняюсь!','Ходи уже','GG'];
/* секунды: показ кубиков, сброс на семёрке, разбойник; пропусков подряд до вылета; пауза чата; строк журнала в пакете */
const T_DICE=3000,T_DISC=20,T_ROB=20,IDLE_MAX=3,CHAT_CD=5000,LOGW=20,SAVE='bs7_save';
/* в каждой карте 34 клетки суши — 33 с ресурсами и одна пустая. # — суша, . — вода */
const MAPS=[
 {n:'Близнецы',r:['.##..','.###..','.###.#.','.###.##.','.###.###.','.##.###.','.#.###.','..###.','..##.']},
 {n:'Стикс',r:['#...#','..##.#','.####..','.######.','.#....##.','######..','.####.#','.##..#','...##']},
 {n:'Триада',r:['..##.','..###.','.#.####','.##.###.','.###.....','###.####','.#.###.','#.###.','...#.']},
 {n:'Атлантида',r:['##...','...##.','.#####.','###...##','.##.##.#.','.##.#.##','.##..##','..###.','#.##.']},
 {n:'Киклады',r:['##.##','##.##.','......#','#.####.#','#.#####.#','..####.#','.......','.##.##','.#.##']},
 {n:'Меандр',r:['.#..#','.###.#','.####..','.#...##.','.#######.','.##...##','..####.','#.###.','#..#.']},
 {n:'Пелопоннес',r:['.....','.###.#','.####..','.#####..','.##.##.##','.##.#.##','.###.##','..#.##','#..#.']},
 {n:'Четыре острова',mid:1,r:['...#.','###.##','###.###','###..###','....#....','###..###','###.###','##.###','.#...']},
 {n:'США',r:['##...','.....#','#######','#####.##','#########','#######.','..##.#.','..#..#','#....']},
 {n:'Кальдера',r:['#...#','.####.','.#####.','.##..##.','###.#.###','.##..##.','.#####.','.####.','#...#']},
 {n:'Гелиос',r:['#...#','.##.#.','..####.','.#####..','#########','..#####.','.####..','.#.##.','#...#']},
 {n:'Аркадия',r:['#...#','.####.','.#####.','.##.###.','#####.###','.##.###.','.#####.','.####.','#...#']}
];
const VB={w:880,h:800};
const f1=n=>Math.round(n*10)/10;
const hsh=(a,b)=>{const x=Math.sin(a*12.9898+b*78.233)*43758.5453;return x-Math.floor(x);};

/* ===== 2. СЕТКА ===== */
const B=(function(){const hexes=[],verts=[],edges=[],vm={},em={},hm={};
  for(let q=-RAD;q<=RAD;q++)for(let r=-RAD;r<=RAD;r++){
    if(Math.abs(q+r)>RAD)continue;
    const cx=S*Math.sqrt(3)*(q+r/2),cy=S*1.5*r,vs=[];
    for(let i=0;i<6;i++){
      const a=Math.PI/180*(60*i-30),x=cx+S*Math.cos(a),y=cy+S*Math.sin(a),k=Math.round(x)+','+Math.round(y);
      if(!(k in vm)){vm[k]=verts.length;verts.push({x:f1(x),y:f1(y),es:[],hs:[]});}
      vs.push(vm[k]);
    }
    const h=hexes.length;
    hexes.push({q:q,r:r,cx:f1(cx),cy:cy,vs:vs,es:[],nb:[]});
    hm[q+','+r]=h;
    vs.forEach(v=>verts[v].hs.push(h));
    for(let i=0;i<6;i++){
      const a=vs[i],b=vs[(i+1)%6],k=Math.min(a,b)+'-'+Math.max(a,b);
      if(!(k in em)){em[k]=edges.length;edges.push({a:a,b:b,hs:[]});verts[a].es.push(em[k]);verts[b].es.push(em[k]);}
      edges[em[k]].hs.push(h);hexes[h].es.push(em[k]);
    }
  }
  hexes.forEach(hx=>{
    [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]].forEach(d=>{const j=hm[(hx.q+d[0])+','+(hx.r+d[1])];if(j!==undefined)hx.nb.push(j);});
  });
  return {hexes:hexes,verts:verts,edges:edges,hm:hm};})();
const HPa=[0,1,2,3,4,5].map(i=>{const a=Math.PI/180*(60*i-30);return [S*Math.cos(a),S*Math.sin(a)];});
const HP=HPa.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
const HPI=HPa.map(p=>f1(p[0]*.9)+','+f1(p[1]*.9)).join(' ');
const DEFS='<defs>'+Object.keys(GR).map(k=>'<radialGradient id="g-'+k+'" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="'+GR[k][0]+'"/><stop offset="1" stop-color="'+GR[k][1]+'"/></radialGradient>').join('')+'<clipPath id="wclip"><rect x="-130" y="-150" width="260" height="150"/></clipPath></defs>';
const other=(ei,v)=>B.edges[ei].a===v?B.edges[ei].b:B.edges[ei].a;
function markOf(ei,h){
  const e=B.edges[ei],a=B.verts[e.a],b=B.verts[e.b],hx=B.hexes[h],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=mx-hx.cx,dy=my-hx.cy,l=Math.hypot(dx,dy)||1;
  return [f1(mx+dx/l*33),f1(my+dy/l*33)];
}

/* ===== 3. УТИЛИТЫ И СОСТОЯНИЕ ===== */
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',FX=$('fx');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const d6=()=>{try{const u=new Uint8Array(1);do{crypto.getRandomValues(u);}while(u[0]>=252);return 1+u[0]%6;}catch(e){return 1+Math.floor(Math.random()*6);}};
const zero=()=>({w:0,s:0,b:0,t:0,r:0});
const sumR=o=>R.reduce((s,r)=>s+(o[r]||0),0);
const tot=p=>sumR(p.res);
const can=(p,c)=>Object.keys(c).every(r=>p.res[r]>=c[r]);
const pay=(p,c)=>Object.keys(c).forEach(r=>{p.res[r]-=c[r];});
const clean=o=>{const r={};R.forEach(k=>{const n=Math.floor(+(o&&o[k])||0);if(n>0)r[k]=n;});return r;};
const pipOf=n=>n?6-Math.abs(7-n):0;
const ls=k=>{try{return localStorage.getItem(k)||'';}catch(e){return '';}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const val=id=>(($(id)&&$(id).value)||'').trim().slice(0,12);
const rectOf=id=>{const e=$(id);return e?e.getBoundingClientRect():null;};
const CID=(function(){let c=ls('bs_cid');if(!c){c=Math.random().toString(36).slice(2,12);lsSet('bs_cid',c);}return c;})();
function freshNet(){return {mode:'local',me:0,code:'',lobby:[],name:'',es:null,esPath:'',esH:null,ses:0,done:{},del:{},delT:0,q:{},rset:null,asked:false,seen:false,wasIn:false,chat:[],chatId:0,chatTop:0,chatInit:false,retry:0,seq:Date.now(),pend:[],raw:'',skew:1e15,last:{}};}
function freshUi(){return {mode:null,modal:null,menu:'main',msg:'',fresh:false,disc:null,chatOpen:false,chatSeen:0,offHide:'',tab:null,pop:false};}
let G=null,prev=null,net=freshNet(),ui=freshUi();
let PRED=false;                       /* true, пока гость проигрывает своё действие у себя, не дожидаясь хозяина */
let NAMES=['','','','',''],LC=[0,1,2,3,4];
let SET={vp:10,lim:7,map:-1,tt:50};
let view={k:1,x:0,y:0};
let PADB=+ls('bs_pad')||0;
let HIST={id:null,a:[]},MEMO={},scene='',HEXK='';
const gest={on:false,moved:false,end:0,pts:null};
try{const s=JSON.parse(localStorage.getItem('bs_set4'));if(s&&s.vp)SET={vp:+s.vp||10,lim:+s.lim||7,map:(+s.map>=0&&+s.map<MAPS.length)?+s.map:-1,tt:s.tt===0?0:(+s.tt||50)};}catch(e){}
/* журнал: p — чей цвет, §x внутри текста превращается в иконку ресурса, x — подробность только для участников */
const log=(t,p,k,x)=>{const l={n:++G.logN,p:p===undefined?-1:p,t:t,k:k||0};if(x)l.x=x;G.log.push(l);if(G.log.length>LOGW)G.log.shift();};
const fmtT=o=>R.filter(r=>o[r]>0).map(r=>'§'+r+'×'+o[r]).join(' ');
const ST=(i,k,n)=>{if(G.st&&G.st.p[i])G.st.p[i][k]=(G.st.p[i][k]||0)+(n===undefined?1:n);};
const pcl=i=>PC[(G.players[i]||{}).c||0];
const alive=()=>G.players.filter(q=>!q.out).length;
const me=()=>{
  if(net.mode!=='local')return net.me;
  if(G.phase==='discard'){const i=G.need.findIndex(n=>n>0);return i<0?G.cur:i;}
  return G.cur;
};
function toast(m,kind,ms){const t=$('toast');t.textContent=m;t.className='show'+(kind?' '+kind:'');clearTimeout(toast.h);toast.h=setTimeout(()=>{t.className=kind||'';},ms||3000);}
/* перерисовываем кусок экрана, только если он изменился */
function put(id,h){if(MEMO[id]===h)return false;const e=$(id);if(!e)return false;MEMO[id]=h;e.innerHTML=h;return true;}

/* если хостинг ставит плашку снизу, игра поднимается над ней */
function fitBanner(){
  let hmax=0;
  try{
    const vh=window.innerHeight,mine={app:1,fx:1,toast:1,chat:1,sky:1,bgimg:1,spr:1,bub:1,rot:1};
    const chk=el=>{
      const cs=getComputedStyle(el);
      if(cs.display==='none'||cs.visibility==='hidden'||(cs.position!=='fixed'&&cs.position!=='sticky'))return;
      const r=el.getBoundingClientRect();
      if(r.height>10&&r.height<vh*.3&&r.width>innerWidth*.5&&r.bottom>vh-6&&r.top>vh*.55)hmax=Math.max(hmax,vh-r.top);
    };
    Array.prototype.forEach.call(document.body.children,el=>{
      if(mine[el.id]||/^(SCRIPT|STYLE|LINK)$/i.test(el.tagName))return;
      chk(el);
      const all=el.querySelectorAll('*');
      for(let i=0;i<all.length&&i<300;i++)chk(all[i]);
    });
  }catch(e){}
  document.documentElement.style.setProperty('--bb',Math.round(hmax+PADB)+'px');
}
function padB(d){PADB=Math.max(-30,Math.min(200,PADB+d*10));lsSet('bs_pad',String(PADB));fitBanner();render();}

/* ===== 4. ЗВУК ===== */
let AC=null,MUTE=ls('bs_mute')==='1';
function unlock(){try{if(MUTE)return;if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C();}if(AC&&AC.state==='suspended')AC.resume();}catch(e){}}
function tone(f,d,type,v,dl){
  if(MUTE||!AC)return;
  try{const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+(dl||0);o.type=type||'sine';o.frequency.value=f;
    g.gain.setValueAtTime(v||.08,t0);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(AC.destination);o.start(t0);o.stop(t0+d+.02);}catch(e){}
}
const SFX={
  roll:()=>{for(let i=0;i<9;i++)tone(180+Math.random()*240,.05,'square',.04,i*.09);},
  build:()=>{tone(520,.09,'triangle',.09);tone(780,.12,'triangle',.07,.07);},
  turn:()=>{tone(660,.14,'sine',.09);tone(880,.2,'sine',.09,.14);},
  offer:()=>{tone(590,.1,'triangle',.08);tone(740,.1,'triangle',.08,.1);tone(590,.14,'triangle',.07,.2);},
  seven:()=>{tone(150,.35,'sawtooth',.07,1);},
  fanfare:()=>{[392,523,659].forEach((f,i)=>tone(f,.18,'triangle',.08,i*.1));},
  win:()=>{[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.28,'triangle',.09,i*.16));},
  chat:()=>{tone(900,.06,'sine',.05);}
};
function thunder(){
  tone(520,.14,'triangle',.05,.1);tone(430,.18,'triangle',.05,.28);tone(780,.5,'sine',.05,.75);
  tone(1400,.08,'square',.05,1.5);tone(95,.8,'sawtooth',.13,1.52);tone(58,1.1,'square',.09,1.58);tone(42,1.3,'sawtooth',.07,1.75);
}
document.addEventListener('touchend',unlock,{passive:true});
document.addEventListener('click',unlock);
function toggleMute(){MUTE=!MUTE;lsSet('bs_mute',MUTE?'1':'0');if(!MUTE)unlock();render();}

/* ===== 5. ФОНЫ ===== */
/* детали на клетках (собираются один раз) */
function mkDecor(){
  const P=[[-32,-13],[32,-13],[-33,5],[33,5],[-28,21],[27,21],[-14,-37],[14,-37],[-9,39],[9,39],[-24,-25],[24,-25]];
  const bush=(a,b)=>'<circle cx="-2.4" cy="1" r="3" fill="'+a+'"/><circle cx="2.4" cy="1" r="3" fill="'+a+'"/><circle cy="-1.2" r="3.3" fill="'+b+'"/>';
  const M={
    w:i=>i===4?'<path d="M-6 4 V-1 L0 -6 L6 -1 V4 Z" fill="#fbf1d6" stroke="#6b4a08" stroke-width="1"/><path d="M-7 -.6 L0 -6.8 L7 -.6" fill="none" stroke="#b5452a" stroke-width="2.2" stroke-linecap="round"/><rect x="-1.4" y="0" width="2.8" height="4" fill="#6b4a08"/>'
      :'<path d="M0 5 V-4 M0 -1 L-3 -5 M0 -1 L3 -5 M0 2 L-3 -1.5 M0 2 L3 -1.5" fill="none" stroke="'+(i%2?'#b08414':'#fff0a0')+'" stroke-width="1.4" stroke-linecap="round"/>',
    s:i=>i%4===1?bush('#5a983d','#7cbc55')
      :i%3===2?'<circle cx="-2" r="1.8" fill="#fff"/><circle cx="-2" r=".7" fill="#f2c14e"/><circle cx="3" cy="2" r="1.6" fill="#ffb3c4"/>'
      :'<path d="M-3 3 L-4.4 -2.6 M0 3 V-4 M3 3 L4.4 -2.6" fill="none" stroke="#6aa542" stroke-width="1.4" stroke-linecap="round"/>',
    b:i=>i===5?'<path d="M-6 4 V0 A6 6 0 0 1 6 0 V4 Z" fill="#a4471d" stroke="#4a1a06" stroke-width="1"/><path d="M-2.2 4 V1.6 A2.2 2.2 0 0 1 2.2 1.6 V4 Z" fill="#ffd35a"/>'
      :'<rect x="-4.6" y="-2.3" width="9.2" height="4.6" rx=".9" fill="'+(i%2?'#bf5124':'#f3a77a')+'" stroke="#8a3812" stroke-width=".8"/>',
    t:i=>{const c=i%2?['#1d5a31','#2f8a4c']:['#22683a','#47a865'];return '<rect x="-.9" y="4" width="1.8" height="3.4" fill="#5a3b1c"/><path d="M0 -7.5 L4.6 0 H2.8 L6 5 H-6 L-2.8 0 H-4.6 Z" fill="'+c[0]+'"/><path d="M0 -7.5 L-4.6 0 H-2.8 L-6 5 H-2 Z" fill="'+c[1]+'"/>';},
    r:i=>i===4||i===1?'<path d="M-8 5 L-2 -6 L1.4 -1 L3.6 -4 L8.6 5 Z" fill="#737b84"/><path d="M-2 -6 L-4.2 -2 L-1.6 -2.6 L.2 -2.8 Z" fill="#fff"/>'
      :'<path d="M-5 3.4 L-3 -2.8 L2 -4 L5.2 0 L4 3.4 Z" fill="'+(i%2?'#727a83':'#cfd5da')+'"/>',
    d:i=>'<path d="M-7 1 Q-3.5 -3.4 0 0 Q3.5 3.4 7 -1" fill="none" stroke="'+(i%2?'#bba96e':'#f8efd2')+'" stroke-width="1.4" stroke-linecap="round"/>',
    L:i=>'<path d="M-6 0 Q-3 -3 0 0 Q3 3 6 0" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/>'
  };
  let s='';
  Object.keys(M).forEach(k=>{s+='<g id="d-'+k+'" opacity=".8">'+P.map((p,i)=>'<g transform="translate('+p[0]+','+p[1]+')">'+M[k](i)+'</g>').join('')+'</g>';});
  $('decor').innerHTML=s;
}
/* закат с колоссом в меню */
function paintMenu(x,W,H,d){
  const rr=(a,b)=>a+Math.random()*(b-a),s=Math.min(W,H*.62)/400,hz=H*.5,sx=W*.5;
  let g=x.createLinearGradient(0,0,0,hz);
  g.addColorStop(0,'#070a1c');g.addColorStop(.45,'#1d1f4a');g.addColorStop(.78,'#6b3b5e');g.addColorStop(.93,'#d0683f');g.addColorStop(1,'#f5b765');
  x.fillStyle=g;x.fillRect(0,0,W,hz+2);
  for(let i=0;i<160;i++){
    const sy=rr(0,hz*.8);x.globalAlpha=rr(.25,1)*(1-sy/(hz*.85));x.fillStyle=i%7?'#ffffff':'#ffe2a8';
    x.beginPath();x.arc(rr(0,W),sy,rr(.4,1.3)*d,0,7);x.fill();
  }
  x.globalAlpha=1;
  g=x.createRadialGradient(sx,hz,0,sx,hz,Math.max(W,H*.5)*.8);
  g.addColorStop(0,'rgba(255,226,160,.95)');g.addColorStop(.12,'rgba(255,190,110,.6)');g.addColorStop(.45,'rgba(230,110,70,.18)');g.addColorStop(1,'rgba(230,110,70,0)');
  x.fillStyle=g;x.fillRect(0,0,W,hz+2);
  x.fillStyle='#fff1c9';x.beginPath();x.arc(sx,hz,62*s,Math.PI,Math.PI*2);x.fill();
  for(let i=0;i<9;i++){
    const cy=rr(hz*.4,hz*.88),cx0=rr(0,W),w=rr(60,170)*s,hh=rr(4,10)*s;
    for(let j=0;j<7;j++){
      x.fillStyle='rgba(40,28,60,'+rr(.1,.22).toFixed(2)+')';
      x.beginPath();x.ellipse(cx0+rr(-w*.5,w*.5),cy+rr(-hh,hh)*.6,w*rr(.3,.6),hh*rr(.6,1.2),0,0,7);x.fill();
    }
    x.fillStyle='rgba(255,170,100,.16)';x.beginPath();x.ellipse(cx0,cy+hh*.9,w*.55,hh*.35,0,0,7);x.fill();
  }
  const ridge=(by,amp,col,stp)=>{
    x.fillStyle=col;x.beginPath();x.moveTo(0,hz+2);let yy=by-rr(0,amp);
    for(let px=0;px<=W+stp;px+=stp){
      yy+=rr(-amp*.35,amp*.35);yy=Math.max(by-amp,Math.min(by,yy));
      const f=Math.min(1,Math.abs(px-sx)/(W*.3));x.lineTo(px,by-(by-yy)*f*f);
    }
    x.lineTo(W,hz+2);x.closePath();x.fill();
  };
  ridge(hz-4*s,40*s,'#5a3f63',14*s);ridge(hz-1*s,20*s,'#3b2c4c',9*s);
  g=x.createLinearGradient(0,hz,0,H);
  g.addColorStop(0,'#7a4a55');g.addColorStop(.08,'#3b3560');g.addColorStop(.45,'#161d3d');g.addColorStop(1,'#080b18');
  x.fillStyle=g;x.fillRect(0,hz,W,H-hz);
  x.lineCap='round';
  for(let i=0;i<190;i++){
    const t=Math.pow(Math.random(),1.6),py=hz+2+t*(H-hz)*.75,hw=(12+t*95)*s;
    x.strokeStyle='rgba(255,'+Math.round(215-t*70)+','+Math.round(150-t*60)+','+((1-t)*.55+.06).toFixed(2)+')';x.lineWidth=(1+t*1.6)*s;
    const px=sx+rr(-hw,hw),l=rr(6,22)*s*(.5+t);x.beginPath();x.moveTo(px-l,py);x.lineTo(px+l,py);x.stroke();
  }
  for(let i=0;i<240;i++){
    const t=Math.random(),py=hz+3+t*(H-hz);x.strokeStyle='rgba(190,200,255,'+rr(.03,.1).toFixed(2)+')';x.lineWidth=s;
    const px=rr(0,W),l=rr(5,20)*s*(.4+t);x.beginPath();x.moveTo(px-l,py);x.lineTo(px+l,py);x.stroke();
  }
  x.fillStyle='#2a1f3d';x.beginPath();x.moveTo(W*.58,hz+1);x.quadraticCurveTo(W*.68,hz-22*s,W*.76,hz-22*s);x.lineTo(W*.93,hz-22*s);x.quadraticCurveTo(W*.98,hz-18*s,W,hz-10*s);x.lineTo(W,hz+1);x.closePath();x.fill();
  const tx=W*.775,tw=W*.15,tb=hz-22*s;
  x.fillStyle='#1d1530';
  x.fillRect(tx-3*s,tb-3*s,tw+6*s,3*s);
  for(let i=0;i<6;i++)x.fillRect(tx+i*(tw-4*s)/5,tb-27*s,4*s,24*s);
  x.fillRect(tx-2*s,tb-32*s,tw+4*s,5*s);
  x.beginPath();x.moveTo(tx-4*s,tb-32*s);x.lineTo(tx+tw/2,tb-45*s);x.lineTo(tx+tw+4*s,tb-32*s);x.closePath();x.fill();
  x.fillStyle='rgba(255,190,120,.5)';
  for(let i=0;i<6;i++)x.fillRect(tx+i*(tw-4*s)/5,tb-27*s,.8*s,24*s);
  const py=hz+40*s,dark='#0a0c16';
  x.fillStyle=dark;
  [[sx-140*s,py+6*s,62*s],[sx-118*s,py+2*s,96*s],[sx-96*s,py,72*s]].forEach(q=>{
    x.beginPath();x.ellipse(q[0],q[1]-q[2]*.52,q[2]*.12,q[2]*.52,0,0,7);x.fill();
  });
  x.beginPath();x.moveTo(0,H);x.lineTo(0,hz+95*s);
  x.bezierCurveTo(W*.12,hz+70*s,sx-150*s,py+6*s,sx-90*s,py);
  x.lineTo(sx+62*s,py-2*s);
  x.bezierCurveTo(sx+80*s,py+6*s,sx+76*s,py+60*s,sx+104*s,py+120*s);
  x.lineTo(sx+150*s,H);x.closePath();x.fill();
  x.strokeStyle='rgba(255,190,120,.45)';x.lineWidth=1.2*d;x.beginPath();x.moveTo(sx-90*s,py);x.lineTo(sx+62*s,py-2*s);x.stroke();
  function figure(ox,oy,k,col){
    const X=v=>ox+v*k,Y=v=>oy+v*k;
    x.fillStyle=col;x.strokeStyle=col;x.lineCap='round';x.lineJoin='round';
    const limb=(x1,y1,x2,y2,w1,w2)=>{
      const a=Math.atan2(y2-y1,x2-x1),nx=Math.sin(a),ny=-Math.cos(a);
      x.beginPath();x.moveTo(X(x1+nx*w1),Y(y1+ny*w1));x.lineTo(X(x2+nx*w2),Y(y2+ny*w2));x.lineTo(X(x2-nx*w2),Y(y2-ny*w2));x.lineTo(X(x1-nx*w1),Y(y1-ny*w1));x.closePath();x.fill();
      x.beginPath();x.arc(X(x1),Y(y1),w1*k,0,7);x.fill();x.beginPath();x.arc(X(x2),Y(y2),w2*k,0,7);x.fill();
    };
    x.fillRect(X(-30),Y(0),60*k,8*k);x.fillRect(X(-25),Y(8),50*k,30*k);x.fillRect(X(-32),Y(38),64*k,8*k);
    x.beginPath();x.moveTo(X(-17),Y(-128));x.quadraticCurveTo(X(-34),Y(-96),X(-30),Y(-44));x.quadraticCurveTo(X(-18),Y(-36),X(-6),Y(-48));x.lineTo(X(6),Y(-120));x.closePath();x.fill();
    limb(-7,-78,-9,-40,7,5.5);limb(-9,-40,-10,-4,5.5,4);
    limb(7,-78,11,-41,7,5.5);limb(11,-41,15,-4,5.5,4);
    x.fillRect(X(-15),Y(-5),13*k,5*k);x.fillRect(X(11),Y(-5),13*k,5*k);
    x.beginPath();x.moveTo(X(-13),Y(-90));x.lineTo(X(13),Y(-90));x.lineTo(X(16),Y(-64));x.lineTo(X(-16),Y(-64));x.closePath();x.fill();
    x.beginPath();x.moveTo(X(-20),Y(-128));x.quadraticCurveTo(X(0),Y(-133),X(20),Y(-128));x.lineTo(X(13),Y(-88));x.lineTo(X(-13),Y(-88));x.closePath();x.fill();
    x.fillRect(X(-4),Y(-138),8*k,10*k);
    x.beginPath();x.ellipse(X(0),Y(-146),8.5*k,10*k,0,0,7);x.fill();
    x.beginPath();x.moveTo(X(-12),Y(-150));x.quadraticCurveTo(X(0),Y(-180),X(12),Y(-150));x.quadraticCurveTo(X(0),Y(-162),X(-12),Y(-150));x.closePath();x.fill();
    limb(-19,-125,-30,-108,5,4.2);limb(-30,-108,-34,-126,4.2,3.6);
    x.lineWidth=2.2*k;x.beginPath();x.moveTo(X(-34),Y(-178));x.lineTo(X(-34),Y(0));x.stroke();
    x.beginPath();x.moveTo(X(-34),Y(-196));x.lineTo(X(-37.5),Y(-180));x.lineTo(X(-34),Y(-174));x.lineTo(X(-30.5),Y(-180));x.closePath();x.fill();
    limb(19,-125,26,-104,5,4.2);
    x.beginPath();x.ellipse(X(27),Y(-98),17*k,22*k,0,0,7);x.fill();
  }
  const fk=1.5*s,fy=py-46*fk,rim='rgba(255,196,128,.6)';
  figure(sx-1.4*d,fy,fk,rim);figure(sx+1.4*d,fy,fk,rim);figure(sx,fy-1.2*d,fk,rim);
  figure(sx,fy,fk,dark);
  g=x.createRadialGradient(W/2,H*.45,H*.3,W/2,H*.45,H*.78);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');
  x.fillStyle=g;x.fillRect(0,0,W,H);
}
/* морская карта в партии */
function paintSea(x,W,H,d){
  const rr=(a,b)=>a+Math.random()*(b-a),s=Math.min(W,H)/400;
  let g=x.createRadialGradient(W*.5,H*.38,0,W*.5,H*.38,Math.max(W,H)*.75);
  g.addColorStop(0,'#23688f');g.addColorStop(.55,'#154564');g.addColorStop(1,'#0a2032');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createRadialGradient(W*.5,-H*.1,0,W*.5,-H*.1,H*.75);
  g.addColorStop(0,'rgba(255,214,130,.3)');g.addColorStop(.5,'rgba(255,190,110,.07)');g.addColorStop(1,'rgba(255,190,110,0)');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<34;i++){x.fillStyle=Math.random()<.5?'rgba(6,24,40,.1)':'rgba(70,160,190,.07)';x.beginPath();x.arc(rr(0,W),rr(0,H),rr(40,140)*s,0,7);x.fill();}
  const c1=[W*.14,H*.25],c2=[W*.86,H*.66];
  x.lineWidth=d;x.strokeStyle='rgba(242,193,78,.06)';
  [c1,c2].forEach(c=>{for(let i=0;i<16;i++){const a=i/16*6.283;x.beginPath();x.moveTo(c[0],c[1]);x.lineTo(c[0]+Math.cos(a)*W*2,c[1]+Math.sin(a)*W*2);x.stroke();}});
  x.lineCap='round';
  for(let i=0;i<380;i++){
    const px=rr(0,W),py=rr(0,H),l=rr(5,12)*s;x.strokeStyle='rgba(255,255,255,'+rr(.05,.13).toFixed(2)+')';x.lineWidth=1.2*s;
    x.beginPath();x.moveTo(px-l,py);x.quadraticCurveTo(px-l/2,py-3*s,px,py);x.quadraticCurveTo(px+l/2,py+3*s,px+l,py);x.stroke();
  }
  const rose=(cx,cy,R0)=>{
    x.save();x.translate(cx,cy);x.strokeStyle='#f2c14e';x.fillStyle='#f2c14e';x.lineWidth=1.2*d;
    x.globalAlpha=.2;x.beginPath();x.arc(0,0,R0,0,7);x.stroke();x.beginPath();x.arc(0,0,R0*.72,0,7);x.stroke();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,L=i%2?R0*.62:R0*1.18,w=R0*.11;
      x.globalAlpha=.22;x.beginPath();x.moveTo(Math.cos(a)*L,Math.sin(a)*L);x.lineTo(Math.cos(a+1.571)*w,Math.sin(a+1.571)*w);x.lineTo(0,0);x.closePath();x.fill();
      x.globalAlpha=.09;x.beginPath();x.moveTo(Math.cos(a)*L,Math.sin(a)*L);x.lineTo(Math.cos(a-1.571)*w,Math.sin(a-1.571)*w);x.lineTo(0,0);x.closePath();x.fill();
    }
    x.restore();
  };
  rose(c1[0],c1[1],46*s);rose(c2[0],c2[1],34*s);
  g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');
  x.fillStyle=g;x.fillRect(0,0,W,H);
}
let bgMode='';
function paintBg(force){
  const mode=G?'sea':'menu';
  if(!force&&mode===bgMode)return;
  const c=$('sky');if(!c)return;
  bgMode=mode;
  const d=Math.min(window.devicePixelRatio||1,2),W=c.width=Math.round(innerWidth*d),H=c.height=Math.round(innerHeight*d),x=c.getContext('2d');
  try{if(mode==='sea')paintSea(x,W,H,d);else paintMenu(x,W,H,d);}catch(e){}
}

/* ===== 6. ГЕНЕРАЦИЯ КАРТЫ: форма из списка, содержимое случайное, но сбалансированное ===== */
function genMap(mi){
  const H=B.hexes,idx=H.map((_,i)=>i),land=H.map(()=>false),hot=n=>n===6||n===8;
  MAPS[mi].r.forEach((row,ri)=>{
    const r=ri-RAD,q0=Math.max(-RAD,-RAD-r);
    for(let k=0;k<row.length;k++)if(row[k]==='#'){const j=B.hm[(q0+k)+','+r];if(j!==undefined)land[j]=true;}
  });
  const split=ok=>{
    const c={};let n=0;const size=[];
    idx.forEach(i=>{
      if(!ok(i)||c[i]!==undefined)return;
      const id=n++,st=[i];c[i]=id;size[id]=0;
      while(st.length){const z=st.pop();size[id]++;H[z].nb.forEach(j=>{if(ok(j)&&c[j]===undefined){c[j]=id;st.push(j);}});}
    });
    return {c:c,n:n,size:size};
  };
  const wat=split(i=>!land[i]),seaId={};
  idx.forEach(i=>{if(!land[i]&&H[i].nb.length<6)seaId[wat.c[i]]=1;});
  const sea=H.map((_,i)=>!land[i]&&!!seaId[wat.c[i]]);
  const L=idx.filter(i=>land[i]),ln=i=>H[i].nb.filter(j=>land[j]).length;
  const lc=split(i=>land[i]);let main=0;
  lc.size.forEach((n,id)=>{if(n>lc.size[main])main=id;});
  const bigL=id=>id===main||lc.size[id]>=8,isMain=i=>bigL(lc.c[i]);
  let dc=L.filter(i=>isMain(i)&&ln(i)>=4);if(!dc.length)dc=L;
    const ctr=B.hm['0,0'],desert=MAPS[mi].mid&&land[ctr]?ctr:dc[Math.floor(Math.random()*dc.length)],cells=L.filter(i=>i!==desert);
  /* ресурсы: 7 пшеницы, 7 овец, 7 дерева, 6 кирпича, 6 камня */
  let res={};
  for(let att=0;att<300;att++){
    const nC=cells.length,bq=Math.floor(nC/5),left={w:bq,s:bq,t:bq,b:bq,r:bq},out={};
    ['w','s','t','b','r'].slice(0,nC-bq*5).forEach(r=>{left[r]++;});
    shuffle(cells.slice()).forEach(i=>{
      const cnt={};H[i].nb.forEach(j=>{if(out[j])cnt[out[j]]=(cnt[out[j]]||0)+1;});
      let bst=null,bv=1e9;
      R.forEach(r=>{if(left[r]<=0)return;const v=(cnt[r]||0)*10-left[r]+Math.random()*2.5;if(v<bv){bv=v;bst=r;}});
      if(!bst)bst=R[Math.floor(Math.random()*5)];
      out[i]=bst;left[bst]--;
    });
    res=out;
    if(!cells.some(i=>H[i].nb.filter(j=>out[j]===out[i]).length>1))break;
  }
  const pool=cells.map((_,k)=>NUMS[k%NUMS.length]),avg=pool.reduce((s,n)=>s+pipOf(n),0)/pool.length;
  let best=null,bestDev=1e9;
  for(let att=0;att<600;att++){
    const hn={},hs=shuffle(pool.filter(hot)),cold=shuffle(pool.filter(n=>!hot(n))),per={};let hc=0;
    shuffle(cells.slice()).forEach(i=>{
      if(hc>=hs.length||ln(i)===0||(per[res[i]]||0)>=2)return;
      if(H[i].nb.some(j=>hn[j]&&hot(hn[j])))return;
      hn[i]=hs[hc++];per[res[i]]=(per[res[i]]||0)+1;
    });
    if(hc<hs.length||R.some(r=>!per[r]))continue;
    let ok=true;
    shuffle(cells.filter(i=>!hn[i])).forEach(i=>{
      if(!ok)return;
      let k=-1;
      for(let z=0;z<cold.length;z++){if(!H[i].nb.some(j=>hn[j]===cold[z])){k=z;break;}}
      if(k<0){ok=false;return;}
      hn[i]=cold.splice(k,1)[0];
    });
    if(!ok)continue;
    let dev=0;
    R.forEach(r=>{
      const c=cells.filter(i=>res[i]===r);if(!c.length)return;
      dev=Math.max(dev,Math.abs(c.reduce((s,i)=>s+pipOf(hn[i]),0)/c.length-avg));
    });
    for(let id=0;id<lc.n;id++){
      if(lc.size[id]<5)continue;
      const c=cells.filter(i=>lc.c[i]===id);
      if(c.length)dev=Math.max(dev,Math.abs(c.reduce((s,i)=>s+pipOf(hn[i]),0)/c.length-avg));
    }
    if(dev<bestDev){bestDev=dev;best=hn;}
    if(dev<=.45)break;
  }
  if(!best){best={};const sh=shuffle(pool.slice());cells.forEach((i,k)=>{best[i]=sh[k];});}
  const hr=H.map((_,i)=>land[i]?(i===desert?'d':res[i]):(sea[i]?'S':'L')),hnA=H.map((_,i)=>best[i]||0);
  /* порты */
  const ring={},all=[];
  const free=c=>{const e=B.edges[c.e];return !ring[e.a]&&!ring[e.b];};
  const take=c=>{const e=B.edges[c.e];ring[e.a]=ring[e.b]=1;c.m=markOf(c.e,c.h);all.push(c);return c;};
  const gap=m=>all.reduce((d,p)=>Math.min(d,Math.hypot(m[0]-p.m[0],m[1]-p.m[1])),400);
  const coast=fn=>{const o=[];B.edges.forEach((e,ei)=>{
    const l=e.hs.filter(h=>land[h]);if(l.length!==1)return;
    const w=e.hs.length===1?-1:(e.hs[0]===l[0]?e.hs[1]:e.hs[0]);
    if(fn(l[0],w))o.push({e:ei,h:l[0]});});return o;};
  const top1=(list,sc)=>{let b=null,bs=-1e9;list.forEach(c=>{if(!free(c))return;const v=sc(c,markOf(c.e,c.h));if(v>bs){bs=v;b=c;}});return b;};
  for(let id=0;id<lc.n;id++){
    if(bigL(id))continue;
    const c=top1(coast(h=>lc.c[h]===id),(q,m)=>{
      let d=1e9;L.forEach(j=>{if(j!==q.h)d=Math.min(d,Math.hypot(m[0]-H[j].cx,m[1]-H[j].cy));});
      return Math.min(d,400-Math.abs(m[0]),380-Math.abs(m[1]))+Math.min(gap(m),60)+Math.random()*8;
    });
    if(c)take(c);
  }
  for(let id=0;id<wat.n;id++){
    if(seaId[id])continue;
    const c=top1(coast((h,w)=>w>=0&&wat.c[w]===id&&isMain(h)),(q,m)=>Math.min(gap(m),120)+Math.random()*40);
    if(c)take(c);
  }
  const near=c=>{const e=B.edges[c.e],s={};[e.a,e.b].forEach(v=>{B.verts[v].hs.forEach(h=>{if(land[h])s[hr[h]]=1;});});return s;};
  const used={};
  all.forEach(c=>{
    const nr=near(c);
    c.t=shuffle(R.slice()).sort((a,b)=>((used[a]||0)-(used[b]||0))||((nr[a]?1:0)-(nr[b]?1:0)))[0];
    used[c.t]=(used[c.t]||0)+1;
  });
  const special=all.slice(),mid=c=>{const e=B.edges[c.e],a=B.verts[e.a],b=B.verts[e.b];return [(a.x+b.x)/2,(a.y+b.y)/2];};
  const picks=[],target=Math.max(6,9-Math.ceil(special.length/2)),cand=shuffle(coast((h,w)=>isMain(h)&&(w<0||sea[w])));
  while(picks.length<target){
    let bc=null,bd=-1;
    cand.forEach(c=>{
      if(!free(c)||gap(markOf(c.e,c.h))<55)return;
      const m=mid(c);let d=600;picks.forEach(p=>{const z=mid(p);d=Math.min(d,Math.hypot(m[0]-z[0],m[1]-z[1]));});
      if(d<95)return;
      const dj=d*(.8+Math.random()*.4);if(dj>bd){bd=dj;bc=c;}
    });
    if(!bc)break;
    picks.push(take(bc));
  }
  let types=shuffle(R.filter(r=>!used[r]));
  while(types.length<2)types.push(R[Math.floor(Math.random()*5)]);
  while(types.length<picks.length)types.push('*');
  types=types.slice(0,picks.length);
  const nr=picks.map(near);let bt=types,bp=1e9;
  for(let t=0;t<150;t++){
    const ty=shuffle(types.slice());let pen=0;ty.forEach((z,k)=>{if(z!=='*'&&nr[k][z])pen++;});
    if(pen<bp){bp=pen;bt=ty;if(!pen)break;}
  }
  picks.forEach((c,k)=>{c.t=bt[k];});
  return {hr:hr,hn:hnA,ports:special.concat(picks).map(c=>({e:c.e,h:c.h,t:c.t})),rob:desert};
}

/* ===== 7. ПРАВИЛА ===== */
/* list: [{n:имя,u:код устройства,c:цвет}] — порядок хода каждый раз случайный */
function newGame(list){
  const mi=SET.map>=0&&SET.map<MAPS.length?SET.map:Math.floor(Math.random()*MAPS.length),M=genMap(mi),deck=[];
  const ps=shuffle(list.map(p=>({n:p.n,u:p.u||'',c:p.c}))),n=ps.length,used={};
  ps.forEach(p=>{let c=p.c;if(!(c>=0&&c<PC.length)||used[c]){c=0;while(used[c])c++;}used[c]=1;p.c=c;});
  DECK.forEach(d=>{for(let i=0;i<d[1];i++)deck.push(d[0]);});
  shuffle(deck);
  const order=[];
  for(let i=0;i<n;i++)order.push(i);
  for(let i=n-1;i>=0;i--)order.push(i);
  G={id:Math.random().toString(36).slice(2),map:mi,goal:SET.vp,lim:SET.lim,tt:net.mode==='local'?0:SET.tt,hr:M.hr,hn:M.hn,ports:M.ports,
    vo:B.verts.map(()=>-1),vl:B.verts.map(()=>0),eo:B.edges.map(()=>-1),tm:{},deck:deck,order:order,
    players:ps.map(p=>({name:p.n,u:p.u,c:p.c,res:zero(),cards:[],fresh:[],scouts:0,len:0,idle:0,out:0,skip:0})),need:ps.map(()=>0),
    base:ps.map(zero),ack:ps.map(()=>0),
    cur:0,phase:'setup',sub:'post',step:0,lastV:-1,dice:[0,0],rolls:0,turns:0,rob:M.rob,ret:'main',r7:0,victims:[],short:[],
    played:false,free:0,offer:null,offEnd:'',offN:0,longest:-1,fleet:-1,lastFleet:-1,winner:-1,bolts:null,boltFx:null,
    dl:0,dk:'',rt:0,now:0,logN:0,log:[],
    st:{dice:[0,0,0,0,0,0,0,0,0,0,0,0,0],p:ps.map(()=>({got:0,roads:0,posts:0,domes:0,devs:0,trades:0,bank:0,stole:0,robbed:0,lost:0,bolts:0}))}};
  log('Карта «'+MAPS[mi].n+'». Расстановка: по 2 деревни и 2 дороги');
  if(net.mode==='host')net.me=Math.max(0,G.players.findIndex(p=>p.u===CID));
  clock();
}
const isLand=h=>G.hr[h]!=='S'&&G.hr[h]!=='L';
const vLand=v=>B.verts[v].hs.some(isLand);
const eLand=e=>B.edges[e].hs.some(isLand);
const vFree=v=>G.vo[v]<0&&vLand(v)&&B.verts[v].es.every(ei=>G.vo[other(ei,v)]<0);
const vLinked=(v,p)=>B.verts[v].es.some(ei=>G.eo[ei]===p);
const bankLeft=r=>Math.max(0,(G.cap||BANK)-G.players.reduce((s,p)=>s+p.res[r],0));
const isT=v=>!!(G.tm&&G.tm[v]);
const myTemples=p=>Object.keys(G.tm||{}).map(Number).filter(v=>G.vo[v]===p);
const boltsUsed=()=>G.bolts&&G.bolts.t===(G.turns||0)?G.bolts.n:0;
const boltsLeft=p=>myTemples(p).length?BOLTMAX-boltsUsed():0;
const upCount=p=>{let n=0;G.vo.forEach((o,v)=>{if(o===p&&G.vl[v]===1&&!isT(v))n++;});return n;};
function eOk(ei,p){
  const e=B.edges[ei];if(G.eo[ei]>=0||!eLand(ei))return false;
  if(G.phase==='setup')return G.sub==='route'&&(e.a===G.lastV||e.b===G.lastV);
  return [e.a,e.b].some(v=>G.vo[v]===p||(G.vo[v]<0&&vLinked(v,p)));
}
function vOk(v,p){return vFree(v)&&(G.phase==='setup'?G.sub==='post':vLinked(v,p));}
/* мост и дорога — из одного запаса, храм и деревня — тоже */
function pcsLeft(p,k){
  let n=0;
  if(k==='route'||k==='bridge'){G.eo.forEach(o=>{if(o===p)n++;});return LIM.route-n;}
  const l=k==='dome'?2:1;G.vo.forEach((o,v)=>{if(o===p&&G.vl[v]===l)n++;});
  return (k==='dome'?LIM.dome:LIM.post)-n;
}
/* к какому куску суши относится клетка */
let LANDC={id:null,c:null};
function landComp(){
  if(LANDC.id===G.id)return LANDC.c;
  const c={};let n=0;
  B.hexes.forEach((_,i)=>{
    if(!isLand(i)||c[i]!==undefined)return;
    const id=n++,st=[i];c[i]=id;
    while(st.length){B.hexes[st.pop()].nb.forEach(j=>{if(isLand(j)&&c[j]===undefined){c[j]=id;st.push(j);}});}
  });
  LANDC={id:G.id,c:c};return c;
}
function vComp(v){const h=B.verts[v].hs.filter(z=>isLand(z))[0];return h===undefined?-1:landComp()[h];}
/* мост: ребро целиком над водой, а его концы стоят на разных кусках суши */
function isBridge(ei){
  if(eLand(ei))return false;
  const a=vComp(B.edges[ei].a),b=vComp(B.edges[ei].b);
  return a>=0&&b>=0&&(a!==b||B.edges[ei].hs.every(h=>G.hr[h]==='L'));
}
function brOk(ei,p){
  if(G.eo[ei]>=0||!isBridge(ei))return false;
  return [B.edges[ei].a,B.edges[ei].b].some(v=>vLinked(v,p)&&(G.vo[v]<0||G.vo[v]===p));
}
function rate(p,r){
  let best=4;
  G.ports.forEach(pt=>{
    const e=B.edges[pt.e];if(G.vo[e.a]!==p&&G.vo[e.b]!==p)return;
    if(pt.t===r)best=Math.min(best,2);else if(pt.t==='*')best=Math.min(best,3);
  });
  return best;
}
/* обмен с банком: каждый ресурс отдаётся порциями по своему курсу, за порцию банк даёт 1 любой */
function bankDeal(p,give,get){
  let n=0;const bad=[];
  R.forEach(r=>{const g=give[r]||0;if(!g)return;const k=rate(p,r);if(g%k)bad.push(r);n+=Math.floor(g/k);});
  const want=sumR(get),none=R.filter(r=>(get[r]||0)>bankLeft(r)),same=R.some(r=>give[r]>0&&get[r]>0);
  return {n:n,want:want,bad:bad,none:none,ok:n>0&&n===want&&!bad.length&&!none.length&&!same};
}
const vpCards=i=>G.players[i].cards.concat(G.players[i].fresh).filter(c=>c==='vp').length;
function score(i,secret){
  let s=0;
  G.vo.forEach((o,v)=>{if(o===i)s+=G.vl[v];});
  if(G.longest===i)s+=2;
  if(G.fleet===i)s+=2;
  if(secret)s+=vpCards(i);
  return s;
}
function longestOf(p){
  let best=0;const used={};
  const dfs=(v,len)=>{
    if(len>best)best=len;
    if(len>0&&G.vo[v]>=0&&G.vo[v]!==p)return;
    B.verts[v].es.forEach(ei=>{if(G.eo[ei]!==p||used[ei])return;used[ei]=1;dfs(other(ei,v),len+1);used[ei]=0;});
  };
  for(let v=0;v<B.verts.length;v++)dfs(v,0);
  return best;
}
function takeRandom(q){
  const pool=[];R.forEach(r=>{for(let i=0;i<q.res[r];i++)pool.push(r);});
  if(!pool.length)return null;
  const r=pool[Math.floor(Math.random()*pool.length)];q.res[r]--;return r;
}
/* что именно украли, видят только вор и жертва; у гостя кража приходит от хозяина */
function steal(p,w){
  if(PRED)return;
  const r=takeRandom(G.players[w]);
  if(r){G.players[p].res[r]++;ST(p,'stole');ST(w,'robbed');log(G.players[p].name+' крадёт карту у '+G.players[w].name,p,0,{a:p,b:w,r:r});}
}
function robDone(){G.phase=G.ret;G.r7=0;}
function closeOffer(why){G.offer=null;G.offEnd=why;}
function doTrade(w){
  const o=G.offer,C=G.players[G.cur],W=G.players[w];
  if(!can(C,o.give)){closeOffer('cancel');return;}
  if(!can(W,o.get)){o.yes=o.yes.filter(z=>z!==w);return;}
  pay(C,o.give);pay(W,o.get);
  R.forEach(r=>{W.res[r]+=o.give[r]||0;C.res[r]+=o.get[r]||0;});
  ST(G.cur,'trades');ST(w,'trades');
  log(C.name+' отдаёт '+fmtT(o.give)+' и получает '+fmtT(o.get)+' от '+W.name,G.cur);
  closeOffer('ok');
}
function fleetFix(){
  let b=-1,bv=2,tie=false;
  G.players.forEach((q,k)=>{if(q.out)return;if(q.scouts>bv){bv=q.scouts;b=k;tie=false;}else if(q.scouts===bv)tie=true;});
  G.fleet=tie?-1:b;
}
/* начало хода: кубики бросаются сами (у гостя — придут от хозяина) */
function startTurn(){
  G.phase='roll';G.played=false;G.free=0;G.r7=0;
  G.base=G.players.map(q=>Object.assign({},q.res));
  if(!PRED)rollDice();
}
function nextTurn(){
  const n=G.players.length;
  if(G.offer)closeOffer('cancel');
  for(let k=0;k<n;k++){
    G.cur=(G.cur+1)%n;const Q=G.players[G.cur];
    if(Q.out)continue;
    G.turns=(G.turns||0)+1;
    if(Q.skip){Q.skip=0;log(Q.name+' пропускает ход — остракизм',G.cur,1);continue;}
    startTurn();return;
  }
  startTurn();
}
function endTurn(){const P=G.players[G.cur];P.cards=P.cards.concat(P.fresh);P.fresh=[];nextTurn();}
function setupNext(){
  while(G.step<G.order.length&&G.players[G.order[G.step]].out)G.step++;
  if(G.step>=G.order.length){
    G.cur=Math.max(0,G.players.findIndex(q=>!q.out));
    log('Игра началась!',-1,1);startTurn();
  }else{G.cur=G.order[G.step];G.sub='post';}
}
function rollDice(){
  const p=G.cur,P=G.players[p];
  G.dice=[d6(),d6()];G.rolls=(G.rolls||0)+1;G.short=[];G.rt=Date.now();
  const s=G.dice[0]+G.dice[1];
  if(G.st)G.st.dice[s]++;
  log(P.name+' бросает кости: '+G.dice[0]+'+'+G.dice[1]+' = '+s,p,1);
  if(s===7){
    const lim=G.lim||7;
    G.need=G.players.map(q=>!q.out&&tot(q)>lim?Math.floor(tot(q)/2):0);
    G.ret='main';G.r7=1;G.phase=G.need.some(z=>z>0)?'discard':'rob';
    return;
  }
  const dem={},got=G.players.map(()=>zero());let blocked='';
  R.forEach(r=>{dem[r]=G.players.map(()=>0);});
  B.hexes.forEach((h,hi)=>{
    if(G.hn[hi]!==s||!dem[G.hr[hi]])return;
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
  G.phase='main';
}
/* одно действие игрока. Проверяет всё сама, поэтому одинаково работает у хозяина и в предсказании у гостя */
function step(p,a){
  const P=G.players[p],mine=p===G.cur,t=a.t;
  if(!P||P.out)return;
  if(t==='discard'){
    if(G.phase!=='discard'||!(G.need[p]>0))return;
    const g=clean(a.give),n=sumR(g);
    if(n!==G.need[p]||!can(P,g))return;
    pay(P,g);G.need[p]=0;ST(p,'lost',n);log(P.name+' сбрасывает '+fmtT(g),p);
    if(!G.need.some(z=>z>0))G.phase='rob';
    return;
  }
  if(t==='accept'||t==='decline'){
    const o=G.offer;if(!o||mine)return;
    o.yes=o.yes.filter(z=>z!==p);o.no=o.no.filter(z=>z!==p);
    if(t==='accept'){
      if(!can(P,o.get))return;
      o.yes.push(p);
      if(alive()===2)doTrade(p);
    }else{
      o.no.push(p);
      if(o.no.length>=alive()-1){log('На обмен никто не согласился');closeOffer('no');}
    }
    return;
  }
  if(!mine)return;
  const main=G.phase==='main';
  if(t==='confirm'){if(G.offer&&G.offer.yes.indexOf(a.who)>=0)doTrade(a.who);}
  else if(t==='rob'){
    if(G.phase!=='rob'||!B.hexes[a.h]||a.h===G.rob||!isLand(a.h))return;
    G.rob=a.h;
    log(P.name+' отправляет разбойника '+(R.indexOf(G.hr[a.h])>=0?'на §'+G.hr[a.h]+' '+G.hn[a.h]:'в Maxtel'),p);
    const vic=[];
    B.hexes[a.h].vs.forEach(v=>{const o=G.vo[v];if(o>=0&&o!==p&&vic.indexOf(o)<0&&tot(G.players[o])>0)vic.push(o);});
    if(vic.length>1){G.victims=vic;G.phase='steal';}
    else{if(vic.length)steal(p,vic[0]);robDone();}
  }
  else if(t==='steal'){
    if(G.phase!=='steal'||G.victims.indexOf(a.who)<0)return;
    steal(p,a.who);robDone();
  }
  else if(t==='post'||t==='temple'){
    const v=a.v,tm=t==='temple';if(!B.verts[v]||!vOk(v,p))return;
    if(G.phase==='setup'){
      if(tm)return;
      G.vo[v]=p;G.vl[v]=1;G.lastV=v;G.sub='route';ST(p,'posts');
      log(P.name+' ставит деревню',p);
      if(G.step>=G.players.length){
        const g=zero();
        B.verts[v].hs.forEach(h=>{const r=G.hr[h];if(R.indexOf(r)>=0&&bankLeft(r)>0){P.res[r]++;g[r]++;}});
        if(sumR(g))log(P.name+' получает '+fmtT(g),p);
      }
    }else if(main){
      const c=tm?COST.temple:COST.post;
      if(!can(P,c)||pcsLeft(p,'post')<=0)return;
      pay(P,c);G.vo[v]=p;G.vl[v]=1;ST(p,'posts');
      if(tm){if(!G.tm)G.tm={};G.tm[v]=1;log(P.name+' возводит храм',p);}else log(P.name+' строит деревню',p);
    }
  }
  else if(t==='route'){
    const e=a.e;if(!B.edges[e]||!eOk(e,p))return;
    if(G.phase==='setup'){G.eo[e]=p;G.step++;ST(p,'roads');setupNext();}
    else if(main){
      if(pcsLeft(p,'route')<=0)return;
      let fr='';
      if(G.free>0){G.free--;fr=' (бесплатно)';}
      else if(can(P,COST.route))pay(P,COST.route);
      else return;
      G.eo[e]=p;ST(p,'roads');log(P.name+' строит дорогу'+fr,p);
    }
  }
  else if(t==='bridge'){
    const e=a.e;
    if(!main||!B.edges[e]||!brOk(e,p)||!can(P,COST.bridge)||pcsLeft(p,'route')<=0)return;
    pay(P,COST.bridge);G.eo[e]=p;ST(p,'roads');log(P.name+' строит мост',p);
  }
  else if(t==='dome'){
    const v=a.v;
    if(!main||!B.verts[v]||G.vo[v]!==p||G.vl[v]!==1||isT(v)||!can(P,COST.dome)||pcsLeft(p,'dome')<=0)return;
    pay(P,COST.dome);G.vl[v]=2;ST(p,'domes');log(P.name+' строит полис',p);
  }
  else if(t==='buy'){
    if(!main||!G.deck.length||!can(P,COST.tech))return;
    pay(P,COST.tech);P.fresh.push(G.deck.pop());ST(p,'devs');log(P.name+' берёт карту развития',p);
  }
  else if(t==='card'){
    const k=a.k,i=P.cards.indexOf(k);
    if(!main||i<0||k==='vp'||G.played)return;
    if(k==='supply'){
      if(R.indexOf(a.r)<0||R.indexOf(a.r2)<0)return;
      if(a.r===a.r2?bankLeft(a.r)<2:(bankLeft(a.r)<1||bankLeft(a.r2)<1))return;
    }
    if(k==='mono'&&R.indexOf(a.r)<0)return;
    if(k==='up'&&(!B.verts[a.v]||G.vo[a.v]!==p||G.vl[a.v]!==1||isT(a.v)||pcsLeft(p,'dome')<=0))return;
    const Q=k==='skip'?G.players[a.who]:null;
    if(k==='skip'&&(!Q||a.who===p||Q.out||Q.skip))return;
    P.cards.splice(i,1);G.played=true;
    if(k==='scout'){
      log(P.name+' играет «Гоплит»',p);
      P.scouts++;
      if(P.scouts>=3&&(G.fleet<0||P.scouts>G.players[G.fleet].scouts))G.fleet=p;
      G.ret='main';G.phase='rob';
    }
    else if(k==='routes'){G.free=2;log(P.name+' играет «Строители»: 2 дороги бесплатно',p);}
    else if(k==='supply'){const g=zero();g[a.r]++;g[a.r2]++;R.forEach(r=>{P.res[r]+=g[r];});log(P.name+' играет «Дары Деметры» и берёт '+fmtT(g),p);}
    else if(k==='up'){G.vl[a.v]=2;ST(p,'domes');log(P.name+' играет «Зодчий»: деревня стала полисом',p);}
    else if(k==='mono'){
      let n=0;
      G.players.forEach(q=>{if(q!==P){n+=q.res[a.r];q.res[a.r]=0;}});
      P.res[a.r]+=n;log(P.name+' играет «Дань» и забирает у всех §'+a.r+'×'+n,p);
    }
    else if(k==='skip'){Q.skip=1;log(P.name+' играет «Остракизм»: '+Q.name+' пропустит следующий ход',p,1);}
  }
  else if(t==='bankm'){
    if(!main)return;
    const g=clean(a.give),w=clean(a.get),d=bankDeal(p,g,w);
    if(!d.ok||!can(P,g))return;
    pay(P,g);R.forEach(r=>{P.res[r]+=w[r]||0;});ST(p,'bank',d.n);
    log(P.name+' меняет с банком '+fmtT(g)+' на '+fmtT(w),p);
  }
  else if(t==='offer'){
    if(!main)return;
    const g=clean(a.give),w=clean(a.get);
    if(!Object.keys(g).length||!Object.keys(w).length||!can(P,g))return;
    G.offN=(G.offN||0)+1;
    G.offer={id:G.id+'-'+G.offN,give:g,get:w,yes:[],no:[]};
    log(P.name+' предлагает '+fmtT(g)+' за '+fmtT(w),p);
  }
  else if(t==='cancel'){if(G.offer){log(P.name+' отменяет обмен',p);closeOffer('cancel');}}
  else if(t==='bolt'){
    const e=a.e,w=B.edges[e]?G.eo[e]:-1;
    if(!main||w===undefined||w<0||w===p||boltsLeft(p)<=0||!can(P,COST.bolt))return;
    const E=B.edges[e],mx=(B.verts[E.a].x+B.verts[E.b].x)/2,my=(B.verts[E.a].y+B.verts[E.b].y)/2;
    const from=myTemples(p).sort((x,y)=>Math.hypot(B.verts[x].x-mx,B.verts[x].y-my)-Math.hypot(B.verts[y].x-mx,B.verts[y].y-my))[0];
    pay(P,COST.bolt);G.eo[e]=-1;
    G.bolts={t:G.turns||0,n:boltsUsed()+1};
    G.boltFx={n:(G.boltFx?G.boltFx.n:0)+1,e:e,v:from,p:p,w:w};
    ST(p,'bolts');
    log(P.name+' приносит в жертву §s×2, молния сжигает '+(eLand(e)?'дорогу':'мост')+' игрока '+G.players[w].name,p,1);
  }
  else if(t==='end'){if(main)endTurn();}
}
function settle(){
  if(G.offer&&!can(G.players[G.cur],G.offer.give))closeOffer('cancel');
  const L=G.players.map((q,i)=>q.out?0:longestOf(i));
  G.players.forEach((p,i)=>{p.len=L[i];});
  const mx=Math.max.apply(null,L),was=G.longest,wf=G.lastFleet;
  if(mx<5)G.longest=-1;
  else if(!(G.longest>=0&&L[G.longest]===mx)){
    const c=[];L.forEach((l,i)=>{if(l===mx)c.push(i);});
    G.longest=c.length===1?c[0]:-1;
  }
  if(G.longest>=0&&G.longest!==was)log('Самый большой комплекс у '+G.players[G.longest].name+': +2 очка',G.longest,1);
  if(G.fleet>=0&&G.fleet!==wf)log('Самое сильное войско у '+G.players[G.fleet].name+': +2 очка',G.fleet,1);
  G.lastFleet=G.fleet;
  if(G.phase!=='setup'&&G.phase!=='over'&&!G.players[G.cur].out&&score(G.cur,true)>=(G.goal||10)){
    G.winner=G.cur;G.phase='over';if(G.offer)closeOffer('cancel');log('Победа: '+G.players[G.cur].name+'!',G.cur,1);
  }
  clock();
}
/* игрок вышел или три хода подряд молчал: постройки сносим, карты развития — в колоду, ресурсы сгорают */
function dropPlayer(i,why){
  const P=G.players[i];if(!P||P.out||G.phase==='over')return;
  G.vo.forEach((o,v)=>{if(o===i){G.vo[v]=-1;G.vl[v]=0;if(G.tm)delete G.tm[v];}});
  G.eo.forEach((o,e)=>{if(o===i)G.eo[e]=-1;});
  G.deck=shuffle(G.deck.concat(P.cards,P.fresh));
  P.cards=[];P.fresh=[];P.res=zero();P.scouts=0;P.len=0;P.skip=0;P.out=1;G.need[i]=0;
  log(P.name+(why==='idle'?' пропустил '+IDLE_MAX+' хода подряд':' вышел из игры')+' — постройки снесены, карты сгорели',i,1);
  if(G.fleet===i)fleetFix();
  if(G.longest===i)G.longest=-1;
  const o=G.offer;
  if(o){if(i===G.cur)closeOffer('cancel');else{o.yes=o.yes.filter(z=>z!==i);o.no=o.no.filter(z=>z!==i);}}
  const left=[];G.players.forEach((q,k)=>{if(!q.out)left.push(k);});
  if(left.length<2){
    G.winner=left.length?left[0]:-1;G.phase='over';
    if(left.length)log('Победа: '+G.players[left[0]].name+' — соперников не осталось',left[0],1);
    return;
  }
  if(G.phase==='setup'){if(G.order[G.step]===i){G.step++;setupNext();}}
  else if(i===G.cur)nextTurn();
  else if(G.phase==='discard'){if(!G.need.some(z=>z>0))G.phase='rob';}
  else if(G.phase==='steal'){G.victims=G.victims.filter(z=>z!==i);if(!G.victims.length)robDone();}
}

/* ===== 8. ТАЙМЕРЫ (считает только хозяин комнаты) ===== */
/* dk — за что сейчас тикает время: s — расстановка, d — сброс, r — разбойник после семёрки, t — ход */
function clock(){
  let k='';
  if(G.tt&&G.phase!=='over'){
    if(G.phase==='setup')k='s'+G.step+G.sub;
    else if(G.phase==='discard')k='d'+G.rolls;
    else if(G.r7&&(G.phase==='rob'||G.phase==='steal'))k='r'+G.rolls;
    else k='t'+G.turns;
  }
  if(k===G.dk)return;
  G.dk=k;
  if(!k||PRED){G.dl=0;return;}
  const sec=k[0]==='d'?T_DISC:k[0]==='r'?T_ROB:G.tt;
  G.dl=Math.max(Date.now(),(G.rt||0)+T_DICE)+sec*1000;
}
function autoDiscard(){
  G.need.forEach((n,i)=>{
    if(n<=0)return;
    const g=zero(),pool=[];R.forEach(r=>{for(let k=0;k<G.players[i].res[r];k++)pool.push(r);});
    shuffle(pool).slice(0,n).forEach(r=>{g[r]++;});step(i,{t:'discard',give:g});
  });
}
function autoRob(){
  const p=G.cur;
  if(G.phase==='rob'){const hs=[];B.hexes.forEach((_,h)=>{if(isLand(h)&&h!==G.rob)hs.push(h);});step(p,{t:'rob',h:pick(hs)});}
  if(G.phase==='steal')step(p,{t:'steal',who:pick(G.victims)});
}
function autoSetup(){
  const p=G.cur;
  if(G.sub==='post'){
    let bv=-1,bs=-1;
    B.verts.forEach((V,v)=>{if(!vOk(v,p))return;const sc=V.hs.reduce((s,h)=>s+pipOf(G.hn[h]),0)+Math.random();if(sc>bs){bs=sc;bv=v;}});
    if(bv>=0)step(p,{t:'post',v:bv});
  }else{
    const es=[];B.edges.forEach((_,e)=>{if(eOk(e,p))es.push(e);});
    if(es.length)step(p,{t:'route',e:pick(es)});
  }
}
function onTimeout(){
  if(!G||G.phase==='over')return;
  const p=G.cur,P=G.players[p];
  if(G.phase==='discard')autoDiscard();
  else if(G.phase==='setup')autoSetup();
  else if(G.r7&&(G.phase==='rob'||G.phase==='steal'))autoRob();
  else{
    autoRob();
    if(G.phase==='main'){
      P.idle=(P.idle||0)+1;
      log(P.name+' не успел — ход переходит дальше',p);
      if(P.idle>=IDLE_MAX)dropPlayer(p,'idle');else endTurn();
    }
  }
  settle();sync();
}
function hostTick(){if(net.mode==='host'&&G&&G.dl&&G.phase!=='over'&&Date.now()>=G.dl)onTimeout();}
function hostSkip(){if(net.mode==='host'&&G&&G.phase!=='over'&&confirm('Сделать шаг за игрока, который не отвечает?')){ui.modal=null;onTimeout();}}
let lastSec=-1;
function tickUI(){
  const e=$('tmr'),b=$('tb');if(!G||!e)return;
  if(!G.dl||G.phase==='over'){if(e.textContent)e.textContent='';if(b)b.style.width='0';return;}
  const k=(G.dk||'t')[0],dur=(k==='d'?T_DISC:k==='r'?T_ROB:G.tt)||1;
  const now=Date.now()-(net.mode==='join'&&net.skew<1e14?net.skew:0);
  const ms=Math.max(0,Math.min(dur*1000,G.dl-now)),s=Math.ceil(ms/1000),t='⏱ '+s;
  if(e.textContent!==t)e.textContent=t;
  e.classList.toggle('low',s<=10);
  if(b)b.style.width=f1(ms/dur/10)+'%';
  if(s!==lastSec){lastSec=s;const m=net.me;if(net.mode!=='local'&&s>0&&s<=5&&(G.phase==='discard'?G.need[m]>0:G.cur===m))tone(880,.05,'square',.03);}
}

/* ===== 9. СЕТЬ: бесплатная база Firebase, хозяин комнаты — сервер ===== */
function normDb(s){
  s=String(s||'').trim();if(!s)return '';
  if(!/^https?:\/\//i.test(s))s='https://'+s;
  s=s.replace(/^http:/i,'https:').replace(/\.json.*$/,'').replace(/\/+$/,'');
  return /^https:\/\/[A-Za-z0-9.\-]+$/.test(s)?s:'';
}
function dbBase(){return normDb(DB_URL||ls('bs_db'));}
function takeDb(){
  if(DB_URL)return true;
  const el=$('dbu');
  if(el&&el.value.trim()){const v=normDb(el.value);if(!v){toast('Адрес базы должен выглядеть как https://имя.firebasedatabase.app');return false;}lsSet('bs_db',v);}
  if(!dbBase()){toast('Сначала вставь адрес базы Firebase');return false;}
  return true;
}
const netErr=e=>{const m=String(e&&e.message||e);
  if(m.indexOf('401')>=0||m.indexOf('403')>=0)return 'База не пускает: проверь правила (вкладка Rules)';
  if(m.indexOf('404')>=0)return 'База не найдена: проверь адрес';
  return 'Нет связи с базой: проверь адрес и интернет';};
function api(path,method,body){
  const w=!!method&&method!=='GET';
  return fetch(dbBase()+'/rooms/'+net.code+path+'.json'+(w?'?print=silent':''),{method:method||'GET',cache:'no-store',body:body===undefined?undefined:JSON.stringify(body)})
    .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return w?null:r.json();});
}
function post(o){api('/in','POST',o).catch(()=>{toast('Не отправилось — проверь интернет');});}
function esOpen(path,handler){
  const ses=net.ses,es=new EventSource(dbBase()+'/rooms/'+net.code+path+'.json');
  es.addEventListener('put',ev=>{if(net.ses===ses)handler(ev);});
  es.addEventListener('cancel',()=>{if(net.ses===ses)toast('База закрыла доступ: проверь правила');});
  es.onopen=()=>{if(net.ses===ses)net.retry=0;};
  es.onerror=()=>{
    if(net.ses!==ses||es.readyState!==2)return;
    net.retry=(net.retry||0)+1;
    if(net.mode==='join'&&!net.seen&&net.retry>2){toast(netErr('x'));leave();return;}
    if(net.retry>8){toast('Связь с базой пропала — вернись в игру, когда появится интернет');return;}
    setTimeout(()=>{if(net.ses===ses&&net.es===es)net.es=esOpen(path,handler);},1500*net.retry);
  };
  return es;
}
/* хозяин публикует: в полёте не больше одной записи на ключ, промежуточные состояния пропускаются */
function pubPut(key,valStr){
  const ses=net.ses,q=net.q[key]||(net.q[key]={busy:false,next:undefined});
  q.next=valStr;
  if(q.busy)return;
  (function run(){
    if(net.ses!==ses||net.mode!=='host')return;
    const v=q.next;q.next=undefined;q.busy=true;
    api('/pub/'+key,'PUT',v).then(()=>{q.busy=false;if(q.next!==undefined)run();},()=>{
      q.busy=false;if(q.next===undefined)q.next=v;
      setTimeout(()=>{if(!q.busy&&q.next!==undefined)run();},1500);
    });
  })();
}
/* обработанные входящие удаляем пачкой, а не по одному запросу на сообщение */
function inDel(key){
  net.del[key]=null;clearTimeout(net.delT);
  net.delT=setTimeout(()=>{const d=net.del;net.del={};if(net.mode==='host')api('/in','PATCH',d).catch(()=>{});},2500);
}
const lobbyStr=()=>JSON.stringify({list:net.lobby,set:SET,started:!!G});
function lobbyCast(){if(net.mode==='host')pubPut('lobby',lobbyStr());render();}
function freeCol(want){
  const used=net.lobby.map(z=>z.col);
  if(want>=0&&want<PC.length&&used.indexOf(want)<0)return want;
  let c=0;while(used.indexOf(c)>=0)c++;return c;
}
function setCol(li,v){
  const z=net.lobby[li];if(!z||!(v>=0&&v<PC.length)||net.lobby.some((q,k)=>k!==li&&q.col===v))return;
  z.col=v;lobbyCast();
}
function openHost(code,fresh){
  net.mode='host';net.code=code;net.ses=Math.random();net.done={};net.q={};net.chatInit=true;
  net.me=G?Math.max(0,G.players.findIndex(p=>p.u===CID)):0;
  ui.menu='wait';ui.msg='Создаю комнату…';render();
  const ses=net.ses,pub={lobby:lobbyStr(),chat:JSON.stringify(net.chat)};
  if(G){G.now=Date.now();pub.state=JSON.stringify(G);}
  api('/pub','PUT',pub).then(()=>fresh?api('/in','DELETE'):null).then(()=>{
    if(net.ses!==ses)return;
    ui.menu='lobby';ui.msg='';
    net.esPath='/in';net.esH=onIn;net.es=esOpen('/in',onIn);
    render();
  }).catch(e=>{if(net.ses!==ses)return;toast(netErr(e));leave();});
}
function hostStart(){
  const name=val('hn');if(!name)return toast('Введи имя');
  if(!takeDb())return;
  lsSet('bs_name',name);
  const code=String(1000+Math.floor(Math.random()*9000));
  net=freshNet();net.lobby=[{n:name,u:CID,col:Math.min(PC.length-1,Math.max(0,+ls('bs_col')||0))}];openHost(code,true);
}
function onIn(ev){
  let m;try{m=JSON.parse(ev.data);}catch(e){return;}
  if(!m||net.mode!=='host'||m.data==null)return;
  if(m.path==='/')Object.keys(m.data).sort().forEach(k=>inMsg(k,m.data[k]));
  else{const k=m.path.slice(1);if(k.indexOf('/')<0)inMsg(k,m.data);}
}
function inMsg(key,d){
  if(net.done[key]||!d||typeof d!=='object')return;
  net.done[key]=1;inDel(key);
  const u=String(d.c||''),li=net.lobby.findIndex(z=>z.u===u);
  if(d.k==='join'){
    if(G||li>=0||net.lobby.length>=5||!u)return;
    let nm=String(d.n||'Гость').trim().slice(0,12)||'Гость';
    while(net.lobby.some(z=>z.n===nm))nm=nm.slice(0,11)+'*';
    net.lobby.push({n:nm,u:u,col:freeCol(+d.col)});lobbyCast();
    return;
  }
  if(li<0)return;
  if(d.k==='act'){
    let a;try{a=JSON.parse(d.a);}catch(e){return;}
    const pi=G?G.players.findIndex(z=>z.u===u):-1;if(!a||pi<0)return;
    G.ack[pi]=+d.n||0;dispatch(pi,a);
  }
  else if(d.k==='chat')addChat(li,d.t);
  else if(d.k==='col'){if(!G)setCol(li,+d.v);}
  else if(d.k==='leave')dropOut(li);
}
function dropOut(li){
  const z=net.lobby[li];if(!z||li===0)return;
  net.lobby.splice(li,1);
  if(G){
    const pi=G.players.findIndex(q=>q.u===z.u);
    if(pi>=0&&G.phase!=='over'){dropPlayer(pi,'left');settle();}
    pubPut('lobby',lobbyStr());sync();
  }else lobbyCast();
}
function kick(i){if(net.mode!=='host'||G||i<=0)return;net.lobby.splice(i,1);lobbyCast();}
function hostBegin(){
  if(net.lobby.length<2)return toast('Нужно минимум 2 игрока');
  newGame(net.lobby.map(z=>({n:z.n,u:z.u,c:z.col})));pubPut('lobby',lobbyStr());sync();
}
/* реванш: те же игроки, новая карта и новый случайный порядок */
function rematch(){
  if(net.mode==='join'||!G)return;
  if(net.mode==='host'){
    if(net.lobby.length<2)return toast('В комнате остался только ты');
    newGame(net.lobby.map(z=>({n:z.n,u:z.u,c:z.col})));pubPut('lobby',lobbyStr());
  }else newGame(G.players.map(p=>({n:p.name,u:'',c:p.c})));
  ui.modal=null;sync();
}
function toLobby(){
  if(net.mode!=='host')return;
  G=null;prev=null;ui.modal=null;ui.tab=null;ui.pop=false;ui.mode=null;ui.menu='lobby';
  pubPut('state','');pubPut('lobby',lobbyStr());save();render();
}
function shareRoom(){
  if(location.protocol.indexOf('http')!==0)return toast('Ссылка заработает, когда игра выложена на сайт. Код: '+net.code);
  const url=location.origin+location.pathname+'?room='+net.code+(DB_URL?'':'&db='+encodeURIComponent(dbBase())),txt='Заходи в «Боль Серёги», код комнаты '+net.code;
  if(navigator.share)navigator.share({title:'Боль Серёги',text:txt,url:url}).catch(()=>{});
  else if(navigator.clipboard)navigator.clipboard.writeText(txt+' '+url).then(()=>toast('Ссылка скопирована','note'),()=>toast(url,'note'));
  else toast(url,'note');
}
function joinStart(){
  const name=val('jn'),code=val('jc').replace(/\D/g,'');
  if(!name||code.length<4)return toast('Введи имя и код из 4 цифр');
  if(!takeDb())return;
  lsSet('bs_name',name);lsSet('bs_code',code);
  net=freshNet();net.mode='join';net.me=-1;net.code=code;net.name=name;net.ses=Math.random();
  ui.menu='wait';ui.msg='Подключаюсь…';render();
  net.esPath='/pub';net.esH=onPub;net.es=esOpen('/pub',onPub);
}
function onPub(ev){let m;try{m=JSON.parse(ev.data);}catch(e){return;}if(m)pubData(m.path,m.data);}
function pubData(path,d){
  if(net.mode!=='join')return;
  if(path==='/'){
    if(!d){toast(net.seen?'Комната закрыта':'Комната не найдена');leave();return;}
    net.seen=true;
    if(d.lobby)gotLobby(d.lobby);
    if(net.mode!=='join')return;
    if(d.chat)gotChat(d.chat);
    gotState(d.state||'');
  }
  else if(path==='/state')gotState(d||'');
  else if(d==null)return;
  else if(path==='/lobby')gotLobby(d);
  else if(path==='/chat')gotChat(d);
}
function gotLobby(s){
  let L;try{L=JSON.parse(s);}catch(e){return;}
  if(!L||!L.list)return;
  net.lobby=L.list;net.rset=L.set;
  const li=L.list.findIndex(p=>p.u===CID);
  if(li>=0){net.wasIn=true;net.name=L.list[li].n;lsSet('bs_name',net.name);}
  else if(net.wasIn){toast('Тебя убрали из комнаты');leave();return;}
  else if(!net.asked){
    if(L.started){toast('Игра уже идёт');leave();return;}
    if(L.list.length>=5){toast('Комната заполнена');leave();return;}
    net.asked=true;post({k:'join',c:CID,n:net.name,col:+ls('bs_col')||0});
  }
  if(!G){ui.menu=li>=0?'lobby':'wait';ui.msg='Вхожу в комнату…';render();}
}
/* пришло состояние от хозяина: берём его за основу и заново накладываем свои ещё не подтверждённые действия */
function gotState(s){
  if(!s){
    if(G){G=null;prev=null;net.pend=[];net.raw='';ui.modal=null;ui.tab=null;ui.mode=null;ui.pop=false;ui.menu='lobby';render();}
    return;
  }
  let g;try{g=JSON.parse(s);}catch(e){return;}
  if(!g||!g.players)return;
  const mi=g.players.findIndex(p=>p.u===CID);if(mi<0)return;
  net.me=mi;net.raw=s;
  if(g.now)net.skew=Math.min(net.skew,Date.now()-g.now);
  const ack=(g.ack&&g.ack[mi])||0;
  net.pend=net.pend.filter(q=>q.n>ack);
  G=g;predict(net.pend);render();
}
function predict(list){
  if(!list.length)return;
  PRED=true;
  try{list.forEach(q=>{if(G.phase!=='over'&&G.players[net.me]){step(net.me,q.a);settle();}});}catch(e){}
  PRED=false;
}
function resync(){
  if(net.mode!=='join'||!net.raw)return;
  let g;try{g=JSON.parse(net.raw);}catch(e){return;}
  G=g;predict(net.pend);render();
}
function pendTick(){if(net.mode==='join'&&net.pend.length&&Date.now()-net.pend[0].t>8000){net.pend.shift();resync();}}

/* общее */
function dispatch(p,a){if(G&&G.phase!=='over'&&G.players[p]){G.players[p].idle=0;step(p,a);settle();}sync();}
function act(a,as){
  if(!G)return;
  if(net.mode==='join'){
    if(net.me<0)return;
    const q={n:++net.seq,a:a,t:Date.now()};
    net.pend.push(q);predict([q]);render();
    api('/in','POST',{k:'act',c:CID,n:q.n,a:JSON.stringify(a)}).catch(()=>{
      net.pend=net.pend.filter(z=>z!==q);toast('Не отправилось — проверь интернет');resync();
    });
    return;
  }
  dispatch(as===undefined?me():as,a);
}
let saveT=0;
function save(){
  if(net.mode==='join')return;
  clearTimeout(saveT);
  saveT=setTimeout(()=>{try{
    if(G)localStorage.setItem(SAVE,JSON.stringify({G:G,mode:net.mode,code:net.code,lobby:net.lobby}));
    else localStorage.removeItem(SAVE);
  }catch(e){}},500);
}
function sync(){
  if(net.mode==='host'&&G){G.now=Date.now();pubPut('state',JSON.stringify(G));}
  save();render();
}
function leave(){
  try{if(net.es)net.es.close();}catch(e){}
  clearTimeout(saveT);
  net=freshNet();G=null;ui=freshUi();closeChat();render();
}
function quit(force){
  const host=net.mode==='host',live=G&&G.phase!=='over';
  const q=host?'Выйти? Ты хозяин комнаты — игра закончится для всех.':net.mode==='join'&&live?'Выйти из игры? Твои постройки снесут, а карты и ресурсы сгорят.':'Выйти из игры?'+(net.mode==='local'&&G?' Партия будет потеряна.':'');
  if(!force&&!confirm(q))return;
  if(host)api('','DELETE').catch(()=>{});
  if(net.mode==='join')api('/in','POST',{k:'leave',c:CID}).catch(()=>{});
  if(net.mode!=='join'){try{localStorage.removeItem(SAVE);}catch(e){}}
  leave();
}
function resume(){
  try{
    const s=JSON.parse(localStorage.getItem(SAVE));
    if(!s||!s.G)return;
    s.G.dk='';
    if(s.mode==='host'){
      if(!dbBase())return toast('Сначала вставь адрес базы Firebase');
      net=freshNet();G=s.G;net.lobby=s.lobby||[];clock();openHost(s.code,false);
    }else{net=freshNet();G=s.G;render();}
  }catch(e){toast('Не удалось загрузить партию');}
}
function localStart(){
  const list=[];
  NAMES.forEach((s,i)=>{const n=String(s||'').trim().slice(0,12);if(n)list.push({n:n,u:'',c:LC[i]});});
  if(list.length<2)return toast('Нужно минимум 2 игрока');
  net=freshNet();newGame(list);sync();
}
let hidAt=0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hidAt=Date.now();return;}
  if(net.mode==='local'||!net.esPath||!net.es)return;
  if(Date.now()-hidAt<4000&&net.es.readyState!==2)return;
  try{net.es.close();}catch(e){}
  net.retry=0;net.es=esOpen(net.esPath,net.esH);
  if(net.mode==='host'&&G){G.now=Date.now();pubPut('state',JSON.stringify(G));}
});

/* ===== 10. ЧАТ ===== */
function addChat(li,t){
  const z=net.lobby[li];t=String(t||'').trim().slice(0,140);if(!z||!t)return;
  const now=Date.now();if(now-(net.last[z.u]||0)<CHAT_CD-1500)return;
  net.last[z.u]=now;
  net.chat.push({m:++net.chatId,u:z.u,c:z.col,n:z.n,t:t});
  if(net.chat.length>40)net.chat.shift();
  pubPut('chat',JSON.stringify(net.chat));chatChanged();
}
function gotChat(s){let c;try{c=JSON.parse(s);}catch(e){return;}if(!Array.isArray(c))return;net.chat=c;chatChanged();}
const unread=()=>net.chat.filter(z=>z.m>ui.chatSeen&&z.u!==CID).length;
function chatBadge(){const b=$('cbadge');if(b){const n=unread();b.textContent=n||'';b.className='badge'+(n?' on':'');}}
function chatChanged(){
  const last=net.chat[net.chat.length-1],lid=last?last.m:0;
  if(ui.chatOpen){ui.chatSeen=lid;renderChat();}
  else if(net.chatInit){let n=0;net.chat.forEach(z=>{if(z.m>net.chatTop&&z.u!==CID){bubble(z);n++;}});if(n)SFX.chat();}
  net.chatTop=lid;net.chatInit=true;chatBadge();
}
/* сообщение всплывает сверху белым облачком и само исчезает */
function bubble(z){
  const box=$('bub'),d=document.createElement('div');d.className='bb';
  d.innerHTML='<b><i class="dot" style="background:'+PC[z.c||0]+'"></i>'+esc(z.n)+'</b>'+esc(z.t);
  box.appendChild(d);
  while(box.children.length>3)box.firstChild.remove();
  setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),320);},4200);
}
function renderChat(){
  const el=$('chatlog');
  el.innerHTML=net.chat.length?net.chat.map(z=>'<div class="msg'+(z.u===CID?' me':'')+'"><b style="color:'+PC[z.c||0]+'">'+esc(z.n)+'</b>'+esc(z.t)+'</div>').join(''):'<div class="info">Пока пусто. Напиши первым.</div>';
  el.scrollTop=el.scrollHeight;
}
function openChat(){ui.chatOpen=true;$('chat').style.display='flex';chatChanged();}
function closeChat(){ui.chatOpen=false;$('chat').style.display='none';try{$('chatin').blur();}catch(e){}chatChanged();}
let chatAt=0;
function chatSend(text){
  const el=$('chatin'),t=String(text||el.value||'').trim();if(!t)return;
  const w=CHAT_CD-(Date.now()-chatAt);
  if(w>0)return toast('Следующее сообщение — через '+Math.ceil(w/1000)+' с','note',1500);
  chatAt=Date.now();
  if(!text)el.value='';
  if(net.mode==='host')addChat(0,t);else if(net.mode==='join')post({k:'chat',c:CID,t:t});
}

/* ===== 11. КАМЕРА: масштаб и перетаскивание поля ===== */
function clampView(){
  view.k=Math.max(1,Math.min(3.2,view.k));
  const mx=VB.w/2*(1-1/view.k),my=VB.h/2*(1-1/view.k);
  view.x=Math.max(-mx,Math.min(mx,view.x));view.y=Math.max(-my,Math.min(my,view.y));
}
function fitView(){
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  B.hexes.forEach((h,i)=>{if(!isLand(i))return;x0=Math.min(x0,h.cx);x1=Math.max(x1,h.cx);y0=Math.min(y0,h.cy);y1=Math.max(y1,h.cy);});
  if(x1<x0){view={k:1,x:0,y:0};return;}
  const bw=x1-x0+87+110,bh=y1-y0+100+110;
  view={k:Math.max(1,Math.min(1.6,Math.min(VB.w/bw,VB.h/bh))),x:(x0+x1)/2,y:(y0+y1)/2};clampView();
}
function vbStr(){const w=VB.w/view.k,h=VB.h/view.k;return f1(view.x-w/2)+' '+f1(view.y-h/2)+' '+f1(w)+' '+f1(h);}
function applyView(){clampView();const s=$('bd');if(s)s.setAttribute('viewBox',vbStr());}
function zoomBy(f){view.k*=f;applyView();}
function upp(){const s=$('bd');if(!s)return 1;const r=s.getBoundingClientRect();if(!r.width||!r.height)return 1;return Math.max(VB.w/view.k/r.width,VB.h/view.k/r.height);}
const tpts=e=>Array.prototype.map.call(e.touches,t=>[t.clientX,t.clientY]);
document.addEventListener('touchstart',e=>{
  if(!e.target.closest||!e.target.closest('#bd')){gest.on=false;return;}
  if(e.touches.length===1)gest.moved=false;
  gest.on=true;gest.pts=tpts(e);
},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!gest.on||!gest.pts)return;
  const p=tpts(e),o=gest.pts,u=upp();
  if(p.length>=2&&o.length>=2){
    const d0=Math.hypot(o[0][0]-o[1][0],o[0][1]-o[1][1]),d1=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);
    if(d0>0)view.k*=d1/d0;
    view.x-=((p[0][0]+p[1][0])-(o[0][0]+o[1][0]))/2*u;view.y-=((p[0][1]+p[1][1])-(o[0][1]+o[1][1]))/2*u;
    gest.moved=true;
  }else if(p.length===1&&o.length>=1){
    const dx=p[0][0]-o[0][0],dy=p[0][1]-o[0][1];
    if(!gest.moved&&Math.abs(dx)+Math.abs(dy)<9)return;
    view.x-=dx*u;view.y-=dy*u;gest.moved=true;
  }else return;
  if(e.cancelable)e.preventDefault();
  gest.pts=p;applyView();
},{passive:false});
document.addEventListener('touchend',e=>{
  if(!gest.on)return;
  if(e.touches.length){gest.pts=tpts(e);return;}
  gest.on=false;if(gest.moved)gest.end=Date.now();
},{passive:true});
document.addEventListener('click',e=>{if(gest.end&&Date.now()-gest.end<350){e.stopPropagation();e.preventDefault();}},true);
document.addEventListener('gesturestart',e=>{e.preventDefault();});
document.addEventListener('wheel',e=>{if(e.target.closest&&e.target.closest('#bd')){e.preventDefault();zoomBy(e.deltaY<0?1.15:1/1.15);}},{passive:false});

/* ===== 12. КНОПКИ ===== */
function go(t){act({t:t});}
function tapH(i){act({t:'rob',h:i});}
function tapE(i){act({t:'route',e:i});}
function tapB(i){act({t:'bridge',e:i});}
function tapV(i){act({t:'post',v:i});}
function tapT(v){ui.mode=null;act({t:'temple',v:v});}
function tapZ(e){ui.mode=null;act({t:'bolt',e:e});}
function tapD(i){if(ui.mode==='up'){ui.mode=null;act({t:'card',k:'up',v:i});}else act({t:'dome',v:i});}
function stealFrom(i){act({t:'steal',who:i});}
function respond(i,yes){act({t:yes?'accept':'decline'},i);}
function confirmWith(i){act({t:'confirm',who:i});}
function offHide(){if(G&&G.offer)ui.offHide=G.offer.id;render();}
function offShow(){ui.offHide='';render();}
function setMode(m){ui.mode=ui.mode===m?null:m;ui.tab=null;render();}
function cancelMode(){ui.mode=null;render();}
function setTab(t){ui.tab=ui.tab===t?null:t;render();}
function tabGo(t){
  if(t==='menu'){ui.pop=!ui.pop;render();return;}
  ui.pop=false;
  if(t==='trade'){
    if(G.offer){offShow();return;}
    if(G.cur===me()&&G.phase==='main')openTrade();
    else{toast('Обмен — в свой ход после броска костей','note');render();}
  }else setTab(t);
}
function menuGo(k){
  ui.pop=false;
  if(k==='log')setTab('log');
  else if(k==='chat'){render();openChat();}
  else if(k==='stats')showStats();
  else{ui.modal={type:k};ui.fresh=true;ui.tab=null;render();}
}
function setMenu(m){ui.menu=m;render();}
function setOpt(k,d){
  const n=MAPS.length+1;
  if(k==='map')SET.map=(((SET.map+1+d)%n)+n)%n-1;
  else if(k==='vp')SET.vp=Math.max(5,Math.min(20,SET.vp+d));
  else if(k==='tt')SET.tt=d<0?(SET.tt<=20?0:SET.tt-10):(SET.tt===0?20:Math.min(180,SET.tt+10));
  else SET.lim=Math.max(4,Math.min(20,SET.lim+d));
  lsSet('bs_set4',JSON.stringify(SET));
  if(net.mode==='host')lobbyCast();else render();
}
function pickCol(v){
  lsSet('bs_col',String(v));
  if(net.mode==='host')setCol(0,v);else if(net.mode==='join')post({k:'col',c:CID,v:v});
}
function lcol(i){let c=LC[i];for(let k=0;k<PC.length;k++){c=(c+1)%PC.length;if(LC.indexOf(c)<0)break;}LC[i]=c;render();}
function closeModal(){ui.modal=null;render();}
function showStats(){ui.modal={type:'stats'};ui.fresh=true;render();}
function showPl(i){if(!G||!G.players[i])return;ui.modal={type:'pl',i:i};ui.fresh=true;render();}
function openTrade(){ui.modal={type:'trade',give:zero(),get:zero()};ui.fresh=true;ui.tab=null;render();}
function trReset(){ui.modal={type:'trade',give:zero(),get:zero()};render();}
function tr(side,r,d){
  const m=ui.modal,P=G.players[me()];if(!m||m.type!=='trade')return;
  const n=m[side][r]+d;
  if(n<0||(side==='give'&&n>P.res[r])||n>BANK)return;
  m[side][r]=n;
  if(d>0)m[side==='give'?'get':'give'][r]=0;
  render();
}
function trOffer(){const m=ui.modal;ui.modal=null;ui.offHide='';act({t:'offer',give:m.give,get:m.get});}
function trBank(){const m=ui.modal;if(!m||m.type!=='trade')return;ui.modal=null;act({t:'bankm',give:m.give,get:m.get});}
function playCard(k){
  ui.tab=null;
  if(k==='scout'||k==='routes')act({t:'card',k:k});
  else if(k==='up'){ui.mode='up';render();}
  else{ui.modal={type:'pick',k:k,sel:[]};ui.fresh=true;render();}
}
function pick2(r){
  const m=ui.modal;
  if(m.k==='mono'){ui.modal=null;act({t:'card',k:'mono',r:r});}
  else{
    m.sel.push(r);
    if(m.sel.length===2){ui.modal=null;act({t:'card',k:'supply',r:m.sel[0],r2:m.sel[1]});}
    else render();
  }
}
function pickWho(i){ui.modal=null;act({t:'card',k:'skip',who:i});}
function discTap(r){
  if(!G||G.phase!=='discard')return;
  const m=me(),P=G.players[m];if(!ui.disc)ui.disc=zero();
  if(ui.disc[r]<P.res[r]&&sumR(ui.disc)<G.need[m])ui.disc[r]++;
  render();
}
function discClr(){ui.disc=zero();render();}
function discGo(){const g=ui.disc;ui.disc=null;act({t:'discard',give:g});}

/* ===== 13. ЭФФЕКТЫ ===== */
const ic=n=>'<svg class="ic" viewBox="0 0 24 24"><use href="#i-'+n+'"/></svg>';
const ri=r=>'<svg class="ic" viewBox="0 0 32 32"><use href="#r-'+r+'" width="32" height="32"/></svg>';
const chip=(r,no,lg)=>'<span class="chip'+(no?' no':'')+(lg?' lg':'')+'" style="background:'+TC[r]+'">'+ri(r)+'</span>';
const tile=r=>'<span class="tile" style="background:'+TC[r]+'">'+ri(r)+'</span>';
const die=n=>'<span class="die">'+[0,1,2,3,4,5,6,7,8].map(i=>'<i'+(PIPS[n].indexOf(i)>=0?' class="on"':'')+'></i>').join('')+'</span>';
function setDie(el,n){for(let i=0;i<9;i++)el.children[i].className=PIPS[n].indexOf(i)>=0?'on':'';}
function fxAdd(html,ms){
  const L=$('lyFx');if(!L)return;
  const g=document.createElementNS(NS,'g');g.innerHTML=html;L.appendChild(g);setTimeout(()=>g.remove(),ms);
}
/* около 3 секунд: кубики крутятся, секунду показывают результат и улетают */
function rollFx(a,b){
  const bd=rectOf('bd');if(!bd)return;
  const w=document.createElement('div');
  w.className='bigdice'+(a+b===7?' seven':'');
  w.style.left=(bd.left+bd.width/2)+'px';w.style.top=(bd.top+bd.height/2)+'px';
  w.innerHTML=die(1)+die(1);FX.appendChild(w);
  const ds=w.children;let n=0;
  const t=setInterval(()=>{
    n++;
    if(n>=12){clearInterval(t);setDie(ds[0],a);setDie(ds[1],b);}
    else{setDie(ds[0],1+Math.floor(Math.random()*6));setDie(ds[1],1+Math.floor(Math.random()*6));}
  },75);
  setTimeout(()=>{clearInterval(t);w.remove();},2750);
}
function flyIcon(r,from,to,delay){
  if(!from||!to)return;
  const d=document.createElement('div');d.className='fly';d.innerHTML=tile(r);
  if(!d.animate)return;
  FX.appendChild(d);
  const x0=from.left+from.width/2-15,y0=from.top+from.height/2-15,x1=to.left+to.width/2-15,y1=to.top+to.height/2-15;
  const mx=(x0+x1)/2+(Math.random()*70-35),my=Math.min(y0,y1)-30-Math.random()*40;
  const tf=(x,y,s)=>'translate('+x+'px,'+y+'px) scale('+s+')';
  const an=d.animate([
    {transform:tf(x0,y0,.3),opacity:0},
    {transform:tf(x0,y0,1.3),opacity:1,offset:.15},
    {transform:tf(mx,my,1.6),opacity:1,offset:.55},
    {transform:tf(x1,y1,.6),opacity:.85}
  ],{duration:950,delay:delay,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'});
  an.onfinish=()=>d.remove();
  setTimeout(()=>d.remove(),delay+1200);
}
function prodFx(m,sum){
  let q=0;const sh=G.short||[];
  B.hexes.forEach((hx,i)=>{
    if(G.hn[i]!==sum||i===G.rob||!isLand(i))return;
    const tk=$('tk'+i);if(tk){tk.classList.add('hit');setTimeout(()=>tk.classList.remove('hit'),1900);}
    fxAdd('<polygon points="'+HP+'" transform="translate('+hx.cx+','+hx.cy+')" class="flash"/>',2200);
    if(sh.indexOf(G.hr[i])>=0)return;
    hx.vs.forEach(v=>{
      const o=G.vo[v];if(o<0)return;
      for(let n=0;n<G.vl[v];n++)flyIcon(G.hr[i],rectOf('hx'+i),rectOf(o===m?'rc-'+G.hr[i]:'pl'+o),1000+(q++)*90);
    });
  });
}
function banner(text,color,delay){
  const d=document.createElement('div');d.className='banner';
  d.style.setProperty('--c',color);d.style.animationDelay=(delay||0)+'ms';
  d.textContent=text;FX.appendChild(d);
  setTimeout(()=>d.remove(),(delay||0)+1650);
}
function confetti(){
  const c=document.createElement('canvas');c.className='conf';FX.appendChild(c);
  const W=c.width=innerWidth,H=c.height=innerHeight,x=c.getContext('2d'),cols=['#f2c14e','#e5484d','#3b82f6','#14b8a6','#ffffff'],ps=[];
  for(let i=0;i<150;i++)ps.push({x:W/2,y:H*.42,vx:(Math.random()-.5)*15,vy:-Math.random()*14-3,s:5+Math.random()*6,r:Math.random()*6.28,vr:(Math.random()-.5)*.4,c:cols[i%5]});
  let t=0;
  (function f(){
    x.clearRect(0,0,W,H);
    ps.forEach(p=>{p.vy+=.28;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);x.restore();});
    if(++t<260)requestAnimationFrame(f);else c.remove();
  })();
}
/* сцена победы: гоплит на фоне солнца, копьё вонзается в щит поверженного врага */
function victoryFx(name,col){
  const d=document.createElement('div');d.className='vov';
  const ink='#0c1824',rim='#f2c14e';
  let rays='';for(let i=0;i<24;i++){const a=i/24*6.283;rays+='<path d="M'+f1(150+Math.cos(a)*96)+' '+f1(118+Math.sin(a)*96)+'L'+f1(150+Math.cos(a+.07)*140)+' '+f1(118+Math.sin(a+.07)*140)+'L'+f1(150+Math.cos(a-.07)*140)+' '+f1(118+Math.sin(a-.07)*140)+'Z" fill="#f2c14e" opacity=".14"/>';}
  d.innerHTML='<svg class="vsv" viewBox="0 0 300 260">'
    +'<defs><radialGradient id="vsg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff1c9"/><stop offset=".6" stop-color="#f2c14e"/><stop offset="1" stop-color="#d0683f"/></radialGradient></defs>'
    +'<g class="vsun">'+rays+'</g><circle cx="150" cy="118" r="88" fill="url(#vsg)"/>'
    +'<path d="M0 226 Q150 206 300 226 V260 H0 Z" fill="'+ink+'"/>'
    +'<g class="vfoe" fill="'+ink+'" stroke="'+rim+'" stroke-width="1.2" stroke-opacity=".5">'
      +'<ellipse cx="226" cy="222" rx="26" ry="8"/><ellipse cx="226" cy="219" rx="18" ry="5" fill="none"/>'
      +'<path d="M62 224 Q64 208 78 207 Q90 208 92 220 L86 226 H66 Z"/><path d="M70 208 Q78 196 90 206" fill="none" stroke-width="2.4"/>'
      +'<ellipse cx="108" cy="226" rx="20" ry="6" transform="rotate(-8 108 226)"/>'
      +'<path d="M250 216 L276 196" stroke="'+ink+'" stroke-width="3" stroke-opacity="1"/>'
    +'</g>'
    +'<g class="vwar" fill="'+ink+'" stroke="'+rim+'" stroke-width="1.4" stroke-linejoin="round">'
      +'<path d="M132 218 L142 168 L150 168 L144 218 Z M168 218 L158 168 L150 168 L156 218 Z"/>'
      +'<path d="M136 166 H164 L168 182 H132 Z"/>'
      +'<path d="M138 170 L136 128 Q150 118 164 128 L162 170 Z"/>'
      +'<path d="M162 130 L188 166" stroke-width="9" stroke-linecap="round" stroke="'+ink+'"/>'
      +'<circle cx="150" cy="111" r="10"/>'
      +'<path d="M139 113 Q139 96 150 95 Q161 96 161 113 L158 121 L153 113 H147 L142 121 Z"/>'
      +'<path d="M139 99 Q150 70 168 92 Q157 85 150 92 Q145 92 139 99 Z" fill="'+col+'"/>'
      +'<circle cx="123" cy="142" r="25"/><circle cx="123" cy="142" r="17" fill="none" stroke-opacity=".7"/>'
      +'<path d="M115 152 L123 132 L131 152" fill="none" stroke="'+rim+'" stroke-width="3"/>'
    +'</g>'
    +'<g class="vsp"><path d="M168 138 L224 216" stroke="'+ink+'" stroke-width="3.6" stroke-linecap="round"/><path d="M168 138 L224 216" stroke="'+rim+'" stroke-width="1" stroke-opacity=".7"/>'
      +'<path d="M221 210 L232 226 L225 208 Z" fill="'+rim+'"/></g>'
    +'<circle cx="226" cy="220" r="8" class="vsh"/>'
    +'</svg><div class="vtx">Победа</div><div class="vnm" style="color:'+col+'">'+esc(name)+'</div><div class="vhn">Нажми, чтобы увидеть итоги</div>';
  let gone=false;
  const done=()=>{if(gone)return;gone=true;if(d.parentNode){d.remove();showStats();}};
  d.onclick=done;FX.appendChild(d);
  setTimeout(done,7000);
}
/* овцы уходят в небо в золотом свете, затем бьёт молния */
function boltAnim(f){
  const r=rectOf('bd'),E=B.edges[f.e],V=B.verts[f.v];if(!r||!E||!V)return;
  const u=upp(),pt=(x,y)=>[r.left+r.width/2+(x-view.x)/u,r.top+r.height/2+(y-view.y)/u];
  const cl=q=>[Math.max(r.left+34,Math.min(r.right-34,q[0])),Math.max(r.top+60,Math.min(r.bottom-24,q[1]))];
  const a=pt(B.verts[E.a].x,B.verts[E.a].y),b=pt(B.verts[E.b].x,B.verts[E.b].y),T=cl([(a[0]+b[0])/2,(a[1]+b[1])/2]),A=cl(pt(V.x,V.y));
  const W=innerWidth,H=innerHeight,col=pcl(f.w),top=Math.max(10,r.top-6);
  let d='M'+f1(T[0]+26)+' '+f1(top+14);
  for(let i=1;i<7;i++){const t=i/7;d+='L'+f1(T[0]+26*(1-t)+(i%2?-1:1)*(9+Math.random()*12))+' '+f1(top+14+(T[1]-top-14)*t);}
  d+='L'+f1(T[0])+' '+f1(T[1]);
  let fr='';
  for(let i=0;i<12;i++){const an=Math.random()*6.283,l=26+Math.random()*44;
    fr+='<rect x="'+f1(T[0]-3)+'" y="'+f1(T[1]-2)+'" width="'+f1(4+Math.random()*5)+'" height="3.6" rx="1" fill="'+(i%3?col:'#ffd93d')+'" class="zfr" style="--x:'+f1(Math.cos(an)*l)+'px;--y:'+f1(Math.sin(an)*l-12)+'px;--r:'+Math.round(Math.random()*500-250)+'deg"/>';}
  const ln=(c,w)=>'<path d="M'+f1(a[0])+' '+f1(a[1])+'L'+f1(b[0])+' '+f1(b[1])+'" stroke="'+c+'" stroke-width="'+f1(w)+'" stroke-linecap="round" fill="none"/>';
  const sheep=(x,dl)=>'<g class="zsh" style="--x:'+x+'px;--dl:'+dl+'s"><use href="#r-s" x="'+f1(A[0]-17)+'" y="'+f1(A[1]-30)+'" width="34" height="34"/></g>';
  const w=document.createElement('div');
  w.innerHTML='<svg class="zv" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><rect width="'+W+'" height="'+H+'" class="zdim"/>'
    +'<g class="zrd">'+ln('#0b1d2d',12/u)+ln(col,7.5/u)+'</g>'
    +'<rect x="'+f1(A[0]-9)+'" y="'+f1(top)+'" width="18" height="'+f1(Math.max(4,A[1]-top))+'" fill="#ffe9a8" class="zbm"/>'
    +'<g class="zfl"><circle cx="'+f1(A[0])+'" cy="'+f1(A[1]-14)+'" r="30" fill="#ffcf5a" opacity=".35"/><path transform="translate('+f1(A[0])+','+f1(A[1])+')" d="M0 6 C-18 2 -15 -16 -6 -24 C-7 -15 -1 -15 0 -36 C9 -24 18 -8 0 6 Z" fill="#ff9a2e"/><path transform="translate('+f1(A[0])+','+f1(A[1])+')" d="M0 4 C-9 1 -7 -9 0 -18 C7 -9 9 1 0 4 Z" fill="#ffe68a"/></g>'
    +sheep(-62,0)+sheep(62,.18)
    +'<g class="zcl"><ellipse cx="'+f1(T[0]-6)+'" cy="'+f1(top+14)+'" rx="52" ry="15" fill="#26304a"/><ellipse cx="'+f1(T[0]+34)+'" cy="'+f1(top+9)+'" rx="40" ry="15" fill="#33405f"/><ellipse cx="'+f1(T[0]+12)+'" cy="'+f1(top+3)+'" rx="34" ry="15" fill="#43527a"/></g>'
    +'<rect width="'+W+'" height="'+H+'" class="zfa"/>'
    +'<g class="zbo" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+d+'" stroke="#8fc4ff" stroke-width="15" opacity=".45"/><path d="'+d+'" stroke="#ffd93d" stroke-width="7"/><path d="'+d+'" stroke="#fff" stroke-width="3"/></g>'
    +'<circle cx="'+f1(T[0])+'" cy="'+f1(T[1])+'" r="18" class="zrg"/>'+fr+'</svg>';
  FX.appendChild(w);thunder();
  setTimeout(()=>{const q=$('bd');if(q&&q.animate)q.animate([{transform:'none'},{transform:'translate(-6px,4px)'},{transform:'translate(6px,-3px)'},{transform:'translate(-3px,-2px)'},{transform:'none'}],{duration:380});},1540);
  setTimeout(()=>w.remove(),3200);
  banner((eLand(f.e)?'Дорога':'Мост')+' сгорает: '+(G.players[f.w]?G.players[f.w].name:''),'#ffd93d',2150);
}

/* ===== 14. ЖИВОЕ МОРЕ: раз в 15–30 секунд кит, дельфины или корабль; кита и корабль можно трогать ===== */
let SEAON=ls('bs_sea')?ls('bs_sea')==='1':!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let seaT=0,seaN=0;const SEAOB={};
function toggleSea(){SEAON=!SEAON;lsSet('bs_sea',SEAON?'1':'0');render();}
function seaAdd(html){
  const L=$('lySea');if(!L)return null;
  const g=document.createElementNS(NS,'g');g.innerHTML=html;L.appendChild(g);return g;
}
function seaBox(){
  const r=rectOf('bd');if(!r||!r.width)return null;
  const u=upp(),w=r.width/2*u,h=r.height/2*u;return {x0:view.x-w,x1:view.x+w,y0:view.y-h,y1:view.y+h};
}
function landDist(x,y){let d=1e9;B.hexes.forEach((h,i)=>{if(isLand(i))d=Math.min(d,Math.hypot(x-h.cx,y-h.cy));});return d;}
const WHALE='<path d="M-30 0 C-22 -14 8 -19 27 -9 C35 -4 34 6 25 9 C6 15 -16 10 -30 0 Z" fill="#3f6a8c" stroke="#16324a" stroke-width="1.6"/><path d="M29 2 C14 12 -6 13 -22 4 C-4 15 16 14 25 9 C28 7 29 5 29 2 Z" fill="#e8f2f6"/><path d="M-28 0 C-36 -4 -41 -13 -47 -11 C-46 -4 -41 0 -37 1 C-42 4 -46 9 -44 14 C-38 13 -32 6 -28 2 Z" fill="#3f6a8c" stroke="#16324a" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 7 C2 14 -4 18 -9 17 C-8 12 -4 8 -1 6 Z" fill="#2f5573" stroke="#16324a" stroke-width="1.2"/><circle cx="20" cy="-3" r="1.7" fill="#0b1d2d"/>';
const DOLPH='<path d="M-17 1 C-10 -9 6 -10 14 -3 L21 0 L14 2.6 C4 6 -8 6 -17 1 Z" fill="#6f9db8" stroke="#24485f" stroke-width="1.2"/><path d="M14 1 C5 5 -6 5 -14 2 C-4 8 8 6 14 2.6 Z" fill="#eaf4f8"/><path d="M-3 -7 L-6 -13 L2 -8 Z" fill="#5a88a3" stroke="#24485f" stroke-width="1"/><path d="M-16 1 L-24 -5 L-21 1 L-25 6 Z" fill="#5a88a3" stroke="#24485f" stroke-width="1" stroke-linejoin="round"/><circle cx="12" cy="-2" r="1.1" fill="#0b1d2d"/>';
const SHIP='<path d="M-34 9 Q-46 12 -58 9 M-32 12 Q-42 16 -52 15" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M-30 0 Q-34 -9 -29 -14 Q-27 -7 -23 -3 H24 L36 -4 L29 5 Q14 11 -18 10 Q-27 8 -30 0 Z" fill="#8a5530" stroke="#331b0a" stroke-width="1.5" stroke-linejoin="round"/><path d="M-25 1 H29" stroke="#f2c14e" stroke-width="1.6"/><path d="M-16 6 L-20 14 M-8 6 L-12 15 M0 6 L-4 15 M8 6 L4 15 M16 6 L12 14" stroke="#d9b27a" stroke-width="1.3" stroke-linecap="round"/><path d="M2 -3 V-35" stroke="#331b0a" stroke-width="2"/><path d="M-13 -32 H17 Q22 -20 16 -8 Q2 -4 -12 -8 Q-7 -20 -13 -32 Z" fill="#fbf1dc" stroke="#331b0a" stroke-width="1.3"/><path d="M-10 -24 Q4 -21 19 -24 M-10 -16 Q4 -12 19 -16" stroke="#c8402c" stroke-width="3" fill="none"/>';
function splash(x,dl,k){
  let s='<ellipse cx="'+x+'" cy="0" rx="'+12*k+'" ry="'+4*k+'" class="spl" style="--dl:'+dl+'s"/><ellipse cx="'+x+'" cy="0" rx="'+7*k+'" ry="'+2.4*k+'" class="spl" style="--dl:'+(dl+.18)+'s"/>';
  for(let i=0;i<7;i++)s+='<circle cx="'+x+'" cy="0" r="'+f1((1+Math.random()*1.4)*k)+'" class="drp" style="--dl:'+(dl+Math.random()*.15).toFixed(2)+'s;--x:'+f1((i-3)*6*k)+'px;--y:'+f1(-(12+Math.random()*16)*k)+'px"/>';
  return s;
}
function spout(){
  let s='<path d="M13 -36 Q11 -54 13 -70" class="jet"/>';
  for(let i=0;i<12;i++)s+='<circle cx="13" cy="-66" r="'+f1(1.4+Math.random()*1.6)+'" class="drp" style="--dl:'+(.15+i*.08).toFixed(2)+'s;--x:'+f1((i%2?1:-1)*(5+Math.random()*16))+'px;--y:'+f1(-(8+Math.random()*14))+'px"/>';
  return s;
}
function jump(art,x,y,k,fl,dl){
  return '<g transform="translate('+f1(x)+','+f1(y)+') scale('+(fl?-k:k)+','+k+')" pointer-events="none"><g clip-path="url(#wclip)"><g class="whl" style="--dl:'+dl+'s">'+art+'</g></g>'+splash(-34,dl+.1,1)+splash(38,dl+2.05,1.2)+'</g>';
}
const later=(o,ms,fn)=>{o.t.push(setTimeout(fn,ms));};
const clr=o=>{o.t.forEach(clearTimeout);o.t=[];};
function wfx(o,html){const g=document.createElementNS(NS,'g');g.setAttribute('pointer-events','none');g.innerHTML=html;o.fxl.appendChild(g);setTimeout(()=>g.remove(),3000);}
/* кит: сначала над водой видна только спина */
function spawnWhale(x,y,fl){
  const id=++seaN,k=1.05;
  const g=seaAdd('<g transform="translate('+f1(x)+','+f1(y)+') scale('+(fl?-k:k)+','+k+')"><g clip-path="url(#wclip)" pointer-events="none"><g class="wb" style="transform:translate(0,36px)"><g class="wbob">'+WHALE+'</g></g></g><ellipse cx="-4" cy="0" rx="42" ry="6" class="wring"/><g class="wfx"></g><rect x="-56" y="-48" width="112" height="74" class="seahit" onclick="whaleTap('+id+')"/></g>');
  if(!g)return;
  const o=SEAOB[id]={g:g,b:g.querySelector('.wb'),fxl:g.querySelector('.wfx'),st:0,busy:0,t:[]};
  later(o,60,()=>{o.b.style.transform='translate(0,6px)';});
  later(o,11000,()=>whaleBye(id));
}
/* первое нажатие — всплывает и переворачивается брюхом вверх; второе — фонтан и уплывает */
function whaleTap(id){
  const o=SEAOB[id];if(!o||o.busy)return;
  if(o.st===0){
    o.st=1;o.busy=1;clr(o);tone(140,.3,'sine',.07);
    o.b.style.transform='translate(0,-17px)';wfx(o,splash(-30,0,1)+splash(30,.1,1));
    later(o,700,()=>{o.b.style.transform='translate(0,-14px) scale(1,-1)';});
    later(o,1400,()=>{o.busy=0;});
    later(o,7000,()=>whaleTap(id));
  }else if(o.st===1){
    o.st=2;o.busy=1;clr(o);
    o.b.style.transform='translate(0,-17px)';
    later(o,750,()=>{wfx(o,spout());tone(1100,.5,'sine',.03);tone(700,.6,'sine',.03,.1);});
    later(o,2400,()=>whaleBye(id));
  }
}
function whaleBye(id){
  const o=SEAOB[id];if(!o)return;
  clr(o);delete SEAOB[id];
  o.b.style.transform='translate(46px,60px) rotate(58deg)';
  wfx(o,splash(34,.25,1.1));
  setTimeout(()=>o.g.remove(),1600);
}
function spawnShip(p,sec){
  const id=++seaN;
  const g=seaAdd('<g transform="translate('+f1(p[0])+','+f1(p[1])+')"><g class="shp" style="--sx:'+f1(p[2]-p[0])+'px;--sy:'+f1(p[3]-p[1])+'px;animation-duration:'+sec.toFixed(1)+'s"><g class="shb" pointer-events="none"><g transform="scale('+(p[2]<p[0]?-1:1)+',1)">'+SHIP+'</g></g><g class="wfx"></g><circle cy="-10" r="42" class="seahit" onclick="shipTap('+id+')"/></g></g>');
  if(!g)return;
  SEAOB[id]={g:g,b:g.querySelector('.shb'),m:g.querySelector('.shp'),fxl:g.querySelector('.wfx'),hp:3};
  setTimeout(()=>{if(SEAOB[id]){g.remove();delete SEAOB[id];}},sec*1000+300);
}
/* три попадания — и корабль идёт ко дну */
function shipTap(id){
  const o=SEAOB[id];if(!o||!o.hp)return;
  o.hp--;tone(100+o.hp*35,.2,'square',.06);
  wfx(o,splash(f1(Math.random()*36-18),0,.9));
  if(o.hp===2)o.b.style.transform='rotate(-9deg) translate(0,2px)';
  else if(o.hp===1)o.b.style.transform='rotate(14deg) translate(0,6px)';
  else{
    o.m.style.animationPlayState='paused';o.b.classList.add('sink');
    wfx(o,splash(-14,.5,1.2)+splash(12,.9,1.4));tone(70,.9,'sawtooth',.06,.2);
    delete SEAOB[id];
    setTimeout(()=>o.g.remove(),2100);
  }
}
function seaTick(){
  clearTimeout(seaT);seaT=setTimeout(seaTick,15000+Math.random()*15000);
  if(!G||!SEAON||document.hidden||ui.modal||!$('lySea'))return;
  const b=seaBox();if(!b)return;
  const rr=(a,z)=>a+Math.random()*(z-a),fl=Math.random()<.5;
  if(Math.random()<.5){
    let best=null,bl=170;
    for(let i=0;i<70;i++){
      const x0=rr(b.x0+30,b.x1-30),x1=rr(b.x0+30,b.x1-30),y0=rr(b.y0+45,b.y1-25),y1=y0+rr(-.25,.25)*Math.abs(x1-x0),L=Math.hypot(x1-x0,y1-y0);
      if(L<=bl||y1<b.y0+45||y1>b.y1-25)continue;
      let ok=true;for(let t=0;t<=1.001&&ok;t+=.08)if(landDist(x0+(x1-x0)*t,y0+(y1-y0)*t)<92)ok=false;
      if(ok){bl=L;best=[x0,y0,x1,y1];}
    }
    if(best){spawnShip(best,Math.max(10,bl/17));return;}
  }
  let sp=null,sd=88;
  for(let i=0;i<70;i++){const x=rr(b.x0+60,b.x1-60),y=rr(b.y0+70,b.y1-25),d=Math.min(landDist(x,y),170+Math.random()*60);if(d>sd){sd=d;sp=[x,y];}}
  if(!sp)return;
  if(sd>115&&Math.random()<.65)spawnWhale(sp[0],sp[1],fl);
  else{const g=seaAdd(jump(DOLPH,sp[0],sp[1],.8,fl,0)+jump(DOLPH,sp[0]+(fl?22:-22),sp[1]+10,.7,fl,.45));if(g)setTimeout(()=>g.remove(),5200);}
}

/* ===== 15. ОТРИСОВКА ===== */
const btn=(l,js,on,cls)=>'<button class="'+(cls||'')+'" '+(on?'':'disabled ')+'onclick="'+js+'">'+l+'</button>';
const costH=(c,P,lg)=>'<span class="cs">'+Object.keys(c).map(r=>{let s='';for(let i=0;i<c[r];i++)s+=chip(r,P&&P.res[r]<=i,lg);return s;}).join('')+'</span>';
const logTxt=(l,m)=>{let t=l.t;if(l.x&&(m===l.x.a||m===l.x.b))t=t.replace('карту','§'+l.x.r);return esc(t).replace(/§([wsbtr])/g,(z,r)=>chip(r));};
const logRow=(l,m)=>'<div class="lr'+(l.k?' r':'')+'"><i style="background:'+(l.p>=0?pcl(l.p):'#6f879c')+'"></i><span>'+logTxt(l,m)+'</span></div>';
/* в пакете состояния только последние строки журнала; полную ленту каждый копит у себя */
function histSync(){
  if(HIST.id!==G.id)HIST={id:G.id,a:[]};
  const f=G.log.length?G.log[0].n:1e9,a=HIST.a;
  while(a.length&&a[a.length-1].n>=f)a.pop();
  HIST.a=a.concat(G.log);
  if(HIST.a.length>200)HIST.a.splice(0,HIST.a.length-200);
}
/* деревня: домик с черепичной крышей; полис: храм с колоннами и фронтоном */
function bld(c,lvl){
  const k='stroke="#0b1d2d" stroke-width="1.8" stroke-linejoin="round"';
  if(lvl===2){
    let s='<ellipse cx="0" cy="12.5" rx="19" ry="3.6" fill="#000" opacity=".3"/>'
      +'<rect x="-17" y="8" width="34" height="4.2" rx=".6" fill="'+c+'" '+k+'/>'
      +'<rect x="-15" y="4.8" width="30" height="3.6" rx=".5" fill="'+c+'" '+k+'/>'
      +'<rect x="-12.6" y="-6" width="25.2" height="11" fill="#0b1d2d" opacity=".55"/>';
    [-10.5,-3.5,3.5,10.5].forEach(x=>{s+='<rect x="'+(x-1.9)+'" y="-6" width="3.8" height="11" fill="'+c+'" stroke="#0b1d2d" stroke-width="1.3"/><path d="M'+x+' -5 V4" stroke="#000" stroke-opacity=".25" stroke-width=".9"/>';});
    s+='<rect x="-15.6" y="-9.8" width="31.2" height="3.9" fill="'+c+'" '+k+'/>'
      +'<path d="M-17 -9.8 L0 -20.5 L17 -9.8 Z" fill="'+c+'"/><path d="M0 -20.5 L17 -9.8 H0 Z" fill="#000" opacity=".2"/><path d="M-17 -9.8 L0 -20.5 L17 -9.8 Z" fill="none" '+k+'/>'
      +'<path d="M-9.5 -11.6 L0 -17.6 L9.5 -11.6" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1"/>'
      +'<path d="M-14 -8.2 H14" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>'
      +'<circle cx="0" cy="-21" r="2" fill="#f2c14e" stroke="#0b1d2d" stroke-width="1"/>';
    return s;
  }
  return '<ellipse cx="0" cy="9.5" rx="12.5" ry="3" fill="#000" opacity=".3"/>'
    +'<rect x="-8.5" y="-3" width="17" height="11.5" rx="1" fill="'+c+'" '+k+'/>'
    +'<rect x="-7.6" y="-2" width="4" height="9.6" fill="#fff" opacity=".2"/>'
    +'<path d="M-11.5 -2 L0 -12.5 L11.5 -2 Z" fill="'+c+'"/><path d="M-11.5 -2 L0 -12.5 L11.5 -2 Z" fill="#000" opacity=".3"/>'
    +'<path d="M-7.4 -4.6 H7.4 M-3.8 -8.2 H3.8" stroke="#000" stroke-opacity=".35" stroke-width="1"/>'
    +'<path d="M-11.5 -2 L0 -12.5 L11.5 -2 Z" fill="none" '+k+'/>'
    +'<path d="M-2.4 8.5 V3.4 A2.4 2.4 0 0 1 2.4 3.4 V8.5 Z" fill="#0b1d2d" opacity=".75"/>'
    +'<rect x="3.6" y=".2" width="2.6" height="2.6" fill="#0b1d2d" opacity=".55"/>';
}
/* круглый храм с куполом цвета игрока, мраморными колоннами и золотой молнией */
function templeSVG(c){
  const k='stroke="#0b1d2d" stroke-width="1.7" stroke-linejoin="round"';
  return '<ellipse cx="0" cy="12.5" rx="18" ry="3.6" fill="#000" opacity=".3"/>'
    +'<rect x="-16" y="8.2" width="32" height="4" rx=".8" fill="'+c+'" '+k+'/><rect x="-13.6" y="5" width="27.2" height="3.4" fill="#f4ecd8" '+k+'/>'
    +'<rect x="-11.6" y="-6" width="23.2" height="11" fill="#1b2440"/>'
    +[-10,-5.6,5.6,10].map(x=>'<rect x="'+(x-1.6)+'" y="-6" width="3.2" height="11" fill="#f4ecd8" stroke="#0b1d2d" stroke-width="1.1"/>').join('')
    +'<rect x="-14" y="-9.4" width="28" height="3.8" fill="#f4ecd8" '+k+'/>'
    +'<path d="M-13 -9.4 A13 11.5 0 0 1 13 -9.4 Z" fill="'+c+'" '+k+'/><path d="M-8.6 -11.4 A9 8 0 0 1 -1.6 -18" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/>'
    +'<path d="M0 -27 Q4 -23.4 0 -20.4 Q-4 -23.4 0 -27 Z" fill="#ffb52e" stroke="#0b1d2d" stroke-width="1.1"/>'
    +'<path d="M1.8 -6 L-3 .4 H-.2 L-1.8 5.4 L3.4 -1.4 H.6 Z" fill="#ffd93d" stroke="#0b1d2d" stroke-width=".7" stroke-linejoin="round"/>';
}
/* мост: настил из досок, перила цвета игрока, каменные опоры */
function bridgeSVG(ei,col){
  const e=B.edges[ei],a=B.verts[e.a],b=B.verts[e.b],deg=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  let planks='';for(let x=-19;x<=19;x+=5.4)planks+='M'+f1(x)+' -3.8V3.8';
  const pier=x=>'<rect x="'+(x-2.6)+'" y="-10" width="5.2" height="20" rx="1.4" fill="#cfc6b2" stroke="#0b1d2d" stroke-width="1.4"/>';
  return '<g id="br'+ei+'" transform="translate('+f1((a.x+b.x)/2)+','+f1((a.y+b.y)/2)+') rotate('+f1(deg)+')" pointer-events="none"><g>'
    +'<rect x="-22" y="-9" width="44" height="18" rx="6" fill="#04121e" opacity=".28"/>'+pier(-12)+pier(12)
    +'<rect x="-25" y="-7" width="50" height="14" rx="2" fill="'+col+'" stroke="#0b1d2d" stroke-width="1.8"/>'
    +'<rect x="-24" y="-3.8" width="48" height="7.6" fill="#cda56d" stroke="#0b1d2d" stroke-width=".8"/>'
    +'<path d="'+planks+'" stroke="#6b4a28" stroke-width="1.2" fill="none"/></g></g>';
}
function thiefHTML(){
  const rh=B.hexes[G.rob],on=!!G.hn[G.rob],k='stroke="#0b1d2d" stroke-width="1.6" stroke-linejoin="round"';
  return '<g transform="translate('+f1(rh.cx-(on?17:0))+','+f1(rh.cy-(on?13:9))+')"><g class="an-move" id="thf"><circle r="24" fill="none"/><g transform="scale(.9)">'
    +'<ellipse cx="1" cy="17" rx="14" ry="3.5" fill="#000" opacity=".35"/>'
    +'<circle cx="10" cy="4" r="8.5" fill="#c9a15d" '+k+'/><path d="M 6 -3.2 L 10 -7 L 14 -3.2 Z" fill="#a37f3f" '+k+'/><circle cx="10.5" cy="5" r="2.6" fill="#f2c14e" stroke="#8a6a32" stroke-width="1"/>'
    +'<path d="M -10 17 L -7 -1 Q -1 -6 5 -1 L 8 17 Z" fill="#2b2238" '+k+'/>'
    +'<path d="M 3 2 L 9 -3" stroke="#0b1d2d" stroke-width="5.5" stroke-linecap="round"/><path d="M 3 2 L 9 -3" stroke="#2b2238" stroke-width="3.4" stroke-linecap="round"/>'
    +'<circle cx="-1" cy="-10" r="8.5" fill="#2b2238" '+k+'/><ellipse cx="-1" cy="-9" rx="5.6" ry="5" fill="#e8c39e"/>'
    +'<rect x="-7" y="-12" width="12" height="4" rx="1.5" fill="#0b1d2d"/><circle cx="-3.4" cy="-10" r="1" fill="#fff"/><circle cx="1.4" cy="-10" r="1" fill="#fff"/>'
    +'</g></g></g>';
}
/* неизменная часть поля: берег и морские мелочи (раз за партию) */
let SC={id:null};
function statics(){
  if(SC.id===G.id)return SC;
  const isP={},marks=G.ports.map(p=>{isP[p.e]=1;return markOf(p.e,p.h);});
  let coast='',foam='',sea='';
  B.edges.forEach((e,ei)=>{
    const l=e.hs.filter(isLand);if(l.length!==1)return;
    const a=B.verts[e.a],b=B.verts[e.b];
    coast+='M'+a.x+' '+a.y+'L'+b.x+' '+b.y;
    const hx=B.hexes[l[0]],dx=(a.x+b.x)/2-hx.cx,dy=(a.y+b.y)/2-hx.cy,L=Math.hypot(dx,dy)||1,nx=dx/L,ny=dy/L;
    const pt=(t,o)=>f1(a.x+(b.x-a.x)*t+nx*o)+' '+f1(a.y+(b.y-a.y)*t+ny*o);
    if(!isP[ei]){const o=13+hsh(ei,4)*2.5;foam+='M'+pt(.12,o)+'Q'+pt(.27,o+2.6)+' '+pt(.42,o)+'M'+pt(.56,o+.6)+'Q'+pt(.72,o+3.2)+' '+pt(.88,o+.6);}
  });
  B.hexes.forEach((hx,i)=>{
    if(G.hr[i]!=='S')return;
    const x=hx.cx+(hsh(i,G.rob)-.5)*24,y=hx.cy+(hsh(i,G.rob+1)-.5)*24,z=hsh(i,G.rob+2);
    if(marks.some(m=>Math.hypot(m[0]-x,m[1]-y)<46))return;
    let g='';
    if(z<.15)g='<ellipse cy="5" rx="15" ry="4" fill="#fff" opacity=".45"/><path d="M-11 5 L-7 -4 L-2 -1 L3 -8 L8 -2 L11 5 Z" fill="#6b737c" stroke="#262c33" stroke-width="1.2" stroke-linejoin="round"/>';
    else if(z<.3)g=[[-8,-4],[4,2],[-3,8]].map(p=>'<path transform="translate('+p[0]+','+p[1]+')" d="M-5 0 Q0 -3.4 5 0 Q0 3.4 -5 0 M-5 0 L-8.4 -2.6 V2.6 Z" fill="#0b2a42" opacity=".45"/>').join('');
    else if(z<.65)g='<path d="M-14 0 Q-9.5 -5 -5 0 T4 0 T13 0" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.6" stroke-linecap="round"/>';
    if(g)sea+='<g transform="translate('+f1(x)+','+f1(y)+')">'+g+'</g>';
  });
  let under=sea;
  B.hexes.forEach((hx,i)=>{if(G.hr[i]==='L')under+='<g transform="translate('+hx.cx+','+hx.cy+')"><polygon points="'+HP+'" fill="url(#g-L)" class="hxb"/><use href="#d-L"/></g>';});
  under+='<path d="'+coast+'" class="co1"/><path d="'+coast+'" class="co2"/><path d="'+coast+'" class="co3"/><path d="'+foam+'" class="fo"/>';
  SC={id:G.id,under:under};
  return SC;
}
/* --- слои поля --- */
function hexHTML(){
  let h='';
  B.hexes.forEach((hx,i)=>{
    if(!isLand(i))return;
    const r=G.hr[i],n=G.hn[i],rob=i===G.rob;
    h+='<g id="hx'+i+'" transform="translate('+hx.cx+','+hx.cy+')"><g class="hx">'
      +'<polygon points="'+HP+'" fill="url(#g-'+r+')" class="hxb"/><use href="#d-'+r+'"'+(i%2?' transform="scale(-1,1)"':'')+'/><polygon points="'+HPI+'" class="hxi"/>';
    if(rob&&n)h+='<polygon points="'+HP+'" class="dim"/>';
    if(r==='d')h+='<text y="'+(rob?29:7)+'" class="mx">Maxtel</text>';
    else h+='<g transform="translate('+(rob?17:0)+',-17)'+(rob?' scale(.8)':'')+'"><circle r="19.5" class="icb"/><use href="#r-'+r+'" x="-17.5" y="-17.5" width="35" height="35"/></g>';
    if(n){
      const ways=pipOf(n);let pips='';
      for(let j=0;j<ways;j++)pips+='<circle cx="'+f1((j-(ways-1)/2)*3.8)+'" cy="28.6" r="1.35"/>';
      h+='<g class="tok t'+ways+'" id="tk'+i+'"><ellipse cx="1" cy="21.4" rx="14" ry="13.4" class="coinS"/><circle cy="19.5" r="13.5" class="coin"/><text y="23.5" class="nm" font-size="'+[0,12,12.5,13,14,15.5][ways]+'">'+n+'</text>'+pips+'</g>';
    }
    h+='</g></g>';
  });
  const rh=B.hexes[G.rob];
  return h+'<polygon points="'+HP+'" transform="translate('+rh.cx+','+rh.cy+')" class="rob"/>';
}
function portHTML(m){
  let h='';
  G.ports.forEach(pt=>{
    const e=B.edges[pt.e],a=B.verts[e.a],b=B.verts[e.b],q=markOf(pt.e,pt.h),own=G.vo[e.a]===m||G.vo[e.b]===m,gen=pt.t==='*';
    [a,b].forEach(v=>{const ln='x1="'+q[0]+'" y1="'+q[1]+'" x2="'+v.x+'" y2="'+v.y+'"';h+='<line '+ln+' class="pw0"/><line '+ln+' class="pw1"/>';});
    h+='<g transform="translate('+q[0]+','+q[1]+')"><circle r="18.5" fill="'+(own?'#f2c14e':'#ffffff')+'" stroke="#0b1d2d" stroke-width="1.3"/><circle r="15.5" fill="'+(gen?'#17354e':TC[pt.t])+'"/><circle r="13.4" class="pr"/>'
      +(gen?'<text y="3" class="pq">?</text><text y="12.6" class="ptx" style="font-size:8.5px">3:1</text>'
           :'<use href="#r-'+pt.t+'" x="-10.5" y="-15.5" width="21" height="21"/><text y="12.5" class="ptx">2:1</text>')+'</g>';
  });
  return h;
}
function roadHTML(){
  let h='',br='';
  B.edges.forEach((e,i)=>{
    const o=G.eo[i];if(o<0)return;
    if(!eLand(i)){br+=bridgeSVG(i,pcl(o));return;}
    const a=B.verts[e.a],b=B.verts[e.b],xy='x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"';
    h+='<g id="rd'+i+'"><line '+xy+' class="r0"/><line '+xy+' class="r1" stroke="'+pcl(o)+'"/><line '+xy+' class="r2"/></g>';
  });
  return h+br;
}
function bldHTML(){
  let h='';
  B.verts.forEach((v,i)=>{
    const o=G.vo[i];if(o<0)return;
    h+='<g id="bl'+i+'" transform="translate('+v.x+','+v.y+')"><g><g transform="scale(1.22)">'+(isT(i)?templeSVG(pcl(o)):bld(pcl(o),G.vl[i]))+'</g></g></g>';
  });
  return h;
}
/* всё, на что сейчас можно нажать на поле */
function tapHTML(m,my){
  if(!my)return '';
  let h='';
  const ph=G.phase,md=ui.mode,main=ph==='main';
  const ghost=(i,fn)=>{const e=B.edges[i],a=B.verts[e.a],b=B.verts[e.b],xy='x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"';
    return (fn==='tapZ'?'<line '+xy+' class="zgh"/>':'<line '+xy+' class="ghost0"/><line '+xy+' class="ghost"/>')+'<line '+xy+' class="hit" onclick="'+fn+'('+i+')"/>';};
  if(ph==='rob')B.hexes.forEach((hx,i)=>{if(isLand(i)&&i!==G.rob)h+='<polygon points="'+HP+'" transform="translate('+hx.cx+','+hx.cy+')" class="hl tap" onclick="tapH('+i+')"/>';});
  if((ph==='setup'&&G.sub==='route')||(main&&(G.free>0||md==='route')&&pcsLeft(m,'route')>0))B.edges.forEach((_,i)=>{if(eOk(i,m))h+=ghost(i,'tapE');});
  if(main&&md==='bridge')B.edges.forEach((_,i)=>{if(brOk(i,m))h+=ghost(i,'tapB');});
  if(main&&md==='bolt')G.eo.forEach((o,i)=>{if(o>=0&&o!==m)h+=ghost(i,'tapZ');});
  if((ph==='setup'&&G.sub==='post')||(main&&(md==='post'||md==='temple')))B.verts.forEach((v,i)=>{if(vOk(i,m))h+='<circle cx="'+v.x+'" cy="'+v.y+'" r="21" class="spot" onclick="'+(md==='temple'?'tapT':'tapV')+'('+i+')"/>';});
  if(main&&(md==='dome'||md==='up'))G.vo.forEach((o,i)=>{if(o===m&&G.vl[i]===1&&!isT(i)){const v=B.verts[i];h+='<circle cx="'+v.x+'" cy="'+v.y+'" r="25" class="spot" onclick="tapD('+i+')"/>';}});
  return h;
}
/* --- куски интерфейса --- */
function skel(){
  return '<div id="gTop"></div><div class="bdw"><svg id="bd" viewBox="'+vbStr()+'">'+DEFS
    +['Under','Hex','Sea','Port','Road','Bld','Rob','Tap','Fx'].map(k=>'<g id="ly'+k+'"></g>').join('')
    +'</svg><div class="hud" id="gHud"></div><div class="zm">'+btn('+','zoomBy(1.5)',1)+btn('−','zoomBy(1/1.5)',1)+'</div><div id="gAsk"></div><div id="gOff"></div></div>'
    +'<div class="dock"><div class="mea"></div><div id="gPanel"></div><div id="gTick"></div><div class="hrow" id="gHand"></div><div class="tabs" id="gTabs"></div><div id="gPop"></div></div><div id="gModal"></div>';
}
/* свой игрок всегда первый слева, дальше — по порядку хода */
function topHTML(m,online){
  const np=G.players.length;
  let h='<div class="bank"><span class="bkl">'+ic('dome')+'Банк</span>'+R.map(r=>{
    const n=bankLeft(r);
    return '<span class="bkr'+(n<=2?' low':'')+'" style="--bc:'+TC[r]+';--fc:'+TF[r]+'">'+ri(r)+n+'</span>';
  }).join('')+'<span class="bkr dev">'+ic('card')+G.deck.length+'</span></div><div class="top'+(np>=5?' n5':'')+'" style="--mw:'+({2:150,3:122}[np]||110)+'px">';
  for(let k=0;k<np;k++){
    const i=online?(m+k)%np:k,p=G.players[i],sec=i===m?vpCards(i):0;
    h+='<div id="pl'+i+'" class="pl'+(i===G.cur?' on':'')+(p.out?' out':'')+'" style="--c:'+pcl(i)+'" onclick="showPl('+i+')"><div class="p1"><b>'+esc(p.name)+(p.skip?' ⏭':'')+'</b><i>'+ic('star')+score(i,false)+(sec?'<small>('+score(i,true)+')</small>':'')+'</i></div>'
      +'<div class="p2"><span>'+ic('hand')+tot(p)+'</span><span>'+ic('card')+(p.cards.length+p.fresh.length)+'</span>'
      +'<span'+(G.fleet===i?' class="lead"':'')+'>'+ic('scout')+p.scouts+'</span><span'+(G.longest===i?' class="lead"':'')+'>'+ic('len')+p.len+'</span></div>'
      +(i===G.cur?'<u class="tb" id="tb"></u>':'')+'</div>';
  }
  return h+'</div>';
}
function hudHTML(){
  return (G.dice[0]?'<span class="dice">'+die(G.dice[0])+die(G.dice[1])+'</span>':'')
    +'<span class="goal">'+esc(MAPS[G.map]?MAPS[G.map].n:'')+' · до <b>'+(G.goal||10)+'</b> · '+(G.phase==='setup'?'расстановка':'ход '+((G.turns||0)+1))+'</span><span class="goal tm" id="tmr"></span>';
}
const MODE_ASK={route:'выбери место для дороги',post:'выбери место для деревни',dome:'выбери деревню для полиса',up:'«Зодчий»: какую деревню сделать полисом?',bolt:'по чьей дороге ударить молнией?'};
function askHTML(m,my,online,needMe,disc){
  const C=G.players[G.cur],P=G.players[m],pre=online?'':esc(my?C.name:P.name)+': ';
  let a='';
  if(G.phase==='over')a='';
  else if(needMe)a=pre+'сбрось '+G.need[m]+' карт — нажимай на ресурсы внизу'+(sumR(ui.disc)?' '+btn('Сбросить выбор','discClr()',1):'');
  else if(disc)a='Ждём сброса: '+G.players.filter((_,i)=>G.need[i]>0).map(p=>esc(p.name)).join(', ');
  else if(my&&ui.mode){
    const k=ui.mode;
    a=pre+(k==='bridge'?(B.edges.some((_,i)=>brOk(i,m))?'выбери место для моста':'мостить больше негде')
      :k==='temple'?(B.verts.some((_,i)=>vOk(i,m))?'выбери место для храма':'для храма нет места, доведи дорогу'):MODE_ASK[k])+' '+btn('Отмена','cancelMode()',1);
  }
  else if(my&&G.phase==='setup')a=pre+(G.sub==='post'?'поставь деревню':'проложи дорогу от неё');
  else if(my&&G.phase==='rob')a=pre+'куда отправить разбойника?';
  else if(my&&G.phase==='steal')a=pre+'у кого украсть карту? '+G.victims.map(i=>btn('<span style="color:'+pcl(i)+'">●</span> '+esc(G.players[i].name),'stealFrom('+i+')',1)).join('');
  else if(my&&G.free>0)a=pre+'поставь бесплатные дороги: '+G.free;
  else if(G.phase==='setup')a='Расстановка: ходит '+esc(C.name);
  return a&&!G.offer?'<div class="ask">'+a+'</div>':'';
}
function offerHTML(m,online){
  const o=G.offer,C=G.players[G.cur],P=G.players[m],iAm=m===G.cur;
  if(ui.offHide===o.id)return '<button class="opill" onclick="offShow()"><span class="lb">'+ic('trade')+'Обмен: '+esc(C.name)+' — открыть</span></button>';
  const lst=x=>'<div class="ois">'+R.filter(r=>x[r]>0).map(r=>'<span class="oi">'+tile(r)+'<b>×'+x[r]+'</b></span>').join('')+'</div>';
  const mineSide=iAm?o.give:o.get,getSide=iAm?o.get:o.give;
  let h='<div class="ow"><div class="oh"><span><span style="color:'+pcl(G.cur)+'">●</span> '+(online&&iAm?'Твоё предложение':esc(C.name)+' предлагает обмен')+'</span>'+btn('Скрыть','offHide()',1)+'</div>';
  h+='<div class="od"><div>'+(online?'Ты отдашь':'Отдаёт')+lst(mineSide)+'</div><span>⇄</span><div>'+(online?'Ты получишь':'Получает')+lst(getSide)+'</div></div>';
  G.players.forEach((p,i)=>{
    if(i===G.cur||p.out)return;
    const y=o.yes.indexOf(i)>=0,n=o.no.indexOf(i)>=0;
    h+='<div class="or"><span style="color:'+pcl(i)+'">●</span><b>'+esc(p.name)+'</b>'+(y?'<span class="yes">✔ согласен</span>':n?'<span class="nope">✖ отказ</span>':'<span class="wait">думает…</span>');
    if(iAm&&y)h+=btn('Обменяться','confirmWith('+i+')',1,'gy');
    else if(!online&&!n)h+=btn('✔','respond('+i+',1)',can(p,o.get),'gy')+btn('✖','respond('+i+',0)',1,'gn');
    h+='</div>';
  });
  if(iAm)h+='<div class="ob">'+btn('Отменить обмен',"go('cancel')",1)+'</div>';
  else if(!P.out){
    const y=o.yes.indexOf(m)>=0,n=o.no.indexOf(m)>=0,ok=can(P,o.get);
    h+='<div class="ob">'+btn(ok?'✔ Согласен':'Не хватает карт','respond('+m+',1)',ok&&!y,'gy')+btn('✖ Отказ','respond('+m+',0)',!n,'gn')+'</div>';
    if(y)h+='<div class="info" style="margin-top:6px">Ждём, кого выберет '+esc(C.name)+'</div>';
  }
  return h+'</div>';
}
function buildPanel(m,P,main,ups){
  const lf=k=>pcsLeft(m,k);
  const bb=(key,icon,name,cost,ok,note,wide)=>btn('<span class="lb">'+ic(icon)+name+'</span>'+costH(cost,P)+'<span class="bl">'+note+'</span>',"setMode('"+key+"')",ok,'bbtn'+(wide?' wide':'')+(ui.mode===key?' sel':''));
  const brs=main&&B.edges.some((_,i)=>brOk(i,m)),tl=boltsLeft(m),tg=main&&G.eo.some(o=>o>=0&&o!==m);
  let h='<div class="panel"><div class="phd"><b>Стройка</b>'+btn('✕',"setTab('build')",1)+'</div><div class="bgrid">'
    +bb('route','route','Дорога',COST.route,main&&can(P,COST.route)&&lf('route')>0,'осталось '+lf('route')+' из '+LIM.route)
    +bb('bridge','bridge','Мост',COST.bridge,brs&&can(P,COST.bridge)&&lf('route')>0,main&&!brs?'доведи дорогу до пролива':'тратит 1 дорогу из запаса')
    +bb('post','post','Деревня',COST.post,main&&can(P,COST.post)&&lf('post')>0,'осталось '+lf('post')+' из '+LIM.post)
    +bb('temple','temple','Храм',COST.temple,main&&can(P,COST.temple)&&lf('post')>0,'тратит 1 деревню из запаса')
    +bb('dome','dome','Полис',COST.dome,main&&can(P,COST.dome)&&lf('dome')>0&&ups>0,'осталось '+lf('dome')+' · можно улучшить '+Math.min(ups,lf('dome')),1)
    +'</div>';
  if(myTemples(m).length)h+=btn(ic('bolt')+'<span>Жертва и молния</span>'+costH(COST.bolt,P)+'<span class="bl">'+(main?'осталось '+tl+' из '+BOLTMAX:'в свой ход')+'</span>',"setMode('bolt')",main&&tl>0&&can(P,COST.bolt)&&tg,'zbtn'+(ui.mode==='bolt'?' sel':''));
  return h+(main?'':'<div class="info" style="margin-top:6px">Строить можно в свой ход после броска костей</div>')+'</div>';
}
function devPanel(m,P,main,upOk){
  let rows='';
  ['scout','up','routes','supply','mono','skip','vp'].forEach(c=>{
    const n=P.cards.filter(z=>z===c).length,f=P.fresh.filter(z=>z===c).length;if(!n&&!f)return;
    let ctl;
    if(c==='vp')ctl='<span class="nw">тайное очко</span>';
    else if(n)ctl=btn('Сыграть',"playCard('"+c+"')",main&&!G.played&&(c!=='up'||upOk)&&(c!=='skip'||G.players.some((q,i)=>i!==m&&!q.out&&!q.skip)));
    else ctl='<span class="nw">со след. хода</span>';
    rows+='<div class="dv"><div><b>'+CN[c]+'</b> ×'+(n+f)+(f&&n?' <span class="nw">(новых '+f+')</span>':'')+'<small>'+CD[c]+'</small></div>'+ctl+'</div>';
  });
  return '<div class="panel"><div class="phd"><b>Развитие</b>'+btn('✕',"setTab('dev')",1)+'</div>'
    +btn('<span class="lb">'+ic('card')+'Купить карту развития</span>'+costH(COST.tech,P)+'<span class="bl">случайная из колоды · осталось '+G.deck.length+'</span>',"go('buy')",main&&can(P,COST.tech)&&G.deck.length>0,'bbtn wide')
    +(rows?'<div class="phs">Мои карты</div>'+rows:'<div class="info" style="margin-top:8px">Карт пока нет. Купи — и карта с описанием появится здесь.</div>')
    +'<div class="info" style="margin-top:6px">Одна карта за ход'+(G.played?' — в этом ходу уже сыграна':'')+'. Купленная — со следующего хода.</div></div>';
}
function handHTML(m,P,needMe,my,disc){
  const base=G.base&&G.base[m],C=G.players[G.cur],dsel=ui.disc?sumR(ui.disc):0;
  let h='<div class="hand">'+R.map(r=>{
    const d=base?P.res[r]-(base[r]||0):0,sn=ui.disc?ui.disc[r]:0;
    return '<div id="rc-'+r+'" class="rc'+(P.res[r]?'':' zero')+(needMe&&P.res[r]?' pickme':'')+'"'+(needMe?' onclick="discTap(\''+r+'\')"':'')+' style="--bc:'+TC[r]+';--fc:'+TF[r]+'">'+ri(r)+'<b>'+P.res[r]+'</b>'
      +(sn?'<span class="seln">−'+sn+'</span>':'')+(d?'<span class="dlt'+(d<0?' neg':'')+'">'+(d>0?'+':'−')+Math.abs(d)+'</span>':'')+'</div>';
  }).join('')+'</div>';
  if(G.phase==='over')h+=net.mode==='join'?btn(ic('star')+'Итоги','showStats()',1,'prim'):btn(ic('dice')+'Реванш','rematch()',1,'prim');
  else if(P.out)h+=btn('Ты выбыл','',0,'prim wait');
  else if(needMe)h+=btn('Сбросить<br>'+dsel+' из '+G.need[m],'discGo()',dsel===G.need[m],'prim');
  else if(disc)h+=btn('Ждём<br>сброса','',0,'prim wait');
  else if(my&&G.phase==='roll')h+=btn('Кубики…','',0,'prim wait');
  else if(my&&G.phase==='main')h+=btn(ic('next')+'Конец хода',"go('end')",1,'prim');
  else if(my)h+=btn('Твой ход','',0,'prim wait');
  else h+='<button class="prim wait" disabled><span style="color:'+pcl(G.cur)+'">●</span>'+esc(C.name)+'</button>';
  return h;
}
function tabsHTML(P,online){
  const nd=P.cards.length+P.fresh.length;
  return [['build','ham','Стройка'],['dev','card','Развитие'],['trade','trade','Обмен'],['menu','menu','Меню']].map(t=>
    '<button class="'+((t[0]==='menu'?ui.pop:ui.tab===t[0])?'on':'')+'" onclick="tabGo(\''+t[0]+'\')">'+ic(t[1])+t[2]
    +(t[0]==='dev'&&nd?'<i class="badge on">'+nd+'</i>':'')+(t[0]==='menu'&&online?'<i class="badge" id="cbadge"></i>':'')+(t[0]==='trade'&&G.offer?'<i class="badge on">!</i>':'')+'</button>').join('');
}
/* меню-«лесенка» */
function popHTML(online){
  if(!ui.pop)return '';
  const it=[['log','log','Журнал']],u=unread();
  if(online)it.push(['chat','chat','Чат'+(u?' · '+u:'')]);
  it.push(['help','help','Правила'],['cfg','cog','Настройки']);
  if(G.phase==='over')it.unshift(['stats','star','Итоги']);
  const n=it.length;
  return '<div class="popbg" onclick="tabGo(\'menu\')"></div><div class="pmenu">'+it.map((t,k)=>'<button style="margin-right:'+(n-1-k)*14+'px;animation-delay:'+(n-1-k)*45+'ms" onclick="menuGo(\''+t[0]+'\')">'+ic(t[1])+t[2]+'</button>').join('')+'</div>';
}
function optsHTML(s,edit,online){
  const row=(lbl,key,v)=>'<div class="opt"><span>'+lbl+'</span>'+(edit?'<span class="stp">'+btn('−',"setOpt('"+key+"',-1)",1,'mini')+'<b>'+v+'</b>'+btn('+',"setOpt('"+key+"',1)",1,'mini')+'</span>':'<b>'+v+'</b>')+'</div>';
  return '<div class="opts">'+row('Очков для победы','vp',s.vp)+row('Сброс на 7, если карт больше','lim',s.lim)+row('Карта','map',s.map>=0&&MAPS[s.map]?MAPS[s.map].n:'случайная')
    +(online?row('Время на ход','tt',s.tt?s.tt+' с':'выкл'):'')+'</div>';
}
function menuHTML(){
  const m=ui.menu,back=btn('← Назад',"setMenu('main')",1);
  const dbf=DB_URL?'':'<input id="dbu" placeholder="Адрес базы Firebase (https://…)" value="'+esc(ls('bs_db'))+'" autocapitalize="off" autocomplete="off" spellcheck="false" style="font-size:12px">';
  let h='<div class="menu"><div class="mea"></div><h1>Боль Серёги</h1><p class="sub">Строй полисы, тяни дороги, торгуй в портах — и страдай от семёрок.</p>';
  if(m==='main'){
    if(ls(SAVE))h+=btn('Продолжить партию','resume()',1,'big');
    h+=btn('Создать комнату (онлайн)',"setMenu('host')",1,'big')+btn('Войти по коду',"setMenu('join')",1,'big')+btn('На одном телефоне',"setMenu('local')",1)
      +'<div class="ver">версия '+VER+' (в вечном бета-тесте)</div>';
  }else if(m==='local'){
    h+='<div class="names">'+[0,1,2,3,4].map(i=>'<div class="nmr"><button class="cdot" style="background:'+PC[LC[i]]+'" onclick="lcol('+i+')"></button><input id="n'+i+'" maxlength="12" placeholder="Игрок '+(i+1)+(i>1?' (необяз.)':'')+'" value="'+esc(NAMES[i])+'" oninput="NAMES['+i+']=this.value"></div>').join('')+'</div>'
      +'<p class="hint">Кружок слева меняет цвет. Порядок хода каждую партию случайный.</p>'
      +optsHTML(SET,true,false)+btn('Начать','localStart()',1,'big')+back;
  }else if(m==='host'){
    h+='<input id="hn" maxlength="12" placeholder="Твоё имя" value="'+esc(ls('bs_name'))+'">'+dbf
      +(DB_URL||ls('bs_db')?'':'<p class="hint">Онлайн идёт через твою бесплатную базу Firebase. Адрес вставляется один раз — друзьям он придёт в ссылке.</p>')
      +btn('Создать комнату','hostStart()',1,'big')+back;
  }else if(m==='join'){
    h+='<input id="jn" maxlength="12" placeholder="Твоё имя" value="'+esc(ls('bs_name'))+'"><input id="jc" maxlength="4" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="Код комнаты — 4 цифры" value="'+esc(ls('bs_code'))+'">'+dbf+btn('Войти','joinStart()',1,'big')+back;
  }else if(m==='wait'){
    h+='<p>'+esc(ui.msg)+'</p>'+btn('Отмена','leave()',1);
  }else if(m==='lobby'){
    const host=net.mode==='host',mine=(net.lobby.filter(z=>z.u===CID)[0]||{}).col,used=net.lobby.map(z=>z.col);
    h+='<p class="sub">Код комнаты (до 5 игроков)</p><div class="code">'+esc(net.code)+'</div><div class="list">'
      +net.lobby.map((z,i)=>'<div><i class="dot" style="background:'+PC[z.col||0]+'"></i>'+esc(z.n)+(z.u===CID?' <small>(ты)</small>':'')+(host&&i>0?'<a onclick="kick('+i+')">убрать</a>':'')+'</div>').join('')+'</div>'
      +'<p class="sub">Твой цвет</p><div class="sws">'+PC.map((c,k)=>'<button class="sw'+(k===mine?' on':'')+'" style="background:'+c+'" '+(used.indexOf(k)>=0&&k!==mine?'disabled ':'')+'onclick="pickCol('+k+')"></button>').join('')+'</div>'
      +optsHTML(host?SET:(net.rset||SET),host,true);
    h+=host?btn('Отправить ссылку друзьям','shareRoom()',1)+btn('Начать игру','hostBegin()',net.lobby.length>1,'big'):'<p class="sub">Ждём, пока создатель комнаты начнёт…</p>';
    h+=btn('Чат','openChat()',1)+btn('Выйти','quit(1)',1);
  }
  return h+'</div>';
}
/* только правила и объяснение механик */
function helpHTML(){
  const cr=(icon,name,c,note)=>'<div class="cost"><span class="ci">'+ic(icon)+'</span><b>'+name+'<small>'+note+'</small></b>'+costH(c,null,1)+'</div>';
  let h='<div class="mea"></div><h3>Стоимость</h3>'
    +cr('route','Дорога',COST.route,'соединяет постройки')
    +cr('bridge','Мост',COST.bridge,'соединяет две суши через воду, считается дорогой')
    +cr('post','Деревня',COST.post,'1 очко, приносит 1 ресурс')
    +cr('temple','Храм',COST.temple,'1 очко, приносит 1 ресурс, даёт молнию')
    +cr('bolt','Жертва и молния',COST.bolt,'сжигает чужую дорогу или мост, до '+BOLTMAX+' раз за ход')
    +cr('dome','Полис',COST.dome,'улучшение деревни: 2 очка, приносит 2 ресурса')
    +cr('card','Карта развития',COST.tech,'случайная карта из колоды');
  h+='<h3>Колода развития — '+DECK.reduce((s,d)=>s+d[1],0)+' карт · осталось '+G.deck.length+'</h3>'
    +DECK.map(d=>'<div class="dk"><b>×'+d[1]+'</b><div>'+CN[d[0]]+'<small>'+CD[d[0]]+'</small></div></div>').join('');
  h+='<h3>Ход</h3><p>Кубики бросаются сами в начале хода: земли с выпавшим числом дают ресурс всем, у кого на углах постройки. Точки под числом показывают частоту: одна у 2 и 12 (по 3%), пять у 6 и 8 (по 14%), семёрка выпадает чаще всех (17%).</p>';
  h+='<p>Значки «+» и «−» на твоих ресурсах показывают, что ты получил и потерял за текущий ход, и обнуляются с началом следующего.</p>';
  if(G.tt)h+='<p>Время: на ход '+G.tt+' с, на сброс карт '+T_DISC+' с, на разбойника после семёрки '+T_ROB+' с. Не успел сбросить — сбросятся случайные карты, не успел с разбойником — он встанет на случайную клетку, не успел походить — ход перейдёт дальше, а твой обмен закроется.</p><p>'+IDLE_MAX+' хода подряд без единого действия или выход из игры — и игрок выбывает: постройки и дороги снесут, карты развития вернутся в колоду, ресурсы сгорят.</p>';
  h+='<h3>Очки — играем до '+(G.goal||10)+'</h3><p>Деревня и храм — 1, полис — 2, «Оракул» — 1 (тайно). Самый большой комплекс (непрерывная дорога от 5 участков) — +2, самое сильное войско (от 3 сыгранных гоплитов) — +2. Обе награды можно перебить, если превзойти владельца. Твоё число с тайными очками видно только тебе — в скобках у твоей плашки.</p>';
  h+='<h3>Храм и молния</h3><p>Храм ставится по правилам деревни и тратит деревню из запаса: 1 очко, 1 ресурс с клетки, рядом с другими постройками нельзя. В полис он не улучшается. Владелец храма в свой ход может принести в жертву 2 овец и сжечь любую чужую дорогу или мост. Не больше '+BOLTMAX+' молний за ход, сколько бы храмов ни было. Сгоревшая дорога возвращается владельцу в запас, постройки остаются на месте.</p>';
  h+='<h3>Порты</h3><p>Деревня или полис на углу причала даёт обмен с банком: знак «?» — 3:1 любым одинаковым ресурсом, знак с ресурсом — 2:1 именно этим ресурсом. Без порта — 4:1. Можно менять несколько ресурсов за раз: каждый отдаётся порциями по своему курсу, за каждую порцию банк даёт 1 любой ресурс.</p>';
  h+='<h3>Остальное</h3>';
  h+='<p>Банк: по '+BANK+' карт каждого ресурса. Если на всех не хватает, этот ресурс не получает никто.</p>';
  h+='<p>Деревни нельзя ставить на соседних углах. Запас: 15 дорог, 5 деревень, 4 полиса. На другую сушу ведут мосты: мост продолжает твою дорогу, стоит одним пролётом между двумя разными берегами и входит в длину дороги. Дальше от него можно строить обычные дороги.</p>';
  h+='<p>Выпало 7: у кого больше '+(G.lim||7)+' карт — сбрасывает половину. Потом ходящий ставит разбойника: тот блокирует клетку и крадёт карту у соседа. Какую карту украли, видят в журнале только вор и жертва.</p>';
  h+='<p>Обмен: предложение видят все, согласившихся тоже. Предложивший выбирает, с кем меняться. Отказались все — окно закрывается.</p>';
  h+='<p>Карты развития: одна за ход, купленную — со следующего хода. «Остракизм» заставляет выбранного игрока пропустить следующий ход целиком.</p>';
  return h;
}
/* только настройки и выход */
function cfgHTML(){
  let h='<div class="mea"></div><h3>Настройки</h3><div class="row">'+btn('Звук: '+(MUTE?'выкл':'вкл'),'toggleMute()',1)+btn('Живое море: '+(SEAON?'вкл':'выкл'),'toggleSea()',1)+'</div>';
  h+='<p class="hint">Если низ экрана закрыт плашкой сайта или телефона:</p><div class="row">'+btn('Низ ниже','padB(-1)',PADB>-30)+btn('Отступ: '+PADB,'padB(0)',0)+btn('Низ выше','padB(1)',PADB<200)+'</div>';
  if(net.mode==='host'&&G.phase!=='over')h+='<div class="row">'+btn('Сходить за зависшего игрока','hostSkip()',1)+'</div>';
  h+='<div class="row">'+btn('Выйти из игры','quit()',1,'gn')+'</div>'
    +'<p class="hint">'+(net.mode==='host'?'Ты хозяин комнаты: если выйдешь, игра закончится для всех.':net.mode==='join'?'При выходе твои постройки и дороги снесут, карты развития вернутся в колоду, ресурсы сгорят.':'')+'</p>';
  return h;
}
function statsHTML(){
  const st=G.st||{dice:[],p:G.players.map(()=>({}))},rank=G.players.map((p,i)=>({i:i,s:score(i,true)})).sort((a,b)=>b.s-a.s);
  let h='<div class="mea"></div><h3>Итоги партии</h3><div class="res">'+rank.map(o=>'<div><span style="color:'+pcl(o.i)+'">'+(o.i===G.winner?'🏆 ':'')+esc(G.players[o.i].name)+(G.players[o.i].out?' (выбыл)':'')+'</span><b>'+o.s+' очк.</b></div>').join('')+'</div>';
  const dc=[];let mx=1,tt=0;for(let n=2;n<=12;n++){dc.push(st.dice[n]||0);mx=Math.max(mx,st.dice[n]||0);tt+=st.dice[n]||0;}
  h+='<h3>Кубики — '+tt+' бросков, ходов '+(G.turns||0)+'</h3><div class="hist">'+dc.map((c,k)=>'<div class="hb'+(k===5?' h7':'')+'"><b>'+c+'</b><i style="height:'+Math.round(c/mx*80)+'%"></i>'+(k+2)+'</div>').join('')+'</div>';
  const rows=[['got','Получено с кубиков'],['roads','Дорог построено'],['posts','Деревень и храмов'],['domes','Полисов'],['devs','Карт развития куплено'],['trades','Обменов с игроками'],['bank','Обменов с банком'],['stole','Украл карт'],['robbed','Обокрали раз'],['lost','Сброшено на семёрке'],['bolts','Молний']];
  h+='<h3>Статистика</h3><div class="stw"><table class="stt"><tr><th></th>'+G.players.map((p,i)=>'<th style="color:'+pcl(i)+'">'+esc(p.name)+'</th>').join('')+'</tr>'
    +rows.map(r=>'<tr><td>'+r[1]+'</td>'+G.players.map((p,i)=>'<td>'+((st.p[i]||{})[r[0]]||0)+'</td>').join('')+'</tr>').join('')
    +'<tr><td>Длина дороги</td>'+G.players.map(p=>'<td>'+p.len+'</td>').join('')+'</tr>'
    +'<tr><td>Гоплитов сыграно</td>'+G.players.map(p=>'<td>'+p.scouts+'</td>').join('')+'</tr></table></div>';
  const top=k=>{let b=-1,bv=0;G.players.forEach((p,i)=>{const v=(st.p[i]||{})[k]||0;if(v>bv){bv=v;b=i;}});return b<0?'—':'<b style="color:'+pcl(b)+'">'+esc(G.players[b].name)+'</b> · '+bv;};
  h+='<h3>Награды</h3>'
    +'<div class="aw"><span>Гнев Зевса (больше всех молний)</span>'+top('bolts')+'</div>'
    +'<div class="aw"><span>Любимец Тюхе (больше всех с кубиков)</span>'+top('got')+'</div>'
    +'<div class="aw"><span>Главный вор</span>'+top('stole')+'</div>'
    +'<div class="aw"><span>Торговец Агоры</span>'+top('trades')+'</div>'
    +'<div class="aw"><span>Главная жертва разбойника</span>'+top('robbed')+'</div>'
    +'<div class="aw"><span>Боль Серёги (больше всех сбросил на 7)</span>'+top('lost')+'</div>';
  if(net.mode==='join')h+='<p class="hint" style="text-align:center;margin-top:12px">Реванш запускает хозяин комнаты — оставайся здесь.</p><div class="row">'+btn('Закрыть','closeModal()',1)+btn('Выйти','quit(1)',1)+'</div>';
  else h+='<div class="row" style="margin-top:12px">'+btn('Реванш','rematch()',1,'gy')+(net.mode==='host'?btn('В комнату','toLobby()',1):'')+btn('В меню','quit(1)',1)+'</div>';
  return h;
}
function modalHTML(m,P){
  const md=ui.modal;if(!md)return '';
  const mid=md.type==='trade'||md.type==='pick';
  let h='<div class="modal'+(mid?' mid':'')+'" onclick="if(event.target===this)closeModal()"><div class="sheet">';
  if(md.type==='pick'){
    if(md.k==='skip')h+='<h3>«Остракизм»: кто пропустит следующий ход?</h3>'+G.players.map((q,i)=>i===m||q.out?'':'<div class="ob">'+btn('<span class="lb"><i class="dot" style="background:'+pcl(i)+'"></i>'+esc(q.name)+(q.skip?' — уже пропускает':'')+'</span>','pickWho('+i+')',!q.skip)+'</div>').join('');
    else h+='<h3>'+(md.k==='mono'?'Какой ресурс забрать у всех?':'Выбери 2 ресурса из банка ('+md.sel.length+'/2)')+'</h3><div class="tcs">'
      +R.map(r=>'<div class="tc" style="--bc:'+TC[r]+'">'+btn(ri(r),"pick2('"+r+"')",md.k==='mono'||bankLeft(r)-md.sel.filter(z=>z===r).length>0,'tt')+RN[r]+'</div>').join('')+'</div>';
  }else if(md.type==='trade'){
    const g=R.filter(r=>md.give[r]>0),w=R.filter(r=>md.get[r]>0),d=bankDeal(m,md.give,md.get);
    const line=(side,sub,on)=>'<div class="tcs">'+R.map(r=>{const k=rate(m,r);return '<div class="tc" style="--bc:'+TC[r]+'">'+btn(ri(r)+(md[side][r]?'<i class="tn">'+md[side][r]+'</i>':''),"tr('"+side+"','"+r+"',1)",on(r),'tt')+'<span>'+sub(r)+'</span>'
      +(side==='give'?btn('+'+k,"tr('give','"+r+"',"+k+")",md.give[r]+k<=P.res[r]):'')+btn('−',"tr('"+side+"','"+r+"',-1)",md[side][r]>0)+'</div>';}).join('')+'</div>';
    let t='Банк: кнопки «+4», «+3», «+2» отдают сразу целую порцию';
    if(d.bad.length)t='Банк берёт только ровными порциями: '+d.bad.map(r=>RN[r].toLowerCase()+' по '+rate(m,r)).join(', ');
    else if(d.none.length)t='В банке не хватает: '+d.none.map(r=>RN[r].toLowerCase()).join(', ');
    else if(d.n>0&&d.want<d.n)t='Банк даст '+d.n+' на выбор, осталось выбрать: '+(d.n-d.want);
    else if(d.n>0&&d.want>d.n)t='Банк даст только '+d.n+', выбрано '+d.want;
    else if(d.ok)t='✔ Банк согласен';
    h+='<h3>Отдаю</h3>'+line('give',r=>'есть '+P.res[r]+'<br>банк '+rate(m,r)+':1',r=>md.give[r]<P.res[r])
      +'<h3>Получаю</h3>'+line('get',r=>'в банке '+bankLeft(r),()=>true)
      +'<div class="info" style="margin-bottom:6px;color:'+(d.ok?'#7ee29a':'#f2c14e')+'">'+t+'</div>'
      +'<div class="row">'+btn('Предложить игрокам','trOffer()',g.length>0&&w.length>0)+btn('Обменять с банком'+(d.n>0?' ('+Math.min(d.want,d.n)+' из '+d.n+')':''),'trBank()',d.ok)+'</div><div class="row">'+btn('Очистить','trReset()',1)+btn('Закрыть','closeModal()',1)+'</div>';
  }else if(md.type==='help')h+=helpHTML();
  else if(md.type==='cfg')h+=cfgHTML();
  else if(md.type==='stats')h+=statsHTML();
  else if(md.type==='pl'&&G.players[md.i]){
    const i=md.i,p=G.players[i];
    const prt=[];G.ports.forEach(pt=>{const e=B.edges[pt.e];if(G.vo[e.a]===i||G.vo[e.b]===i)prt.push(pt.t==='*'?'3:1':'2:1 '+chip(pt.t));});
    const rw=(a,b)=>'<div><span>'+a+'</span><b>'+b+'</b></div>';
    h+='<h3 style="color:'+pcl(i)+'">'+esc(p.name)+(p.out?' — выбыл':p.skip?' — пропускает следующий ход':'')+'</h3><div class="res">'
      +rw(ic('star')+' Очки'+(i===m?' (с тайными)':''),score(i,false)+(i===m&&vpCards(i)?' ('+score(i,true)+')':''))
      +rw(ic('hand')+' Карт ресурсов',tot(p))
      +rw(ic('card')+' Карт развития',p.cards.length+p.fresh.length)
      +rw(ic('scout')+' Сыграно гоплитов',p.scouts+(G.fleet===i?' · сильнейшее войско':''))
      +rw(ic('len')+' Длина дороги',p.len+(G.longest===i?' · самый большой комплекс':''))
      +rw(ic('route')+' Дорог в запасе',pcsLeft(i,'route')+' из '+LIM.route)
      +rw(ic('post')+' Деревень в запасе',pcsLeft(i,'post')+' из '+LIM.post)
      +rw(ic('dome')+' Полисов в запасе',pcsLeft(i,'dome')+' из '+LIM.dome)
      +rw('Можно улучшить деревень',Math.min(upCount(i),pcsLeft(i,'dome')))
      +rw(ic('temple')+' Храмов',myTemples(i).length)
      +rw('Порты',prt.length?prt.join(', '):'нет')+'</div><p></p>';
  }
  if(md.type!=='trade'&&md.type!=='stats')h+='<button style="width:100%;margin-top:6px" onclick="closeModal()">Закрыть</button>';
  return h+'</div></div>';
}
/* --- главная функция: сравнивает новое состояние с прошлым, обновляет изменившиеся куски и запускает эффекты --- */
function render(){
  const app=$('app');
  document.body.classList.toggle('ingame',!!G);
  paintBg();
  if(!G){
    prev=null;
    if(scene!=='menu'){scene='menu';MEMO={};}
    put('app',menuHTML());return;
  }
  if(scene!=='game'){scene='game';MEMO={};HEXK='';app.innerHTML=skel();}
  if(!G.need)G.need=G.players.map(()=>0);
  const online=net.mode!=='local',m=me(),P=G.players[m];
  if(!P)return;
  histSync();
  const C=G.players[G.cur],disc=G.phase==='discard',needMe=disc&&G.need[m]>0&&!P.out;
  const my=G.cur===m&&G.phase!=='over'&&!disc&&!P.out,main=my&&G.phase==='main',sum=G.dice[0]+G.dice[1];
  if(!needMe)ui.disc=null;else if(!ui.disc)ui.disc=zero();
  const fresh=!prev||prev.id!==G.id,offId=G.offer?G.offer.id:'';
  const fx={intro:fresh,newV:{},newE:{},rob:-1,roll:false,turn:false,win:false,bump:{},built:false,offNew:!!offId&&(fresh||prev.off!==offId),offGone:!fresh&&!!prev.off&&!offId,lng:false,flt:false};
  if(fresh){FX.innerHTML='';ui.modal=null;ui.tab=null;ui.mode=null;ui.pop=false;fitView();applyView();}
  else{
    G.vo.forEach((o,i)=>{if(o>=0&&(prev.vo[i]!==o||prev.vl[i]!==G.vl[i])){fx.newV[i]=1;fx.built=true;}});
    G.eo.forEach((o,i)=>{if(o>=0&&prev.eo[i]!==o){fx.newE[i]=1;fx.built=true;}});
    if(prev.rob!==G.rob)fx.rob=prev.rob;
    fx.roll=prev.rolls!==G.rolls;
    fx.turn=(prev.cur!==G.cur||prev.turns!==G.turns)&&G.phase!=='over';
    fx.win=G.phase==='over'&&prev.phase!=='over';
    fx.lng=G.longest>=0&&prev.lng!==G.longest;
    fx.flt=G.fleet>=0&&prev.flt!==G.fleet;
    if(prev.m===m)R.forEach(r=>{if(prev.res[r]!==P.res[r])fx.bump[r]=1;});
  }
  const old=prev;
  prev={id:G.id,vo:G.vo.slice(),vl:G.vl.slice(),eo:G.eo.slice(),rob:G.rob,rolls:G.rolls,cur:G.cur,turns:G.turns,phase:G.phase,m:m,res:Object.assign({},P.res),off:offId,lng:G.longest,flt:G.fleet,fr:P.fresh.length,ln:G.logN,bf:G.boltFx?G.boltFx.n:0};

  const ups=upCount(m),upOk=!G.played&&P.cards.indexOf('up')>=0&&ups>0&&pcsLeft(m,'dome')>0;
  if(ui.mode){
    const k=ui.mode,ok=main&&(k==='up'?upOk:k==='bolt'?boltsLeft(m)>0&&can(P,COST.bolt):k==='dome'?can(P,COST.dome)&&pcsLeft(m,'dome')>0&&ups>0:can(P,COST[k])&&pcsLeft(m,k)>0);
    if(!ok)ui.mode=null;
  }

  /* поле */
  put('lyUnder',statics().under);
  const hk=G.id+'|'+G.rob;
  if(HEXK!==hk){HEXK=hk;put('lyHex',hexHTML());}
  if(fx.intro)Array.prototype.forEach.call(document.querySelectorAll('#lyHex .hx'),(e,k)=>{e.style.animationDelay=k*24+'ms';e.classList.add('in');});
  put('lyPort',portHTML(m));
  put('lyRoad',roadHTML());
  put('lyBld',bldHTML());
  put('lyRob',thiefHTML());
  put('lyTap',tapHTML(m,my));
  Object.keys(fx.newE).forEach(i=>{
    const e=B.edges[i],a=B.verts[e.a],b=B.verts[e.b];
    if(eLand(+i)){
      const g=$('rd'+i);if(g)g.classList.add('draw');
      fxAdd('<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" class="rglow" stroke="'+pcl(G.eo[i])+'"/>',1000);
    }else{const g=$('br'+i);if(g&&g.firstChild)g.firstChild.classList.add('pop');}
  });
  Object.keys(fx.newV).forEach(i=>{
    const g=$('bl'+i),v=B.verts[i];if(g&&g.firstChild)g.firstChild.classList.add('pop');
    fxAdd('<circle cx="'+v.x+'" cy="'+v.y+'" r="12" class="shock" stroke="'+pcl(G.vo[i])+'"/>',1100);
  });
  if(fx.rob>=0){
    const t=$('thf'),a=B.hexes[fx.rob],b=B.hexes[G.rob];
    if(t){t.style.setProperty('--dx',f1(a.cx-b.cx)+'px');t.style.setProperty('--dy',f1(a.cy-b.cy)+'px');t.classList.add('glide');}
  }
  const bd=$('bd');
  if(fx.roll&&sum===7&&bd){bd.classList.remove('shake');void bd.getBoundingClientRect();bd.classList.add('shake');}

  /* верх, подсказка, обмен */
  put('gTop',topHTML(m,online));
  put('gHud',hudHTML());
  if(fx.roll)Array.prototype.forEach.call(document.querySelectorAll('#gHud .die'),e=>e.classList.add('new'));
  put('gAsk',askHTML(m,my,online,needMe,disc));
  if(put('gOff',G.offer?offerHTML(m,online):'')&&fx.offNew){const w=document.querySelector('#gOff .ow');if(w)w.classList.add('in');}

  /* нижняя панель */
  let ph='';
  if(ui.tab==='build')ph=buildPanel(m,P,main,ups);
  else if(ui.tab==='dev')ph=devPanel(m,P,main,upOk);
  else if(ui.tab==='log')ph='<div class="panel" id="logp"><div class="phd"><b>Журнал</b>'+btn('✕',"setTab('log')",1)+'</div>'+HIST.a.map(l=>logRow(l,m)).join('')+'</div>';
  if(put('gPanel',ph)){const lp=$('logp');if(lp)lp.scrollTop=lp.scrollHeight;}
  const ll=G.log[G.log.length-1];
  put('gTick',ll&&ui.tab!=='log'?'<div class="tick" onclick="setTab(\'log\')"><i style="background:'+(ll.p>=0?pcl(ll.p):'#6f879c')+'"></i><span>'+logTxt(ll,m)+'</span></div>':'');
  put('gHand',handHTML(m,P,needMe,my,disc));
  Object.keys(fx.bump).forEach(r=>{const e=$('rc-'+r);if(e){e.style.setProperty('--d',fx.roll?'1.1s':'0s');e.classList.add('bump');}});
  put('gTabs',tabsHTML(P,online));
  put('gPop',popHTML(online));

  /* окно */
  const sh0=document.querySelector('#gModal .sheet'),st0=sh0&&!ui.fresh?sh0.scrollTop:0;
  if(put('gModal',modalHTML(m,P))){
    const md=document.querySelector('#gModal .modal');
    if(md){if(ui.fresh)md.classList.add('in');else if(st0)md.querySelector('.sheet').scrollTop=st0;}
  }
  ui.fresh=false;
  if(online)chatBadge();
  tickUI();

  /* эффекты и звуки */
  let bdl=0;
  if(fx.turn){banner(online?(G.cur===m?'Твой ход!':'Ходит '+C.name):'Ход: '+C.name,'#f2c14e',0);if(online&&G.cur===m)SFX.turn();bdl=1500;}
  if(fx.roll){
    rollFx(G.dice[0],G.dice[1]);SFX.roll();
    if(sum===7){bdl=Math.max(bdl,1000);banner('Семёрка — разбойник!','#e5484d',bdl);SFX.seven();bdl+=1600;}
    else prodFx(m,sum);
  }
  if(fx.built)SFX.build();
  if(fx.offNew&&G.cur!==m)SFX.offer();
  if(fx.offGone&&!fx.turn){
    if(G.offEnd==='no')toast('На обмен никто не согласился','note');
    else if(G.offEnd==='ok'){toast('Обмен состоялся','note');SFX.build();}
    else toast('Обмен отменён','note');
  }
  if(old&&old.id===G.id&&old.m===m){
    if(P.fresh.length>old.fr){const c=P.fresh[P.fresh.length-1];toast('Новая карта: «'+CN[c]+'» — '+CD[c],'note',4500);}
    if(online)G.log.forEach(l=>{
      if(l.n<=old.ln||!l.x)return;
      if(l.x.b===m)toast(G.players[l.x.a].name+' украл у тебя: '+RN[l.x.r],'',3500);
      else if(l.x.a===m)toast('Ты украл: '+RN[l.x.r],'note',3500);
    });
    if(G.boltFx&&G.boltFx.n>old.bf)boltAnim(G.boltFx);
  }
  if(fx.lng&&!fx.win){setTimeout(SFX.fanfare,bdl);banner('Самый большой комплекс у '+G.players[G.longest].name,pcl(G.longest),bdl);bdl+=1600;}
  if(fx.flt&&!fx.win){setTimeout(SFX.fanfare,bdl);banner('Самое сильное войско у '+G.players[G.fleet].name,pcl(G.fleet),bdl);}
  if(fx.win&&G.winner>=0){SFX.win();confetti();victoryFx(G.players[G.winner].name,pcl(G.winner));}
}

/* ===== 16. ЗАПУСК ===== */
try{mkDecor();}catch(e){}
fitBanner();
[600,2000,5000].forEach(t=>{setTimeout(fitBanner,t);});
let bgT=0;
function relayout(){fitBanner();clearTimeout(bgT);bgT=setTimeout(()=>{paintBg(true);applyView();render();},350);}
addEventListener('resize',relayout);
addEventListener('orientationchange',relayout);
/* запрет поворота: сработает там, где браузер это разрешает (Android, установленное приложение) */
function lockRot(){try{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('portrait').catch(()=>{});}catch(e){}}
lockRot();document.addEventListener('click',lockRot,{once:true});
try{
  const c=document.createElement('canvas');c.width=c.height=180;const x=c.getContext('2d');
  x.fillStyle='#0f2a40';x.fillRect(0,0,180,180);x.strokeStyle='#f2c14e';x.lineWidth=6;x.strokeRect(12,12,156,156);
  x.fillStyle='#f2c14e';x.font='800 84px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('БС',90,96);
  const l=document.createElement('link');l.rel='apple-touch-icon';l.href=c.toDataURL('image/png');document.head.appendChild(l);
}catch(e){}
try{
  const q=new URLSearchParams(location.search),db=normDb(q.get('db')),rc=q.get('room');
  if(db&&!DB_URL)lsSet('bs_db',db);
  if(rc){lsSet('bs_code',rc.replace(/\D/g,'').slice(0,4));ui.menu='join';}
}catch(e){}
$('quick').innerHTML=QUICK.map((q,i)=>'<button onclick="chatSend(QUICK['+i+'])">'+q+'</button>').join('');
document.addEventListener('touchstart',function(){},{passive:true});
setInterval(()=>{hostTick();pendTick();tickUI();},250);
seaT=setTimeout(seaTick,7000);
render();