'use strict';
/* =====================================================================
   ДОПОЛНЕНИЯ К «БОЛИ СЕРЁГИ». Подключается ПОСЛЕ game.js.
   Файл встраивается в игру, оборачивая её функции (newGame, nextTurn,
   startTurn, rollDice, step, settle, score, render и т.д.).
   1 список дополнений · 2 события · 3 правила · 4 интерфейс
   ===================================================================== */

/* ===== 1. СПИСОК ДОПОЛНЕНИЙ (новое дополнение — новая строка здесь) ===== */
const ADDONS=[{k:'ev',n:'Весёлые события',d:'каждые 3 круга — случайное событие на 2 круга'}];
SET.add=(function(){try{return JSON.parse(localStorage.getItem('bs_add'))||{};}catch(e){return {};}})();
function togAdd(k){
  SET.add[k]=SET.add[k]?0:1;lsSet('bs_add',JSON.stringify(SET.add));
  if(net.mode==='host')lobbyCast();else render();
}
const optsHTML0=optsHTML;
optsHTML=function(s,edit,online){
  const ad=(s&&s.add)||{};
  const rows=ADDONS.map(a=>'<div class="opt"><span>'+a.n+'<small class="adn">'+a.d+'</small></span>'
    +(edit?btn(ad[a.k]?'✔ вкл':'выкл',"togAdd('"+a.k+"')",1,'mini adb'+(ad[a.k]?' on':'')):'<b>'+(ad[a.k]?'вкл':'выкл')+'</b>')+'</div>').join('');
  return optsHTML0(s,edit,online).replace(/<\/div>$/,'<div class="adh">Дополнения</div>'+rows+'</div>');
};
const newGame0=newGame;
newGame=function(list){
  newGame0(list);
  G.add=Object.assign({},SET.add);
  /* c — номер круга, cs — с какого хода он начался, t — последний учтённый ход, fl/fs/rb — что спрятало наводнение */
  if(G.add.ev)G.ev={c:0,cs:0,t:-1,last:-1,id:'',prev:'',end:0,n:0,off:0,bag:[],z:[],fl:null,fs:null,rb:null};
};

/* ===== 2. СОБЫТИЯ: n — имя, c — цвет, a — анимация значка, s — коротко, p — стихи, r — правила, i — значок, block — какие клетки молчат ===== */
const ZHEAD='<circle r="14.5" fill="#86c452" stroke="#1d3b12" stroke-width="2"/><path d="M-12 -8 Q-4 -19 6 -13 Q11 -15 12 -7" fill="#3d5a22" stroke="#1d3b12" stroke-width="1.2"/><circle cx="-5.5" cy="-2" r="3.6" fill="#fff" stroke="#1d3b12"/><circle cx="-4.8" cy="-1.4" r="1.4" fill="#1d3b12"/><path d="M3 -4.5 L8.5 1 M8.5 -4.5 L3 1" stroke="#1d3b12" stroke-width="1.8" stroke-linecap="round"/><path d="M-7 7 L-4 5 L-1 8 L2 5 L5 8 L8 6" fill="none" stroke="#1d3b12" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>';
const EV={
  luck:{n:'Неудачная удача',c:'#b56cff',a:'eva-flip',s:'шансы кубиков перевернулись: 2 и 12 выпадают чаще всех',
    p:'Фортуна встала на руки и ходит вверх ногами:\nчто было редким — сыплется, что частым — стало сном.\nДвойка с дюжиной пируют за богатыми столами,\nа шестёрка и восьмёрка ждут за запертым окном.',
    r:['Шансы зеркальны: 2 выпадает как раньше 6, 3 — как 5, 12 — как 8, 11 — как 9. Четвёрка и десятка остались при своих.','Семёрка и разбойник — как всегда, 17%.','Точки под числами на поле показывают старую, «мирную» частоту — пока идёт событие, им верить нельзя.'],
    i:'<rect x="9" y="9" width="30" height="30" rx="7" fill="#fbf7ec" stroke="#0b1d2d" stroke-width="2.4" transform="rotate(14 24 24)"/><g fill="#7b3fd1" transform="rotate(14 24 24)"><circle cx="17" cy="17" r="3"/><circle cx="31" cy="31" r="3"/><circle cx="31" cy="17" r="3"/><circle cx="17" cy="31" r="3"/><circle cx="24" cy="24" r="3"/></g><path d="M4 30 A21 21 0 0 0 24 45 M44 18 A21 21 0 0 0 24 3" fill="none" stroke="#b56cff" stroke-width="3" stroke-linecap="round"/><path d="M24 45 l-5 -5 M24 45 l-6 3 M24 3 l5 5 M24 3 l6 -3" stroke="#b56cff" stroke-width="3" stroke-linecap="round"/>'},
  bolt:{n:'Всем по молнии',c:'#ffd93d',a:'eva-zap',s:'храм стоит как обычная деревня',
    p:'Сегодня Зевс щедрее, чем бывал когда-то прежде:\nи мрамор за бесценок, и купол — почти даром.\nСтрой алтарь, смертный, строй его в надежде —\nи твой сосед узнает, что такое гнев и кара.',
    r:['Храм стоит как деревня: 1 дерево, 1 кирпич, 1 пшеница, 1 овца.','Всё остальное как обычно: храм тратит деревню из запаса, молния стоит 2 овцы, не больше 2 молний за ход.','Построенные храмы остаются и после события.'],
    i:'<path d="M8 22 A16 14 0 0 1 40 22 Z" fill="#f4ecd8" stroke="#0b1d2d" stroke-width="2"/><rect x="6" y="22" width="36" height="4" fill="#f4ecd8" stroke="#0b1d2d" stroke-width="2"/><path d="M10 26 V38 M18 26 V38 M30 26 V38 M38 26 V38" stroke="#f4ecd8" stroke-width="4"/><rect x="5" y="38" width="38" height="5" rx="1" fill="#f4ecd8" stroke="#0b1d2d" stroke-width="2"/><path d="M27 4 L15 25 H23 L20 44 L34 20 H26 Z" fill="#ffd93d" stroke="#0b1d2d" stroke-width="2" stroke-linejoin="round"/>'},
  hunger:{n:'Голодные времена',c:'#c9a26b',a:'eva-droop',block:['w','s'],s:'поля и пастбища не дают ни пшеницы, ни овец',
    p:'Колос пуст, и ветер гонит пыль по голым нивам,\nовцы тощие бредут за пастухом без сил.\nАмбар запри покрепче, будь с зерном бережливым:\nкто вчера смеялся сыто — нынче загрустил.',
    r:['Клетки пшеницы и овец ничего не производят, даже если выпало их число.','Запасы на руках, обмен, порты и карты развития работают как обычно.','Остальные клетки дают ресурсы по-прежнему.'],
    i:'<path d="M24 44 V22 Q24 12 33 9" fill="none" stroke="#8a6a2a" stroke-width="3" stroke-linecap="round"/><g fill="#c9a26b" stroke="#5a3d06" stroke-width="1.4"><ellipse cx="35" cy="9" rx="3" ry="5" transform="rotate(70 35 9)"/><ellipse cx="29" cy="8" rx="3" ry="5" transform="rotate(20 29 8)"/><ellipse cx="30" cy="15" rx="3" ry="5" transform="rotate(110 30 15)"/><ellipse cx="24" cy="14" rx="3" ry="5" transform="rotate(-20 24 14)"/></g><path d="M14 30 Q19 28 24 32 M34 34 Q29 32 24 36" fill="none" stroke="#8a6a2a" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="24" r="20" fill="none" stroke="#e5484d" stroke-width="3.4"/><path d="M10 38 L38 10" stroke="#e5484d" stroke-width="3.4" stroke-linecap="round"/>'},
  miners:{n:'Бухие шахтёры',c:'#b8c0c8',a:'eva-tipsy',block:['b','r'],s:'шахты и карьеры встали: ни кирпича, ни камня',
    p:'Кирка в пыли, в забое песни, в кружках пена через край —\nсам Дионис сошёл под землю и сказал: «Гуляй, шахтёр!»\nНи кирпича теперь, ни камня — хоть проси, хоть умоляй:\nартель вернётся на работу, как допьёт последний спор.',
    r:['Клетки кирпича и камня ничего не производят, даже если выпало их число.','Запасы на руках, обмен, порты и карты развития работают как обычно.','Остальные клетки дают ресурсы по-прежнему.'],
    i:'<path d="M8 40 L26 18" stroke="#8a5a2c" stroke-width="4" stroke-linecap="round"/><path d="M14 12 Q28 6 38 20 Q28 14 18 18 Z" fill="#b8c0c8" stroke="#0b1d2d" stroke-width="2" stroke-linejoin="round"/><rect x="24" y="26" width="14" height="16" rx="2" fill="#f2b632" stroke="#0b1d2d" stroke-width="2"/><path d="M38 30 h4 a3 3 0 0 1 0 8 h-4" fill="none" stroke="#0b1d2d" stroke-width="2"/><path d="M23 27 q2 -5 5 -2 q3 -5 6 -1 q4 -3 5 3 z" fill="#fff" stroke="#0b1d2d" stroke-width="1.6"/>'},
  fire:{n:'Пожары',c:'#ff7a2f',a:'eva-flick',block:['t'],s:'леса горят и не дают древесины',
    p:'Сухое лето, искра — и запели рыжие кони,\nпо кронам скачут, гривы вьются выше облаков.\nНе жди смолистых брёвен: лес в горячей их погоне,\nи дровосек стоит с пустой телегой средь дымов.',
    r:['Клетки леса не производят дерево, даже если выпало их число.','Дерево на руках, обмен, порты и карты развития работают как обычно.','Дороги и постройки огонь не трогает.'],
    i:'<rect x="21" y="34" width="6" height="10" fill="#5a3b1c"/><path d="M24 44 C6 40 10 20 18 12 C17 20 23 19 24 2 C34 14 42 30 24 44 Z" fill="#ff7a2f" stroke="#7a2a00" stroke-width="2" stroke-linejoin="round"/><path d="M24 41 C15 38 17 28 24 19 C31 28 33 38 24 41 Z" fill="#ffe27a"/>'},
  pir:{n:'Морские псы',c:'#7fb8d8',a:'eva-wave',s:'пираты в море: все порты закрыты',
    p:'Чёрный парус на рассвете — и молчат причалы,\nкупец задраил трюмы, спрятал вёсла и товар.\nПока гуляют псы морские, порт не даст и малой\nскидки — жди, пока уйдёт за горизонт корсар.',
    r:['Ни один порт не работает: ни 2:1, ни 3:1.','Обмен с банком остаётся только по обычному курсу 4:1.','Обмен между игроками не запрещён — пиратам до него нет дела.'],
    i:'<path d="M10 4 V44" stroke="#c9a15d" stroke-width="3.4" stroke-linecap="round"/><path d="M11 6 Q22 2 30 8 T44 8 V30 Q36 34 28 28 T11 30 Z" fill="#14161c" stroke="#0b1d2d" stroke-width="2"/><circle cx="26" cy="15" r="6" fill="#f1ede2"/><rect x="23" y="19" width="6" height="4" rx="1" fill="#f1ede2"/><circle cx="23.8" cy="14.6" r="1.5" fill="#14161c"/><circle cx="28.2" cy="14.6" r="1.5" fill="#14161c"/><path d="M19 24 L33 28 M33 24 L19 28" stroke="#f1ede2" stroke-width="2.2" stroke-linecap="round"/>'},
  bank:{n:'Казна пустеет',c:'#f2c14e',a:'eva-drop',s:'в банке по 10 карт каждого ресурса вместо 19',
    p:'Казначей развёл руками: в сундуках гуляет эхо,\nгде вчера звенело злато — нынче мышь да паутина.\nКто успел набить амбары, тому, право, не до смеха:\nбанк не выдаст ни зерна, пока полна твоя корзина.',
    r:['Каждого ресурса в игре теперь 10 карт, а не 19 — вместе с теми, что у игроков на руках.','Если на руках у всех уже 10 или больше карт ресурса, в банке его 0. У игроков ничего не отнимают.','Когда ресурса не хватает на всех, кому он выпал, его не получает никто — обычное правило банка.','Пустой банк не даст ресурс ни за обмен, ни за карту «Дары Деметры».'],
    i:'<path d="M6 22 H42 V40 Q42 42 40 42 H8 Q6 42 6 40 Z" fill="#8a5530" stroke="#0b1d2d" stroke-width="2"/><path d="M8 22 L11 9 H37 L40 22" fill="#5a3418" stroke="#0b1d2d" stroke-width="2" stroke-linejoin="round"/><path d="M6 29 H42" stroke="#f2c14e" stroke-width="2.4"/><rect x="21" y="26" width="6" height="7" rx="1.2" fill="#f2c14e" stroke="#0b1d2d" stroke-width="1.4"/><path d="M15 17 l3 -4 m4 5 l1 -4 m6 4 l3 -5" stroke="#f2c14e" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/>'},
  zom:{n:'Зомби-апокалипсис',c:'#8fd14f',a:'eva-lurch',s:'зомби бродят по 10 клеткам и мешают собирать ресурсы',
    p:'Из-под земли, из старых склепов, шаркая ногами,\nбредут они на запах хлеба, шерсти и смолы.\nГде встал мертвец — там поле пусто. И кругами\nони меняют место каждый ход, голодны и злы.',
    r:['Зомби стоят на 10 случайных клетках с числами — эти клетки ничего не производят.','Перед каждым броском кубиков зомби переходят на новые случайные клетки.','Разбойник действует как обычно, зомби его не боятся.'],
    i:'<g transform="translate(24,25) scale(1.35)">'+ZHEAD+'</g>'},
  flood:{n:'Наводнение',c:'#4fb3e8',a:'eva-rise',s:'море затопило прибрежные клетки вместе с домами и дорогами — до конца события',
    p:'Посейдон ударил трезубцем — и море пошло на берег,\nукрыло причалы, дороги и крыши прибрежных сёл.\nЛишь горы стоят над волнами. Но тот, кто в спасенье верит,\nдождётся отлива — и вновь обретёт свой дом и свой мол.',
    r:['Каждая клетка с выходом к открытому морю (не к озеру) уходит под воду до конца события.','Дома и дороги на затопленных местах скрываются под водой и ничего не производят. Когда вода уйдёт, всё вернётся на свои места.','Постройка остаётся над водой, если её угол касается уцелевшей клетки. Дорога — если идёт вдоль уцелевшей клетки.','Очки за затопленные постройки и самая длинная дорога сохраняются.','У кого под водой оказались все постройки, тот пропускает свои ходы, пока вода не отойдёт. Если затопило всех — все ходят как обычно.','Рядом с затопленной постройкой строить нельзя, а затопленные дома и дороги по-прежнему считаются занятыми в запасе.','Порты на затопленных клетках закрыты. Разбойник перебирается на сушу и после события возвращается обратно.'],
    i:'<path d="M12 26 L24 12 L36 26 Z" fill="#c8402c" stroke="#0b1d2d" stroke-width="2" stroke-linejoin="round"/><rect x="16" y="26" width="16" height="8" fill="#fbf1d6" stroke="#0b1d2d" stroke-width="2"/><path d="M2 30 q5.5 -6 11 0 t11 0 t11 0 t11 0 V46 H2 Z" fill="#4fb3e8" stroke="#0b1d2d" stroke-width="2" stroke-linejoin="round"/><path d="M4 38 q5 -4 10 0 t10 0 t10 0 t10 0" fill="none" stroke="#dff6ff" stroke-width="2" stroke-linecap="round"/>'},
  loss:{n:'Потеря потерь',c:'#ff6b81',a:'eva-fade',s:'когда событие закончится, у всех исчезнут все ресурсы на руках',
    p:'У Мойр уже наточены серебряные ножницы:\nдва круга нить ещё цела, а после — щёлк, и нет.\nЧто берёг в ладонях — сгинет, только горе приумножится.\nТак трать, пока звенит: за Стикс не унесёшь монет.',
    r:['Пока событие идёт, ничего не меняется — но счётчик тикает.','Как только событие закончится, у всех игроков сгорят все карты ресурсов на руках. Они вернутся в банк.','Карты развития, постройки и дороги остаются.','Успей построить, обменять или купить карту развития до последнего хода события — он написан под значком.'],
    i:'<path d="M17 12 Q24 16 31 12 L29 6 Q24 9 19 6 Z" fill="#a9793f" stroke="#0b1d2d" stroke-width="2" stroke-linejoin="round"/><path d="M17 12 Q4 25 9 36 Q13 42 24 42 Q35 42 39 36 Q44 25 31 12 Q24 16 17 12 Z" fill="#c8955a" stroke="#0b1d2d" stroke-width="2" stroke-linejoin="round"/><path d="M19 29 L24 23 L29 30 L25 36 Z" fill="#0b1d2d"/><circle cx="20" cy="45" r="1.9" fill="#f2c14e" stroke="#0b1d2d" stroke-width=".9"/><circle cx="27.5" cy="45.4" r="1.6" fill="#f2c14e" stroke="#0b1d2d" stroke-width=".9"/><circle cx="24" cy="39.5" r="1.6" fill="#f2c14e" stroke="#0b1d2d" stroke-width=".9"/>'}
};
const HOURGLASS='<path d="M14 7 H34 M14 41 H34 M24 17 V31" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M17 7 C17 20 31 20 31 7 Z M17 41 C17 28 31 28 31 41 Z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>';

/* ===== 3. ПРАВИЛА ===== */
const evOn=k=>!!(G&&G.ev&&G.ev.id===k);
const evFs=()=>(G&&G.ev&&G.ev.fs)||null;
/* клетка молчит из-за события? */
function evBlocks(i){
  const E=G.ev;if(!E||!E.id)return false;
  const d=EV[E.id];
  if(d.block&&d.block.indexOf(G.hr[i])>=0)return true;
  return E.id==='zom'&&E.z.indexOf(i)>=0;
}
/* у игрока все постройки под водой */
function evHomeless(i){
  const fs=evFs();
  return !!fs&&!G.vo.some(o=>o===i)&&Object.keys(fs.v).some(v=>fs.v[v][0]===i);
}
/* подгоняем общие настройки игры под текущее событие (цена храма, сброс кэшей поля при наводнении) */
const T_FULL=COST.temple;let FK=null;
function evApply(){
  if(!G)return;
  COST.temple=evOn('bolt')?COST.post:T_FULL;
  const k=G.id+'|'+(G.ev&&G.ev.fl?Object.keys(G.ev.fl).join(','):'');
  if(k!==FK){FK=k;SC.id=null;LANDC.id=null;HEXK='';}
}
/* события не повторяются, пока не выпали все; и одно и то же не идёт два раза подряд */
function evPick(){
  const E=G.ev;
  if(!E.bag.length){
    E.bag=shuffle(Object.keys(EV));const l=E.bag.length-1;
    if(l>0&&E.bag[l]===E.prev){E.bag[l]=E.bag[0];E.bag[0]=E.prev;}
  }
  return E.bag.pop();
}
function evZombies(){
  const l=[];B.hexes.forEach((h,i)=>{if(isLand(i)&&G.hn[i])l.push(i);});
  G.ev.z=shuffle(l).slice(0,10);
}
/* наводнение: клетки временно становятся морем, а всё, что на них стояло, прячется в E.fs до конца события */
function evFlood(){
  const E=G.ev,cand=[];let dry=0;
  B.hexes.forEach((h,i)=>{
    if(!isLand(i))return;
    const sea=h.nb.filter(j=>G.hr[j]==='S').length+(6-h.nb.length);
    if(sea>0)cand.push({i:i,s:sea,t:Math.random()});else dry++;
  });
  /* совсем без суши играть нельзя: оставляем не меньше 5 клеток, щадим самые «сухие» */
  cand.sort((a,b)=>a.s-b.s||a.t-b.t);
  while(dry<5&&cand.length){cand.shift();dry++;}
  const fl={},fs={v:{},e:{}};
  cand.forEach(c=>{fl[c.i]=G.hr[c.i];});
  cand.forEach(c=>{G.hr[c.i]='S';});
  E.fl=fl;FK=null;evApply();
  G.vo.forEach((o,v)=>{
    if(o<0||vLand(v))return;
    fs.v[v]=[o,G.vl[v],isT(v)?1:0];G.vo[v]=-1;G.vl[v]=0;if(G.tm)delete G.tm[v];
  });
  G.eo.forEach((o,e)=>{
    if(o<0||eLand(e))return;
    const ed=B.edges[e];
    if(vLand(ed.a)&&vLand(ed.b))return;          /* оба конца на суше — держится как мост */
    fs.e[e]=o;G.eo[e]=-1;
  });
  E.fs=fs;E.rb=null;
  if(!isLand(G.rob)){
    let t=-1;const l=[];
    B.hexes.forEach((h,i)=>{if(!isLand(i))return;l.push(i);if(G.hr[i]==='d')t=i;});
    if(t<0)t=pick(l);
    E.rb=[G.rob,t];G.rob=t;
  }
  G.players.forEach((P,i)=>{if(!P.out&&evHomeless(i))log(P.name+' целиком под водой и пропускает ходы до отлива',i);});
}
/* вода уходит: клетки, постройки, дороги и разбойник возвращаются как было */
function evDry(){
  const E=G.ev;if(!E.fl)return;
  Object.keys(E.fl).forEach(i=>{G.hr[i]=E.fl[i];});
  const fs=E.fs;
  if(fs){
    Object.keys(fs.v).forEach(v=>{
      const s=fs.v[v];if(G.vo[v]>=0||G.players[s[0]].out)return;
      G.vo[v]=s[0];G.vl[v]=s[1];if(s[2]){if(!G.tm)G.tm={};G.tm[v]=1;}
    });
    Object.keys(fs.e).forEach(e=>{const o=fs.e[e];if(G.eo[e]<0&&!G.players[o].out)G.eo[e]=o;});
  }
  if(E.rb&&G.rob===E.rb[1])G.rob=E.rb[0];
  E.fl=null;E.fs=null;E.rb=null;FK=null;evApply();
}
function evStart(){
  const E=G.ev,k=evPick(),d=EV[k];
  E.id=k;E.prev=k;E.end=E.c+2;E.n++;
  log('Событие «'+d.n+'»: '+d.s,-1,1);
  if(k==='bank')G.cap=10;
  else if(k==='flood')evFlood();
}
function evStop(){
  const E=G.ev,d=EV[E.id];
  if(E.id==='bank')G.cap=0;
  if(E.id==='flood')evDry();
  if(E.id==='loss'){G.players.forEach(P=>{P.res=zero();});log('«Потеря потерь»: все ресурсы на руках исчезли',-1,1);}
  E.z=[];E.id='';E.off++;
  log('Событие «'+d.n+'» закончилось',-1,1);
}
/* вызывается один раз на каждый ход (в том числе пропущенный). Круг — когда очередь хода вернулась к началу */
function evTurn(){
  const E=G.ev;if(!E||E.t===G.turns)return;
  E.t=G.turns;
  if(E.last<0||G.cur<=E.last){E.c++;E.cs=G.turns;}
  E.last=G.cur;
  if(E.id&&E.c>=E.end)evStop();
  if(!E.id&&E.c>=4&&(E.c-1)%3===0)evStart();
  if(E.id==='zom')evZombies();
}
const resSnap=()=>G.players.map(q=>Object.assign({},q.res));
startTurn=function(base){
  G.phase='roll';G.played=false;G.free=0;G.r7=0;
  const b=base||resSnap();
  if(!PRED)evTurn();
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
    if(!PRED)evTurn();
    if(Q.skip){Q.skip=0;log(Q.name+' пропускает ход — остракизм',G.cur,1);continue;}
    if(evHomeless(G.cur)&&G.players.some((q,i)=>!q.out&&!evHomeless(i))){log(Q.name+' пережидает наводнение и пропускает ход',G.cur);continue;}
    startTurn(snap);return;
  }
  startTurn();
};
/* бросок кубиков с учётом событий (перевёрнутые шансы, молчащие клетки) */
rollDice=function(){
  const p=G.cur,P=G.players[p];
  let a=d6(),b=d6();
  if(evOn('luck')&&a+b!==7){
    const s0=a+b,s1=s0<7?8-s0:20-s0,lo=Math.max(1,s1-6),hi=Math.min(6,s1-1);
    a=lo+Math.floor(Math.random()*(hi-lo+1));b=s1-a;
  }
  G.dice=[a,b];G.rolls=(G.rolls||0)+1;G.short=[];G.rt=Date.now();
  const s=a+b;
  if(G.st)G.st.dice[s]++;
  log(P.name+' бросает кости: '+a+'+'+b+' = '+s,p,1);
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
/* курс обмена: пираты закрывают все порты, наводнение — порты на затопленных клетках */
rate=function(p,r){
  if(evOn('pir'))return 4;
  const fl=G.ev&&G.ev.fl;let best=4;
  G.ports.forEach(pt=>{
    if(fl&&fl[pt.h]!==undefined)return;
    const e=B.edges[pt.e];if(G.vo[e.a]!==p&&G.vo[e.b]!==p)return;
    if(pt.t===r)best=Math.min(best,2);else if(pt.t==='*')best=Math.min(best,3);
  });
  return best;
};
const step0=step;
step=function(p,a){evApply();step0(p,a);};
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
/* затопленные дома и дороги по-прежнему заняты в запасе */
const pcsLeft0=pcsLeft;
pcsLeft=function(p,k){
  let n=pcsLeft0(p,k);const fs=evFs();
  if(fs){
    if(k==='route'||k==='bridge')Object.keys(fs.e).forEach(e=>{if(fs.e[e]===p&&G.eo[e]<0)n--;});
    else{const l=k==='dome'?2:1;Object.keys(fs.v).forEach(v=>{const s=fs.v[v];if(s[0]===p&&s[1]===l&&G.vo[v]<0)n--;});}
  }
  return n;
};
/* рядом с затопленной постройкой строить нельзя — она вернётся */
const vOk0=vOk;
vOk=function(v,p){
  if(!vOk0(v,p))return false;
  const fs=evFs();
  return !fs||!B.verts[v].es.some(ei=>fs.v[other(ei,v)]!==undefined);
};
/* выбывший игрок забирает с собой и то, что лежало под водой */
const dropPlayer0=dropPlayer;
dropPlayer=function(i,why){
  const fs=evFs();
  if(fs){
    Object.keys(fs.v).forEach(v=>{if(fs.v[v][0]===i)delete fs.v[v];});
    Object.keys(fs.e).forEach(e=>{if(fs.e[e]===i)delete fs.e[e];});
  }
  dropPlayer0(i,why);
};

/* ===== 4. ИНТЕРФЕЙС ===== */
const hod=n=>{const a=n%10,b=n%100;return n+' '+(a===1&&b!==11?'ход':a>=2&&a<=4&&(b<12||b>14)?'хода':'ходов');};
const evAlive=()=>G.players.filter(q=>!q.out).length;
/* номера ходов — как на экране («ход N») */
const evNow=()=>(G.turns||0)+1;
function evEndTurn(){const E=G.ev;return (E.cs||0)+evAlive()*(E.end-E.c);}
function evNextTurn(){
  const E=G.ev,a=evAlive();let c;
  if(E.id)c=E.end+1;else{c=E.c+1;while(c<4||(c-1)%3)c++;}
  return E.c<1?a*(c-1)+1:(E.cs||0)+a*(c-E.c)+1;
}
function evInfo(){if(!G)return;ui.modal={type:'ev'};ui.fresh=true;ui.pop=false;ui.tab=null;render();}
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
const helpHTML1=helpHTML;
helpHTML=function(){
  let h=helpHTML1();
  if(G.ev)h+='<h3>Дополнение «Весёлые события»</h3><p>Круг — это когда каждый игрок сходил по одному разу. С 4-го круга и дальше каждые три круга начинается случайное событие: оно длится два круга, потом один круг передышки. События не повторяются, пока не выпали все. Значок справа сверху на поле показывает текущее событие, под ним написано, до какого хода оно длится, а цифра на значке — сколько ходов осталось. Нажми на значок, чтобы прочитать подробности.</p>'
    +Object.keys(EV).map(k=>'<div class="dk"><b><svg viewBox="0 0 48 48" class="evli">'+EV[k].i+'</svg></b><div>'+EV[k].n+'<small>'+EV[k].s+'</small></div></div>').join('');
  return h;
};
const modalHTML0=modalHTML;
modalHTML=function(m,P){
  const md=ui.modal;if(!md||md.type!=='ev')return modalHTML0(m,P);
  const E=G.ev;if(!E)return '';
  const now=evNow(),nx=evNextTurn();
  let h='<div class="modal mid" onclick="if(event.target===this)closeModal()"><div class="sheet evs"';
  if(E.id){
    const d=EV[E.id],end=evEndTurn();
    h+=' style="--ec:'+d.c+'"><div class="mea"></div><svg viewBox="0 0 48 48" class="evci '+d.a+'">'+d.i+'</svg><h3 style="color:'+d.c+'">'+d.n+'</h3>'
      +'<div class="evpo">'+d.p+'</div><ul class="evru">'+d.r.map(x=>'<li>'+x+'</li>').join('')+'</ul>'
      +'<div class="evtm">Сейчас ход '+now+'. Событие идёт до хода <b>'+end+'</b> включительно — осталось '+hod(Math.max(1,end-now+1))+'.<br>Следующее событие начнётся на ходу '+nx+'.</div>';
  }else{
    h+=' style="--ec:#f2c14e"><div class="mea"></div><h3>Весёлые события</h3><p style="font-size:13px">Сейчас затишье'+(G.phase==='setup'?'':' (ход '+now+')')+'. Следующее событие начнётся на ходу <b>'+nx+'</b>'+(G.phase==='setup'?'':' — через '+hod(Math.max(1,nx-now)))+' и продлится два круга. Круг — это когда каждый игрок сходил по одному разу.</p>'
      +Object.keys(EV).map(k=>'<div class="dk" style="text-align:left"><b><svg viewBox="0 0 48 48" class="evli">'+EV[k].i+'</svg></b><div>'+EV[k].n+'<small>'+EV[k].s+'</small></div></div>').join('');
  }
  return h+'<button style="width:100%;margin-top:10px" onclick="closeModal()">Закрыть</button></div></div>';
};
function evSound(k){
  const f={luck:520,bolt:880,hunger:300,miners:260,fire:420,pir:240,bank:660,zom:180,flood:210,loss:350}[k]||400;
  tone(f,.22,'triangle',.08);tone(f*1.26,.22,'triangle',.07,.16);tone(f*.75,.5,'sawtooth',.05,.34);
}
/* карточка «событие началось» — висит пару секунд сверху, по нажатию открывает описание */
function evCard(k){
  const d=EV[k],w=document.createElement('div');
  w.className='evc';w.style.setProperty('--ec',d.c);
  w.innerHTML='<div class="evcb"><small>Весёлое событие · до хода '+evEndTurn()+' включительно</small><svg viewBox="0 0 48 48" class="evci '+d.a+'">'+d.i+'</svg><b>'+d.n+'</b><span>'+d.s+'</span></div>';
  let gone=false;
  const done=()=>{if(gone)return;gone=true;w.classList.add('out');setTimeout(()=>w.remove(),340);};
  w.onclick=()=>{done();evInfo();};
  FX.appendChild(w);setTimeout(done,4200);
}
const NOSIGN='<g transform="translate(0,-17)"><circle r="16" fill="none" stroke="#e5484d" stroke-width="4"/><path d="M-11 11 L11 -11" stroke="#e5484d" stroke-width="4" stroke-linecap="round"/></g>';
const FLAME='<g transform="translate(0,-12)"><g class="evflame"><path d="M0 12 C-13 9 -11 -5 -4 -11 C-5 -5 -1 -5 0 -19 C7 -10 13 0 0 12 Z" fill="#ff8a1f" stroke="#7a2a00" stroke-width="1.2"/><path d="M0 10 C-6 8 -5 1 0 -6 C5 1 6 8 0 10 Z" fill="#ffe27a"/></g></g>';
let EVP={id:null,n:0,off:0},EVL=null,EVI=null;
function evUI(){
  const bw=document.querySelector('#app .bdw'),bd=$('bd');if(!bw||!bd)return;
  const E=G.ev;
  let box=$('evBox'),tint=$('evTint'),L=$('lyEv');
  if(!box){
    tint=document.createElement('div');tint.id='evTint';bw.appendChild(tint);
    box=document.createElement('div');box.id='evBox';
    box.innerHTML='<button id="evIco" onclick="evInfo()"></button><span id="evLbl" onclick="evInfo()"></span>';
    bw.appendChild(box);EVI=null;
  }
  const ico=$('evIco'),lbl=$('evLbl');
  if(!L){L=document.createElementNS(NS,'g');L.id='lyEv';L.setAttribute('pointer-events','none');bd.insertBefore(L,$('lyRob'));EVL=null;}
  if(!E){box.style.display='none';tint.style.display='none';if(EVL!==''){EVL='';L.innerHTML='';}EVP={id:G.id,n:0,off:0};return;}
  const d=E.id?EV[E.id]:null,now=evNow(),setup=G.phase==='setup';
  /* значок, счётчик ходов и подпись «до какого хода» */
  let ih,lt;
  if(d){
    const end=evEndTurn();
    ih='<svg viewBox="0 0 48 48">'+d.i+'</svg><i>'+Math.max(1,end-now+1)+'</i>';
    lt=E.id==='loss'?'ресурсы сгорят после хода '+end:'до хода '+end+' вкл.';
  }else{
    const nx=evNextTurn();
    ih='<svg viewBox="0 0 48 48">'+HOURGLASS+'</svg><i>'+(setup?nx:Math.max(1,nx-now))+'</i>';
    lt='событие с хода '+nx;
  }
  if(ih+lt!==EVI){EVI=ih+lt;ico.innerHTML=ih;lbl.textContent=lt;}
  box.style.display='';ico.className=d?'on':'idle';
  if(d){ico.style.setProperty('--ec',d.c);lbl.style.setProperty('--ec',d.c);}
  else{ico.style.removeProperty('--ec');lbl.style.removeProperty('--ec');}
  tint.style.display=d?'':'none';if(d)tint.style.setProperty('--ec',d.c);
  /* отметки на поле */
  let h='';
  if(d){
    const at=i=>'<g transform="translate('+B.hexes[i].cx+','+B.hexes[i].cy+')">';
    if(d.block)B.hexes.forEach((hx,i)=>{if(isLand(i)&&d.block.indexOf(G.hr[i])>=0)h+=at(i)+'<polygon points="'+HPI+'" class="evdim"/>'+(E.id==='fire'?FLAME:NOSIGN)+'</g>';});
    if(E.id==='zom')E.z.forEach(i=>{h+=at(i)+'<polygon points="'+HPI+'" class="evdim"/><g transform="translate(0,-17)"><g class="evz">'+ZHEAD+'</g></g></g>';});
    if(E.id==='flood'&&E.fl)Object.keys(E.fl).forEach(i=>{h+=at(i)+'<polygon points="'+HPI+'" class="evfl"/><path d="M-26 -9 q6.5 -6 13 0 t13 0 t13 0 t13 0 M-26 11 q6.5 -6 13 0 t13 0 t13 0 t13 0" class="evwv"/></g>';});
    if(E.id==='pir')G.ports.forEach(pt=>{const q=markOf(pt.e,pt.h);h+='<g transform="translate('+q[0]+','+q[1]+')"><circle r="18.5" class="evpr"/><text y="7" class="evsk">☠</text></g>';});
  }
  if(h!==EVL){EVL=h;L.innerHTML=h;}
  /* событие только что началось или закончилось */
  if(EVP.id===G.id){
    if(E.n>EVP.n&&E.id){
      const b=FX.querySelector('.banner');if(b)b.remove();      /* вместо плашки «ходит такой-то» показываем карточку события */
      evCard(E.id);evSound(E.id);
    }
    if(E.off>EVP.off&&E.prev&&EV[E.prev]){
      if(E.prev==='loss'){banner('Потеря потерь: все ресурсы сгорели','#ff6b81',1600);evSound('loss');}
      else banner('Событие «'+EV[E.prev].n+'» закончилось','#9fb3c6',1600);
    }
  }
  EVP={id:G.id,n:E.n,off:E.off};
}
const render9=render;
render=function(){
  if(G)evApply();
  render9();
  if(G&&scene==='game'){try{evUI();}catch(e){}}
};
render();