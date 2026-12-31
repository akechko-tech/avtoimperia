// 0.88 (88.4): свои изображения без браузера — размеры в сохранении, чистка чужого, код партии с фото и без, раскраска ≤ 4 КБ, полка, код раскраски
require('./_sv83.js');
require('./harness.js')(`{${PRE83}
try{
 const B64=n=>'data:image/jpeg;base64,'+'A'.repeat(n);
 LOAD('ms-1906-05');const n0=JSON.stringify(G).length;
 img88Set('me','data:image/jpeg;base64,'+'Q'.repeat(400000),B64(6000),G);const n1=JSON.stringify(G).length;
 CK(n1-n0<=8192,'портрет: сохранение выросло на '+(n1-n0)+' знаков, не больше 8 КБ');CK(!JSON.stringify(G).includes('QQQQQQQQ'),'полный снимок в сохранение не попал');
 const s2=migrate(JSON.parse(JSON.stringify(G)));CK(s2.pics88&&s2.pics88.me&&s2.pics88.me.t.length===G.pics88.me.t.length,'загрузка портрет не теряет');CK(face88Id(s2)==='me88'+G.pics88.me.k,'лицо в заезде — по этому снимку');
 // чужие и испорченные записи в сохранении
 const bad1=JSON.parse(JSON.stringify(G));bad1.pics88={me:{k:'p1',t:'javascript:alert(1)'},"x<y":{k:'q',t:B64(10)},art:{a1:{k:'a1',t:B64(9000)},a2:{k:'zz',t:B64(10)},a3:{k:'a3',t:B64(100)}}};bad1.liv88={me:{c1:'red;x',on:1,L:[{t:'txt',s:'S',v:'<b>x</b>',x:9,y:'q',c:'url(x)'},{t:'hack'},null]},zz:{L:[]}};
 const g1=migrate(bad1),T1=JSON.stringify([g1.pics88,g1.liv88]);CK(!/javascript|x<y|<b>|url\\(|hack|zz/.test(T1),'чужое из сохранения вычищено: '+T1.slice(0,200));CK(g1.pics88.art.a3.t&&!(g1.pics88.art.a1||{}).t&&!g1.pics88.art.a2,'картинка больше 6 КБ не берётся, малая остаётся');
 // код «без фото»
 const t0=JSON.stringify(G);CK(pics88Has(t0)&&!pics88Has(pics88Strip(t0)),'код без фото картинок не содержит');let j=null;try{j=JSON.parse(pics88Strip(t0));}catch(e){}CK(j&&j.y===G.y&&j.racer.name===G.racer.name,'код без фото — целая партия');
 // не больше 60 КБ всех маленьких копий
 const many=JSON.parse(t0);many.pics88={me:{k:'p1',t:B64(6000)},art:{}};for(let i=0;i<30;i++)many.pics88.art['a'+i]={k:'a'+i,t:B64(6000)};const g2=migrate(many);CK(JSON.stringify(g2.pics88).length<=61440,'маленькие копии вместе ≤ 60 КБ: '+JSON.stringify(g2.pics88).length);
 // раскраска из 12 слоёв на сторону
 LOAD('ms-1906-05');const Q=liv88Get(G,'me');Q.c1='#1d4d35';Q.on=1;const kinds=['line','band','diag','chk','shp','txt','mark'];for(const s of ['S','T','N','B'])for(let i=0;i<12;i++)Q.L.push({t:kinds[i%7],s,x:.1+i*.07,y:.5,w:.1,h:.2,a:i*5,c:'#f2c81e',...(kinds[i%7]==='shp'?{v:'star'}:kinds[i%7]==='txt'?{v:'Имя'}:{})});
 Q.mk={f:'shield',g:'swallow',c1:'#f4f3ee',c2:'#b3171a'};const len=JSON.stringify(Q).length;CK(len<=4096,'48 слоёв — '+len+' знаков, рамка 4 КБ');CK(JSON.stringify(Q.mk).length<1024,'знак — меньше 1 КБ');
 const g3=migrate(JSON.parse(JSON.stringify(G)));CK(g3.liv88.me.L.length===48&&g3.liv88.me.mk.g==='swallow'&&g3.liv88.me.on===1,'раскраска переживает загрузку');
 // код раскраски — на чистое устройство вместе с картинкой
 G.pics88={art:{a7:{k:'a7',t:B64(3000)}}};Q.L.push({t:'img',s:'S',x:.5,y:.5,h:.4,v:'a7'});const code=liv88Code(G,shelf88Take(G,'me','Комета'));CK(/^AVL1:/.test(code),'код раскраски');
 const M=LOAD('ford-1957-06');delete M.pics88;const q=liv88FromCode(M,code);CK(q&&q.n==='Комета'&&q.L.length===49&&q.c1==='#1d4d35','код читается на чистом устройстве');CK(M.pics88&&M.pics88.art.a7.t===B64(3000),'картинка пришла с кодом');
 CK(liv88FromCode(M,'AVL1:@@')===null&&liv88FromCode(M,'')===null&&liv88FromCode(M,'AVL1:'+btoa('[1,2]'))===null,'чужой текст — не раскраска');
 // полка — не больше десяти
 LOAD('ms-1906-05');G.liv88={shelf:Array.from({length:14},(_,i)=>({n:'р'+i,c1:'#1d4d35',L:[]}))};CK(migrate(JSON.parse(JSON.stringify(G))).liv88.shelf.length===10,'на полке десять раскрасок');
 // раскраска переходит на другую машину: слои одни и те же, машина новая
 LOAD('ms-1906-05');Object.assign(liv88Get(G,'me'),{c1:'#1d4d35',on:1,L:[{t:'line',s:'T',y:.5,w:.2,c:'#f2c81e'}]});for(const y of [1906,1955,1985]){const md=aiCarMd(y,'');G.y=y;const S=racerSpec88(md,y);CK(S.color==='#1d4d35'&&(S.liv88||[]).length===1,'раскраска на машине '+y+' года');}
 function racerSpec88(md,y){const Q=liv88Use(liv88Get(G,'me'),null);return modelSpec(Object.assign({},md,{liv88:Q}),2,y,{num:7});}
}catch(e){CK(false,'ошибка: '+(e&&e.stack||e));}
END('img88');}`);
