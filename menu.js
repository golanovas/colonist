'use strict';
/* =====================================================================
   МЕНЮ, АРХИВ И ЗВУК. Подключается ПОСЛЕДНИМ, после bots.js.
   1 главное меню · 2 архив партий · 3 живое небо в меню · 4 звук · 5 настройки
   ===================================================================== */

/* ===== 1. ГЛАВНОЕ МЕНЮ ===== */
const BOOK='<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 4.5 A2.5 2.5 0 0 1 6.5 2 H20 V18 H6.5 A2.5 2.5 0 0 0 4 20.5 Z M4 20.5 A2.5 2.5 0 0 0 6.5 22 H20 M9 7 H16 M9 11 H16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const auOn=k=>ls(k)!=='0';
/* экран с картинкой: сверху музыка и архив, по центру название, снизу кнопки */
/* фразы над кнопками: при каждом заходе на главный экран — случайная */
const MMQS=[
  'Строй. Торгуй. Страдай.','Строй полисы — бойся семёрок.','Семёрка придёт за каждым.','Дружба кончается на семёрке.',
  'Кубики не прощают.','Полисы, дороги и боль.','Камня нет. И не будет.','Меняю овцу на уважение.',
  'Разбойник уже выехал.','Боги смеются. Кубики тоже.','Здесь не выигрывают — здесь выживают.','Зевс всё видит. И всё сжигает.',
  'Овцы есть. Счастья нет.','Никто не даст тебе кирпич.','Порт 2:1 счастья не купит.','Сначала полис, потом слёзы.',
  'Шесть и восемь — не для тебя.','Банк пуст. Душа тоже.','До победы одна дорога. Её сожгут.','Проиграть можно и красиво.',
  'Русланчик навредит всем.','Где Русланчик — там руины.','Русланчик уже строит воина.','Русланчик не выиграет. Но и ты тоже.',
  'Разбойника зовут Русланчик.',
  'Максим однажды узнает.','Только не говорите Максиму.','Максим пока не в курсе.','Максим, это не то, что ты думаешь.',
  'Однажды Максим всё поймёт.',
  'Егор выиграет. Рано или поздно.','Егор всё посчитал.','Егор не устаёт. Егор не прощает.','Сопротивляться Егору бесполезно.',
  'Егор уже знает твой ход.'
];
let MMQ='',MML='';
function mmQuote(m){
  if(!MMQ||(m==='main'&&MML!=='main')){let q;do{q=pick(MMQS);}while(q===MMQ);MMQ=q;}
  MML=m;
}
/* экран с картинкой: сверху музыка и архив, по центру название, снизу фраза и кнопки */
function mmFrame(body){
  return '<div class="mm"><div class="mmtop"><button class="arch'+(auOn('bs_mus')?'':' off')+'" onclick="musToggle()" aria-label="Музыка">♪</button>'
    +'<button class="arch" onclick="histOpen()" aria-label="Архив игр">'+BOOK+'</button></div>'
    +'<div class="mmt"><h1>Боль Серёги</h1><div class="mea"></div></div>'
    +'<div class="mmb"><p class="mmq">'+MMQ+'</p>'+body+'</div></div>';
}
function botMenuHTML(){
  return '<div class="menu"><div class="mea"></div><h1>Игра с ботами</h1><p class="sub">Боты считают вероятности, играют на победу и не дадут тебе оторваться.</p>'
    +'<div class="nmr"><button class="cdot" style="background:'+PC[BOTC]+'" onclick="botCol()"></button><input id="bn" maxlength="12" placeholder="Твоё имя" value="'+esc(ls('bs_name'))+'"></div>'
    +'<p class="hint">Кружок слева меняет твой цвет. Времени на ход нет.</p>'
    +'<div class="opts"><div class="opt"><span>Ботов<small class="adn">'+BOTN.slice(0,BOTK).join(', ')+'</small></span><span class="stp">'
    +btn('−','botNum(-1)',BOTK>1,'mini')+'<b>'+BOTK+'</b>'+btn('+','botNum(1)',BOTK<4,'mini')+'</span></div></div>'
    +optsHTML(SET,true,false)+btn('Начать','botStart()',1,'big')+btn('← Назад',"setMenu('solo')",1)+'</div>';
}
const menuHTMLM=menuHTML;
menuHTML=function(){
  const m=ui.menu,big=(t,js)=>btn(t,js,1,'big'),back=to=>btn('← Назад',"setMenu('"+to+"')",1,'mback');
  mmQuote(m);
  if(m==='main')return mmFrame((ls(SAVE)?btn('Продолжить партию','resume()',1,'big cont'):'')
    +big('Многопользовательская игра',"setMenu('multi')")+big('Одиночная игра',"setMenu('solo')")
    +'<div class="ver">версия '+VER+' (в вечном бета-тесте)</div>');
  if(m==='multi')return mmFrame(big('Создать комнату',"setMenu('host')")+big('Войти в комнату',"setMenu('join')")+back('main'));
  if(m==='solo')return mmFrame(big('Игра с ботами',"setMenu('bot')")+big('На одном устройстве',"setMenu('local')")+back('main'));
  if(m==='bot')return botMenuHTML();
  if(m==='hist')return histHTML();
  if(m==='histd')return histDetailHTML();
  let h=menuHTMLM();
  if(m==='host'||m==='join')h=h.replace("setMenu('main')","setMenu('multi')");
  else if(m==='local')h=h.replace("setMenu('main')","setMenu('solo')");
  else if(m==='lobby'&&net.mode==='host'&&!G){
    const key=btn('Отправить ссылку друзьям','shareRoom()',1);
    const free=net.lobby.length<5&&BOTN.some(n=>!net.lobby.some(z=>z.n===n));
    h=h.replace(key,btn('🤖 Добавить бота','addBot()',free)+key);
  }
  return h;
};

/* ===== 2. АРХИВ: доигранные партии пишутся в общую базу вместе со статистикой ===== */
function histPost(){
  const base=dbBase();if(!base)return;
  const rec={t:Date.now(),map:MAPS[G.map]?MAPS[G.map].n:'',mode:net.mode,goal:G.goal||10,turns:G.turns||0,w:G.winner,st:G.st,
    ps:G.players.map((p,i)=>({n:p.name,c:p.c,s:score(i,true),b:isBot(i)?1:0,o:p.out?1:0,l:p.len||0,k:p.scouts||0}))};
  fetch(base+'/rooms/hist.json',{method:'POST',body:JSON.stringify(rec)}).catch(()=>{});
}
/* запись делает тот, кто ведёт партию (хозяин комнаты или одиночный игрок), один раз */
const syncH=sync;
sync=function(){
  if(G&&G.phase==='over'&&!G.hs&&net.mode!=='join'){G.hs=1;try{histPost();}catch(e){}}
  syncH();
};
const HS={load:false,err:'',list:[],sel:-1};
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
function histShow(k){HS.sel=k;ui.menu='histd';render();}
const HMODE={host:'онлайн',bot:'с ботами',local:'одно устройство'};
const histWhen=g=>new Date(+g.t||0).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function histHTML(){
  let h='<div class="menu"><div class="mea"></div><h1>Архив</h1>';
  if(HS.load)h+='<p class="sub">Загружаю…</p>';
  else if(HS.err)h+='<p class="sub">'+esc(HS.err)+'</p>';
  else if(!HS.list.length)h+='<p class="sub">Пока никто не доиграл ни одной партии.</p>';
  else h+='<p class="sub">Последние 20 доигранных партий</p><div class="hgl">'+HS.list.map((g,k)=>{
    const ps=(g.ps||[]).slice().sort((a,b)=>(+b.s||0)-(+a.s||0)),w=g.ps[g.w];
    return '<div class="hg"><div class="hgh"><b>🏆 '+esc(w?w.n:'—')+'</b><span>'+esc(histWhen(g))+'</span></div>'
      +'<div class="hgm">'+esc(g.map||'')+' · '+(HMODE[g.mode]||'')+' · до '+(+g.goal||10)+' · ходов '+(+g.turns||0)+'</div>'
      +'<div class="hgp">'+ps.map(p=>'<span><i class="dot" style="background:'+(PC[+p.c]||'#888')+'"></i>'+esc(p.n)+(p.b?' 🤖':'')+' — <b>'+(+p.s||0)+'</b>'+(p.o?' (выбыл)':'')+'</span>').join('')+'</div>'
      +btn('Подробнее','histShow('+k+')',1,'hgb')+'</div>';
  }).join('')+'</div>';
  return h+btn('Обновить','histOpen()',!HS.load)+btn('← Назад',"setMenu('main')",1)+'</div>';
}
/* та же статистика, что показывается в конце матча, но из сохранённой записи */
function histDetailHTML(){
  const g=HS.list[HS.sel];if(!g)return histHTML();
  const ps=g.ps||[],st=g.st,col=i=>PC[+ps[i].c]||'#888',nm=i=>esc(ps[i].n)+(ps[i].b?' 🤖':'');
  const rank=ps.map((p,i)=>i).sort((a,b)=>(+ps[b].s||0)-(+ps[a].s||0));
  let h='<div class="menu"><div class="mea"></div><h1>Итоги</h1><p class="sub">'+esc(g.map||'')+' · '+(HMODE[g.mode]||'')+' · '+esc(histWhen(g))+'</p>'
    +'<div class="res">'+rank.map(i=>'<div><span style="color:'+col(i)+'">'+(i===g.w?'🏆 ':'')+nm(i)+(ps[i].o?' (выбыл)':'')+'</span><b>'+(+ps[i].s||0)+' очк.</b></div>').join('')+'</div>';
  if(st&&st.dice&&st.p){
    const dc=[];let mx=1,tt=0;
    for(let n=2;n<=12;n++){const c=+st.dice[n]||0;dc.push(c);mx=Math.max(mx,c);tt+=c;}
    h+='<h3>Кубики — '+tt+' бросков, ходов '+(+g.turns||0)+'</h3><div class="hist">'+dc.map((c,k)=>'<div class="hb'+(k===5?' h7':'')+'"><b>'+c+'</b><i style="height:'+Math.round(c/mx*80)+'%"></i>'+(k+2)+'</div>').join('')+'</div>';
    const rows=[['got','Получено с кубиков'],['roads','Дорог построено'],['posts','Деревень и храмов'],['domes','Полисов'],['devs','Карт развития куплено'],['trades','Обменов с игроками'],['bank','Обменов с банком'],['stole','Украл карт'],['robbed','Обокрали раз'],['lost','Сброшено на семёрке'],['bolts','Молний']];
    const sv=(i,k)=>+((st.p[i]||{})[k])||0;
    h+='<h3>Статистика</h3><div class="stw"><table class="stt"><tr><th></th>'+ps.map((p,i)=>'<th style="color:'+col(i)+'">'+esc(p.n)+'</th>').join('')+'</tr>'
      +rows.map(r=>'<tr><td>'+r[1]+'</td>'+ps.map((p,i)=>'<td>'+sv(i,r[0])+'</td>').join('')+'</tr>').join('')
      +'<tr><td>Длина дороги</td>'+ps.map(p=>'<td>'+(+p.l||0)+'</td>').join('')+'</tr>'
      +'<tr><td>Гоплитов сыграно</td>'+ps.map(p=>'<td>'+(+p.k||0)+'</td>').join('')+'</tr></table></div>';
    const top=k=>{let b=-1,bv=0;ps.forEach((p,i)=>{const v=sv(i,k);if(v>bv){bv=v;b=i;}});return b<0?'—':'<b style="color:'+col(b)+'">'+esc(ps[b].n)+'</b> · '+bv;};
    h+='<h3>Награды</h3>'
      +'<div class="aw"><span>Гнев Зевса (больше всех молний)</span>'+top('bolts')+'</div>'
      +'<div class="aw"><span>Любимец Тюхе (больше всех с кубиков)</span>'+top('got')+'</div>'
      +'<div class="aw"><span>Главный вор</span>'+top('stole')+'</div>'
      +'<div class="aw"><span>Торговец Агоры</span>'+top('trades')+'</div>'
      +'<div class="aw"><span>Главная жертва разбойника</span>'+top('robbed')+'</div>'
      +'<div class="aw"><span>Боль Серёги (больше всех сбросил на 7)</span>'+top('lost')+'</div>';
  }else h+='<p class="sub">Подробная статистика для этой партии не сохранилась: она записывается начиная с этого обновления.</p>';
  return h+btn('← К списку',"setMenu('hist')",1)+'</div>';
}

/* ===== 3. ЖИВОЕ НЕБО В МЕНЮ: звёзды на отдельном холсте медленно кружат за статуей ===== */
let SKYF=null,SKY=null,skyRaf=0,skyLast=0;
function menuFront(x,W,H,d,s,hz,sx,rr){
  let g;
  /* облака */
  for(let i=0;i<9;i++){
    const cy=rr(hz*.4,hz*.88),cx0=rr(0,W),w=rr(60,170)*s,hh=rr(4,10)*s;
    for(let j=0;j<7;j++){
      x.fillStyle='rgba(40,28,60,'+rr(.1,.22).toFixed(2)+')';
      x.beginPath();x.ellipse(cx0+rr(-w*.5,w*.5),cy+rr(-hh,hh)*.6,w*rr(.3,.6),hh*rr(.6,1.2),0,0,7);x.fill();
    }
    x.fillStyle='rgba(255,170,100,.16)';x.beginPath();x.ellipse(cx0,cy+hh*.9,w*.55,hh*.35,0,0,7);x.fill();
  }
  /* птицы у солнца */
  x.strokeStyle='rgba(30,20,40,.7)';x.lineWidth=1.4*d;x.lineCap='round';
  for(let i=0;i<6;i++){
    const bx=sx+rr(-110,110)*s,by=hz-rr(60,130)*s,w=rr(5,9)*s;
    x.beginPath();x.moveTo(bx-w,by);x.quadraticCurveTo(bx-w*.4,by-w*.7,bx,by);x.quadraticCurveTo(bx+w*.4,by-w*.7,bx+w,by);x.stroke();
  }
  /* дальние хребты */
  const ridge=(by,amp,col,stp)=>{
    x.fillStyle=col;x.beginPath();x.moveTo(0,hz+2);let yy=by-rr(0,amp);
    for(let px=0;px<=W+stp;px+=stp){
      yy+=rr(-amp*.35,amp*.35);yy=Math.max(by-amp,Math.min(by,yy));
      const f=Math.min(1,Math.abs(px-sx)/(W*.3));x.lineTo(px,by-(by-yy)*f*f);
    }
    x.lineTo(W,hz+2);x.closePath();x.fill();
  };
  ridge(hz-6*s,52*s,'#6a4a70',16*s);ridge(hz-4*s,40*s,'#5a3f63',14*s);ridge(hz-1*s,20*s,'#3b2c4c',9*s);
  /* море */
  g=x.createLinearGradient(0,hz,0,H);
  g.addColorStop(0,'#7a4a55');g.addColorStop(.08,'#3b3560');g.addColorStop(.45,'#161d3d');g.addColorStop(1,'#080b18');
  x.fillStyle=g;x.fillRect(0,hz,W,H-hz);
  for(let i=0;i<210;i++){
    const t=Math.pow(Math.random(),1.6),py=hz+2+t*(H-hz)*.75,hw=(12+t*95)*s;
    x.strokeStyle='rgba(255,'+Math.round(215-t*70)+','+Math.round(150-t*60)+','+((1-t)*.55+.06).toFixed(2)+')';x.lineWidth=(1+t*1.6)*s;
    const px=sx+rr(-hw,hw),l=rr(6,22)*s*(.5+t);x.beginPath();x.moveTo(px-l,py);x.lineTo(px+l,py);x.stroke();
  }
  for(let i=0;i<260;i++){
    const t=Math.random(),py=hz+3+t*(H-hz);x.strokeStyle='rgba(190,200,255,'+rr(.03,.1).toFixed(2)+')';x.lineWidth=s;
    const px=rr(0,W),l=rr(5,20)*s*(.4+t);x.beginPath();x.moveTo(px-l,py);x.lineTo(px+l,py);x.stroke();
  }
  /* островки и парусник на горизонте */
  x.fillStyle='#2f2444';
  [[W*.08,34,7],[W*.2,22,5]].forEach(q=>{x.beginPath();x.ellipse(q[0],hz+1,q[1]*s,q[2]*s,0,Math.PI,Math.PI*2);x.fill();});
  const bx=W*.3,by=hz+3*s;
  x.fillStyle='#1a1228';
  x.beginPath();x.moveTo(bx-13*s,by);x.quadraticCurveTo(bx,by+5*s,bx+14*s,by-1*s);x.lineTo(bx+10*s,by+3*s);x.lineTo(bx-10*s,by+3*s);x.closePath();x.fill();
  x.fillRect(bx-.6*s,by-17*s,1.2*s,17*s);
  x.fillStyle='rgba(255,214,160,.85)';x.beginPath();x.moveTo(bx+1*s,by-16*s);x.quadraticCurveTo(bx+11*s,by-10*s,bx+1*s,by-3*s);x.closePath();x.fill();
  /* мыс с храмом */
  x.fillStyle='#2a1f3d';x.beginPath();x.moveTo(W*.58,hz+1);x.quadraticCurveTo(W*.68,hz-22*s,W*.76,hz-22*s);x.lineTo(W*.93,hz-22*s);x.quadraticCurveTo(W*.98,hz-18*s,W,hz-10*s);x.lineTo(W,hz+1);x.closePath();x.fill();
  const tx=W*.775,tw=W*.15,tb=hz-22*s;
  x.fillStyle='#1d1530';
  x.fillRect(tx-3*s,tb-3*s,tw+6*s,3*s);
  for(let i=0;i<6;i++)x.fillRect(tx+i*(tw-4*s)/5,tb-27*s,4*s,24*s);
  x.fillRect(tx-2*s,tb-32*s,tw+4*s,5*s);
  x.beginPath();x.moveTo(tx-4*s,tb-32*s);x.lineTo(tx+tw/2,tb-45*s);x.lineTo(tx+tw+4*s,tb-32*s);x.closePath();x.fill();
  x.fillStyle='rgba(255,190,120,.5)';
  for(let i=0;i<6;i++)x.fillRect(tx+i*(tw-4*s)/5,tb-27*s,.8*s,24*s);
  x.fillStyle='rgba(255,200,120,.75)';x.fillRect(tx+tw*.42,tb-17*s,tw*.16,14*s);          /* свет в дверях храма */
  /* холм, кипарисы */
  const py=hz+40*s,dark='#0a0c16';
  x.fillStyle=dark;
  [[sx-140*s,py+6*s,62*s],[sx-118*s,py+2*s,96*s],[sx-96*s,py,72*s],[sx+96*s,py+18*s,54*s]].forEach(q=>{
    x.beginPath();x.ellipse(q[0],q[1]-q[2]*.52,q[2]*.12,q[2]*.52,0,0,7);x.fill();
  });
  x.beginPath();x.moveTo(0,H);x.lineTo(0,hz+95*s);
  x.bezierCurveTo(W*.12,hz+70*s,sx-150*s,py+6*s,sx-90*s,py);
  x.lineTo(sx+62*s,py-2*s);
  x.bezierCurveTo(sx+80*s,py+6*s,sx+76*s,py+60*s,sx+104*s,py+120*s);
  x.lineTo(sx+150*s,H);x.closePath();x.fill();
  x.strokeStyle='rgba(255,190,120,.45)';x.lineWidth=1.2*d;x.beginPath();x.moveTo(sx-90*s,py);x.lineTo(sx+62*s,py-2*s);x.stroke();
  /* обломок колонны и камни на склоне */
  x.fillStyle='#161a2a';
  x.save();x.translate(sx-60*s,py+26*s);x.rotate(-.18);x.fillRect(-22*s,-5*s,44*s,10*s);
  x.strokeStyle='rgba(255,190,120,.25)';x.lineWidth=d;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(i*6*s,-5*s);x.lineTo(i*6*s,5*s);x.stroke();}
  x.restore();
  for(let i=0;i<7;i++){x.beginPath();x.ellipse(sx+rr(-130,80)*s,py+rr(34,90)*s,rr(5,12)*s,rr(3,6)*s,0,0,7);x.fill();}
  /* жаровни по бокам постамента */
  const fk=1.5*s,fy=py-46*fk;
  [[-44,1],[44,1]].forEach(q=>{
    const cx=sx+q[0]*fk,cy=fy+30*fk;
    g=x.createRadialGradient(cx,cy-8*fk,0,cx,cy-8*fk,30*fk);
    g.addColorStop(0,'rgba(255,190,90,.55)');g.addColorStop(1,'rgba(255,150,60,0)');
    x.fillStyle=g;x.fillRect(cx-30*fk,cy-38*fk,60*fk,60*fk);
    x.fillStyle=dark;x.fillRect(cx-1.5*fk,cy,3*fk,16*fk);
    x.beginPath();x.moveTo(cx-7*fk,cy-2*fk);x.lineTo(cx+7*fk,cy-2*fk);x.lineTo(cx+4*fk,cy+3*fk);x.lineTo(cx-4*fk,cy+3*fk);x.closePath();x.fill();
    x.fillStyle='#ffb347';x.beginPath();x.moveTo(cx-4*fk,cy-2*fk);x.quadraticCurveTo(cx-2*fk,cy-12*fk,cx,cy-16*fk);x.quadraticCurveTo(cx+3*fk,cy-9*fk,cx+4*fk,cy-2*fk);x.closePath();x.fill();
    x.fillStyle='#fff0b0';x.beginPath();x.ellipse(cx,cy-5*fk,1.8*fk,4*fk,0,0,7);x.fill();
  });
  /* статуя воина со щитом и копьём */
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
  const rim='rgba(255,196,128,.6)';
  figure(sx-1.4*d,fy,fk,rim);figure(sx+1.4*d,fy,fk,rim);figure(sx,fy-1.2*d,fk,rim);
  figure(sx,fy,fk,dark);
  /* узор на щите и надпись на постаменте */
  x.strokeStyle='rgba(255,196,128,.35)';x.lineWidth=1.2*d;
  x.beginPath();x.ellipse(sx+27*fk,fy-98*fk,11*fk,15*fk,0,0,7);x.stroke();
  x.beginPath();x.moveTo(sx+21*fk,fy-90*fk);x.lineTo(sx+27*fk,fy-108*fk);x.lineTo(sx+33*fk,fy-90*fk);x.stroke();
  for(let i=0;i<5;i++){x.beginPath();x.moveTo(sx+(-16+i*8)*fk,fy+18*fk);x.lineTo(sx+(-12+i*8)*fk,fy+18*fk);x.stroke();}
}
function starsInit(W,hz,d){
  let c=$('stars');
  if(!c){c=document.createElement('canvas');c.id='stars';const sky=$('sky');sky.parentNode.insertBefore(c,sky.nextSibling);}
  c.width=W;c.height=Math.round(hz);
  /* звёзды кружат вокруг полюса за верхним краем экрана */
  const px=W*.28,py=-hz*.35,Rm=Math.hypot(Math.max(px,W-px),hz-py),N=Math.min(900,Math.round(170*Math.PI*Rm*Rm/(W*hz))),st=[];
  for(let i=0;i<N;i++)st.push({r:Math.sqrt(Math.random())*Rm,a:Math.random()*6.283,s:(.5+Math.random()*1.1)*d,b:.35+Math.random()*.65,p:Math.random()*6.283,w:.6+Math.random()*1.8,c:i%9===0?'#ffd9a0':i%7===0?'#bcd4ff':'#ffffff'});
  SKY={x:c.getContext('2d'),W:W,h:c.height,px:px,py:py,d:d,st:st,sh:null,next:4};
}
function skyKick(){if(!skyRaf&&!G&&SKY)skyRaf=requestAnimationFrame(skyFrame);}
function skyFrame(ts){
  skyRaf=0;
  if(G||!SKY||!SKYF||document.hidden||document.body.classList.contains('photo'))return;
  skyRaf=requestAnimationFrame(skyFrame);
  if(ts-skyLast<45)return;                                   /* около 20 кадров в секунду — хватает и не жжёт батарею */
  skyLast=ts;
  const S=SKY,x=S.x,t=ts/1000,rot=t*.006;
  x.globalCompositeOperation='source-over';x.clearRect(0,0,S.W,S.h);
  S.st.forEach(q=>{
    const a=q.a+rot,X=S.px+Math.cos(a)*q.r,Y=S.py+Math.sin(a)*q.r;
    if(X<-4||X>S.W+4||Y<-4||Y>S.h)return;
    const al=q.b*(.55+.45*Math.sin(t*q.w+q.p))*Math.max(0,1-Y/(S.h*.92));
    if(al<.03)return;
    x.globalAlpha=al;x.fillStyle=q.c;x.beginPath();x.arc(X,Y,q.s,0,6.3);x.fill();
    if(q.s>1.35*S.d){x.globalAlpha=al*.28;x.fillRect(X-q.s*3,Y-.5*S.d,q.s*6,S.d);x.fillRect(X-.5*S.d,Y-q.s*3,S.d,q.s*6);}
  });
  /* падающая звезда раз в несколько секунд */
  if(!S.sh&&t>S.next)S.sh={x:S.W*(.15+Math.random()*.7),y:S.h*(.05+Math.random()*.3),t:t,dx:(Math.random()<.5?-1:1)*(.5+Math.random()*.4)};
  if(S.sh){
    const k=(t-S.sh.t)/.9;
    if(k>=1){S.sh=null;S.next=t+5+Math.random()*9;}
    else{
      const L=S.W*.22,X=S.sh.x+S.sh.dx*L*k,Y=S.sh.y+L*.45*k,g=x.createLinearGradient(X,Y,X-S.sh.dx*L*.3,Y-L*.135);
      g.addColorStop(0,'rgba(255,255,255,'+(1-k).toFixed(2)+')');g.addColorStop(1,'rgba(255,255,255,0)');
      x.globalAlpha=1;x.strokeStyle=g;x.lineWidth=1.6*S.d;x.lineCap='round';
      x.beginPath();x.moveTo(X,Y);x.lineTo(X-S.sh.dx*L*.3,Y-L*.135);x.stroke();
    }
  }
  /* стираем звёзды там, где их закрывают облака, горы, храм и статуя */
  x.globalAlpha=1;x.globalCompositeOperation='destination-out';
  x.drawImage(SKYF,0,0,S.W,S.h,0,0,S.W,S.h);
}
paintMenu=function(x,W,H,d){
  const rr=(a,b)=>a+Math.random()*(b-a),s=Math.min(W,H*.62)/400,hz=H*.5,sx=W*.5;
  let g=x.createLinearGradient(0,0,0,hz);
  g.addColorStop(0,'#05071a');g.addColorStop(.4,'#191b47');g.addColorStop(.74,'#5f3560');g.addColorStop(.92,'#cf6740');g.addColorStop(1,'#f7bd6c');
  x.fillStyle=g;x.fillRect(0,0,W,hz+2);
  /* млечный путь */
  x.save();x.translate(W*.35,hz*.3);x.rotate(-.5);
  g=x.createLinearGradient(0,-hz*.16,0,hz*.16);
  g.addColorStop(0,'rgba(150,160,255,0)');g.addColorStop(.5,'rgba(170,175,255,.11)');g.addColorStop(1,'rgba(150,160,255,0)');
  x.fillStyle=g;x.fillRect(-W,-hz*.16,W*2,hz*.32);x.restore();
  /* зарево и солнце */
  g=x.createRadialGradient(sx,hz,0,sx,hz,Math.max(W,H*.5)*.8);
  g.addColorStop(0,'rgba(255,226,160,.95)');g.addColorStop(.12,'rgba(255,190,110,.6)');g.addColorStop(.45,'rgba(230,110,70,.18)');g.addColorStop(1,'rgba(230,110,70,0)');
  x.fillStyle=g;x.fillRect(0,0,W,hz+2);
  x.fillStyle='#fff1c9';x.beginPath();x.arc(sx,hz,62*s,Math.PI,Math.PI*2);x.fill();
  /* всё, что перед небом, рисуем на отдельном холсте: он же служит маской для звёзд */
  const F=document.createElement('canvas');F.width=W;F.height=H;
  menuFront(F.getContext('2d'),W,H,d,s,hz,sx,rr);
  x.drawImage(F,0,0);
  g=x.createRadialGradient(W/2,H*.45,H*.3,W/2,H*.45,H*.78);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  SKYF=F;starsInit(W,hz,d);skyKick();
};

/* ===== 4. ЗВУК: музыка, шум моря с чайками, более живые эффекты ===== */
const AU={amb:null,mus:null,el:null,noFile:false,wn:null,gullT:0};
function auWn(){                                              /* общий буфер белого шума */
  if(!AU.wn){
    const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),c=b.getChannelData(0);
    for(let i=0;i<n;i++)c[i]=Math.random()*2-1;
    AU.wn=b;
  }
  return AU.wn;
}
/* колокольчик: основной тон и два обертона с затуханием */
function auBell(f,dl,dur,v){
  if(MUTE||!AC)return;
  const t=AC.currentTime+(dl||0);
  [1,2.01,3.02].forEach((m,i)=>{
    const o=AC.createOscillator(),g=AC.createGain();
    o.type='sine';o.frequency.value=f*m;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((v||.07)/(i*2+1),t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur/(i+1));
    o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+dur+.05);
  });
}
/* короткий шумовой щелчок: стук кубиков, дерева */
function auNoise(dl,dur,v,freq,q){
  if(MUTE||!AC)return;
  const t=AC.currentTime+(dl||0),s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=auWn();f.type='bandpass';f.frequency.value=freq;f.Q.value=q||1;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(AC.destination);s.start(t,Math.random());s.stop(t+dur+.02);
}
/* глухой удар */
function auThump(dl,v){
  if(MUTE||!AC)return;
  const t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();
  o.type='sine';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(45,t+.16);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);
  o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.25);
}
SFX.roll=()=>{for(let i=0;i<10;i++)auNoise(i*.085+Math.random()*.03,.035,.09,1800+Math.random()*1800,3);auThump(.9,.12);};
SFX.build=()=>{auNoise(0,.05,.14,900,2);auThump(0,.14);auBell(784,.06,.5,.05);};
SFX.turn=()=>{auBell(659,0,.9,.07);auBell(988,.16,1.1,.06);};
SFX.offer=()=>{auBell(587,0,.4,.06);auBell(740,.11,.4,.06);auBell(880,.22,.5,.05);};
SFX.seven=()=>{auThump(1,.22);auThump(1.18,.16);tone(98,.6,'sawtooth',.05,1);};
SFX.fanfare=()=>{[392,523,659,784].forEach((f,i)=>auBell(f,i*.1,.7,.07));};
SFX.win=()=>{[523,659,784,1047,1319].forEach((f,i)=>auBell(f,i*.15,1.2,.08));[262,330,392].forEach(f=>auBell(f,.85,2.2,.05));};
SFX.chat=()=>{auBell(1245,0,.18,.05);};
/* шум моря: низкий гул и набегающее шипение прибоя, оба «дышат» */
function ambStart(){
  if(AU.amb)return;
  const out=AC.createGain();out.gain.value=0;out.gain.setTargetAtTime(1,AC.currentTime,1.2);out.connect(AC.destination);
  const mk=(type,f,q,base,lf,depth)=>{
    const src=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain(),lfo=AC.createOscillator(),ld=AC.createGain();
    src.buffer=auWn();src.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=base;
    lfo.frequency.value=lf;ld.gain.value=depth;lfo.connect(ld);ld.connect(g.gain);
    src.connect(fl);fl.connect(g);g.connect(out);src.start();lfo.start();
    return [src,lfo];
  };
  AU.amb={out:out,n:mk('lowpass',320,.7,.11,.07,.05).concat(mk('bandpass',1500,.5,.022,.115,.02))};
  clearTimeout(AU.gullT);AU.gullT=setTimeout(auGull,6000+Math.random()*12000);
}
function ambStop(){
  const A=AU.amb;if(!A)return;AU.amb=null;clearTimeout(AU.gullT);
  try{A.out.gain.setTargetAtTime(0,AC.currentTime,.3);}catch(e){}
  setTimeout(()=>{A.n.forEach(n=>{try{n.stop();}catch(e){}});try{A.out.disconnect();}catch(e){}},1500);
}
/* крик чаек: два-четыре «кья» раз в 12–40 секунд */
function auGull(){
  if(!AU.amb||!AC)return;
  AU.gullT=setTimeout(auGull,12000+Math.random()*26000);
  const n=2+Math.floor(Math.random()*3),t0=AC.currentTime+.05;
  for(let i=0;i<n;i++){
    const t=t0+i*(.32+Math.random()*.08),o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter(),b=1150+Math.random()*250;
    o.type='sawtooth';o.frequency.setValueAtTime(b,t);o.frequency.linearRampToValueAtTime(b*1.45,t+.07);o.frequency.exponentialRampToValueAtTime(b*.78,t+.3);
    f.type='bandpass';f.frequency.value=2300;f.Q.value=2.5;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+.3);
    o.connect(f);f.connect(g);g.connect(AU.amb.out);o.start(t);o.stop(t+.34);
  }
}
/* музыка. Если рядом с игрой лежит music.mp3 — играет он; иначе тихая мелодия, которую сочиняет сам код */
const MBAR=6.4,MPROG=[[45,52,60,64],[41,48,57,60],[36,43,55,64],[43,50,59,62]],MSCALE=[69,72,74,76,79,81,84];
const mf=n=>440*Math.pow(2,(n-69)/12);
function genBar(M){
  const t=M.t,ch=MPROG[M.bar%MPROG.length];
  ch.forEach((n,i)=>{                                         /* мягкий аккорд-подложка */
    [1,1.004].forEach(dt=>{
      const o=AC.createOscillator(),g=AC.createGain();
      o.type=i?'sine':'triangle';o.frequency.value=mf(n)*dt;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i?.016:.022,t+1.8);g.gain.setValueAtTime(i?.016:.022,t+MBAR-.6);g.gain.linearRampToValueAtTime(0,t+MBAR+2.4);
      o.connect(g);g.connect(M.inp);o.start(t);o.stop(t+MBAR+2.6);
    });
  });
  for(let k=0;k<8;k++){                                       /* редкие «капли» мелодии */
    if(Math.random()>.42)continue;
    const tt=t+k*MBAR/8+Math.random()*.03,o=AC.createOscillator(),g=AC.createGain();
    o.type='triangle';o.frequency.value=mf(pick(MSCALE)+(Math.random()<.2?12:0));
    g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.035,tt+.006);g.gain.exponentialRampToValueAtTime(.0001,tt+1.1);
    o.connect(g);g.connect(M.inp);o.start(tt);o.stop(tt+1.2);
  }
}
function genStart(M){
  const out=AC.createGain(),lp=AC.createBiquadFilter(),dl=AC.createDelay(1),fb=AC.createGain();
  out.gain.value=0;out.gain.setTargetAtTime(.55,AC.currentTime,1.5);
  lp.type='lowpass';lp.frequency.value=1800;dl.delayTime.value=.42;fb.gain.value=.38;
  lp.connect(out);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(out);out.connect(AC.destination);
  M.out=out;M.inp=lp;M.t=AC.currentTime+.3;M.bar=0;
  const go=()=>{while(M.t<AC.currentTime+1.2){genBar(M);M.t+=MBAR;M.bar++;}};
  go();M.timer=setInterval(go,400);
}
function musStart(){
  if(AU.mus)return;
  const M=AU.mus={file:false,out:null,timer:0};
  if(!AU.el){AU.el=new Audio('music.mp3');AU.el.loop=true;AU.el.volume=.32;AU.el.preload='none';AU.el.onerror=()=>{AU.noFile=true;};}
  if(AU.noFile){genStart(M);return;}
  AU.el.play().then(()=>{if(AU.mus===M)M.file=true;else AU.el.pause();}).catch(e=>{
    if(AU.mus!==M)return;
    if(e&&e.name==='NotAllowedError'){AU.mus=null;return;}    /* браузер ждёт нажатия — попробуем при следующем */
    AU.noFile=true;genStart(M);
  });
}
function musStop(){
  const M=AU.mus;if(!M)return;AU.mus=null;
  if(M.file&&AU.el)AU.el.pause();
  clearInterval(M.timer);
  if(M.out){try{M.out.gain.setTargetAtTime(0,AC.currentTime,.3);}catch(e){}setTimeout(()=>{try{M.out.disconnect();}catch(e){}},1500);}
}
/* включаем и выключаем фон по настройкам; когда игра свёрнута — молчим */
function auSync(){
  if(!AC)return;
  const live=!MUTE&&!document.hidden;
  if(live&&auOn('bs_amb'))ambStart();else ambStop();
  if(live&&auOn('bs_mus'))musStart();else musStop();
}
function auKick(){unlock();auSync();}
document.addEventListener('click',auKick);
document.addEventListener('touchend',auKick,{passive:true});
document.addEventListener('visibilitychange',()=>{skyKick();auSync();});
function musToggle(){lsSet('bs_mus',auOn('bs_mus')?'0':'1');auKick();render();}
function ambToggle(){lsSet('bs_amb',auOn('bs_amb')?'0':'1');auKick();render();}
const toggleMuteM=toggleMute;
toggleMute=function(){toggleMuteM();auSync();};

/* ===== 5. НАСТРОЙКИ: музыка и шум моря ===== */
const cfgHTMLM=cfgHTML;
cfgHTML=function(){
  return cfgHTMLM().replace('<p class="hint">Если низ экрана','<div class="row">'
    +btn('Музыка: '+(auOn('bs_mus')?'вкл':'выкл'),'musToggle()',!MUTE)+btn('Шум моря: '+(auOn('bs_amb')?'вкл':'выкл'),'ambToggle()',!MUTE)
    +'</div><p class="hint">Если низ экрана');
};
render();