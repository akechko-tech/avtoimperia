// 84.8: гоночные машины до 1914 года — мощность и вес по источникам, паритет фирмы с полем, темп живого заезда против истории, паспорт гонки.
require('./_sv83.js');require('./_race83.js');global.__SV=require('./saves.js').read('ms-1903-08');require('./harness.js')(`{${PRE83}${RPRE83}
const S=(n,y,p)=>carStats(aiCarMd(y,n),p||2,y);
for(const [n,y,hp] of [['Mors',1901,60],['Panhard et Levassor',1901,40],['Mors',1902,60],['Panhard et Levassor',1902,70],['Mors',1903,70],['Mercedes',1903,90],['Renault',1903,30],['De Dietrich',1903,45],['Brasier',1904,80],['Mercedes',1904,98],['FIAT',1905,110],['Renault',1906,105],['FIAT',1906,135],['Itala',1906,110],['Mercedes',1908,135],['Peugeot',1912,148],['Mercedes',1914,115],['Peugeot',1914,112],['Vauxhall',1914,130],['Opel',1914,105]]){const s=S(n,y);CK(Math.abs(s.hp/hp-1)<.15,n+' '+y+': '+Math.round(s.hp)+' л. с., '+s.kg+' кг, '+Math.round(s.vmax*3.6)+' км/ч (источник '+hp+')');}
CK(new Set(['Panhard et Levassor','Mors','Mercedes','Renault','De Dietrich'].map(n=>Math.round(S(n,1903).hp))).size>=4,'заводы 1903 года — разные');
CK(Math.abs(S('Renault',1906).kg-185-985)<6&&S('Darracq',1906).kg<S('FIAT',1906).kg-100,'вес по протоколу Гран-при 1906 года');
// паспорт: наибольшая скорость выше средней победителя
let n=0,nb=0;RACES.filter(r=>r.y>=1899&&r.y<=1914&&!r.match&&!r.ser81&&['road','circuit'].includes(r.t)).forEach(r=>{const P=pass80(r);if(!P||!(P.avg>20))return;n++;const v=aiTopSpeed(r.y)*3.6;if(v<P.avg*1.05){nb++;console.log('  ',r.key,P.avg,Math.round(v));}});CK(n>20&&nb===0,'гонок с известной средней — '+n+', все по силам машинам');
// фирма с теми же деталями — вровень с полем; серийная не меняется; после 1927-го — ничего
for(const y of [1901,1903,1906,1908,1912,1914,1919,1924]){const a=aiCarMd(y,''),m=Object.assign({},a,{id:5});delete m.er87;const p=rankOf(m,2,y)/rankOf(aiCarMd(y),2,y);CK(p>.94&&p<1.07,y+': фирма на тех же деталях — '+p.toFixed(2)+' от поля');}
{const m=Object.assign({},aiCarMd(1903,''),{id:5});delete m.er87;CK(carStats(m,0,1903).hp<20,'серийная 1903 года — '+carStats(m,0,1903).hp.toFixed(0)+' л. с.');const a=carStats(aiCarMd(1930,'Bugatti'),2,1930);CK(!aiCarMd(1930,'Bugatti').er87,'с 1927 года — как было: '+a.hp.toFixed(0));}
// машина автора
{G=migrate(JSON.parse(JSON.stringify(__SV)));const C=G.racer.car,s=carStats(C.md,1,1903);CK(/Simplex 60/.test(C.name)&&Math.abs(s.hp-63)<4&&s.kg>1100&&s.kg<1250,'«Mercedes Simplex 60» автора: '+s.hp.toFixed(0)+' л. с., '+s.kg+' кг, '+Math.round(s.vmax*3.6)+' км/ч');}
for(const y of [1901,1903,1908,1912]){SEED(3);racerNew('custom','fr',y,'Т','normal');G.pending=[];const L=racerCarOffers(G);CK(L.every(c=>rcCarStats(c,y).hp>=(y<1902?15:30)),y+': гараж — '+L.map(c=>c.name+' '+Math.round(rcCarStats(c,y).hp)).join('; '));}
// живой темп: лучшая машина поля против средней победителя
playerControl=(c,dt)=>aiControl(c,R.trk,dt);
for(const k of ['pm1903-1903','gb1903-1903','gpacf-1906','gpacf-1908','lyon1914-1914']){const rc=RACES.find(r=>r.key===k);SEED(8);G.y=rc.y;G.m=rc.m;G.raceDone={};RRS=null;
 const md=Object.assign({},aiCarMd(rc.y,'Mercedes'),{name:'M'});startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md,prep:2,tyre:'hard',gear:0,works:''}]});R.keep83=1;const cars=R.cars,len=R.trk.raceLen||R.trk.len;GO83(600);const F=cars.filter(c=>c.fin!=null&&!c.dnf).map(c=>len/(c.fin-(c.t0||0))*3.6).sort((a,b)=>b-a),H={'pm1903-1903':105,'gb1903-1903':79,'gpacf-1906':101,'gpacf-1908':111,'lyon1914-1914':106}[k];CK(F.length>=3&&F[0]>H*.6&&F[0]<H*1.45,k+': лучший — '+(F[0]||0).toFixed(0)+' км/ч, в истории средняя '+H+'; доехали '+F.length+' из '+cars.length);R=null;}
// паспорт читается
{let nb=0;RACES.forEach(r=>{const h=passHTML80(r);if(/%[0-9A-F]{2}|…|\\(S\\d/.test(h)){nb++;if(nb<6)console.log('  ',r.key,h.replace(/<[^>]+>/g,' ').match(/.{0,40}(?:%[0-9A-F]{2}|…|\\(S\\d).{0,20}/)[0]);}});CK(nb===0,'обрывов и кодов в паспортах: '+nb);const h=passHTML80(RACES.find(r=>r.key==='pm1903-1903'));CK(/Фернан Габриэль \\(Mors «Dauphin»\\)/.test(h)&&/Paris–Madrid race/.test(h),'Париж — Мадрид: по-русски');}
END('early87');}`);
