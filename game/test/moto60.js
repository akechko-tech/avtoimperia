// 0.60, этап 9, часть 2: мотоциклы и мотороллеры 1930–1960 — каталог, эталоны соперников, марки шести прежних стран
require('./harness.js')(`
let bad=0,n=0;const CK=(c,t)=>{n++;if(!c){bad++;console.log('  FAIL',t);}else console.log('  ok ',t);};
newGame('custom','it','Т','normal');
const ME=ENGINES.filter(e=>e.moto),MF=CHASSIS.filter(c=>c.moto);
CK(['me12','me13','me14','me15','me16','me17','me18'].every(id=>ME.some(e=>e.id===id))&&ME.filter(e=>e.y>=1930&&e.y<=1960).length===10/* 0.80: ещё мотор мотороллера me27 (Honda Juno K, 1954, 8.29) и мотор Dream D me49 (1949, 8.23) */&&ME.some(e=>e.id==='me26'&&e.y===1946&&e.mp),'девять мотоциклетных моторов 1930–1960 годов (с 0.80 — и моторчик мопеда 1946 года, и мотор мотороллера 1954 года)');   /* 0.80: после 1960 года моторов стало больше (игра до 2000 года) */
CK(ME.filter(e=>e.y>=1930).every(e=>MF.some(f=>f.y<=e.y&&f.max>=e.hp)),'у каждого мотора мотоцикла 1930–1960 годов в его год есть рама, которая его держит');
CK(BODIES.some(b=>b.moto&&b.scooter&&b.y===1946)&&MF.some(f=>f.id==='mf10'&&f.y===1946),'мотороллер: кузов и несущая рама Vespa 1946 года');
CK(GEARBOX.some(g=>g.moto&&g.id==='mt6'&&g.y===1929)&&GEARBOX.some(g=>g.moto&&g.id==='mt7'&&g.y===1958),'ножное переключение Velocette (1929) и сцепление Super Cub (1958)');
{const W=(k,y)=>refWith('kr',()=>rivalCar(k,y))[1];   /* 0.80: мировые ряды (у Кореи своих нет); мотороллер и мопед — свои классы */
 CK(W('moped',1959)==='Honda Super Cub'&&/^(Vespa|Lambretta)/.test(W('scooter',1951))&&W('moto',1951)==='DKW RT 125'&&W('moside',1945).startsWith('BMW R 75'),'эталоны соперников: мотороллер 1951 года — '+W('scooter',1951)+', мопед 1959-го — Super Cub, мотоцикл — DKW RT 125, BMW R 75 с коляской в войну');}
// марки: соперники занимают 92 % рынка мотоциклов в каждый год 1930–1960 в шести прежних странах
{const bad2=[];for(const c of ['us','uk','fr','de','it','ru'])for(let y=1930;y<=1960;y++){G.y=y;G.m=6;const S=mktAt(MKT_MOTO[c],yf(G))/* 0.80: весь рынок двухколёсных по ряду игры — теперь он делится на четыре класса */,R=MCOMPS[c].reduce((a,cp)=>a+compVol(cp,G),0);if(S>0&&Math.abs(R/S-0.92)>0.02)bad2.push(c+' '+y+' '+Math.round(R/S*100)+'%');}
  CK(!bad2.length,'соперники — 92 % рынка мотоциклов во все годы 1930–1960'+(bad2.length?': '+bad2.slice(0,6).join(', '):''));}
const V=MCOMPS.it.find(c=>/Vespa/.test(c.n));G.y=1948;G.m=6;const v48=compVol(V,G);G.y=1945;
CK(compVol(V,G)===0&&v48>15000&&v48<25000,'Vespa: до 1946 года нет, в 1948-м — около 20 тысяч ('+Math.round(v48)+')');
G.y=1955;const vin55=compVol(MCOMPS.uk.find(c=>c.n==='Vincent'),G);G.y=1956;const vin56=compVol(MCOMPS.uk.find(c=>c.n==='Vincent'),G);G.y=1955;CK(compVol(MCOMPS.us.find(c=>c.n==='Indian'),G)===0&&vin55>0&&vin56===0&&compVol(MCOMPS.uk.find(c=>c.n==='Douglas'),G)>0,'Indian закрыт после 1953 года, Vincent — после 1955-го; Douglas в 1955 году ещё работает');
G.y=1958;CK(compVol(MCOMPS.uk.find(c=>c.n==='Douglas'),G)===0&&compVol(MCOMPS.de.find(c=>c.n==='Adler'),G)===0,'Douglas и Adler — после 1957 года нет');
G.y=1937;CK(compVol(MCOMPS.ru.find(c=>c.n==='Ижмаш'),G)>0&&compVol(MCOMPS.ru.find(c=>/Л-300/.test(c.n)),G)>0&&compVol(MCOMPS.ru.find(c=>/Ирбит/.test(c.n)),G)===0,'СССР 1937 года: ИЖ и Л-300; ирбитского М-72 ещё нет');
G.y=1947;CK(compVol(MCOMPS.de.find(c=>c.n==='DKW'),G)===0&&compVol(MCOMPS.de.find(c=>c.n==='NSU'),G)>0,'DKW в 1946–1948 годах на западе не выпускает (Цшопау — в советской зоне)');
CK(MCOMPS.it.every(cp=>cp.fk)&&MCOMPS.ru.every(cp=>cp.fk),'у всех мотоциклетных марок свой ключ закрытия');
console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+n+')');
`);
