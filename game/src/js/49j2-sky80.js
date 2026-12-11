/* ================= 0.80, блок 10 (ТЗ 6.8, 4.14): ТЕАТРЫ ВОЕННЫХ ДЕЙСТВИЙ — МЕСТНОСТЬ, ЦЕЛИ, БАЗЫ, ЗНАКИ НА КРЫЛЬЯХ =================
   Слово автора (6.8): «Во всех миссиях очень однотипное пространство… Ты всё время находишься в Европе, летом. Полёт в Корее должен
   совершаться в Корее… Бомбить я должен был мост, а бомбил флажок… Упрощённо и схематично, как в гонках». Снимки: «Последний бой над
   Ялу» — «патрулируйте над окопами»; «Плотина Супхун» — цель «станция в 6 км за линией фронта»; у американца — «круги, похожие на британские».
   Было: все 105 исторических операций летались над сценой «front» (летний Западный фронт 1914–1918 годов с окопами), цель бомбёжки —
   всегда «станция», свой аэродром — всегда травяное поле, знаки США — британская кокарда, у Японии — французская (своих знаков не было).
   Стало:
     • сцена «театр» (bio 'th') — местность по настоящей географии, схематично, как трассы: горы и реки Кореи, джунгли и дельта Вьетнама,
       океан с островами, пустыня, Фолкленды, Кашмир, Балканы, Альпы Италии, равнины Индии и Европы, Средиземное море с Мальтой; время
       года — по месяцу операции (снег в корейскую зиму);
     • окопы — только там, где они были (Западный и Итальянский фронты 1915–1918, неподвижный фронт Кореи 1951–1953); в тексте задания —
       «окопы», «линия фронта», «берег» или «граница» по месту;
     • цель — своего вида: мост над рекой, плотина с водохранилищем, аэродром со стоянкой, корабли, колонна, станция, завод, радар, порт;
     • свой аэродром — где он был: поле, авианосец (взлёт с палубы — катапультой, посадка — над палубой), остров;
     • знаки на крыльях — своей страны и года (пачка 8 исследований, claude/issledovanie-0.80-chatgpt-2.md, и research/0.80/sky/tech/).
   Настоящий рельеф операций по цифровой модели (задание CI «Рельеф») подменяет схему, когда появится (см. журнал claude/zhurnal-0.80-sky.md).
   Источники по каждой операции — research/0.80/sky/ops/ops.jsonl; по знакам — research/0.80/sky/tech/insignia.jsonl. */

/* ---------- стили местности театров: дома, деревья, цвет земли, сухость ---------- */
Object.assign(FW_ST,{
  kr:{h:['house_jp','house_jp'],ch:'house_jp',tr:['con','con','dec'],paddy:1,tint:[120,128,104],dry:0.22},           // Корея: сосны по сопкам, рисовые поля в долинах
  vn:{h:['house_jp','house_jp'],ch:'house_jp',tr:['jun','jun','palm'],paddy:1,tint:[92,124,80],dry:0.02},            // Вьетнам: джунгли, рис в дельте
  pac:{h:['house_jp'],ch:'house_jp',tr:['palm','palm','jun'],tint:[96,132,84],dry:0.05},                               // острова Тихого океана
  bu:{h:['house_jp'],ch:'house_jp',tr:['jun','jun','palm'],tint:[90,120,78],dry:0.05},                                 // Бирма
  ds:{h:['house_it','house_it'],ch:'house_it',tr:['palm'],tint:[196,176,132],dry:0.95,desert:1},                       // пустыня: Ирак, Кувейт, Синай, Ливия
  in:{h:['house_it','house_it'],ch:'house_it',tr:['dec','palm','oli'],tint:[150,140,104],dry:0.55},                    // равнины Пенджаба и Бенгалии
  km:{h:['house_it'],ch:'house_it',tr:['con','con'],tint:[132,128,116],dry:0.4},                                        // Кашмир
  fk:{h:['cottage'],ch:'church_uk',tr:['con'],tint:[124,122,92],dry:0.35,bare:1},                                     // Фолкленды: торфяные пустоши без леса
  ba:{h:['house_it','farm_fr'],ch:'campanile',tr:['dec','con'],tint:[118,128,100],dry:0.2},                             // Балканы
  cu:{h:['house_it','villa'],ch:'house_it',tr:['palm','dec'],tint:[112,138,90],dry:0.15},                               // Куба
  af:{h:['house_it'],ch:'house_it',tr:['jun','palm','dec'],tint:[112,132,84],dry:0.25}                                  // Конго, Чад
});
// цвета домов театров (fwTown берёт цвета по стилю; у новых стилей — свои)
Object.assign(FW_HC,{kr:{w:['#d8d0bc','#c8bca4','#b8ac94'],r:['#4a4c50','#5a5c60','#3e4044'],wl:'plaster',rl:'roof_tiles'},vn:{w:['#d6c49a','#c8b48a','#e0d0aa'],r:['#8a6a3a','#9a7a44','#6a5a3a'],wl:'plaster',rl:'roof_tiles'},
  pac:{w:['#d8c8a0','#c8b890','#c8b890'],r:['#7a6a4a','#8a7a54','#8a7a54'],wl:'wood_wall',rl:'roof_tiles'},bu:{w:['#c8b48a','#d6c49a','#d6c49a'],r:['#7a6a44','#8a7a54','#8a7a54'],wl:'wood_wall',rl:'roof_tiles'},
  ds:{w:['#e0d2b0','#d4c49e','#e8dcc0'],r:['#d8caa8','#c8b894','#c8b894'],wl:'plaster',rl:'roof_tiles'},in:{w:['#e2cfa4','#d8c094','#c8a878'],r:['#a8603a','#9a5a38','#9a5a38'],wl:'plaster',rl:'roof_tiles'},
  km:{w:['#b8a888','#a89878','#a89878'],r:['#6a5a48','#5a4c3e','#5a4c3e'],wl:'stone_wall',rl:'roof_slate'},fk:{w:['#e8e4dc','#d8d0c0','#d8d0c0'],r:['#a83a2a','#3a5a3a','#5a5c60'],wl:'wood_wall',rl:'roof_slate'},
  ba:{w:['#e6dcc4','#d8ccb0','#d8ccb0'],r:['#a8503a','#9a4a34','#9a4a34'],wl:'plaster',rl:'roof_tiles'},cu:{w:['#e8d8b8','#d8e0d0','#e0c8a8'],r:['#b0603e','#a85a3c','#a85a3c'],wl:'plaster',rl:'roof_tiles'},
  af:{w:['#c8a878','#b89868','#b89868'],r:['#8a7a54','#7a6a4a','#7a6a4a'],wl:'plaster',rl:'roof_tiles'},jp80:{w:['#d8d0bc','#c8bca4','#c8bca4'],r:['#4a4c50','#5a5c60','#5a5c60'],wl:'wood_wall',rl:'roof_tiles'}});
/* ---------- деревья театров: пальма и дерево джунглей ---------- */
{const f0=fwTreeP;fwTreeP=function(k,lod){if(k!=='palm'&&k!=='jun')return f0(k,lod);return proto('fwtree|'+k+'|'+lod,(mb,r)=>{const R5=()=>0.5,sway=lod?0.3:0;
  if(k==='palm'){const lean=(r()-0.5)*1.6;pTrunk(mb,0,0,0,lean,9,0,0.28,0.18,'#7a6648',5);for(let i=0;i<(lod?7:4);i++){const a=i/(lod?7:4)*6.2832;pBlob(mb,lean+Math.cos(a)*2.4,8.6,Math.sin(a)*2.4,2.6,0.5,1.0,['#4f7a34','#5c8a3a'][i%2],R5,0,undefined,sway);}}
  else{pTrunk(mb,0,0,0,0,7,0,0.5,0.35,'#4a3c2a',5);const n=lod?4:2;for(let i=0;i<n;i++)pBlob(mb,(r()-0.5)*5,11+r()*3,(r()-0.5)*5,5.2,3.6,5.2,['#2e5a2a','#355f2c','#29502a','#3a6630'][i%4],R5,lod?1:0,undefined,sway);}});};}

/* ---------- сцены театров. Общая раскладка вылета (как у сцены «front», 43j-dogfight.js): свой аэродром — у начала координат,
   «линия» (фронт, берег, граница) — на z = 3500 м, противник и цели — дальше по +z, ось x — вдоль линии.
   Поля: st — стиль; mtn — высота гор над основанием, ms — шаг хребтов (м); base — основание; river — река вдоль x ({z,w,name});
   sea — море ({a — направление, off — где берег}); isl — острова [{x,z,r,h}]; ocean — всё море, кроме островов; canal — канал вдоль x;
   trench — окопы на линии; snowAlt — снег выше этой высоты; dune — барханы. Числа рельефа — схема (оценка по картам), не данные. ---------- */
const TH80={
  // Северо-Западная Корея: сопки и хребты, долины с рисом, река Ялу — граница с Китаем; Жёлтое море — на западе (en: MiG Alley, Yalu River)
  korea:{st:'kr',mtn:780,ms:5200,base:60,river:{z:6200,w:420,name:'Ялу'},sea:{a:Math.PI,off:9200},forest:0.32,
    about:'Северо-Западная Корея: сопки до тысячи метров, долины с рисовыми полями; река Ялу — граница с Китаем, за ней — аэродромы МиГов'},
  // Северный Вьетнам: известняковые холмы в джунглях, дельта Красной реки, Тонкинский залив на востоке (en: Thanh Hóa Bridge, Operation Rolling Thunder)
  vietnam:{st:'vn',mtn:520,ms:3400,base:20,river:{z:8600,w:260,name:'Ма'},sea:{a:0,off:9800},forest:0.62,jungle:1,
    about:'Северный Вьетнам: холмы в джунглях, рисовые поля дельты, Тонкинский залив на востоке; над целями — зенитки и ракеты'},
  // Океан: атоллы и вулканические острова, свои — на авианосце (en: Battle of Midway, Attack on Pearl Harbor)
  pacific:{st:'pac',ocean:1,isl:[{x:-3200,z:9600,r:2600,h:320},{x:4200,z:12600,r:1400,h:90},{x:-9000,z:4000,r:900,h:60}],forest:0.4,
    about:'Тихий океан: острова и атоллы, флот противника — за горизонтом; свои взлетают с авианосца'},
  // Фолкленды: торфяные пустоши, холмы до семисот метров, свои — на авианосцах к востоку (en: Falklands War)
  falklands:{st:'fk',ocean:1,isl:[{x:-1500,z:10200,r:5200,h:420},{x:6800,z:12500,r:2800,h:260}],forest:0,
    about:'Фолклендские острова: голые холмы и пустоши, холодное море; свои — с авианосцев «Гермес» и «Инвинсибл»'},
  // Пустыня Ирака и Кувейта, Синай, Ливия: ровный песок, барханы, редкие оазисы (en: Gulf War)
  desert:{st:'ds',mtn:90,ms:7000,base:40,dune:1,forest:0,
    about:'Пустыня: ровный песок и барханы, дороги и трубопроводы видны издалека'},
  // Синай и Суэцкий канал (en: Suez Crisis)
  suez:{st:'ds',mtn:60,ms:6000,base:10,dune:1,canal:{z:3500,w:180,name:'Суэцкий канал'},sea:{a:Math.PI/2,off:12500},forest:0,
    about:'Суэцкий канал и пустыня Синая; к северу — Средиземное море'},
  // Кашмир и Каргил: хребты Гималаев, снег на вершинах (en: Kargil War)
  kashmir:{st:'km',mtn:3000,ms:6400,base:1600,river:{z:2600,w:120,name:'Инд'},snowAlt:4300,forest:0.12,
    about:'Кашмир: хребты выше пяти тысяч метров, снег на вершинах, разреженный воздух'},
  // Пенджаб и Бенгалия: равнины, реки, деревни (en: Indo-Pakistani war of 1965, 1971)
  india:{st:'in',mtn:30,ms:6000,base:200,river:{z:7200,w:300,name:'Рави'},forest:0.08,
    about:'Равнины Пенджаба и Бенгалии: поля, реки и каналы, деревни'},
  // Балканы: горы в лесу (en: Operation Deliberate Force, NATO bombing of Yugoslavia)
  balkans:{st:'ba',mtn:1200,ms:4800,base:300,river:{z:8800,w:220,name:'Дрина'},forest:0.5,
    about:'Балканы: лесистые горы, долины рек, города в котловинах'},
  // Итальянский фронт 1915–1918: Альпы и Изонцо, позиционная война (en: Italian front (World War I))
  italy1:{st:'it',mtn:1400,ms:5000,base:200,river:{z:4300,w:120,name:'Изонцо'},trench:1,forest:0.3,
    about:'Итальянский фронт: Альпы и долина Изонцо, окопы на склонах'},
  // Средиземное море: Мальта и Сицилия (en: Siege of Malta, Operation Pedestal)
  med:{st:'it',ocean:1,isl:[{x:600,z:9800,r:2100,h:240},{x:-7000,z:15000,r:5200,h:900}],forest:0.08,
    about:'Средиземное море: Мальта и Сицилия, конвои между ними'},
  // Северная Африка: пустыня у моря (en: Western Desert campaign)
  nafrica:{st:'ds',mtn:70,ms:6000,base:20,dune:1,sea:{a:0,off:8000},forest:0,
    about:'Северная Африка: пустыня вдоль моря, одна прибрежная дорога'},
  // Бирма: джунгли и реки (en: Burma campaign)
  burma:{st:'bu',mtn:600,ms:3800,base:80,river:{z:7600,w:380,name:'Иравади'},forest:0.7,jungle:1,
    about:'Бирма: джунгли на холмах, широкие реки'},
  // Конго и Чад: саванна и лес; Чад — пустыня (en: Operation Grandslam, Chadian–Libyan conflict)
  africa:{st:'af',mtn:200,ms:5000,base:400,river:{z:7800,w:260,name:'Лубуди'},forest:0.4,
    about:'Центральная Африка: саванна, перелески, реки'},
  // Куба (en: Cuban Missile Crisis)
  cuba:{st:'cu',ocean:1,isl:[{x:0,z:0,r:3200,h:12},{x:-2000,z:23000,r:14500,h:420}],forest:0.3,
    about:'Куба: холмы, сахарный тростник и пальмы; к северу — Флоридский пролив'},
  // Европа 1939–1945: поля и леса без окопов, реки (en: Western Front (World War II))
  europe:{st:'de',mtn:60,ms:6000,base:80,river:{z:8200,w:160,name:'река'},forest:0.25,
    about:'Западная Европа: поля, леса, города и железные дороги; фронта с окопами нет'},
  // Восточный фронт 1941–1945 (en: Eastern Front (World War II))
  east:{st:'ru',mtn:40,ms:6000,base:120,river:{z:7400,w:300,name:'река'},forest:0.3,
    about:'Восточный фронт: равнины, леса и большие реки'},
  // Ла-Манш и юг Англии (en: Battle of Britain, Dunkirk evacuation)
  channel80:{st:'uk',ocean:1,isl:[{x:0,z:-21000,r:26000,h:120},{x:0,z:38000,r:23000,h:110}],forest:0.18,
    about:'Ла-Манш: свой берег — юг Англии, за проливом — Франция'}};
for(const k in TH80){const T=TH80[k];FW_SC['th_'+k]=Object.assign({bio:'th',hill:T.mtn||20,towns:[],forest:T.forest||0.2},T,{th:k});}

/* ---------- рельеф театра ---------- */
function fwThRiverZ(S,x){const R=S.river;return R.z+R.A*Math.sin(x/R.L+S.seed%7)+R.A*0.4*Math.sin(x/(R.L*0.37)+1.3);}
function fwHth(S,x,z){const T=S,b=T.base||0,ms=T.ms||5000;let h;
  if(T.ocean){h=-30;for(const I of T.isl||[]){const d=Math.hypot(x-I.x,z-I.z)/I.r+(fbm2(x/900,z/900,S.seed+3,3)-0.5)*0.55;if(d<1){const k=1-d;h=Math.max(h,1.5+I.h*Math.pow(k,1.6)*(0.75+0.5*fbm2(x/600,z/600,S.seed+9,3)));}else h=Math.max(h,-2-(d-1)*30);}
    return h;}
  const r1=1-Math.abs(fbm2(x/ms,z/ms,S.seed+11,5)*2-1),r2=fbm2(x/(ms*0.35),z/(ms*0.35),S.seed+13,3);
  h=b+(T.mtn||20)*(Math.pow(r1,1.7)*0.85+r2*0.25);
  if(T.dune){const d=Math.sin((x*0.8+z*0.6)/260+fbm2(x/1500,z/1500,S.seed+17,2)*6)*0.5+0.5;h+=d*d*12+(fbm2(x/300,z/300,S.seed+19,2)-0.5)*6;}
  // долина реки: прогиб к воде на ширину трёх-четырёх рек, вода — ниже нуля
  if(T.river){const zr=fwThRiverZ(S,x),d=Math.abs(z-zr),W=T.river.w;const vb=sstep(W*0.5,W*0.5+Math.max(1800,T.mtn*1.6),d);h=fwL(Math.min(h,b+4),h,vb);if(d<W*0.5)h=-3;else if(d<W*0.5+120)h=Math.min(h,fwL(1.2,h,sstep(W*0.5,W*0.5+120,d)));}
  if(T.canal){const d=Math.abs(z-T.canal.z);if(d<T.canal.w*0.5)h=-4;else if(d<T.canal.w*0.5+40)h=Math.min(h,b+2);}
  if(T.sea){const c=Math.cos(T.sea.a),s=Math.sin(T.sea.a),w=(fbm2(x/2400,z/2400,S.seed+21,3)-0.5)*1400,sd=x*c+z*s-T.sea.off+w;if(sd>0)h=-2-Math.min(40,sd*0.025);else h=fwL(1.4,h,sstep(0,-900,sd));}
  if(T.trench){const fz=3500,d=Math.abs(z-fz);if(d<1300){const k=1-sstep(700,1300,d);h+=(fbm2(x/40,z/40,S.seed+51,2)-0.5)*3.5*k;}}
  return h;}
// цвет земли театра (поверх общего): снег, песок, джунгли, рис, торф; k — доля снега
function fwThTint(S,x,z,h,t,o){const T=S,st=S.st;
  if(st.desert){const n=fbm2(x/700,z/700,S.seed+23,3);t=t.map((c,i)=>fwL(c,[206,186,140][i],0.6+n*0.3));o.F*=0.1;o.alt=Math.max(o.alt,0.6);}
  if(T.jungle){o.F=Math.max(o.F,h>6?0.55+0.4*sstep(30,200,h-T.base):0);}
  if(st.bare){o.F=0;t=t.map((c,i)=>fwL(c,[128,118,92][i],0.4));}
  const sn=S.snow||0,hi=T.snowAlt?sstep(T.snowAlt-300,T.snowAlt+300,h):0,k=Math.max(sn*(h>2?0.9:0),hi);
  if(k>0){t=t.map((c,i)=>fwL(c,[236,238,240][i],k*(1-o.dirt*0.6)));o.alt*=1-k;o.snow=k;}
  return t;}
// зима театра: месяц операции (0 — январь); Корея, Кашмир, Балканы, Восток — снег в декабре — феврале
function fwThSnow(S){const m=S.month,w=(m===11||m<=1)?1:(m===2||m===10)?0.45:0;return ['korea','kashmir','balkans','east','east1','italy1','arctic','afghan'].includes(S.th)?w:0;}

/* ---------- цели и свои базы театра ---------- */
// мост над рекой: пролёты на опорах; плотина: бетонная стенка и водохранилище; аэродром противника: полоса и самолёты на стоянке;
// колонна: грузовики на дороге; завод; радар; порт; свой авианосец (палуба — место взлёта и посадки)
function fwTarget80(mb,o,S,hot){const gy=o.sea?0:Math.max(0,fwHgt(S,o.x,o.z)),a=o.a||0,c=Math.cos(a),sn=Math.sin(a);
  const P=(u,v,w)=>[o.x+u*c+w*sn,v,o.z-u*sn+w*c];
  if(o.k==='bridge'){const L=o.len||520,W=o.w||10,y=Math.max(14,gy+12),n=Math.max(3,Math.round(L/90));
    pBox(mb,o.x,y,o.z,L/2,1.6,W/2,'#6e6a64',MID.metal,a);
    for(let i=0;i<=n;i++){const u=-L/2+i*L/n,b=P(u,0,0);pBox(mb,b[0],-6,b[2],3.5,y+6,W*0.45,'#8a847a',MID.stone,a);
      if(i<n){const m=P(u+L/n/2,0,0);for(const sd of [-1,1]){const q=P(u+L/n/2,0,sd*W*0.5);mb.rod([P(u,y+1.6,sd*W*0.5)[0],y+1.6,P(u,y+1.6,sd*W*0.5)[2]],[q[0],y+9,q[2]],0.35,hex2rgb('#4a4844'),MID.metal);mb.rod([q[0],y+9,q[2]],[P(u+L/n,y,sd*W*0.5)[0],y+1.6,P(u+L/n,y,sd*W*0.5)[2]],0.35,hex2rgb('#4a4844'),MID.metal);}}}
    hot.push(o);FW.col.push({x:o.x,z:o.z,r:L*0.5,y0:y-1,y1:y+10,why:'врезался в мост'});return true;}
  if(o.k==='dam'){const L=o.len||900,y=gy+60;pBox(mb,o.x,Math.max(-4,gy-8),o.z,L/2,y-gy+12,9,'#9a968c',MID.metal,a);
    for(let i=0;i<6;i++){const b=P(-L*0.3+i*L*0.12,0,-11);pBox(mb,b[0],gy-4,b[2],6,y-gy+8,2,'#7c7870',MID.metal,a);}
    const h0=P(L*0.42,0,-24);pBox(mb,h0[0],gy-2,h0[2],30,14,10,'#8c8a80',MID.metal,a);hot.push(o);FW.col.push({x:o.x,z:o.z,r:L*0.5,y0:gy-10,y1:y+4,why:'врезался в плотину'});return true;}
  if(o.k==='airbase'){const L=1600;pBox(mb,o.x,gy+0.05,o.z,25,0.08,L/2,'#5a5a56',MID.metal,a);
    for(let i=0;i<8;i++){const b=P(-90-(i%4)*22,0,-300+Math.floor(i/4)*160);pBox(mb,b[0],gy,b[2],5,1.6,6,'#5c6658',MID.paint,a);pBox(mb,b[0],gy+0.8,b[2],7,0.25,1.6,'#5c6658',MID.paint,a);}
    for(let i=0;i<3;i++){const b=P(-150,0,-180+i*140);fwHouse(mb,b[0],gy,b[2],a,40,24,9,4,'#8a8478','#5c6068',txLay('brick_wall',1),txLay('roof_slate',1),1);}
    hot.push(o);return true;}
  if(o.k==='column'){for(let i=0;i<14;i++){const b=P(0,0,-i*22);const g2=Math.max(0,fwHgt(S,b[0],b[2]));pBox(mb,b[0],g2,b[2],1.3,2.6,3.6,i%4===0?'#4a4e3a':'#5a5e44',MID.paint,a);}
    hot.push(o);return true;}
  if(o.k==='factory'||o.k==='port'){const rnd=mulberry32(hashStr('f'+o.x));for(let i=0;i<7;i++){const x=o.x+(rnd()-0.5)*220,z=o.z+(rnd()-0.5)*140;fwHouse(mb,x,gy,z,a,40+rnd()*40,24+rnd()*20,10+rnd()*8,2,'#8c8276','#5a5e64',txLay('brick_wall',1),txLay('roof_slate',1),1);}
    for(let i=0;i<3;i++)pCyl(mb,[o.x-60+i*40,gy,o.z+50],[o.x-60+i*40,gy+38,o.z+50],2.2,1.6,'#6a5a50',8,MID.metal);
    if(o.k==='port')for(let i=0;i<3;i++){const b=P(160,0,-90+i*90);pBox(mb,b[0],0,b[2],40,2,8,'#5a5e62',MID.paint,a);}
    hot.push(o);return true;}
  if(o.k==='radar'){pCyl(mb,[o.x,gy,o.z],[o.x,gy+8,o.z],1.2,1,'#6a6c66',6,MID.metal);pBox(mb,o.x,gy+8,o.z,7,4,0.4,'#8a8c86',MID.metal,a);
    for(let i=0;i<3;i++){const b=P(30+i*14,0,10);pBox(mb,b[0],gy,b[2],3,2.4,5,'#4e5442',MID.paint,a);}hot.push(o);return true;}
  if(o.k==='carrier'){const L=o.len||250,W=o.w||32,P2=(u,v,w)=>[o.x+w*Math.cos(a)+u*Math.sin(a),v,o.z+u*Math.cos(a)-w*Math.sin(a)];
    mb.poly([P2(L/2,0.3,0),P2(L*0.32,0.3,W*0.36),P2(-L/2,0.3,W*0.3),P2(-L/2,0.3,-W*0.3),P2(L*0.32,0.3,-W*0.36)],[0,1,0],hex2rgb('#4a4c50'),MID.paint);
    pBox(mb,o.x,0.3,o.z,W/2,o.deck||16,L/2*0.98,'#5a5c60',MID.paint,a);pBox(mb,o.x,(o.deck||16)+0.3,o.z,W/2,0.25,L/2,'#3e4044',MID.metal,a);
    for(let i=-4;i<=4;i++){const b=P2(i*L/10,0,0);pBox(mb,b[0],(o.deck||16)+0.58,b[2],0.4,0.05,4,'#e8e4d6',MID.paint,a);}
    const isl=P2(L*0.05,0,W*0.4);pBox(mb,isl[0],(o.deck||16)+0.3,isl[2],2.6,12,9,'#5e6064',MID.paint,a);pCyl(mb,[isl[0],(o.deck||16)+12,isl[2]],[isl[0],(o.deck||16)+20,isl[2]],0.3,0.2,'#3a3a3a',5,MID.metal);
    FW.col.push({x:isl[0],z:isl[2],r:9,y0:0,y1:(o.deck||16)+20,why:'врезался в надстройку авианосца'});return true;}
  if(o.k==='fleet'){hot.push(o);return true;}
  if(o.k==='bunker'){const rnd=mulberry32(hashStr('b'+Math.round(o.x)));for(let i=0;i<9;i++){const x=o.x+(rnd()-0.5)*260,z=o.z+(rnd()-0.5)*160,g2=Math.max(0,fwHgt(S,x,z));
      for(let k=0;k<8;k++){const a=k/8*6.2832;pBox(mb,x+Math.cos(a)*4,g2,z+Math.sin(a)*4,1.3,0.9,0.6,'#8a7a5a',MID.cloth,a);}pBox(mb,x,g2,z,2.2,1.4,2.2,'#5a5440',MID.matte);}
    for(let k=0;k<3;k++){const z=o.z-60+k*60;pBox(mb,o.x,Math.max(0,fwHgt(S,o.x,z))+0.05,z,130,0.1,1.2,'#5a4a36',MID.matte);}hot.push(o);return true;}
  return false;}
// fwMission (49j-air3d.js) рисует пилоны, аэростаты, станции и корабли; новые цели — здесь, одной сеткой с ними
{const f0=fwMission;fwMission=function(objs,S){const mine=objs.filter(o=>TGT80.includes(o.k)),rest=objs.filter(o=>!TGT80.includes(o.k));
  // флот — корабли общей сеткой с прочими (рисует fwMission), цель — точка флота
  mine.filter(o=>o.k==='fleet').forEach(o=>{const a=o.a||0;for(let i=0;i<(o.n||4);i++){const u=(i-1.5)*260,w=(i%2)*180;rest.push({k:'ship',x:o.x+u*Math.cos(a)+w*Math.sin(a),z:o.z-u*Math.sin(a)+w*Math.cos(a),a:a+0.15*(i%3),len:110+(i%2)*60,smoke:1,sea:1});}});
  let g=rest.length?f0(rest,S):null;const hot0=FW.hot||[];if(!mine.length)return g;const mb=new MB(),hot=[];mine.forEach(o=>fwTarget80(mb,o,S,hot));FW.hot=hot0.concat(hot);
  const g2=g3Mesh(mb);if(!g2)return g;if(!g)return {m:g2,c:[0,0,0],r:1e6,all:1};FW.objs.push({m:g2,c:[0,0,0],r:1e6,all:1});return g;};}
const TGT80=['bridge','dam','airbase','column','factory','port','radar','carrier','fleet','bunker'];

/* ---------- знаки на крыльях: страна и год ----------
   Пачка 8 исследований (claude/issledovanie-0.80-chatgpt-2.md, 11 декабря 2026), остальное — research/0.80/sky/tech/insignia.jsonl:
   США — круг со звездой и красным центром до 15 мая 1942 года; без центра — до 28 июня 1943-го; с белыми полосами и красной каймой — до
   14 сентября 1943-го; с синей каймой — до 14 января 1947-го; с 1947 года — красная полоса внутри белых (Корея — этот знак).
   Британия — тип A 1915–1942 (1 : 3 : 5), C с узким белым кольцом июль 1942 — 1947, D с 1947 года. СССР — красная звезда, с августа
   1943 года — с белой и тонкой красной каймой. Япония — хиномару (красный круг), на тёмной окраске — с белой каймой. */
Object.assign(AIR_MARK,{
  us19:{k80:'us',c:'#c8102e',rud:['#1f3e8c','#ffffff','#c8102e']},us42:{k80:'us',rud:null},us43r:{k80:'us',bar:'#c8102e',rud:null},us43:{k80:'us',bar:'#1f3e8c',rud:null},
  us47:{k80:'us',bar:'#1f3e8c',stripe:'#c8102e',rud:null},
  uk42:{ring:['#1f3e8c','#ffffff','#c8102e'],rr:[1,0.62,0.5],rud:['#1f3e8c','#ffffff','#c8102e']},uk47:{ring:['#1f3e8c','#ffffff','#c8102e'],rr:[1,0.67,0.33],rud:['#1f3e8c','#ffffff','#c8102e']},
  su43:{k80:'star',star:'#c8102e',edge:['#ffffff','#c8102e'],rud:null},
  jp:{ring:['#ffffff','#bc002d'],rr:[1,0.84],rud:null}});
// остальные страны — research/0.80/sky/tech/insignia.jsonl и insignia-2.jsonl (адрес у каждой строки); порядок колец Индии с 1950 года
// и Пакистана источник не подтверждает — на проверку автору
Object.assign(AIR_MARK,{
  it26:{k80:'fasces',rud:['#009246','#ffffff','#ce2b37']},it15:{ring:['#009246','#ffffff','#ce2b37'],rud:['#009246','#ffffff','#ce2b37']},
  se:{k80:'crowns',bg:'#ffffff',cr:'#111111',rud:null},se37:{k80:'crowns',bg:'#006aa7',cr:'#ffd700',rud:null},se40:{k80:'crowns',bg:'#006aa7',cr:'#ffd700',edge:'#ffd700',rud:null},
  cz:{k80:'sect',c:['#11457e','#ffffff','#d7141a'],rud:null},in:{ring:['#00247d','#ffffff','#ce1124'],rud:null},in43:{ring:['#00247d','#8fb4d8'],rr:[1,0.45],rud:null},in50:{ring:['#ff9933','#ffffff','#138808'],rud:null},
  cn:{ring:['#1f3e8c','#ffffff'],rr:[1,0.5],rud:null},cn49:{k80:'star',star:'#ed1c24',edge:['#ffd700','#ed1c24'],bars:'#ed1c24',rud:null},
  kp:{k80:'ringstar',ring:['#ed1c27','#ffffff','#024fa2','#ffffff'],rr:[1,0.9,0.8,0.7],star:'#ed1c27',rud:null},
  il:{k80:'david',rud:null},eg:{ring:['#ce1126','#ffffff','#000000'],rud:null},sy:{ring:['#ce1126','#ffffff','#000000'],rud:null},
  iq:{k80:'tri',c:['#000000','#007a3d','#ffffff','#ce1126'],rud:null},yu:{k80:'star',star:'#ed1c24',edge:['#ffd700','#ed1c24'],rud:null},yu92:{ring:['#c6363c','#ffffff','#0c4076'],rud:null}});
const AIR_MARK_Y={us:[[1919,'us19'],[1942.37,'us42'],[1943.49,'us43r'],[1943.7,'us43'],[1947.04,'us47']],uk:[[1942.5,'uk42'],[1947,'uk47']],su:[[1943.6,'su43']],
  it:[[1915,'it15'],[1919,'it'],[1926,'it26'],[1943.7,'it']],se:[[1937.4,'se37'],[1940.45,'se40']],in:[[1943,'in43'],[1950,'in50']],cn:[[1949.75,'cn49']],yu:[[1992,'yu92']]};
{const f0=airMarkKey;airMarkKey=function(c,t){let k=f0(c,t);const L=AIR_MARK_Y[k];if(L&&t!=null){for(const x of L)if(t>=x[0])k=x[1];}return k;};}
// 3D: звезда США (синий круг, белая звезда, красный центр до 1942 года, полосы с каймой с 1943-го) и звезда с каймой (СССР с 1943 года)
function airMark3d80(mb,mk,Q,r,n){const P=(pts,c,off)=>mb.poly(pts.map(p=>Q(p[0],p[1],off)),n,hex2rgb(c),MID.paint);
  const circ=(R,c,off)=>{const L=[];for(let k=0;k<20;k++){const a=k/20*6.2832;L.push([Math.cos(a)*R,Math.sin(a)*R]);}P(L,c,off);};
  const star=(R,c,off)=>{const pts=[];for(let k=0;k<10;k++){const a=k/10*6.2832-Math.PI/2,rr=k%2?R*0.382:R;pts.push([Math.cos(a)*rr,Math.sin(a)*rr]);}for(let k=0;k<10;k+=2)P([[0,0],pts[(k+9)%10],pts[k],pts[k+1]],c,off);};
  if(mk.k80==='us'){if(mk.bar){const bw=r*1.0,bh=r*0.5,e=r*0.12;P([[-r*0.7-bw-e,-bh/2-e],[r*0.7+bw+e,-bh/2-e],[r*0.7+bw+e,bh/2+e],[-r*0.7-bw-e,bh/2+e]],mk.bar,0.002);circ(r+e,mk.bar,0.002);
      P([[-r*0.7-bw,-bh/2],[r*0.7+bw,-bh/2],[r*0.7+bw,bh/2],[-r*0.7-bw,bh/2]],'#ffffff',0.004);if(mk.stripe)P([[-r*0.7-bw,-bh*0.17],[r*0.7+bw,-bh*0.17],[r*0.7+bw,bh*0.17],[-r*0.7-bw,bh*0.17]],mk.stripe,0.005);}
    circ(r,'#1f3e8c',0.006);star(r*0.98,'#ffffff',0.008);if(mk.c)circ(r*0.36,mk.c,0.01);return true;}
  if(mk.k80==='star'){if(mk.bars){P([[-r*1.9,-r*0.22],[r*1.9,-r*0.22],[r*1.9,r*0.22],[-r*1.9,r*0.22]],mk.bars,0.002);}if(mk.edge){star(r*1.18,mk.edge[1],0.003);star(r*1.1,mk.edge[0],0.005);}star(r,mk.star,0.007);return true;}
  if(mk.k80==='ringstar'){mk.ring.forEach((c,i)=>circ(r*mk.rr[i],c,0.002*(i+1)));star(r*0.62,mk.star,0.012);return true;}
  if(mk.k80==='david'){circ(r,'#ffffff',0.002);const tri=(a0,c,o)=>{const L=[];for(let k=0;k<3;k++){const a=a0+k*2.0944;L.push([Math.cos(a)*r*0.8,Math.sin(a)*r*0.8]);}P(L,c,o);};tri(-Math.PI/2,'#0038b8',0.004);tri(Math.PI/2,'#0038b8',0.005);circ(r*0.3,'#ffffff',0.006);return true;}
  if(mk.k80==='crowns'){if(mk.edge)circ(r*1.1,mk.edge,0.001);circ(r,mk.bg,0.002);for(const [dx,dy] of [[-0.4,0.3],[0.4,0.3],[0,-0.38]])P([[dx*r-0.22*r,dy*r-0.14*r],[dx*r+0.22*r,dy*r-0.14*r],[dx*r+0.22*r,dy*r+0.16*r],[dx*r,dy*r+0.04*r],[dx*r-0.22*r,dy*r+0.16*r]],mk.cr,0.004);return true;}
  if(mk.k80==='sect'){for(let k=0;k<3;k++){const L=[[0,0]];for(let j=0;j<=8;j++){const a=-Math.PI/2+k*2.0944+j/8*2.0944;L.push([Math.cos(a)*r,Math.sin(a)*r]);}P(L,mk.c[k],0.003);}return true;}
  if(mk.k80==='tri'){const T=(R,c,o)=>P([[0,R],[R*0.87,-R*0.5],[-R*0.87,-R*0.5]],c,o);T(r*1.1,mk.c[0],0.002);T(r,mk.c[1],0.003);T(r*0.5,mk.c[2],0.004);P([[0,r*0.2],[r*0.14,0],[0,-r*0.2],[-r*0.14,0]],mk.c[3],0.005);return true;}
  if(mk.k80==='fasces'){circ(r,'#111111',0.002);circ(r*0.88,'#87ceeb',0.003);P([[-r*0.1,-r*0.6],[r*0.1,-r*0.6],[r*0.1,r*0.6],[-r*0.1,r*0.6]],'#6a5a3a',0.004);P([[r*0.1,r*0.35],[r*0.32,r*0.5],[r*0.1,r*0.6]],'#9a9a9a',0.005);return true;}
  return false;}
// рисунок (SVG): те же знаки
function airMarkSvg80(mk,x,y,r){const st=(R,c)=>`<path d="${starPath(x,y,R)}" fill="${c}"/>`,C=(R,c)=>`<circle cx="${x}" cy="${y}" r="${R}" fill="${c}"/>`;
  if(mk.k80==='us'){let s='';if(mk.bar){const bw=r,bh=r*0.5,e=r*0.12;s+=`<rect x="${x-r*0.7-bw-e}" y="${y-bh/2-e}" width="${2*(r*0.7+bw+e)}" height="${bh+2*e}" fill="${mk.bar}"/>`+C(r+e,mk.bar)+`<rect x="${x-r*0.7-bw}" y="${y-bh/2}" width="${2*(r*0.7+bw)}" height="${bh}" fill="#fff"/>`;if(mk.stripe)s+=`<rect x="${x-r*0.7-bw}" y="${y-bh*0.17}" width="${2*(r*0.7+bw)}" height="${bh*0.34}" fill="${mk.stripe}"/>`;}
    return s+C(r,'#1f3e8c')+st(r*0.95,'#fff')+(mk.c?C(r*0.36,mk.c):'');}
  if(mk.k80==='star')return (mk.bars?`<rect x="${x-r*1.9}" y="${y-r*0.22}" width="${r*3.8}" height="${r*0.44}" fill="${mk.bars}"/>`:'')+(mk.edge?st(r*1.18,mk.edge[1])+st(r*1.1,mk.edge[0]):'')+st(r,mk.star);
  if(mk.k80==='ringstar')return mk.ring.map((c,i)=>C(r*mk.rr[i],c)).join('')+st(r*0.62,mk.star);
  if(mk.k80==='david')return C(r,'#fff')+`<path d="M${x} ${y-r*0.8} L${x+r*0.69} ${y+r*0.4} L${x-r*0.69} ${y+r*0.4}Z M${x} ${y+r*0.8} L${x+r*0.69} ${y-r*0.4} L${x-r*0.69} ${y-r*0.4}Z" fill="none" stroke="#0038b8" stroke-width="${r*0.14}"/>`;
  if(mk.k80==='crowns')return (mk.edge?C(r*1.1,mk.edge):'')+C(r,mk.bg)+[[-0.4,-0.3],[0.4,-0.3],[0,0.38]].map(([dx,dy])=>`<circle cx="${x+dx*r}" cy="${y+dy*r}" r="${r*0.18}" fill="${mk.cr}"/>`).join('');
  if(mk.k80==='sect')return mk.c.map((c,k)=>{const a0=-Math.PI/2+k*2.0944,a1=a0+2.0944;return `<path d="M${x} ${y} L${x+Math.cos(a0)*r} ${y+Math.sin(a0)*r} A${r} ${r} 0 0 1 ${x+Math.cos(a1)*r} ${y+Math.sin(a1)*r}Z" fill="${c}"/>`;}).join('');
  if(mk.k80==='tri')return `<path d="M${x} ${y-r*1.1} L${x+r*0.95} ${y+r*0.55} L${x-r*0.95} ${y+r*0.55}Z" fill="${mk.c[0]}"/><path d="M${x} ${y-r} L${x+r*0.87} ${y+r*0.5} L${x-r*0.87} ${y+r*0.5}Z" fill="${mk.c[1]}"/><path d="M${x} ${y-r*0.5} L${x+r*0.43} ${y+r*0.25} L${x-r*0.43} ${y+r*0.25}Z" fill="${mk.c[2]}"/>`;
  if(mk.k80==='fasces')return C(r,'#111')+C(r*0.88,'#87ceeb')+`<rect x="${x-r*0.1}" y="${y-r*0.6}" width="${r*0.2}" height="${r*1.2}" fill="#6a5a3a"/>`;
  return '';}
/* ---------- стройка удлинения своей полосы (ТЗ 8.13): насыпь, бетон кусками, катки и самосвалы, вешки ---------- */
function fwRwBuild80(mb,f,gy,RL,E,W){const z0=f.z+RL/2,ry=gy+0.06;pBox(mb,f.x,ry,z0+E/2,W/2+6,0.04,E/2,'#8a7454',MID.matte);
  const done=E*0.35;pBox(mb,f.x,ry+0.02,z0+done/2,W/2,0.04,done/2,'#a8a6a0',MID.matte);
  for(let k=0;k<5;k++){const z=z0+done+20+k*E*0.12,x=f.x+(k%2?-1:1)*W*0.25;pBox(mb,x,gy,z,1.4,2.2,3.2,['#d8b030','#c89a28'][k%2],MID.paint);pBox(mb,x,gy+2.2,z-1.4,1.3,1.4,1.1,'#3a3a3a',MID.glass);}
  for(let k=0;k<Math.min(40,E/25);k++){const z=z0+k*25;for(const sd of [-1,1])pCyl(mb,[f.x+sd*(W/2+8),gy,z],[f.x+sd*(W/2+8),gy+1.2,z],0.08,0.06,k%2?'#e8e4dc':'#d8382a',5,MID.paint);}}

/* ---------- своё авиапроизводство — видно и растёт (ТЗ 8.13, часть 2) ----------
   Было (fwOwnBase, с 0.61): ангары, цеха, корпуса завода с трубой, вышка, баки, радиомачта, локатор, аэровокзал, ветка; облик — до середины
   сороковых. Здесь — то, чего не было: здание КБ (по числу мест в бюро), испытательный стенд моторов, аэродинамическая труба (с металлическими
   и реактивными машинами), склад готовых машин, поточная линия; с 1955 года — сталь и стекло: большие ангары со сплошным остеклением; своя
   авиакомпания (вкладка «Финансы») — свой аэровокзал с её именем и её самолёты в её раскраске на стоянке. Размеры и пороги — оценка игры. */
function fwOwnBase80(mb,f,S,o,hx,gy,U){const y=S.y,s=typeof G!=='undefined'?G:null,A=s&&s.air;if(!A)return;const L=k=>txLay(k,1),col=(x,z,r,h,why)=>FW.col.push({x,z,r,y0:gy-6,y1:gy+h,why});
  const modern=y>=1955,wallC=modern?'#c9ccd0':y>=1930?'#b8a894':'#a8785a',roofC=modern?'#8a8e94':'#5a5c60',wl=modern?0:L(y>=1930?'stone_wall':'brick_wall'),rl=modern?0:L('roof_slate');
  const glass=(x,z,w,d,h)=>pBox(mb,x,gy+h*0.25,z,w/2+0.06,h*0.5,d/2+0.06,'#5f7f96',MID.glass);
  let slots=1;try{slots=airDevSlots(s);}catch(_){errQuiet(_);}const tech=A.tech||{},tk=Object.keys(tech);
  // здание КБ: этажей — по местам в бюро
  {const x=hx-250,z=f.z-60,h=4+slots*3.6;fwHouse(mb,x,gy,z,0,30,48,h,modern?0:3,wallC,roofC,wl,rl,modern);if(modern)glass(x,z,30,48,h);
    try{fwAdSign(mb,x+15.2,z,gy+h-4,Math.PI/2,['КОНСТРУКТОРСКОЕ БЮРО',slots+' '+(slots>1?'бригады':'бригада'),'#22324e','#f1e6c8'],10,2.4);}catch(_){errQuiet(_);}col(x,z,26,h+2,'врезался в здание КБ');}
  // испытательный стенд моторов: бетонный бокс с шахтой выхлопа (с тридцатых или у завода с моторами своей разработки)
  if(y>=1925&&(U.cap>=10||tk.length>=4)){const x=hx-250,z=f.z+40;pBox(mb,x,gy,z,9,6,7,'#9a9890',MID.stone);pCyl(mb,[x-6,gy+6,z],[x-6,gy+16,z],1.6,1.4,'#7a7870',10,MID.stone);col(x,z,10,16,'врезался в испытательный стенд');}
  // аэродинамическая труба: длинный корпус-трубка с раструбом (с цельнометаллическими машинами)
  if(tech.allmet||tech.metal||tech.jet||tech.swept||y>=1946&&U.cap>=20){const x=hx-320,z=f.z,R=modern?7:5;pCyl(mb,[x,gy+R,z-55],[x,gy+R,z+35],R,R,modern?'#b4b8bc':'#a69a86',16,MID.metal,true);pCyl(mb,[x,gy+R,z+35],[x,gy+R,z+52],R,R*1.6,modern?'#b4b8bc':'#a69a86',16,MID.metal,true);
    pBox(mb,x,gy,z-10,R+1,1.2,40,'#8a8880',MID.stone);col(x,z,R*1.8,R*2+2,'врезался в аэродинамическую трубу');}
  // склад готовых машин: длинный навес, перед ним — сделанные машины
  if((A.made||0)>=20){const x=hx-250,z=f.z+150,w=modern?60:44;fwHouse(mb,x,gy,z,0,w,26,modern?11:8,modern?0:2,wallC,roofC,wl,rl,modern);col(x,z,w/2,12,'врезался в склад');
    try{fwAdSign(mb,x+w/2+0.2,z,gy+2,Math.PI/2,['СКЛАД ГОТОВЫХ МАШИН','','#3a3a3a','#f1e6c8'],9,1.8);}catch(_){errQuiet(_);}}
  // поточная линия: длинный корпус с конвейерной крышей-«пилой»
  if((A.line||1)>=3){const x=hx-120,z=f.z-230,n=6;for(let k=0;k<n;k++){const zz=z+k*12;fwHouse(mb,x,gy,zz,0,90,12,9,3,wallC,roofC,wl,rl);}col(x,z+30,48,13,'врезался в корпус поточной линии');}
  // сталь и стекло: большие ангары реактивной эпохи — по мощности
  if(modern){const n=Math.min(3,1+Math.floor((U.cap||0)/30));for(let k=0;k<n;k++){const x=hx-40,z=f.z+f.r*0.42+k*90,w=60,d=80,h=y>=1970?22:18;pBox(mb,x,gy,z,w/2,h,d/2,'#bfc3c7',MID.metal);pBox(mb,x+w/2+0.05,gy,z,0.06,h*0.85,d/2*0.92,'#55728a',MID.glass);pBox(mb,x,gy+h,z,w/2+1,0.6,d/2+1,'#7e8288',MID.metal);col(x,z,48,h+1,'врезался в ангар');}}
  // своя авиакомпания: аэровокзал с её именем, самолёты её раскраски
  if(s.al80&&y>=1919){const x=hx+10,z=f.z-f.r*0.55,w=modern?70:34,h=modern?14:8;fwHouse(mb,x,gy,z,0,w*0.5,w,h,modern?0:3,modern?'#e4e6e8':'#e2dccb',modern?'#9a9ea4':'#6a5a50',modern?0:L('stone_wall'),modern?0:L('roof_slate'),modern);if(modern)glass(x,z,w*0.5,w,h);
    try{fwAdSign(mb,x+w*0.25+0.3,z,gy+h-3,Math.PI/2,[String(s.al80.n||'Авиалинии').toUpperCase().slice(0,26),'АЭРОВОКЗАЛ','#0f3a6a','#f4f4f0'],12,3);}catch(_){errQuiet(_);}col(x,z,w*0.6,h+2,'врезался в аэровокзал авиакомпании');
    const own=(A.models||[]).filter(m=>m.role==='pax'&&(m.status==='prod'||m.status==='sale')),ref=own.length?own:(()=>{try{return [airRefMd('pax',y)];}catch(_){return [];}})(),paint=['#f2f2f0','#d8e2ee','#f0e6d0'][hashStr(String(s.al80.n))%3];
    for(let k=0;k<Math.min(3,ref.length?3:0);k++){const md=ref[k%ref.length],xx=x+w*0.6+20,zz=z-w*0.35+k*w*0.35;FW.parked.push({md:{...md,paint,livery80:s.al80.n},x:xx,z:zz,y:gy,a:Math.PI/2,c:o.c});FW.col.push({x:xx,z:zz,r:6,y0:gy-3,y1:gy+4,why:'врезался в самолёт авиакомпании'});}}}
