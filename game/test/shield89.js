// 0.89 (89.18): щит достижения — разметка на русском и английском, число полностью, пять металлов, оборот, не взятая, файлы рамок и шрифтов
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'../../docs/img/shield');
require('./_sv83.js');
global.SHF={fr:['bronze','red','blue','violet','plat'].map(m=>{const f=path.join(D,'fr-'+m+'.webp');return [m,fs.existsSync(f)?fs.statSync(f).size:0];}),font:fs.existsSync(path.join(D,'f'))?fs.readdirSync(path.join(D,'f')):[],pic:fs.readdirSync(D).filter(f=>/\.webp$/.test(f)&&!/^fr-/.test(f)).map(f=>[f,fs.statSync(path.join(D,f)).size]),
  apk:fs.readFileSync(path.join(__dirname,'../../.github/workflows/build-apk.yml'),'utf8')};
require('./harness.js')(`{${PRE83}
try{
 SHF.fr.forEach(([m,n])=>CK(n>20000&&n<=120*1024,'рамка '+m+': '+n));CK(SHF.pic.some(p=>p[0]==='crosley-cc-1948.webp'),'картина Crosley на месте');SHF.pic.forEach(([f,n])=>CK(n<=120*1024,'картина '+f+': '+n));
 CK(SHF.font.length>=10&&SHF.font.some(f=>/cyrillic/.test(f)),'шрифты рядом с игрой');CK(/docs\\/img\\/shield/.test(SHF.apk),'щиты попадают в приложение');
 LOAD('duryea-1908-10');const md=G.models.find(m=>m.status==='prod')||G.models[0];
 const S=o=>Object.assign({id:'cars',metal:'red',rare:'Редкая',brand:'Crosley',sub:['Crosley Motors','Marion · Indiana · USA'],head:'Выпущено машин:',num:'10 000',lines:['Вы повторили путь Crosley:','около 84 тыс. машин','Впереди — Edsel'],plate:'CROSLEY CC · 1948',plate2:'Самая массовая модель',icon:'car',hist:{who:'Crosley',story:'Рассказ <b>',end:'Конец.',src:'https://en.wikipedia.org/wiki/Crosley'},mine:{carId:md.id,y:1908,m:9,race:'',text:'Своё'}},o);
 const txt=h=>h.replace(/<style[\\s\\S]*?<\\/style>/g,'').replace(/<[^>]+>/g,' ');
 for(const m of ['bronze','red','blue','violet','plat']){const h=shield89HTML(S({metal:m}));CK(h.includes('fr-'+m+'.webp')&&!/undefined|NaN/.test(h),'щит '+m);CK(/10\\u00a0000/.test(h),'число полностью');}
 CK(shield89HTML(S({metal:'чужой'})).includes('fr-red.webp'),'неизвестный металл — обычное золото');
 const h=shield89HTML(S());CK(h.includes('sh89-b')&&h.includes(esc(md.name))&&h.includes('Своё')&&h.includes('Рассказ &lt;b&gt;'),'оборот: своя машина и рассказ, разметка из текста не проходит');CK(h.includes('data-own'),'на обороте — картина своей машины');
 CK(!/href="javascript/.test(shield89HTML(S({hist:{who:'x',src:'javascript:alert(1)'}}))),'ссылка — только http');
 const em=shield89HTML({head:'Побед:',num:5});CK(!/undefined|NaN|null/.test(em),'пустые поля не ломают');
 const off=shield89HTML(S({cond:'Выпустите 10 000 машин'}),{small:1,off:1});CK(/Не взято/.test(off)&&!/Вы повторили/.test(off)&&!/Crosley Motors/.test(off)&&!off.includes('sh89-b"'),'не взятая: силуэт и цифра, без истории');
 const big=shield89HTML(S({cond:'Выпустите 10 000 машин'}),{off:1});CK(/Выпустите 10 000 машин/.test(big),'не взятая крупно: условие');
 // длинные строки: до измерения — оценка, крупнее места не бывает
 for(const [q,v] of [['num','10 000 000'],['brand','Isotta Fraschini'],['rare','ЛЕГЕНДАРНАЯ'],['rare','Extraordinary'],['plate','MERCEDES-BENZ W196 STROMLINIENWAGEN · 1954']]){const x=shield89HTML(S({[q]:v}));const re=/data-m="(\\d+)" data-f="([\\d.]+)" data-l="[\\d.]+" style="font:[^']*?([\\d.]+)px[^"]*"[^>]*>([^<]+)</g;let m,ok=true,seen=0;while(m=re.exec(x))if(m[4].replace(/\\u00a0/g,' ').toLowerCase()===v.toLowerCase()){seen++;if(+m[3]*.5*v.length>+m[1]*1.15)ok=false;}CK(seen&&ok,'ужимается: '+v);}
 // место действия, год, страна, машина
 CK(sh89Kind(S())==='factory'&&sh89Kind(S({icon:'flag'}))==='track'&&sh89Kind(S({icon:'gauge'}))==='beach'&&sh89Kind(S({icon:'plane'}))==='airfield'&&sh89Kind(S({icon:'ship'}))==='port'&&sh89Kind(S({icon:'town'}))==='town'&&sh89Kind(S({icon:'plane',scene:'sea'}))==='sea','места по теме');
 CK(sh89Year(S())===1948&&sh89Year(S({plate:'STUTZ BEARCAT',plate2:'',lines:['','титулы 1913, 1915 годов']}))===1913&&sh89Year(S({plate:'SUNBEAM 1000 HP · 1927'}))===1927,'год — с таблички, не из «1000 HP»');
 CK(sh89Cc(S())==='us'&&sh89Cc(S({brand:'Lotus',plate:''}))==='uk'&&sh89Cc(S({brand:'Škoda',plate:''}))==='cz'&&sh89Cc(S({c:'fr',plate:'',brand:''}))==='fr'&&sh89Cc(S({c:'hu',brand:'СИС',plate:'RENAULT AK 90CV · 1906',car:'Renault AK 90CV'}))==='fr','страна марки');
 const sp=(o,kind,y)=>sh89Spec3(S(o),{kind,y,cc:'us'});CK(sp({icon:'cup'},'track',1915).style==='gp1912'&&sp({icon:'flag'},'track',1993).style==='gp1925'&&sp({icon:'moto'},'factory',1938).style==='moto','машина по типу и году');
 const t=sp({brand:'Ford',plate:'MODEL T · 1914'},'factory',1914);CK(t.y>=1908&&t.y<=1916&&(t.lg==='ford_t'||t.b==='b3'),'Ford 1914 года — «Модель T»: '+t.key);CK(sp({num:1},'track',1909).mech===0,'без людей');
 // очередь поздравлений: есть achSpec89 — щит, нет — прежняя карточка
 CK(sh89Spec({t:'x'})===null,'старая запись — прежняя карточка');{const h=shield89HTML(S({brand:'ПРОСТ',lines:['','одна строка','']}));CK(/italic 700/.test(h)&&!/<text[^>]*>\\s*<\\/text>/.test(h),'фамилия прописными, пустых строк нет');}CK(sh89Spec({spec:S()}).num==='10 000','готовый spec принимается');
 CK(shield89HTML(S({icon:'moto'})).includes(SH89_IC.moto.slice(0,40)),'знак мотоцикла');
 // впереди у автогонщика — автогонщик, у мотогонщика — мотогонщик; нет такого — только число
 LOAD('duryea-1908-10');{const D=def89('me:world'),i50=D.st.indexOf(50),sp=achSpec89(G,'me:world',i50);CK(/Прост/.test(sp.hist.who)&&sp.lines[2]==='Впереди — 100 побед','Прост: впереди — '+sp.lines[2]);let bad=[];for(const l of LV89)for(const who of ['me','firm']){const k=who+':'+l,st=def89(k).st;for(let i=0;i<st.length-1;i++){G.ach89c={};for(const h of achRows89(G,k,i)){G.ach89c[k+'|'+i]=h.id;const n=next89(G,k,i+1,h);if(h.t==='drv'&&n&&(n.kind==='moto')!==(h.kind==='moto'))bad.push(h.who+' → '+n.who);}}}G.ach89c={};CK(!pick89(G,'me:world',D.st.indexOf(100)),'сто побед автогонщика — без мотогонщика на лице');CK(!bad.length,'мото и авто не смешаны: '+bad.slice(0,3).join('; '));}
}catch(e){CK(false,'исключение: '+(e&&e.stack||e));}
END('shield89');}`);
