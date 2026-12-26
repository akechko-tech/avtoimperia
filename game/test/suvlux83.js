// 0.83 (83.22, 83.34): внедорожник до 1975 года — свой рынок в США, соперник своих лет, «Роскошный» не выгоднее всех.   node game/test/suvlux83.js
require('./_sv83.js');require('./harness.js')(`{${PRE83}
  const yr=y=>{newGame('custom','us','','normal','Т',{y0:Math.min(y,1985)});G.y=y;G.m=3;G.cash=1e9;return G;};
  {const fut=new Set();newGame('custom','us','','normal','Т',{y0:1985});for(const c of Object.keys(COUNTRIES))for(const g of CARSEG)for(let y=1946;y<1999;y+=2){G.country=c;G.y=y;G.m=6;const k=refWith(c,()=>kindMkt83(g)),r=refWith(c,()=>rivalCar(k,y,c));if(r&&r[0]>y)fut.add(c+' '+g+' → '+r[1]+' '+r[0]+' (в '+y+')');}CK(!fut.size,'соперников «из будущего» нет: '+fut.size+' '+[...fut].slice(0,12).join('; '));}
  LOAD('ford-1970-03');let s=G;const lv=['suvp','suv','suvl'];
  for(const [y,mo] of [[1968,10],[1969,2],[1972,5]]){s.y=y;s.m=mo;const L=lv.map((k,i)=>{const md={...autoDesign(k,s,null,{cap:1}),id:-11,t:['t0','t1','t2'][i],made:0,vol:3000,launched:mi(s),status:'prod'};let best=null;const P=prefP(k,'us',s);for(let q=0.6;q<=1.8;q+=0.1){md.price=Math.round(P*q/10)*10;md.vol=3000;let d=forecastDemand(md,s);md.vol=Math.max(3,d);const u=unitCost(md,s),m=d*(md.price*(1-dMargin(s))-u);if(!best||m>best.m)best={p:md.price,d,m,u};}
      const C=classCompare({...md,price:best.p},s,'us');return {k,...best,ref:C.ref.name,S:C.S,seg:segIn80(md,'us',s)};});
    console.log('  '+y+': '+L.map(o=>o.k+' $'+o.p+' (себест. '+Math.round(o.u)+')'+' × '+Math.round(o.d)+'/мес = '+(o.m/1e6).toFixed(2)+' млн, '+o.ref+' '+Math.round(o.S*100)+' %, '+o.seg).join(' | ')+' | рынок '+lv.map(k=>Math.round(segAnnual('us',k,s))).join('/'));
    CK(L.every((o,i)=>o.seg===lv[i]),y+': свой рынок у всех трёх уровней');CK(L[2].m<Math.max(L[0].m,L[1].m),y+': выгоднее «Народный» или «Средний»');CK(L[2].d*12<=2000,y+': «Роскошного» не больше 2 000 в год: '+Math.round(L[2].d*12));CK(L[1].d>=300,y+': «Средний» продаётся: '+Math.round(L[1].d));}
  // настоящие машины: цена и сбыт
  END('suvlux83');}`);
