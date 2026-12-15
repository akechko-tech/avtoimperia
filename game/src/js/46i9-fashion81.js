/* ================= 0.81, пункт 4.11: ОДЕЖДА ЛЮДЕЙ ПО МОДЕ СВОЕГО ГОДА (1920–2000) =================
   Отзыв автора (14 декабря, галерея «Одежда людей по годам»): 1900 и 1912 — «ОК»; 1925 — «Где новая одежда?»; 1937 — «А где отличия…»; 1950 — «Не верю»;
   1962 — «Неправда, уже не так одевались»; 1975 — «Где джинсы»; 1988 — «Ложь»; 1998 — «Неправда»; общее — «Изменения в моде не отразились вовсе».
   Было: после 1920-х мода почти не менялась (ppl60 в 46i-people60.js знал эпохи только до 1955 года): зрители 1975–1998 — в пиджаках, жилетах и шляпах,
   водитель серийного кабриолета 1937–1998 — в гоночном шлеме и очках, гонщики — очки поверх шлема, у мотоциклистов 1960–70-х шлема не было.
   Стало (по таблице задания, десять эпох; марок и надписей нет — только цвет):
     1920-е  костюм с широкими брюками, кепка и канотье; платье с заниженной талией до колена, шляпка-клош, боб, бусы; гонщик — шлем из ткани или кожи, очки, комбинезон или свитер
     1930-е  двубортный костюм, фетровая шляпа; платье до середины икры, малая шляпка; гонщик — кожаный шлем, очки, рубашка с коротким рукавом
     1940-е  костюм с широкими плечами, тренч; платье до колена с плечиками, тюрбан; гонщик — кожаный или пробковый шлем
     1950-е  костюм, поло, кардиган; молодёжь — джинсы с подворотом, белая футболка, кожанка; юбки-колокол; гонщик — шлем-«пудинг» с 1952 года, поло
     1960-е  узкий костюм без шляпы, свитер, ветровка; платье-трапеция выше колена, к концу десятилетия — мини; гонщик — открытый шлем, очки, огнеупорный комбинезон
     1970-е  джинсы-клёш, широкий воротник, водолазка, кожанка, длинные волосы, бакенбарды; макси-юбка и клёш у женщин; гонщик — закрытый шлем с визором
     1980-е  джинсы, кроссовки, яркая ветровка, свитшот, бейсболка, пиджак с плечами; леггинсы и пышные волосы; гонщик — закрытый шлем, яркий комбинезон
     1990–2000  джинсы, футболка, толстовка, бейсболка, тёмные очки, цвета команды у болельщиков; гонщик — закрытый шлем, огнеупорный комбинезон цвета команды
   Зрители — смесь: до трети людей одеты по моде прошлого десятилетия. СССР — скромнее и позже (кепки, платки, пиджаки), Япония 1950–60-х — как Запад с запозданием,
   школьники — в форме; КНР с 1949 года и Корея, Индия — свои обёртки в 98c-kci80.js (после этого файла) — их френчи, ханбок, курта и сари не тронуты.
   Серийная машина (без мq и без гоночной подготовки) — водитель одет как человек своего года; гоночная — по гоночной таблице.
   Обёртки: personLook51 (зрители), crewKit51 (водитель, гонщик, мотоциклист); новые формы — в 46c3-garments81.js; механики — 49i3-pitfashion81.js. */
const FS81={jeans:['#3f5578','#4a6088','#34507a','#5a74a0'],wash:['#7f9bbd','#8aa4c4','#6f8cb0','#9ab2d0'],ties:['#2a2226','#6a2a2a','#2a3a5a','#3a4a2a','#5a3a2a'],
  suit:['#2b2f3a','#3a3a42','#4a4a52','#5a5e66','#3a4a5a','#4a3a30','#6a6e76'],light:['#d8d0b8','#c9c0a8','#e2dcc8','#b8b4a0'],
  bright:['#d83a6a','#2a9ab0','#e8c820','#6a4aa8','#c8402a','#f1ece0','#3a4a8a','#4ab07a','#e87a2a'],muted:['#f1ece0','#2a3a6a','#3a3a42','#8a3a3a','#4a5a4a','#6a7a8a','#c8b898','#5a5e66','#d8d0c0','#7a6a8a'],earth:['#c8802a','#8a4a2a','#d8c070','#6a8a4a','#c8402a','#e8d8b0','#8a2a5a','#4a6a8a'],
  pastel:['#c9d6e0','#e8e0b0','#b9c4a8','#e6c9c9','#f1ece0','#d8d0e8','#c9c0a8'],hat:['#4a4a44','#5a5048','#3a3a42','#6a5e4e','#7a7062'],shoeD:['#1c1612','#3a2618','#2a2420'],
  hair:['#2a1f18','#3b2a1e','#5a4028','#1c1714','#6b5a48','#8a6a3a']};
// какая эпоха моды у человека: смесь с прошлым десятилетием (до трети); СССР — позже и скромнее, Япония 1950–60-х — с запозданием
function fs81Era(rnd,y,c){let ye=y;if(y>=1930&&rnd()<0.28)ye=y-8-Math.floor(rnd()*8);
  if(c==='ru'){const mod=y<1950?0:y<1975?0.2:y<1990?0.45:0.7;if(rnd()>mod)ye=Math.min(ye,y-(y<1950?0:y<1975?9:12));}
  if(c==='jp'&&y<1972)ye=Math.min(ye,y-4);return Math.max(y<1920?1906:1920,ye);}
// ---------- мужчины ----------
function fs81Man(o,rnd,ye,y,c,work){const pick=a=>a[Math.floor(rnd()*a.length)],ch=p=>rnd()<p,ru=c==='ru',uk=c==='uk'||c==='ie',nat=typeof crewNat==='function'?crewNat(c):null;
  const dark=()=>pick(FS81.suit),clr=hex=>hex;let top,coat,trousers,hat='',hatc,tie=pick(FS81.ties),shirt=pick(['#f2efe6','#e8e4d8','#dfe6ea','#e6dcc8']),shoe=pick(FS81.shoeD),legs='plain',shin,stand=0,sleeve,fl=null,lap=null,dbl=0,pads=0,wcol=0,hood=0,hair=0,sun=0,belt,stache=o.stache,beard=o.beard,trim;
  const young=ch(0.4);
  if(ye<1920){// 1906–1919: костюм с узкими брюками и стоячим воротничком, канотье и котелок, кепки у рабочих; сюртук и цилиндр уходят
    if(work){top=pick(['vest','jacket']);coat=pick(['#4a4038','#5a5048','#3a3a42','#6a5e4e','#5a6a7a']);trousers=pick(['#3a3a42','#4a4038','#5a5048']);hat='cap';hatc=pick(['#3a3026','#4a4a44','#5a4a3a','#6a5e44']);tie='';if(top==='vest')o.vestC=pick(['#3a3a42','#4a4038','#5a4a3a']);}
    else{top=ch(0.12)?'vest':'jacket';coat=pick(['#6a6458','#7a7462','#8a8272','#4a4a52','#5a5e66','#3a3a42','#6e6450','#7d6e58']);trousers=ch(0.55)?coat:pick(['#8a8272','#a89a80','#4a4a52']);lap='narrow';stand=1;
      const r=rnd();hat=r<0.34?'boater':r<0.64?'bowler':r<0.8?'cap':r<0.9?'fedora':'';hatc=hat==='boater'?'#e2cf92':hat==='bowler'?'#1e1a18':hat==='cap'?pick(['#6a5e44','#7a6a4a','#5a5a48']):pick(FS81.hat);}
    shoe=pick(FS81.shoeD);stache=ch(0.62)?pick([1,2,2,3,1]):0;beard=ch(0.07)?pick([1,2]):0;}
  else if(ye<1930){// 1920-е: костюм с широкими брюками, кепка-восьмиклинка, канотье; спорт — бриджи и гольфы
    if(work){top=pick(['vest','jacket']);coat=pick(['#4a4038','#5a5048','#3a3a42','#6a5e4e']);trousers=pick(['#3a3a42','#4a4038','#5a5048']);hat='cap';hatc=pick(['#3a3026','#4a4a44','#5a4a3a']);tie='';if(top==='vest')o.vestC=pick(['#3a3a42','#4a4038','#5a4a3a']);}
    else if(ch(0.14)){top='sweater';coat=pick(['#e8e4d8','#6a6e5a','#8a6a4a','#5a6a7a']);trousers=pick(['#8a8272','#6a6458','#a89a80']);legs='breeches';shin=pick(['#8a8272','#6a6a5a','#a89a80']);hat='cap';hatc=pick(['#6a5e44','#7a6a4a','#5a5a48']);tie='';}
    else{top=ch(0.16)?'vest':'jacket';coat=pick(['#4a4a52','#5a5e66','#6a6458','#3a3a42','#7a7462','#8a8272','#4a3a30']);trousers=ch(0.5)?coat:pick(['#c9c0a8','#8a8272','#a89a80']);fl=[0.088,0.104];
      const r=rnd();hat=r<0.38?'cap':r<0.62?'boater':r<0.8?'fedora':r<0.9?'bowler':'';hatc=hat==='cap'?pick(['#6a5e44','#7a6a4a','#5a5a48','#3a3026']):hat==='boater'?'#e2cf92':hat==='fedora'?pick(FS81.hat):'#1e1a18';
      shoe=ch(0.25)?'#e8e0cc':pick(FS81.shoeD);}
    stache=ch(0.4)?pick([1,4,1,2]):0;beard=0;}
  else if(ye<1940){// 1930-е: двубортный костюм с широкими лацканами, фетровая федора
    if(work){top=pick(['vest','jacket']);coat=pick(['#4a4038','#5a5048','#3a3a42']);trousers=pick(['#3a3a42','#4a4038','#5a5048']);hat='cap';hatc=pick(['#3a3026','#4a4a44','#5a4a3a']);tie='';if(top==='vest')o.vestC=pick(['#3a3a42','#4a4038']);}
    else if(ch(0.16)){top='sweater';coat=pick(['#6a6e5a','#8a6a4a','#5a6a7a','#c8b898']);trousers=pick(['#8a8272','#6a6458','#4a4a52']);hat=ch(0.5)?'cap':'';hatc=pick(['#6a5e44','#5a5a48']);tie='';}
    else{top='jacket';coat=pick(FS81.suit);trousers=coat;dbl=ch(0.6)?1:0;lap='wide';pads=ch(0.3)?1:0;fl=[0.078,0.086];hat=ch(0.84)?(uk&&ch(0.4)?'bowler':'fedora'):'';hatc=hat==='bowler'?'#1e1a18':pick(FS81.hat);}
    stache=ch(0.28)?pick([1,4]):0;beard=0;}
  else if(ye<1950){// 1940-е: широкие плечи, тренч, шляпа
    if(work){top=pick(['vest','jacket']);coat=pick(['#4a4038','#5a5048','#3a3a42','#6a6458']);trousers=pick(['#3a3a42','#4a4038','#5a5048']);hat='cap';hatc=pick(['#3a3026','#4a4a44']);tie='';if(top==='vest')o.vestC=pick(['#3a3a42','#4a4038']);}
    else if(ch(0.35)){top='frock';coat=pick(['#a8987a','#8a8a6a','#7a7660','#6a6458']);trousers=pick(['#3a3a42','#4a4a52']);belt='#6a5a44';hat='fedora';hatc=pick(FS81.hat);}
    else{top='jacket';coat=pick(FS81.suit);trousers=coat;pads=1;lap='wide';dbl=ch(0.4)?1:0;hat=ch(0.78)?'fedora':'';hatc=pick(FS81.hat);}
    stache=ch(0.22)?pick([1,4]):0;beard=0;}
  else if(ye<1960){// 1950-е: костюм, поло, кардиган; молодёжь — джинсы с подворотом, белая футболка, кожанка
    if(young&&!ru){const r=rnd();trousers=pick(FS81.jeans);legs='puttee';shin=trousers;shoe=ch(0.4)?'#f1ece0':'#1c1612';
      if(r<0.45){top='sweater';coat='#f1ece0';sleeve='short';hat='';}else if(r<0.8){top='leather';coat='#1c1612';tie='';hat='';shirt='#f1ece0';}else{top='sweater';coat=pick(['#8a3a2a','#2a3a6a','#4a4a52']);hat='';}
      hair=0;}
    else if(work){top=pick(['jacket','vest','sweater']);coat=pick(['#4a4038','#5a5048','#3a3a42','#6a6458','#5a6a7a']);trousers=pick(['#3a3a42','#4a4038','#5a5048']);hat=ch(0.55)?'cap':'';hatc=pick(['#3a3026','#4a4a44','#5a4a3a']);tie='';}
    else if(ch(0.34)){const r=rnd();top='sweater';coat=pick(['#8a4a3a','#5a6a7a','#6a7a5a','#c8b898','#3a4a6a','#c9d6e0','#e8e0b0']);sleeve=r<0.4?'short':undefined;trousers=pick(['#4a4a52','#6a6458','#3a4a5a','#a89a80']);hat=ch(0.3)?'straw':'';hatc='#d9c27a';tie='';}
    else{top='jacket';coat=pick(FS81.suit);trousers=coat;lap='narrow';hat=ch(0.32)?'fedora':'';hatc=pick(FS81.hat);}
    stache=ch(0.15)?1:0;beard=0;}
  else if(ye<1970){// 1960-е: узкий костюм и узкий галстук, без шляпы; свитер, поло, ветровка
    if(work){top=pick(['jacket','sweater']);coat=pick(['#4a4038','#5a6a7a','#3a3a42','#6a6458']);trousers=pick(['#3a3a42','#4a4038','#5a5048']);hat=ch(0.35)?'cap':'';hatc=pick(['#3a3026','#4a4a44']);tie='';}
    else{const r=rnd();
      if(r<0.42){top='jacket';coat=pick(['#3a3a42','#4a4a52','#2b2f3a','#5a5e66','#3a4a5a']);trousers=coat;lap='narrow';hat=ch(0.07)?'fedora':'';hatc=pick(FS81.hat);}
      else if(r<0.72){top='sweater';coat=pick(['#c8402a','#2a3a6a','#c9d6e0','#e8e0b0','#6a7a5a','#8a4a3a','#e8e4d8','#d8a02a']);sleeve=ch(0.35)?'short':undefined;trousers=pick(['#4a4a52','#6a6458','#3a4a5a','#3a3a42']);legs='puttee';shin=trousers;hat='';tie='';}
      else{top='jacket';coat=pick(['#c9c0a8','#6a7a5a','#3a4a6a','#c8b898','#8a7a62']);tie='';trousers=pick(['#4a4a52','#6a6458','#3a4a5a']);legs='puttee';shin=trousers;hat=ch(0.15)?'cap':'';hatc=pick(['#3a3026','#6a5e44']);}}
    hair=ch(0.2)?'mop':0;stache=ch(0.1)?4:0;beard=0;}
  else if(ye<1980){// 1970-е: джинсы-клёш, рубашка с широким воротником, водолазка, кожанка, длинные волосы, бакенбарды, усы
    const r=rnd();
    if(work&&r<0.5){top=pick(['jacket','sweater']);coat=pick(['#4a4038','#5a6a7a','#3a3a42','#8a4a2a']);trousers=pick(FS81.jeans);tie='';hat=ch(0.3)?'cap':'';hatc=pick(['#3a3026','#4a4a44']);}
    else if(r<0.3){top='shirt';coat=pick(FS81.earth);shirt=coat;trousers=pick(FS81.jeans.concat(['#7a5a3a','#6a5a48','#8a4a2a']));trim=ch(0.7)?shade(coat,0.25):coat;tie='';hat='';}
    else if(r<0.5){top='sweater';coat=pick(['#8a4a2a','#c8802a','#e8e0c8','#3a4a6a','#4a6a4a','#6a3a4a']);trousers=pick(FS81.jeans);tie='';hat='';}
    else if(r<0.74){top='leather';coat=pick(['#4a3020','#1c1612','#6a4a2a','#3a2a20']);trousers=pick(FS81.jeans);tie='';hat='';lap='wide';wcol=1;shirt=pick(['#f2efe6','#d8c8a0','#c8802a']);}
    else{top='jacket';coat=pick(['#b8a888','#a8c0b8','#c8b898','#8a7a62','#6a4a3a','#4a4a52']);trousers=ch(0.5)?coat:pick(FS81.jeans);lap='wide';wcol=1;shirt=pick(['#f2efe6','#e8d8a0','#c8802a','#8a6a4a']);tie='';hat='';}
    fl=ru?[0.08,0.09]:[0.098,0.13];shoe=pick(['#5a3a24','#3a2618','#1c1612']);hair=ch(ru?0.1:0.5)?'long':0;beard=ch(0.35)?4:0;stache=ch(0.42)?pick([1,3,1]):0;sun=ch(ru?0.03:0.12)?1:0;}
  else if(ye<1990){// 1980-е: джинсы, кроссовки, яркая ветровка, свитшот, бейсболка, пиджак с широкими плечами
    const r=rnd();trousers=pick(ch(0.5)?FS81.wash:FS81.jeans);legs='puttee';shin=trousers;shoe=ch(0.7)?'#f1ece0':'#1c1612';tie='';
    if(work&&r<0.4){top='jacket';coat=pick(['#4a4038','#5a6a7a','#3a3a42']);trousers=pick(['#3a3a42','#4a4038']);legs='plain';shoe=pick(FS81.shoeD);hat=ch(0.5)?'cap':'';hatc=pick(['#3a3026','#4a4a44']);}
    else if(r<0.3){top='sweater';coat=pick(FS81.bright.concat(FS81.muted));hat=ch(0.25)?'bball':'';}
    else if(r<0.56){top='jacket';coat=pick(FS81.bright.concat(FS81.muted));shirt=pick(['#f1ece0','#e8c820']);hat=ch(0.2)?'bball':'';}
    else if(r<0.78){top='jacket';coat=pick(['#3a4a6a','#2b2f3a','#8a8a96','#c9c0a8','#6a4a3a']);pads=1;lap='wide';shirt=pick(FS81.bright);trousers=ch(0.5)?pick(['#4a4a52','#6a6458']):trousers;if(trousers!==pick(FS81.jeans)){legs='plain';}hat='';}
    else{top='sweater';coat=pick(FS81.bright.concat(FS81.muted));sleeve='short';hat=ch(0.3)?'bball':'';}
    if(hat==='bball')hatc=pick(FS81.bright.concat(['#1c2238','#3a3a42']));
    hair=ch(0.12)?'long':0;stache=ch(0.22)?pick([1,4]):0;beard=0;sun=ch(ru?0.02:0.12)?1:0;}
  else{// 1990–2000: джинсы, футболка, толстовка, бейсболка, тёмные очки; болельщики — цвета команды
    const r=rnd();trousers=pick(FS81.jeans.concat(['#5a6a86','#4a4a52']));fl=[0.076,0.084];shoe=ch(0.7)?'#f1ece0':'#1c1612';tie='';
    const fan=nat&&ch(0.22)&&hex2rgb(nat).reduce((a,b)=>a+b,0)<=620;
    if(work&&r<0.3){top='jacket';coat=pick(['#4a4038','#5a6a7a','#3a3a42']);trousers=pick(['#3a3a42','#4a4038']);fl=null;shoe=pick(FS81.shoeD);hat=ch(0.4)?'cap':'';hatc=pick(['#3a3026','#4a4a44']);}
    else if(r<0.55||fan){top='sweater';coat=fan?nat:pick(['#f1ece0','#2a3a6a','#3a3a42','#c8402a','#4a6a4a','#6a7a8a','#d8c070','#8a8a96']);sleeve='short';hat=ch(0.35)?'bball':'';}
    else if(r<0.82){top='sweater';coat=pick(['#5a5e66','#3a3a42','#2a3a6a','#8a3a3a','#4a5a4a','#d8d0c0']);hood=coat;hat=ch(0.3)?'bball':'';}
    else{top='jacket';coat=pick(['#3a4a6a','#2b2f3a','#5a6a4a','#8a7a62','#c8402a']);shirt=pick(FS81.muted);hat=ch(0.2)?'bball':'';}
    if(hat==='bball')hatc=fan?nat:pick(FS81.muted.concat(['#c8102e','#1c2238','#3a3a42']));
    hair=0;stache=ch(0.12)?pick([1,4]):0;beard=0;sun=ch(ru?0.04:0.25)?1:0;}
  o.top=top;o.coat=coat;o.trousers=trousers;o.hat=hat;o.hatc=hatc||o.hatc;if(hat==='fedora'||hat==='bowler'||hat==='cap'||hat==='boater'||hat==='straw'||hat==='bball'||hat==='')o.hatc=hatc||(hat==='cap'?'#3a3026':o.hatc);
  o.tie=tie;o.shirt=shirt;o.shoe=shoe;o.legs=legs;o.shin=legs==='plain'?o.shin:shin;if(legs==='breeches')o.shin=shin;o.belt=belt;o.stache=stache;o.beard=beard;o.sleeve81=sleeve;o.flare81=fl;o.lapel81=lap;o.dbl81=dbl;o.pads81=pads;o.wcol81=wcol;o.hood81=hood;
  o.hair81=hair;o.stand81=stand?'#f4f1e8':undefined;o.hair=o.hair||pick(FS81.hair);o.sun81=sun;if(top==='shirt')o.trim=trim;o.vestC=o.vestC||pick(['#3a3a42','#5a4a3a']);o.sash=0;o.stripe=undefined;o.item=o.item==='hat'&&!hat?'':o.item;
  if(o.hands==='pocket'&&top==='leather')o.hands='down';
  return o;}
// ---------- женщины ----------
function fs81Woman(o,rnd,ye,y,c,L){const pick=a=>a[Math.floor(rnd()*a.length)],ch=p=>rnd()<p,ru=c==='ru';
  const skin=o.skin||'#d4a47c',st=shade(skin,-0.05);let stand=0,coat,skirt,hem,hat='',hatc,hair=0,pads=0,dress=0,waist,beads,shin,trouser=0,top,sleeve,sun=0,shawl=0,hood=0,item=o.item==='hat'?'':o.item;
  const dr=()=>pick(['#c9a8b0','#b9c4a8','#2b2f3a','#8a4a5a','#e8d9a0','#5a6a7a','#c9c0a8','#a8b8d0']);
  if(L){/* зарезервировано */}
  if(ye<1920){// 1906–1919: длинная узкая юбка до щиколотки (хобл), блузка с высоким воротом, большие шляпы с полями
    const bl=pick(['#f1ece0','#e8e4d8','#e6c9c9','#c9d6e0','#e8e0b0']),sk2=pick(['#2b2f3a','#3a3a42','#5a3a4a','#3a4a5a','#6a5a48','#4a3a30','#e8e2d0']);coat=bl;skirt=sk2;hem=0.05+rnd()*0.04;dress=1;waist=pick(['#2b2f3a','#8e2a24','#3a4a5a','#c9a24a']);stand=1;
    hat=ch(0.88)?(ch(0.7)?'fhat':'wstraw'):'';hatc=pick(['#e8d9a0','#f1ece0','#3a2a2a','#8a4a5a','#b9c4a8','#5a4a6a']);hair=0;shin=st;}
  else if(ye<1930){const col=dr();coat=col;skirt=col;hem=0.46+rnd()*0.07;dress=1;waist=ch(0.5)?pick(['#f1ece0','#8e2a24','#2b2f3a','#c9a24a']):0;beads=ch(0.55)?pick(['#f0ece0','#c9a24a','#8a3a3a']):0;
    hat=ch(0.78)?'cloche':'';hatc=pick(['#e8d9a0','#f1ece0','#3a2a2a','#8a4a5a','#b9c4a8','#5a4a6a']);hair='bob';shin=st;}
  else if(ye<1940){const col=pick(['#5a4a6a','#2f3a5a','#6a3a3a','#e8e0d0','#3a5a4a','#8a6a5a','#3a3a42']);coat=col;skirt=col;hem=0.2+rnd()*0.06;dress=ch(0.6)?1:0;hat=ch(0.65)?'smallhat':'';hatc=pick(['#2b2f3a','#5a4a6a','#8a3a3a','#f1ece0','#3a4a5a']);hair='bob';
    shawl=ch(0.2)?pick(['#5a4a3a','#3a3a42','#6a3a3a']):0;shin=st;}
  else if(ye<1950){const col=pick(['#6a3a3a','#2f3a5a','#5a6a4a','#3a3a42','#8a6a5a','#5a4a6a','#c9c0a8']);coat=col;skirt=col;hem=0.42+rnd()*0.07;pads=1;dress=ch(0.5)?1:0;
    if(ch(0.3)){hat='kerchief';hatc=pick(['#8e2a24','#2e4a78','#e8c040','#3a5a3a','#e6c9c9']);}else if(ch(0.5)){hat='smallhat';hatc=pick(['#2b2f3a','#5a4a6a','#6a3a3a','#e8e0d0']);}hair='bob';shin=st;}
  else if(ye<1960){const col=pick(FS81.pastel.concat(['#8a4a3a','#2b2f3a']));coat=pick(['#f1ece0','#e6c9c9','#c9d6e0','#e8e0b0','#d8d0e8','#8a4a5a']);skirt=pick(FS81.pastel.concat(['#8a4a3a','#2b2f3a','#c8402a','#3a4a6a']));hem=0.36+rnd()*0.07;
    hat=ch(0.2)?'smallhat':ch(0.15)?'kerchief':'';hatc=pick(['#e8d9a0','#f1ece0','#8a4a5a','#2b2f3a','#c8402a']);hair=ch(0.5)?'bob':0;shin=st;
    if(ch(0.25)){top='wcoat';}}
  else if(ye<1970){const col=pick(['#e8c820','#e87a2a','#2a9ab0','#d83a6a','#f1ece0','#4a6aa8','#6ab04a','#c8402a','#e6c9c9']);coat=col;skirt=col;dress=1;hem=ye<1966?0.54+rnd()*0.07:0.64+rnd()*0.07;waist=ch(0.2)?'#f1ece0':0;hat=ch(0.12)?'pillbox':'';hatc=pick(['#f1ece0','#2b2f3a','#d83a6a','#2a3a6a']);hair=ch(0.5)?'big':'bob';shin=ch(0.5)?st:'#e8e0d0';}
  else if(ye<1980){const r=rnd();coat=pick(FS81.earth);hair=ch(ru?0.2:0.8)?'long':0;sun=ch(ru?0.02:0.14)?1:0;
    if(r<0.34&&!ru){trouser=1;top='sweater';coat=pick(FS81.earth);skirt=pick(FS81.jeans);}
    else if(r<0.7){skirt=pick(FS81.earth);hem=0.05+rnd()*0.06;}else{dress=1;skirt=coat;hem=0.3+rnd()*0.1;shin=st;}
    shin=shin||st;}
  else if(ye<1990){const r=rnd();coat=pick(FS81.bright);pads=1;hair=ch(0.6)?'big':0;sun=ch(ru?0.02:0.1)?1:0;
    if(r<0.3){trouser=1;top='sweater';skirt=pick(FS81.wash);}
    else if(r<0.55){skirt=pick(['#2b2f3a','#8a4a5a','#3a4a5a','#c9c0a8','#d83a6a']);hem=0.46+rnd()*0.06;}
    else if(r<0.8){coat=pick(FS81.bright);skirt=pick(FS81.bright.concat(['#2b2f3a']));hem=0.5+rnd()*0.06;shin=pick(['#2b2f3a','#d83a6a','#2a9ab0','#f1ece0','#6a4aa8']);}   // леггинсы
    else{dress=1;skirt=coat;hem=0.42+rnd()*0.08;shin=st;}
    shin=shin||st;}
  else{const r=rnd();coat=pick(['#f1ece0','#2a3a6a','#3a3a42','#c8402a','#4a6a4a','#d8c070','#8a8a96','#d83a6a','#e6c9c9']);hair=ch(0.5)?'long':0;sun=ch(ru?0.04:0.22)?1:0;
    if(r<0.5){trouser=1;top=ch(0.3)?'jacket':'sweater';skirt=pick(FS81.jeans.concat(['#5a6a86','#3a3a42']));sleeve=ch(0.5)?'short':undefined;hat=ch(0.15)?'bball':'';hatc=pick(FS81.bright);}
    else if(r<0.75){skirt=pick(['#2b2f3a','#5a6a86','#8a4a5a','#3a4a5a','#c9c0a8']);hem=0.46+rnd()*0.1;shin=st;}
    else{dress=1;skirt=coat;hem=0.3+rnd()*0.18;shin=st;}
    shin=shin||st;}
  if(ru){if(ye<1975&&ch(0.45)&&!trouser){hat='kerchief';hatc=pick(['#8e2a24','#2e4a78','#e8c040','#3a5a3a','#e8e0d0','#b8322a']);hair=0;}if(ye<1990&&hem!==undefined)hem=Math.max(hem,0.3);}
  if(trouser){// женщина в брюках: рисуется телом мужской формы, сужённым; волосы и блузка — свои
    Object.assign(o,{type:'man',w81:1,bh:(o.bh||1)*0.93,bw:Math.min(0.94,(o.bw||1)*0.88),top:top||'sweater',coat,trousers:skirt,tie:'',shirt:pick(['#f2efe6','#e8e4d8']),stache:0,beard:0,legs:'plain',shoe:pick(['#f1ece0','#1c1612','#5a3a24']),hat,hatc,belt:undefined,
      sleeve81:sleeve,flare81:ye<1980?(ru?[0.08,0.09]:[0.098,0.13]):ye<1990?null:[0.076,0.084],hair81:hair,hair:o.hair||pick(FS81.hair),sun81:sun,pads81:pads,lapel81:0,item:o.item==='umb'?'':item,hands:o.hands==='front'||o.hands==='shade'?'down':o.hands,skirt:undefined,apron:0,shawl:0,flower:undefined});
    if(ye>=1980&&ye<1990)o.legs='puttee',o.shin=skirt;
    return o;}
  Object.assign(o,{type:'woman',coat,skirt,hem,hat,hatc,hair81:hair,hair:o.hair||pick(FS81.hair),pads81:pads,dress81:dress,stand81:stand?'#f4f1e8':undefined,waist81:waist||undefined,beads81:beads||undefined,shin,sun81:sun,sleeve81:sleeve,shawl:shawl||0,apron:0,wtop:top==='wcoat'?'wcoat':undefined,collar:top==='wcoat'?pick(['#4a3424','#2a2420','#8a7a60']):undefined,
    sleeve:undefined,item:item==='umb'&&ye>=1950?'':item,flower:o.flower,kimono:0});
  if(ye>=1960)o.shoe=pick(['#1c1612','#f1ece0','#8a3a3a','#3a2618']);else o.shoe=o.shoe||'#1c1612';
  return o;}
// ---------- дети ----------
function fs81Child(o,rnd,ye,y,c){const pick=a=>a[Math.floor(rnd()*a.length)],ch=p=>rnd()<p;
  if(c==='jp'&&y>=1948&&y<1976&&ch(0.55)){if(o.girl)Object.assign(o,{coat:'#f1ece0',skirt:'#1c2238',hat:'',hem:0.4,shin:'#f1ece0',sleeve81:'short',top:undefined});
    else Object.assign(o,{top:'tunic',coat:'#1c2238',trousers:'#1c2238',hat:'cap',hatc:'#1c2238',legs:'plain',brass:'#c9a24a',belt:'#161616'});return o;}
  if(ye<1950)return o;
  if(o.girl){const col=pick(FS81.bright.concat(FS81.pastel));Object.assign(o,{coat:col,skirt:ye>=1970&&ch(0.4)?pick(FS81.jeans):pick(FS81.bright),hem:0.4+rnd()*0.06,sleeve81:ye>=1960?'short':undefined,shin:o.shin||'#f1ece0',hat:ye>=1990&&ch(0.2)?'bball':o.hat==='bow'?'bow':'',hatc:pick(FS81.bright),shoe:ye>=1970?'#f1ece0':'#3a2618'});return o;}
  Object.assign(o,{top:'sweater',coat:ye<1960?pick(['#f1ece0','#3a4a6a','#8a4a3a','#c9d6e0']):ye>=1990?pick(FS81.muted):pick(FS81.bright.concat(['#f1ece0','#3a4a6a'])),trousers:pick(FS81.jeans),legs:ch(0.45)?'shorts':'plain',sock:'#f1ece0',sleeve81:ye>=1955?'short':undefined,trim:undefined,
    hat:ye>=1975&&ch(ye>=1990?0.4:0.2)?'bball':ye<1965&&ch(0.4)?'cap':'',hatc:pick(FS81.bright),shoe:ye>=1965?'#f1ece0':'#3a2618',belt:undefined});
  if(o.hat==='bball'||o.hat==='cap'){}else o.hair=o.hair;if(!o.hat)o.hair=o.hair||pick(FS81.hair);return o;}
// СССР и Восточный блок — скромнее: цвета разбавлены серым
function fs81Mute(o){const f=h=>{if(typeof h!=='string'||h[0]!=='#'||h.length!==7)return h;const c=hex2rgb(h),g=(c[0]+c[1]+c[2])/3;return '#'+c.map(v=>Math.max(0,Math.min(255,Math.round((v*0.45+g*0.55)*0.9))).toString(16).padStart(2,'0')).join('');};
  ['coat','skirt','shirt','trousers','hatc','hood81','shin'].forEach(k=>{if(o[k]&&k!=='shin')o[k]=f(o[k]);});return o;}
// ---------- общий ввод ----------
function fs81Person(o,rnd,y,kind,c){if(!o||y<1906||kind==='gend'||kind==='marsh'||o.type==='marsh'||o.type==='gend'||o.type==='soldier')return o;
  if(o.top==='robe'||o.kimono||o.hat==='conic'||o.hat==='turban'||o.hat==='pith')return o;
  if(o.top==='tunic'||(o.hat==='peak'&&(o.brass||o.band)&&o.type==='man'&&o.legs==='boots'&&o.top==='tunic'))return o;
  if(c==='cn'&&y>=1949)return o;
  const ye=fs81Era(rnd,y,c),work=o.top==='overall'||o.top==='smock'||o.top==='shirt'||o.top==='leather'||(o.top==='vest'&&o.hat==='cap');
  if(c==='cn'||c==='ly'){// до 1949 года и в колониях местные одеты по своему (остались халаты); остальные — костюмы эпохи
  }
  if(o.type==='man'){if((ye<1930&&rnd()<0.15)||(work&&ye<1950&&rnd()<0.6))return o;   // старики и рабочие в прежнем — сюртуки, блузы, комбинезоны
    fs81Man(o,rnd,ye,y,c,work&&y<1975);}else if(o.type==='woman')fs81Woman(o,rnd,ye,y,c);else if(o.type==='child')fs81Child(o,rnd,ye,y,c);else return o;
  if(c==='ru'&&y>=1950){fs81Mute(o);if(o.hood81)o.hood81=o.coat;}
  o.fx81={coat:o.coat,trousers:o.trousers};return o;}
{const f0=personLook51;personLook51=function(rnd,y,kind,c){const o=f0(rnd,y,kind,c);try{return fs81Person(o,rnd,y,kind,c||'fr');}catch(e){errQuiet(e);return o;}};}
/* ---------- водитель, гонщик, мотоциклист ---------- */
// гоночная подготовка: соперник в гонке (mq), раздетая под гонку (strip), одноместные «гран-при» и формулы
function fs81Racing(S){const st=S.style||'';if(st==='moto')return false;if(!st||/^gp/.test(st)||S.mq||S.strip||S.race)return true;
  try{if(typeof workKind80==='function'){const k=workKind80(S);if(/^[fp]\d\d$/.test(k||''))return true;}}catch(e){errQuiet(e);}return false;}
function fs81Hat(c){return c;}
function fs81Kit(S,mech,K){const y=S.y,c=S.cc||'',r=crewRnd(S,mech,'f81'),pick=a=>a[Math.floor(r()*a.length)],ch=p=>r()<p,nat=typeof crewNat==='function'?crewNat(c):null,natD=nat&&hex2rgb(nat).reduce((a,b)=>a+b,0)<=620;
  const col=natD?nat:pick(['#c8102e','#2a3a8a','#e8e4d8','#1c1c22','#e8c820','#2a7a4a']),acc=pick(['#c8102e','#2a3a8a','#e8c820','#1c1c22','#e87a2a']),ru=c==='ru';
  const hc=()=>pick(['#e8e6de','#e8e6de','#c8102e','#2a3a8a','#e8c820','#1c1c22','#2a7a4a']);
  if(mech)return K;
  if(S.style==='moto'){// мотоциклист
    if(y<1906)return K;const K2=Object.assign({},K,{role:'race',own:1,top:'leather',belt:'#141414',glove:'#2a1e16',scarf:0,goggles:true,collar81:undefined});
    if(y<1950){K2.coat=pick(['#3a2c20','#2a2420','#4a3828']);K2.cap='helmet';K2.hat=pick(['#4a3322','#5a3f28','#2a2420']);K2.gogUp=false;K2.scarf=y<1930&&ch(0.4)?pick(['#ece6d4','#b8322a']):0;return K2;}
    if(y<1960){K2.coat=pick(['#1c1612','#2a2420','#3a2c20']);K2.cap='hHalf';K2.hat=pick(['#e8e4d8','#3a3a42','#c8102e','#2a3a8a']);K2.badge='goggles';K2.goggles=false;return K2;}
    if(y<1972){K2.coat=pick(['#1c1612','#2a2420','#3a2c20','#2a3a5a']);K2.cap='hOpen';K2.hat=hc();K2.badge=ch(0.6)?'goggles':undefined;K2.goggles=false;return K2;}
    K2.coat=pick(['#1c1612','#2a2420','#c8102e','#2a3a8a','#e8e4d8']);K2.cap='hFull';K2.hat=hc();K2.goggles=false;K2.badge=undefined;return K2;}
  if(!K||K.role!=='race')return K;
  const racing=fs81Racing(S);
  if(racing){
    if(y<1906)return K;
    const B=Object.assign({},K,{role:'race',own:1,goggles:true,gogUp:false,scarf:0,glove:'#5b3e28',belt:'#3a3a3c',tie:undefined,collar81:undefined,badge:undefined});
    if(y<1920){const v=r();// 1910-е: кожаный шлем, очки, свитер или комбинезон
      if(v<0.4)Object.assign(B,{top:'overall',coat:pick(['#e8e4d8','#d8d4c8','#cfc8b8'])});else if(v<0.75)Object.assign(B,{top:'jersey',coat:natD?nat:pick(['#e8e4d8','#2a3a5a','#6a2a2a','#3a3a42']),band:'#f2efe6'});else Object.assign(B,{top:'leather',coat:pick(['#3a2c20','#2a2420','#4a3828'])});
      Object.assign(B,{cap:'helmet',hat:pick(['#5a3f28','#4a3524','#2a2420','#6a4a2e']),scarf:ch(0.4)?pick(['#ece6d4','#b8322a','#e8e2cc']):0});return B;}
    if(y<1930){const v=r();if(v<0.55){Object.assign(B,{top:'overall',coat:pick(['#e8e4d8','#d8d4c8','#e2ded2']),cap:ch(0.6)?'cloth':'helmet',hat:ch(0.6)?'#e8e4d8':pick(['#5a3f28','#4a3524','#2a2420'])});}
      else if(v<0.85){Object.assign(B,{top:'jersey',coat:natD?nat:pick(['#e8e4d8','#2a3a5a','#6a2a2a','#3a3a42']),band:'#f2efe6',cap:ch(0.5)?'cloth':'helmet',hat:pick(['#e2dccb','#5a3f28','#4a3524'])});B.scarf=ch(0.4)?pick(['#ece6d4','#b8322a']):0;}
      else Object.assign(B,{top:'leather',coat:pick(['#3a3a3c','#2a2420','#4a3828']),cap:'helmet',hat:pick(['#5a3f28','#4a3524','#2a2420'])});
      B.gogUp=ch(0.2);return B;}
    if(y<1940){const v=r();if(v<0.55){Object.assign(B,{top:'shirt',shirt:natD?nat:pick(['#f1ece0','#e8e4d8','#d8e0e6','#e8c820']),coat:'#e8e4d8',sleeve81:'short',collar81:undefined,cap:'helmet',hat:pick(['#5a3f28','#4a3524','#2a2420']),glove:'#5b3e28',leg81:'#e2ded2'});B.collar81=B.shirt;}
      else Object.assign(B,{top:'overall',coat:pick(['#e8e4d8','#d8d4c8','#c8c2b0']),cap:'helmet',hat:pick(['#5a3f28','#4a3524','#2a2420'])});return B;}
    if(y<1950){const v=r();Object.assign(B,{top:v<0.5?'shirt':'overall',shirt:pick(['#f1ece0','#e8e4d8','#d8e0e6']),coat:pick(['#e8e4d8','#d8d4c8','#c8c2b0']),sleeve81:v<0.5?'short':undefined,cap:ch(0.4)?'pith':'helmet',hat:ch(0.4)?'#e8e2d0':pick(['#5a3f28','#4a3524','#2a2420'])});
      if(B.cap==='pith')B.gogUp=true;if(B.top==='shirt')B.collar81=B.shirt;return B;}
    if(y<1960){const pud=y>=1952,v=r();Object.assign(B,{top:v<0.55?'shirt':'overall',shirt:natD&&ch(0.5)?nat:pick(['#f1ece0','#e8e4d8','#d8e0e6','#2a3a6a']),coat:pick(['#e8e4d8','#2a3a6a','#c8c2b0']),sleeve81:v<0.55?'short':undefined,cap:pud?'hPud':'helmet',hat:pud?hc():pick(['#5a3f28','#4a3524']),badge:pud?'goggles':undefined,goggles:!pud,glove:'#d8d4c8'});
      if(B.top==='shirt')B.collar81=B.shirt;return B;}
    if(y<1970){Object.assign(B,{top:'overall',coat:ch(0.4)?'#e8e4d8':col,cap:'hOpen',hat:hc(),badge:ch(0.55)?'goggles':undefined,goggles:false,glove:'#d8d4c8',collar81:undefined,panel81:ch(0.5)?acc:undefined});return B;}
    Object.assign(B,{top:'overall',coat:ch(0.3)?'#e8e4d8':y>=1980?pick([col,acc,'#e8c820','#2a9ab0']):col,cap:'hFull',hat:hc(),goggles:false,badge:undefined,glove:pick(['#d8d4c8','#1c1c22','#e8e4d8']),panel81:acc,collar81:undefined});return B;}
  // серийная машина: человек своего года, без гоночного шлема
  const B=Object.assign({},K,{role:'race',own:1,goggles:false,gogUp:false,scarf:0,glove:0,belt:undefined,band:undefined,hair81:undefined,sun81:undefined,tie:undefined,collar81:undefined,sleeve81:undefined,badge:undefined,hood81:undefined,pads81:undefined,panel81:undefined});
  if(y<1906)return K;
  if(y<1920)return Object.assign(B,{top:'coat',coat:pick(['#dcd6c6','#cfc8b4','#c8c0a8','#e2dccb']),cap:ch(0.55)?'cap':'helmet',hat:ch(0.55)?pick(['#6a5e44','#7a6a4a','#4a4038']):pick(['#5a3f28','#4a3524']),goggles:true,gogUp:false,belt:'#8a7a60',glove:'#5b3e28',scarf:ch(0.5)?pick(['#ece6d4','#e8e2cc','#b8322a']):0,leg81:'#4a4238'});   // 1910-е: пыльник, кепка или шлем, очки
  if(ru){if(y<1960)return Object.assign(B,ch(0.5)?{top:'tunic',coat:pick(['#6a6e4a','#5a6040','#7c7a56']),cap:'cap',hat:pick(['#3a3026','#4a4a44']),belt:'#4a3424',brass:'#9a8a5a',collar:shade('#6a6e4a',-0.2),leg81:'#3a3f4a'}:{top:'coat',coat:pick(['#3a3f4a','#4a4a44','#3a3a40']),cap:'cap',hat:pick(['#3a3026','#2a2a30']),belt:'#3a3a3a',leg81:'#2a2a30'});
    return Object.assign(B,{top:'overall',coat:pick(['#3a3a42','#4a4a52','#5a5e66','#6a6458']),tie:ch(0.4)?pick(FS81.ties):undefined,cap:'cap',hat:pick(['#3a3026','#4a4a44','#2a2a30']),leg81:'#2a2a30',glove:0});}
  if(y<1930){const v=r();if(v<0.62)return Object.assign(B,{top:'coat',coat:pick(['#d2cbbb','#c8c0a8','#a89e86']),cap:'cap',hat:pick(['#6a5e44','#7a6a4a','#5a5a48']),goggles:true,gogUp:true,belt:'#8a7a60',glove:'#5b3e28',scarf:ch(0.3)?pick(['#ece6d4','#b8322a']):0,leg81:'#4a4238'});
    return Object.assign(B,{top:'overall',coat:pick(['#4a4a52','#5a5e66','#6a6458','#3a3a42']),tie:pick(FS81.ties),cap:pick(['fedora','boater']),hat:'#4a4a44',glove:0,leg81:'#3a3a42'});}
  if(y<1950){const v=r();return Object.assign(B,v<0.78?{top:'overall',coat:pick(FS81.suit),tie:pick(FS81.ties),cap:ch(0.85)?'fedora':'bare',hat:pick(FS81.hat),leg81:'#3a3a42'}:{top:'leather',coat:pick(['#3a2c20','#2a2420']),cap:'cap',hat:pick(['#6a5e44','#3a3026']),leg81:'#3a3a42'});}
  if(y<1960){const v=r();if(v<0.45)return Object.assign(B,{top:'shirt',shirt:pick(['#f1ece0','#c9d6e0','#e8e0b0','#b9c4a8','#e6c9c9']),sleeve81:'short',collar81:undefined,cap:ch(0.2)?'fedora':'bare',hat:pick(FS81.hat),leg81:pick(['#4a4a52','#6a6458']),sun81:y>=1955&&ch(0.2)?1:undefined,hair81:undefined,collar81:'#f1ece0'});
    return Object.assign(B,{top:'overall',coat:pick(FS81.suit),tie:pick(FS81.ties),cap:ch(0.3)?'fedora':'bare',hat:pick(FS81.hat),leg81:'#3a3a42'});}
  if(y<1970){const v=r();if(v<0.55)return Object.assign(B,{top:'shirt',shirt:pick(['#f1ece0','#c9d6e0','#e8e0b0','#c8402a','#2a3a6a','#8a4a3a']),sleeve81:ch(0.4)?'short':undefined,collar81:'#f1ece0',cap:'bare',leg81:pick(['#4a4a52','#3a4a5a']),hair81:ch(0.25)?'mop':undefined});
    return Object.assign(B,{top:'overall',coat:pick(['#3a3a42','#4a4a52','#2b2f3a','#5a5e66']),tie:pick(['#2a2226','#2a3a5a']),cap:'bare',leg81:'#2a2e36',hair81:ch(0.2)?'mop':undefined});}
  if(y<1980){const v=r(),cc2=pick(FS81.earth);if(v<0.55)return Object.assign(B,{top:'shirt',shirt:cc2,sleeve81:undefined,collar81:shade(cc2,0.25),cap:'bare',leg81:pick(FS81.jeans),hair81:ch(0.6)?'long':undefined,sun81:ch(0.6)?1:undefined});
    return Object.assign(B,{top:'leather',coat:pick(['#4a3020','#1c1612','#6a4a2a']),cap:'bare',leg81:pick(FS81.jeans),hair81:ch(0.6)?'long':undefined,sun81:ch(0.55)?1:undefined});}
  if(y<1990){const v=r();if(v<0.5)return Object.assign(B,{top:'shirt',shirt:pick(FS81.bright),sleeve81:ch(0.5)?'short':undefined,collar81:undefined,cap:'bare',hat:pick(FS81.bright),leg81:pick(FS81.wash),sun81:ch(0.4)?1:undefined});
    return Object.assign(B,{top:'leather',coat:pick(['#1c1612','#4a3020','#6a4a2a','#3a3a42']),pads81:ch(0.3)?1:undefined,cap:'bare',leg81:pick(FS81.jeans),sun81:ch(0.4)?1:undefined});}
  const v=r();if(v<0.55)return Object.assign(B,{top:'shirt',shirt:pick(['#f1ece0','#2a3a6a','#3a3a42','#c8402a','#4a6a4a','#6a7a8a']),sleeve81:'short',collar81:undefined,cap:'bare',hat:pick(FS81.bright),leg81:pick(FS81.jeans),sun81:ch(0.4)?1:undefined});
  return Object.assign(B,{top:'shirt',shirt:pick(['#5a5e66','#3a3a42','#2a3a6a','#8a3a3a']),hood81:undefined,cap:'bare',hat:pick(FS81.bright),leg81:pick(FS81.jeans),sun81:ch(0.4)?1:undefined});}
{const f0=crewKit51;crewKit51=function(S,mech){const K=f0(S,mech);try{if(!K||(K.role&&K.role!=='race')||(S.y||0)<1920||K.f81)return K;const K2=fs81Kit(S,mech,K);if(K2&&K2!==K)K2.f81=1;return K2||K;}catch(e){errQuiet(e);return K;}};}
// ноги водителя в машине — по моде года (джинсы, брюки, комбинезон); тело строит каждый вид кузова своим цветом — подменяем его
{const l0=b81Legs;b81Legs=function(X,x,seatY,z,zF,yF,c,o){let col=c;try{const k=crewKit51(X.S,false);if(k&&k.f81)col=k.leg81||(fs81Racing(X.S)?(k.top==='overall'?k.coat:k.top==='shirt'?'#e2ded2':c):c);}catch(e){errQuiet(e);}return l0.call(this,X,x,seatY,z,zF,yF,col,o);};}
// панели комбинезона цветом команды (без надписей) — кольцо на груди и рукавах
{const c1=mCrew3;mCrew3=function(M,x,seatY,z,kit,mech,S,hand){c1.apply(this,arguments);
  if(!kit||!kit.panel81||MLOD!==1)return;const B=typeof crewBuild==='function'?crewBuild(S,mech,kit):{bw:1,th:1,belly:0},bw=B.bw,th=B.th,y0=seatY+0.02,bd=1+(bw-1)*0.6,belly=B.belly||0,H=v=>y0+v*th,bl=h=>belly*(h>=0.08&&h<=0.34?1:h<0.45?0.5:0);
  [0.46,0.4].forEach((h,i)=>{const P=[];for(let k=0;k<=14;k++){const a=k/14*Math.PI*2,sn=Math.sin(a);P.push([x+Math.cos(a)*0.2*bw,H(h),z-0.008+sn*(0.118*bd+(sn>0?bl(h):0))+bl(h)*0.3]);}
    mTube(M,P,i?0.008:0.016,3,kit.panel81,'cloth');});};}
// открытый шлем мотоциклиста 1950–70-х: рисовался тёмным и на спрайте читался как кепка — светлый или цветной шлем с очками на лице (закрытый не трогаем)
{const h0=m80Helmet;m80Helmet=function(M,cx,cy,cz,hs,col,full,hi,visor){if(full)return h0.apply(this,arguments);
  const cols=['#e8e4d8','#c8102e','#2a3a8a','#e8c820','#e8e4d8'],c2=cols[Math.floor(Math.abs(Math.sin(cy*91.7+cz*37.1))*1e4)%5];
  h0.call(this,M,cx,cy,cz,hs,c2,false,hi,visor);if(hi)mGoggles(M,cx,cy-0.19*hs,cz-0.01,false,hi,hs);};}
