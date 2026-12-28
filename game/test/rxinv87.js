// 84.10: вклад, облигации и акции гонщика; деньги сходятся, кризисы видны, пределы стран; своё дело — вложения личные.
require('./_sv83.js');global.__SV=require('./saves.js').read('ms-1903-08');require('./harness.js')(`{${PRE83}
let SH='';openSheet=h=>{SH=h;};const near=(a,b,e)=>Math.abs(a-b)<=(e||1);
const mk=(y,c)=>{SEED(y);racerNew('custom',c||'us',y,'Тест','normal');G.pending=[];G.cash=50000;return G;};
for(const [y,c] of [[1903,'us'],[1903,'fr'],[1929,'us'],[1955,'uk'],[1955,'it'],[1985,'jp'],[1985,'de'],[1965,'in']]){mk(y,c);const A=invItems87(G);CK(A.some(o=>o.k==='dep')&&A.length>=3,y+' '+c+': '+A.map(o=>o.k+(o.why?'✗':'')).join(' '));
 for(const o of A){if(o.why)continue;const c0=G.cash,v0=invVal87(G);const ok=invDo87(G,o.k,'buy',1000);const sp=c0-G.cash,dv=invVal87(G)-v0;CK(ok&&near(sp,1000)&&dv>985&&dv<=1001,y+c+' '+o.k+': отдал '+sp+', стоит '+dv.toFixed(0));const c1=G.cash;CK(invDo87(G,o.k,'sell',1)&&G.cash-c1>970&&G.cash-c1<=1001,'  продал за '+(G.cash-c1).toFixed(0));}
 CK(near(invVal87(G),0,1),'  ничего не осталось');const h=vRxFin84(G);CK(/Вложения/.test(h)&&/data-act="inv87"/.test(h)&&!/undefined|NaN/.test(h),'  карточка');ACT.inv87({k:'dep'});CK(/data-act="inv87b"/.test(SH)&&!/undefined|NaN/.test(SH),'  окно');}
const go=n=>{for(let i=0;i<n&&!G.over;i++){step();G.pending=[];}};
{mk(1903,'us');G.racer.car=null;invDo87(G,'dep','buy',10000);const v=G.inv.dep;Math.random=()=>.99;go(12);CK(G.inv.dep>v*1.012&&G.inv.dep<v*1.03,'вклад за год: +'+((G.inv.dep/v-1)*100).toFixed(1)+'%');}
{mk(1903,'us');Math.random=()=>.99;invDo87(G,'term','buy',10000);go(13);CK(!G.inv.td.length&&G.inv.dep>10250&&G.inv.dep<10500,'срочный вклад: '+G.inv.dep.toFixed(0));invDo87(G,'term','buy',5000);go(5);const c=G.cash;depGet87(G,'term',1);CK(near(G.cash-c,5000,1),'раньше срока — без процентов');}
{mk(1929,'us');G.m=8;Math.random=()=>.99;invDo87(G,'st','buy',10000);const a=stockVal(G);G.inv.dep=0;go(38);CK(G.y===1932&&stockVal(G)<a*.35,'крах: акции '+a.toFixed(0)+' → '+stockVal(G).toFixed(0));}
{let n=0;for(let k=0;k<40;k++){mk(1930,'us');SEED(k*77+5);G.m=9;invDo87(G,'dep','buy',10000);let hit=0;for(let i=0;i<29;i++){step();if(G.pending.some(e=>/банк закрылся/.test(e.title)))hit=1;G.pending=[];}n+=hit;}CK(n>=4&&n<=20,'1930–1933: банк лопнул у '+n+' из 40');}
{mk(1935,'us');invDo87(G,'dep','buy',4000);Math.random=()=>0;const v=G.inv.dep;depMonth87(G);CK(G.inv.dep>=v,'застрахованный вклад цел');}
{mk(1920,'de');Math.random=()=>.99;invDo87(G,'dep','buy',10000);go(47);CK(G.y===1924&&(G.inv.dep||0)<1,'Германия, 1923: вклад — '+(G.inv.dep||0).toFixed(2));invDo87(G,'dep','buy',1000);go(12);CK(G.inv.dep>1000,'новая марка держится');}
{mk(1938,'it');Math.random=()=>.99;invDo87(G,'dep','buy',10000);G.y=1946;G.m=1;depMonth87(G);CK(G.inv.dep>300&&G.inv.dep<3000,'через войну: лира — '+G.inv.dep.toFixed(0));}
{mk(1903,'fr');invDo87(G,'dep','buy',45000);G.cash=-5000;G.racer.car=null;let c=G.inv.dep;go(2);CK(!G.over&&G.cash>=0&&G.inv.dep<c-4000,'деньги на жизнь — со вклада: на руках '+G.cash.toFixed(0));}
{mk(1903,'us');invDo87(G,'st','buy',20000);const c=G.cash;step();G.pending=[];const L=G.racer.last;CK(L.inv>40&&L.inv<120&&/Купоны и дивиденды/.test(vRxFin84(G)),'дивиденды: '+L.inv);}
// своё дело
{mk(1922,'us');G.cash=9e5;G.racer.fame=60;invDo87(G,'dep','buy',50000);invDo87(G,'st','buy',50000);const v=invVal87(G);CK(racerFound('scratch','Проба',0),'основал');G.pending=[];CK(near(priv87(G),v,v*.02)&&!(G.inv&&G.inv.st),'вложения — личные: '+priv87(G).toFixed(0));const p=priv87(G);step();G.pending=[];CK(priv87(G)>p*.9&&priv87(G)!==p,'растут и у владельца: '+priv87(G).toFixed(0));const c=G.cash,q=privIn87(G);CK(q>v*.85&&near(G.cash-c,q,1)&&priv87(G)<1,'внёс в дело '+q);G.ui=G.ui||{};G.ui.f=Object.assign(G.ui.f||{},{inv:true});CK(/Вклад в банке/.test(invHTML(G)),'у фирмы тоже есть вклад');}
{LOAD('ford-1968-07');const c=G.cash,v=companyValue(G);invDo87(G,'dep','buy',1e6);CK(near(c-G.cash,1e6)&&near(companyValue(G),v,2),'вклад фирмы — часть её цены');G.cash=-5e5;invCover(G);CK(near(G.cash,0,2),'касса в минусе — снято со вклада');}
{G=migrate(JSON.parse(JSON.stringify(__SV)));G.pending=[];CK(/Вложения/.test(vRxFin84(G)),'партия автора: вложения открыты, на руках '+G.cash);invDo87(G,'dep','buy',100);const j=JSON.stringify(G);G=migrate(JSON.parse(j));CK(invVal87(G)>=100,'сохранение помнит');}
END('rxinv87');}`);
