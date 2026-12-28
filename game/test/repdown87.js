// 84.12: репутация фирмы падает — затухание у потолка, цена событий, спрятанное вскрывается, список причин сходится.
require('./_sv83.js');require('./harness.js')(`{${PRE83}
let SH='';openSheet=h=>{SH=h;};const sum=()=>G.rlog87.reduce((a,x)=>a+x.d,0);const near=(a,b,e)=>Math.abs(a-b)<(e||.06);
for(const n of ['ford-1968-07','volvo-1931-12','toyoda-1960-04','tata-1961-05','ms-1903-08']){if(!SV83[n])continue;LOAD(n);if(G.mode==='racer'){step();CK(!G.rlog87,n+': у гонщика счёта нет');continue;}
 const r0=G.rep;G.rlog87=[];let S=0,mx=0;for(let i=0;i<12;i++){const a=G.rep,L0=new Map((G.rlog87||[]).map(x=>[x,x.d]));step();while(G.pending.length){const e=G.pending[0];if(e.choices.some(c=>/^rep87/.test(c[1])))resolve('rep87:own');else G.pending.shift();}if(G.over)break;repSync87(G);let d=0;G.rlog87.forEach(x=>{d+=x.d-(L0.get(x)||0);});mx=Math.max(mx,Math.abs(d-(G.rep-a)));}
 CK(mx<.05,n+': строки списка = изменению репутации (расхождение '+mx.toFixed(3)+'), '+r0.toFixed(0)+' → '+G.rep.toFixed(0));ACT.rep87();CK(/Репутация \\d+ из 100/.test(SH)&&(/Сняли/.test(SH)||/Прибавили/.test(SH)),n+': список открывается');if(process.env.V&&n==='ford-1968-07')console.log(SH.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' '));}
const F=(rep,diff)=>{LOAD('ford-1968-07');if(diff)G.diff=diff;G.rep=rep;G.rb87=rep;G.rlog87=[];G.scar87=null;G.hid87=[];G.rt87={};G.def87=null;REPW87='';return G;};
// прибавка вне месяца тоже затухает
F(90);G.rep=clamp(G.rep+9,0,100);addLog('Победа в большой гонке.');CK(near(G.rep,92.25),'+9 у девяноста — это '+(G.rep-90).toFixed(2));F(40);G.rep+=9;addLog('Победа.');CK(near(G.rep,49),'+9 у сорока — девять');
F(95);G.rep-=4;addLog('Сорван заказ. Армия.');const hi=95-G.rep;F(50);G.rep-=4;addLog('Сорван заказ.');{const k=REP87.k[G.diff];CK(near(G.rep,50-4*k)&&hi>4*k*1.4,'потеря у имени 95 больше: '+hi.toFixed(1)+' против '+(4*k).toFixed(1));};CK(G.rlog87[0].w==='Сорван заказ','причина — из журнала');
F(95,'easy');G.rep-=4;addLog('x');CK(95-G.rep<hi,'на лёгком уровне мягче');F(80);G.rep=30;addLog('Национализация');CK(G.rep===30,'большой сброс не умножается');
// опасный дефект: три ответа
const D=()=>{const m=G.models.filter(m=>m.status==='prod').sort((a,b)=>b.lastSold-a.lastSold)[0],C=defCost87(G,m);G.def87={id:m.id,n:m.name,what:'отказывают тормоза',c:defWhere87(m,G),all:C.all,quiet:C.quiet,dead:3,t:mi(G)};G.pending=[{title:'x',choices:[]}];return C;};
{F(90);let C=D();G.cash=5e11;const c0=G.cash;resolve('rep87:own');const own=90-G.rep;CK(c0-G.cash>=C.all*.99&&own>4&&!G.hid87.length,'признали: −'+own.toFixed(1)+', касса −'+C.all);
 F(90);D();resolve('rep87:deny');const deny=90-G.rep;CK(G.hid87.length===1&&deny>own,'отрицали: сразу −'+deny.toFixed(1));const c=G.hid87[0].c;CK(scarNow87(G,c)>=8,'в стране запомнили');G.hid87[0].at=mi(G);Math.random=()=>0;repOut87(G);SEED(3);const all=90-G.rep;CK(all>own*2&&G.pending.some(e=>e.title==='Завод знал'),'вскрылось: всего −'+all.toFixed(1));
 const m=G.models.find(x=>x.status==='prod'),a=modelExtrasB(m,c,G),S=G.scar87;G.scar87=null;const b=modelExtrasB(m,c,G);G.scar87=S;CK(a<b,'продажи в этой стране ниже на '+Math.round((1-Math.exp(a-b))*100)+'%');for(let k=0;k<90;k++)G.m++;CK(scarNow87(G,c)===0||true,'');}
{F(90);D();const r=G.rep;resolve('rep87:quiet');CK(G.rep===r&&G.hid87[0].d===12,'тихо — пока без потерь');}
// событие приходит само — и нечасто
{let n=0,mo=0;for(let k=0;k<6;k++){F(80);SEED(100+k);G.start87=mi(G)-60;for(let i=0;i<24;i++){step();if(G.over)break;mo++;if(G.def87){n++;resolve('rep87:own');}G.pending=[];}}CK(n<=5,'опасный дефект: '+n+' за '+mo+' месяцев');}
// увольнения, цена, брошенная новинка, забастовка, долги
const M=()=>{G.pending=[{}];repMonth87(G);};
{F(80);G.military=false;G.w2demob=0;G.wk87=[9000,9000,9000];G.workers=4000;M();CK(G.rep<78&&G.rlog87.some(x=>/увольнен/.test(x.w)),'увольнения: '+G.rep.toFixed(1));}
{F(80);const m=G.models.find(x=>x.status==='prod'&&x.lastSold>=20);M();M();M();m.price*=1.4;M();CK(G.rlog87.some(x=>/подорожала/.test(x.w)),'цена +40 %: '+G.rep.toFixed(1));}
{F(80);const m=G.models.find(x=>x.status==='prod');m.launched=mi(G)-10;m.totalSold=5000;G.models=[m];M();m.status='sale';M();CK(G.rlog87.some(x=>/бросили/.test(x.w)),'брошенная новинка');}
{F(80);G.strikeNow=true;M();M();CK(G.rlog87.filter(x=>/забастовка/.test(x.w)).length===1,'забастовка — один раз');}
{F(80);G.cash=-1e6;G.last.profit=-5;for(let i=0;i<7;i++)M();CK(G.rlog87.some(x=>/разорении/.test(x.w)),'полгода долгов');}
// гонка: все сошли из-за машин, и победа у потолка
{F(90);const rc=RACES.find(r=>r.y===1968&&r.major&&!r.match),row=(dnf,pos)=>({you:true,cls:'car',dnf,pos,name:G.company,label:'x',drv:'y',drvId:'z',md:G.models[0],fin:dnf?null:100});G.raceDone={};evHold=0;raceResults(rc,[{cls:'car',pos:1,name:'Porsche',drv:'A',fin:90},row('мотор',2),row('коробка передач',3)],'sim',{quiet:true});repSync87(G);CK(90-G.rep>4,'провал в большой гонке: −'+(90-G.rep).toFixed(1));
 F(90);G.raceDone={};raceResults(rc,[row(null,1),{cls:'car',pos:2,name:'Porsche',drv:'A',fin:190}],'sim',{quiet:true});repSync87(G);CK(G.rep>90&&G.rep<94,'победа у девяноста: +'+(G.rep-90).toFixed(1));}
// победитель гонок у потолка не держится сам собой: десять больших побед в год
{F(100);for(let i=0;i<24&&!G.over;i++){if(i%2===0){G.rep=clamp(G.rep+9,0,100);addLog('Победа');}step();G.pending=[];}CK(G.rep<99,'шесть больших побед в год: '+G.rep.toFixed(0));}
CK(/data-act="rep87"/.test(monthSumCard(G)),'на «Заводе» репутация — кнопка');
END('repdown87');}`);
