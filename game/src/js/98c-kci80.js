/* ================= 0.80, блок 12 (ТЗ 4.20): СВОИ КАРТИНКИ КОРЕИ, КИТАЯ И ИНДИИ =================
   Было: у Кореи и Китая люди, улицы и завод — японские, у Индии — британские (LAND_LOOK, 98b-lands2000.js).
   Теперь своё — по исследованию research/0.80/looks/kci.jsonl (у каждой строки — источник):
   Дома:
     hanok    — Корея: городской ханок 1920–1960-х (Букчон, Икисон-дон) — одноэтажный, деревянный каркас, белёные стены, каменный цоколь,
                тёмно-серая черепица с загнутыми концами;
     siheyuan — Китай: дом двора-сыхэюань в хутуне — серый кирпич, серая черепица, красные ворота и столбы;
     house_in — Индия: дом Бомбея — два-три этажа, веранда-галерея по фасаду (чоулы с 1860-х, дома 1920–1940-х с навесами от солнца
                и дождя), охра и белая штукатурка, плоская крыша;
     apt80    — многоэтажный дом: Сеул с 1959 года (Чонам, Мапо 1961–64 — шестиэтажные), китайские «советские» дома 1950-х.
   Деревья: Сеул — сосна и гинкго (официальное дерево с 1971 года), Пекин — софора, ива и тополь, Бомбей — кокосовая пальма, баньян, ним, манго.
   Люди (доли — оценка игры по описаниям с опорными годами; чисел долей в источниках нет — «Не найдено» в журнале блока):
     Корея — белый ханбок и чёрная шляпа-кат у мужчин до 1910-х; с 1920-х мужчины в западном костюме, женщины в ханбоке до конца 1960-х;
     Китай — до 1949 года халаты (как было); 1950-е — френч Сунь Ятсена («костюм Мао»), 1966–1976 — почти у всех, синий, серый, зелёный;
             с 1978 года мода возвращается;
     Индия — у мужчин дхоти и курта, тюрбан; белая шапка Ганди 1919–1960-х; у женщин сари; у городской верхушки — западный костюм.
   Форма: полиция и армия по годам — Корея (полиция империи тёмно-синяя, колониальная — чёрная, армия Республики — оливковая),
     Китай (Бэйян «чацин», НРА сине-серая, НОАК травяно-зелёная с 1949 года), Индия (хаки, после 1947 года армия — оливковая,
     полиция Бомбея — синяя до 1981 года). */
(function(){
  if(typeof BLD==='undefined')return;
  const hanok=(r,v)=>{const M=new Mesh(),V=v%3,D=6,L=10,H=2.9,wc=['#ece6d6','#e4dcc8','#eee8da'][V],wd=['#6a4a32','#5a3e2a','#74543a'][V],rf=['#3f4448','#4a4f54','#383c40'][V],P=FAC(D);
    mBox(M,-D/2-0.2,0,-L/2-0.2,D/2+0.2,0.55,L/2+0.2,'#a8a294','wall',['d']);                       // каменный цоколь
    const W=mBox(M,-D/2,0.55,-L/2,D/2,H,L/2,wc,'wall',['d','t']);W.r.deco=W.r.deco||[];
    for(let u=-L/2+0.1;u<=L/2;u+=2.5)W.r.deco.push({a:P(u,0.55),b:P(u,H),w:0.18,c:wd});                    // столбы каркаса
    W.r.deco.push({a:P(-L/2,H-0.18),b:P(L/2,H-0.18),w:0.16,c:wd});
    [-3.75,-1.25,1.25].forEach(u=>wWin(W.r,P,u,1.3,1.4,1.1,{frame:wd,glass:'#e8dcc0'}));wDoor(W.r,P,3.75,1.2,1.9,'#5a3e2a',{frame:wd});   // окна с бумагой
    // кровля: крупная черепица, концы загнуты вверх
    const ov=1.1,yE=H+0.15,yR=H+2.0;[-1,1].forEach(s=>{const f=mFace(M,[[s*(D/2+ov),yE+0.25,-L/2-ov-0.5],[0,yR,-L/2-0.3],[0,yR,L/2+0.3],[s*(D/2+ov),yE+0.25,L/2+ov+0.5]],rf,'roof',[0,H,0]);
      f.deco=[];for(let k=1;k<10;k++){const t=k/10,z=-L/2-0.4+(L+0.8)*t;f.deco.push({a:[s*(D/2+ov)*0.98,yE+0.28,z+(z>0?0.5:-0.5)*Math.abs(2*t-1)],b:[0,yR,z],w:0.08,c:shade(rf,-0.25)});}});
    [-1,1].forEach(s=>mFace(M,[[-D/2,H,s*L/2],[D/2,H,s*L/2],[0,yR-0.1,s*L/2]],wc,'wall',[0,H,0]));
    mBox(M,-0.25,yR-0.05,-L/2-0.3,0.25,yR+0.25,L/2+0.3,shade(rf,-0.1),'roof',['d']);                           // конёк
    M.foot=[-D/2-ov,D/2+ov,-L/2-ov-0.5,L/2+ov+0.5];return M;};
  const siheyuan=(r,v)=>{const M=new Mesh(),V=v%3,D=6,L=11,H=3.2,wc=['#8a8a86','#7e7f7c','#93928c'][V],rf=['#4c4f52','#55585b','#46494c'][V],red='#9a2a22',P=FAC(D);
    const W=mBox(M,-D/2,0,-L/2,D/2,H,L/2,wc,'wall',['d','t']);W.r.deco=W.r.deco||[];
    for(let k=1;k<8;k++)W.r.deco.push({a:P(-L/2,k*0.4),b:P(L/2,k*0.4),w:0.02,c:shade(wc,-0.18)});              // кирпичная кладка
    wDoor(W.r,P,-2.5,1.4,2.4,red,{frame:'#6a2a22'});mBox(M,D/2,0,-3.4,D/2+0.5,2.8,-1.6,red,'paint',['d']);       // красные ворота с навесом
    wWin(W.r,P,1.5,1.6,1.4,0.9,{frame:red,glass:'#2a2a2a'});wWin(W.r,P,4.0,1.6,1.4,0.9,{frame:red,glass:'#2a2a2a'});
    bRoof(M,D,L,H,1.4,0.6,rf,wc);M.foot=[-D/2-0.6,D/2+0.8,-L/2-0.6,L/2+0.6];return M;};
  const house_in=(r,v)=>{const M=new Mesh(),V=v%3,D=8,L=12,fl=2+(v%2),H=3.3*fl,wc=['#d9b878','#e8dcc0','#c9a46a'][V],tr=['#f1ece0','#7a4a2e','#f1ece0'][V],P=FAC(D);
    const W=bWalls(M,D,L,H,wc);mBox(M,-D/2-0.15,H,-L/2-0.15,D/2+0.15,H+0.5,L/2+0.15,tr,'wall',['d']);               // плоская крыша с парапетом
    for(let f=0;f<fl;f++){const y0=f*3.3;
      if(f>0){mBox(M,D/2,y0-0.15,-L/2,D/2+1.4,y0+0.05,L/2,tr,'wall',['d']);                                         // галерея-веранда на каждом этаже
        for(let u=-L/2+0.3;u<=L/2;u+=1.5)mBox(M,D/2+1.25,y0,u-0.06,D/2+1.37,y0+1.0,u+0.06,'#4a3424','wood',['d']);
        mBox(M,D/2+1.25,y0+0.95,-L/2,D/2+1.4,y0+1.05,L/2,'#4a3424','wood',['d']);mBox(M,D/2,y0+3.05,-L/2,D/2+1.5,y0+3.15,L/2,tr,'wall',['d']);}   // навес от солнца и дождя
      [-4.5,-1.5,1.5,4.5].forEach(u=>f===0&&Math.abs(u+1.5)<0.1?wDoor(W.r,P,u,1.3,2.4,'#5a3a24',{frame:tr}):wWin(W.r,P,u,y0+1.0,1.1,1.6,{frame:tr,glass:'#2a2a28',shut:'#3f6a4a'}));}
    M.foot=[-D/2-0.3,D/2+1.6,-L/2-0.3,L/2+0.3];return M;};
  const apt80=(r,v)=>{const M=new Mesh(),V=v%3,D=10,L=24,fl=5+(v%2),H=2.8*fl,wc=['#cfc8b8','#bdb8ac','#d6cfc0'][V],P=FAC(D);
    const W=bWalls(M,D,L,H,wc,'wall');mBox(M,-D/2-0.1,H,-L/2-0.1,D/2+0.1,H+0.35,L/2+0.1,shade(wc,-0.15),'wall',['d']);
    for(let f=0;f<fl;f++)for(let u=-L/2+1.5;u<L/2-0.5;u+=2.4)wWin(W.r,P,u,f*2.8+0.9,1.3,1.4,{frame:shade(wc,0.2),glass:'#2e3640'});
    for(let f=1;f<fl;f++)mBox(M,D/2,f*2.8-0.05,-L/2+0.5,D/2+0.8,f*2.8+0.08,-L/2+5.5,shade(wc,-0.08),'wall',['d']);   // балконы
    M.foot=[-D/2-0.3,D/2+1,-L/2-0.3,L/2+0.3];return M;};
  Object.assign(BLD,{hanok,siheyuan,house_in,apt80});
  ['hanok','siheyuan','house_in','apt80'].forEach(k=>{if(typeof SCENERY!=='undefined')SCENERY[k]={m3:(v,sd)=>{const r=mulberry32(hashStr(k+v));const M=BLD[k](r,v||0);if(sd<0)mMirrorX(M);const dpr=Math.min(2,window.devicePixelRatio||1);
    return renderModel(M,sd*0.95,0.1,(k==='apt80'?9:15)*dpr,{outline:1,blur:0.6,shadow:0.32,lv:[0.35*sd,0.75,-0.55]});}};});
  if(typeof SOLID!=='undefined')Object.assign(SOLID,{hanok:{box:[4.1,6.1]},siheyuan:{box:[3.6,6.1]},house_in:{box:[5.6,6.3]},apt80:{box:[6,12.3]}});
  if(typeof R3SIZE!=='undefined')Object.assign(R3SIZE,{hanok:6,siheyuan:6,house_in:7,apt80:14});
  if(typeof CAM_BLOCK!=='undefined')Object.assign(CAM_BLOCK,{hanok:5,siheyuan:5,house_in:6,apt80:9});
  if(typeof AMB_FARM!=='undefined')['hanok','siheyuan','house_in'].forEach(k=>AMB_FARM.add(k));
  if(typeof SCEN_SETS!=='undefined'){
    SCEN_SETS.kr={trees:['pine','pine','elm','poplar','pine'],alley:'elm',houses:['hanok','hanok'],town:['hanok','hanok','apt80'],church:'pagoda',extra:['rock','bush','fence','cart'],sky:['#7aa0c4','#e6e6de'],hills:'#5f7f55',mount:1,bd:'square'};
    SCEN_SETS.cn=Object.assign({},SCEN_SETS.cn,{trees:['poplar','elm','poplar','pine'],alley:'poplar',houses:['siheyuan','siheyuan'],town:['siheyuan','siheyuan','apt80']});
    SCEN_SETS.in={trees:['palm','palm','oak','palm','olive'],alley:'palm',houses:['house_in','house_in'],town:['house_in','house_in','house_in'],church:'minaret',extra:['wall','cart','bush','agave'],sky:['#6fa0cc','#efe2c4'],hills:'#8a9a62',grass:'#9aa86a',flat:1,bd:'square'};}
  if(typeof PPL_MIX!=='undefined')Object.assign(PPL_MIX,{kr:{g:.06,b:.3,w:.22,p:.2,s:.06,o:.08,loc:0},in:{g:.06,b:.14,w:.18,p:.14,s:.04,o:.06,loc:.38}});
})();
// доля национальной одежды по году (оценка по опорным годам из kci.jsonl)
const KCI_DRESS={kr:{m:[[1900,0.95],[1915,0.8],[1925,0.55],[1940,0.3],[1950,0.15],[1960,0.06],[1970,0.02]],w:[[1900,1],[1935,0.95],[1955,0.75],[1965,0.45],[1975,0.12],[1990,0.03]]},
  in:{m:[[1900,0.85],[1947,0.75],[1970,0.55],[1990,0.4],[2000,0.35]],w:[[1900,0.98],[1970,0.92],[2000,0.85]]},
  cn:{m:[[1949,0],[1952,0.35],[1958,0.7],[1966,0.92],[1976,0.9],[1980,0.55],[1988,0.2],[1995,0.08]],w:[[1949,0],[1955,0.3],[1966,0.85],[1976,0.85],[1982,0.4],[1990,0.1]]}};
function kciDress(c,who,y){const T=(KCI_DRESS[c]||{})[who];if(!T)return 0;if(y<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(y<=T[i][0]){const [y0,a]=T[i-1],[y1,b]=T[i];return a+(b-a)*(y-y0)/(y1-y0);}return T[T.length-1][1];}
// люди: образ строится прежним кодом (японская или британская основа), а одежда и головной убор — свои
(function(){if(typeof personLook51!=='function')return;const base=personLook51;
  personLook51=function(rnd,y,kind,c){const cc=c||'fr';if(!(cc==='kr'||cc==='in'||(cc==='cn'&&y>=1949)))return base(rnd,y,kind,c);
    const o=base(rnd,y,kind,cc==='in'?'uk':'jp');if(!o||o.type==='marsh'||o.type==='gend'||o.type==='soldier')return o;
    const pick=a=>a[Math.floor(rnd()*a.length)],woman=o.type==='woman',man=o.type==='man'||(!woman&&o.type!=='child'),nat=rnd()<kciDress(cc,woman?'w':'m',y);
    delete o.kimono;
    if(cc==='kr'){if(!nat){if(o.hat==='top'&&y>=1920)o.hat='fedora';return o;}
      if(woman)return Object.assign(o,{kimono:1,coat:pick(['#ece8dc','#f1ede2',y>=1950?'#2f3a5a':'#ece8dc',y>=1950?'#8a3a4a':'#e6e0d0']),skirt:pick(['#ece8dc','#2f3a5a','#5a2a3a','#e8e2d6']),hem:0.02,obi:'#ece8dc',hat:'',item:''});
      return Object.assign(o,{top:'robe',coat:'#ece9df',trousers:'#e8e4d8',hat:y<1915&&rnd()<0.7?'top':'',hatc:'#16161a'});}   // белый халат-турумаги, чёрная шляпа-кат
    if(cc==='in'){if(!nat)return o;
      if(woman)return Object.assign(o,{kimono:1,coat:pick(['#c8402a','#e0a020','#2f6a4a','#8a2a5a','#e8e2d0','#3a5a9a']),skirt:o.coat,hem:0.02,obi:o.coat,hat:'',item:''},(()=>{const k=pick(['#c8402a','#e0a020','#2f6a4a','#8a2a5a','#3a5a9a']);return {coat:k,skirt:k,obi:k};})());
      const gandhi=y>=1919&&y<1965&&rnd()<0.35;return Object.assign(o,{top:'shirt',coat:pick(['#f1ede2','#ece6d4','#e8e2d0']),trousers:'#f1ede2',hat:gandhi?'fez':rnd()<0.55?'beret':'',hatc:gandhi?'#f4f1e8':pick(['#e8e2d0','#c8402a','#e0a020','#f1ede2'])});}   // курта и дхоти; шапка Ганди или тюрбан
    // Китай после 1949 года: френч и брюки одного цвета, мягкая кепка
    if(!nat)return o;const k=pick(['#2f4a6a','#33475e','#4a4f55','#3f5a44','#2f4a6a']);return Object.assign(o,{top:'jacket',coat:k,trousers:k,skirt:woman?k:o.skirt,hat:!woman&&rnd()<0.45?'cap':'',hatc:k});};})();
// форма полиции и армии по стране и году
(function(){if(typeof policeLook!=='function'||typeof soldierLook!=='function')return;const pb=policeLook,sb=soldierLook;
  const P=(coat,tr,hat,hatc,o)=>Object.assign({type:'gend',top:'tunic',coat,trousers:tr,hat,hatc,belt:'#161616',brass:'#d8c070',legs:'plain',gloves:'#f1ece0',hands:'back'},o||{});
  const U=(coat,tr,hat,hatc,band,legs,o)=>Object.assign({top:'tunic',coat,trousers:tr,hat,hatc,band,legs:legs||'boots',belt:'#4a3424',brass:'#c9a24a'},o||{});
  policeLook=function(c,y){if(c==='kr')return Object.assign(y<1910?P('#1c2238','#1c2238','kepi','#1c2238',{band:'#1c2238'}):y<1946?P('#16161a','#16161a','peak','#16161a',{band:'#c9a24a',sabre:1}):P('#1f2b4a','#1f2b4a','peak','#1f2b4a',{band:'#161a2a',badge:'#c9a24a'}),{y});
    if(c==='in')return Object.assign(y<1982?P('#2a3a6a','#2a3a6a',y<1948?'beret':'peak','#e0a020',{legs:'puttee',shin:'#2a3a6a'}):P('#a08a5a','#a08a5a','peak','#a08a5a',{band:'#2a3a6a'}),{y});   // Бомбей: синяя форма до 1981 года, потом хаки
    if(c==='cn'&&y>=1949)return Object.assign(P('#4a5a3a','#3a3f5a','peak','#4a5a3a',{band:'#b8322a'}),{y});
    return pb(c,y);};
  soldierLook=function(c,y){if(c==='kr')return y<1946?sb('jp',y):y<1962?U('#5a6248','#5a6248','peak','#5a6248','#4a5238','boots'):U('#4f5a3a','#4f5a3a','peak','#4f5a3a','#3f4a2e','boots');
    if(c==='cn')return y<1912?U('#2a3a5a','#2a3a5a','peak','#2a3a5a','#b8322a','puttee',{shin:'#2a3a5a'}):y<1928?U('#4a5a48','#4a5a48','peak','#4a5a48','#b8322a','puttee',{shin:'#4a5a48'}):y<1949?U('#5a6a78','#5a6a78','peak','#5a6a78','#5a6a78','puttee',{shin:'#5a6a78'}):y<1955?U('#5a6a3a','#5a6a3a','cap','#5a6a3a','#b8322a','puttee',{shin:'#5a6a3a'}):U('#5f6a44','#5f6a44','cap','#5f6a44','#b8322a','boots');
    if(c==='in')return y<1948?sb('uk',y):U('#5a6248','#5a6248','beret','#5a6248','#5a6248','boots');
    return sb(c,y);};})();
