/* ================= 0.83 · 83.22, 83.34: ВНЕДОРОЖНИК ДО 1975 ГОДА =================
   Автор: «Толкают в люкс». Было: своего рынка в США до 1975 года нет, внедорожник продают вместе с седанами, а сравнивают с Range Rover 1970 года — и «Роскошный» выгоден всегда.
   Стало: в США свой рынок с 1946 года (10e3-suv81.js), соперники — машины своих лет, а где рынка нет — тот, кого в этом классе покупают (Cadillac, Pontiac).
   Годы и мощности машин — по статьям Википедии о моделях; мощность — у самого ходового мотора года, насколько известно. */
{const add=(c,k,L)=>{REF80[c]=REF80[c]||{};const o=REF80[c][k]||[],y1=o.length?o[0].y:9999;REF80[c][k]=L.filter(r=>r.y<y1).map(r=>({...r,src81:1,t:Math.max(r.t||0,0)||undefined})).concat(o);};
 const jw={d:{b:'b77'}};
 add('us','suv',[{y:1946,n:'Jeep Station Wagon',hp:63,mk:'Jeep',t:1962},{y:1954,n:'Jeep Station Wagon',hp:115,mk:'Jeep',t:1962},{y:1963,n:'Jeep Wagoneer',hp:140,mk:'Jeep',t:1968},{y:1966,n:'Ford Bronco',hp:105,mk:'Ford',t:1968,alt:{n:'International Scout 800',hp:93,mk:'International'}},{y:1969,n:'Chevrolet Blazer',hp:155,mk:'Chevrolet',t:1983,alt:{n:'International Scout II',hp:140,mk:'International'}}]);
 add('us','suvp',[{y:1945,n:'Jeep CJ-2A',hp:60,mk:'Jeep',t:1954},{y:1955,n:'Jeep CJ-5',hp:75,mk:'Jeep',t:1984},{y:1961,n:'International Scout 80',hp:93,mk:'International',t:1984}]);
 add('us','suvl',[{y:1966,n:'Jeep Super Wagoneer',hp:270,mk:'Jeep',t:1986}]);
 add('uk','suvp',[{y:1948,n:'Land Rover',hp:50,mk:'Land Rover',t:1976}]);add('uk','suv',[{y:1948,n:'Land Rover Station Wagon',hp:52,mk:'Land Rover',t:1969}]);
 add('jp','suv',[{y:1951,n:'Toyota Land Cruiser',hp:85,mk:'Toyota',t:1959},{y:1960,n:'Toyota Land Cruiser 40',hp:125,mk:'Toyota',t:1981,alt:{n:'Nissan Patrol',hp:125,mk:'Nissan'}}]);
 add('ru','suv',[{y:1953,n:'ГАЗ-69',hp:55,mk:'ГАЗ',t:1976}]);add('ru','suvp',[{y:1953,n:'ГАЗ-69',hp:55,mk:'ГАЗ',t:1976}]);}
/* мировой ряд до 1970 года: первая строка — Range Rover; на годы раньше неё — «из будущего» */
for(const [k,L] of [['suv',[[1946,'Jeep Station Wagon',63],[1960,'Toyota Land Cruiser 40',125]]],['suvp',[[1945,'Jeep CJ-2A',60],[1955,'Jeep CJ-5',75]]],['suvl',[[1946,'Jeep Station Wagon',63],[1966,'Jeep Super Wagoneer',270]]]]){RIVAL_CAR[k]=L.filter(r=>r[0]<RIVAL_CAR[k][0][0]).map(([y,n,hp])=>[y,n,{...refWorld(()=>rivalCar('middle',y))[2],e:refEngine80(Math.min(hp,(byId(CHASSIS,'c15').max||hp)*0.9),y,null),c:'c15',b:y>=1949?'b41':refWorld(()=>rivalCar('middle',y))[2].b,rhp:hp,awd83:1}]).concat(RIVAL_CAR[k]);}
/* полный привод на длинной раме: в каталоге до 1970 года такого узла нет (короткая рама «Виллиса» держит 80 сил), у соперника он отмечен особо */
{const f0=offroad81;offroad81=function(md){return md&&md.awd83?0.9:f0(md);};}
{const f0=rivalDesign;rivalDesign=function(kind,y){const d=f0(kind,y);delete d.awd83;return d;};}
// где своего рынка нет, покупатель сравнивает с тем, что покупают в этом классе: в «Люксе» — с Cadillac, в «Среднем» — с Pontiac
const OUT83=Object.assign({},SUVT81_OUT,MVN82_OUT,{exo:'sport'});
function kindMkt83(k){const o=OUT83[k];if(!o||typeof G==='undefined'||!G||!G.y)return k;try{return segAnnual(refLand(),k,G)>0?k:o;}catch(e){return k;}}
{const f0=rivalKind;rivalKind=function(md){return kindMkt83(f0(md));};}
{const f0=kindKey;kindKey=function(md){return kindMkt83(f0(md));};}
/* отношение к внедорожнику: до середины 1970-х богатый покупатель видит в нём грузовик (Super Wagoneer по цене «Кадиллака» — около 370 штук в год); своя роскошная модель сдвигает это сама,
   не больше чем на треть пути и только с годами в выпуске (оценка) */
const SUVPR83={1946:.55,1966:.6,1975:.75,1985:.92,1992:1};
function suvPrest83(md,s){const b=segOf(md);if(b!=='suvl')return 1;const f=tabAt(SUVPR83,yf(s));if(f>=1)return 1;const age=md.launched!==undefined&&md.launched!==null&&!md.ref?Math.max(0,(mi(s)-md.launched)/12):0;return f+(1-f)*Math.min(1/3,age/15);}
{const f0=classCompare;classCompare=function(md,s){const C=f0.apply(this,arguments);try{if(C&&!C.pr83&&s&&s.y&&!isTruck(md)&&!isMoto(md)){const f=suvPrest83(md,s);if(f<0.999){C.S*=f;C.pr83=f;}}}catch(e){errQuiet(e);}return C;};}
{const f0=xScoreData;xScoreData=function(md,s){const D=f0.apply(this,arguments);try{const C=D&&D.C;if(C&&C.pr83){const i=D.X.findIndex(r=>r.rest);if(i>=0){const r=D.X[i];r.f/=C.pr83;if(Math.abs(r.f-1)<0.002)D.X.splice(i,1);}D.X.push({l:'Отношение к вездеходу: богатый покупатель пока видит в нём грузовик',sa:'смягчается к 1990-м и с годами вашей модели',f:C.pr83});}}catch(e){errQuiet(e);}return D;};}
/* под кнопкой уровня — цена класса, сбыт и прибыль: видно, куда игра зовёт и почему (83.34 п. 7) */
const LVF83=new Map();
function lvFc83(d,k,s){const t=KIND_TRIM[k];if(!t)return null;const key=[mi(s),k,d.e,d.g,d.c,d.w,d.k,d.b,(d.eq||[]).join('.'),Math.round(s.cash/1e6)].join('|');if(LVF83.has(key))return LVF83.get(key);if(LVF83.size>60)LVF83.clear();let r=null;try{const md={...d,t,id:-11,made:0,vol:20,launched:mi(s),status:'prod',price:0};md.price=Math.round(refPrice(md,s)/10)*10;
    md.vol=Math.max(3,forecastDemand(md,s));const EQ=eqPrice(md,s);if(EQ&&EQ.P>0)md.price=Math.round(EQ.P/10)*10;const q=forecastDemand(md,s);md.vol=Math.max(3,q);r={q,p:md.price,m:q*(md.price*(1-dMargin(s))-unitCost(md,s))};}catch(e){errQuiet(e);}LVF83.set(key,r);return r;}
{const f0=bodyClassSib82;bodyClassSib82=function(d,s,kind){let h=f0.apply(this,arguments);if(!h)return h;try{h=h.replace(/data-act="dclass" data-v="(\w+)">([^<]*)<small>([^<]*)<\/small>/g,(m,k,n,p)=>{const r=lvFc83(d,k,s);return r?`data-act="dclass" data-v="${k}">${n}<small>${p}</small><small class="${r.m<0?'bad':''}">≈ ${fmtD(r.q)} в мес. · ${r.m<0?'−':'+'}$${nowShort(Math.abs(r.m))}</small>`:m;});}catch(e){errQuiet(e);}return h;};}
{const M={'Range Rover':'Range Rover Classic','Jeep Wagoneer':'Jeep Wagoneer (SJ)','Jeep Super Wagoneer':'Jeep Wagoneer (SJ)','Jeep Station Wagon':'Willys Jeep Station Wagon','Jeep CJ-2A':'Jeep CJ','Jeep CJ-5':'Jeep CJ','International Scout 80':'International Scout','International Scout 800':'International Scout','International Scout II':'International Scout','Chevrolet Blazer':'Chevrolet K5 Blazer','Toyota Land Cruiser 40':'Toyota Land Cruiser (J40)','Land Rover Station Wagon':'Land Rover Series','ГАЗ-69':'GAZ-69'};Object.assign(REF_IMG,M);
 const f0=allTitles;allTitles=function(){const L=f0.apply(this,arguments);for(const k in M)if(!L.includes(M[k]))L.push(M[k]);return L;};}
// «Суперкар» до Jaguar XK120 (1948): машина своих лет
if(RIVAL_CAR.exo&&RIVAL_CAR.exo[0][0]>1946)RIVAL_CAR.exo=[[1946,'Alfa Romeo 6C 2500 Super Sport',{...refWorld(()=>rivalCar('sport',1946))[2],rhp:110}]].concat(RIVAL_CAR.exo);
/* подбор внедорожника: когда прибыльного нет, он сводил расходы к нулю и ставил мотор в 9 л. с. — теперь не слабее 0,6 мотора соперника */
{const f0=autoDesign;autoDesign=function(kind,s,base,opt){const d=f0.apply(this,arguments);try{if(d&&SUVT81_P[kind]&&!isTruck(d)){const rh=refHpOf(rivalRef(d,s.y)),h=byId(ENGINES,d.e);if(rh>0&&h&&engineHp(h,d)<0.6*rh){let b=null;for(const x of partsFor('e',s,false,d)){const hp=engineHp(x,d);if(!(hp>=0.6*rh))continue;const m={...d,e:x.id};const v=classScore(m,s,s.country)/Math.sqrt(unitCost(m,s));if(!b||v>b.v)b={v,e:x.id};}if(b)d.e=b.e;}}}catch(e){errQuiet(e);}return d;};}
