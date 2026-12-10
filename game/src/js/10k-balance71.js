/* ================= 0.71: БАЛАНС 1960–2000 (правки по прогонам 7 декабря 2026 года) =================
   1. СУПЕРКАРЫ. Спортивный класс игры — машины по цене Corvette и MGB. Ferrari, Lamborghini, Aston Martin стоили втрое дороже и всё же
      находили покупателя: в середине шестидесятых — около двух тысяч машин в год на весь мир (оценка игры по выпуску марок). По общей
      формуле спроса такой машины не брал никто: 350 GT за 11 880 долларов продавался дома по одной в год, и партия Ламборгини была проиграна
      на первом ходу. С 1961 года у спортивной машины, которая заметно лучше нормы класса и стоит от полутора норм, есть свой покупатель —
      «не считающий денег»: 0,8% покупателей спортивного класса страны; ваша доля среди них — по оценке машины, цене, известности марки,
      гонкам и славе, против четырёх старых имён.
   2. СТАРТ С ВЫВОЗОМ. Герой, чья машина дома почти никому не по карману (Ламборгини), начинает с импортёрами за границей. */
const EXOTIC={y:1961,pool:0.008,S:1.25,P0:1.5,P1:2,riv:4};
function exoticW(md,c,s,P){if(yf(s)<EXOTIC.y||!md||isMoto(md)||segOf(md)!=='sport')return 0;const pp=prefP('sport',c,s),r=P/pp;if(!(r>EXOTIC.P0))return 0;
  const S=classScore(md,s,c);if(S<EXOTIC.S)return 0;const aw=clamp(awOf(s,c),0,1);let fame=0;try{fame=0.5*raceEffect(md,s)+0.3*repEffect(s);}catch(_){errQuiet(_);}
  return clamp((r-EXOTIC.P0)/(EXOTIC.P1-EXOTIC.P0),0,1)*Math.pow(S/1.5,2)*Math.pow(r/3,-1.2)*(0.15+0.85*aw)*Math.exp(clamp(fame,-0.6,0.9));}
// сколько машин в месяц возьмут «не считающие денег» в стране c: {id: штук}
function exoticBy(s,c,models,ov,sportSize){const out={};if(yf(s)<EXOTIC.y||!(sportSize>0))return out;let W=0;const L=[];
  models.forEach(md=>{const P=ov&&ov.id===md.id?ov.price:md.price,w=exoticW(md,c,s,P);if(w>0){L.push([md,w]);W+=w;}});if(!W)return out;
  const pool=EXOTIC.pool*sportSize*W/(W+EXOTIC.riv);L.forEach(([md,w])=>{out[md.id]=pool*w/W;});return out;}
{const d0=demandAll;demandAll=function(s,ov){const res=d0(s,ov);try{if(yf(s)>=EXOTIC.y){const act=s.models.filter(m=>(m.status==='prod'||m.status==='sale')&&segOf(m)==='sport'&&!isMoto(m));
      if(act.length)for(const c in res.mk){if(!(c===s.country||dealerCount(s,c)>0)||(typeof tradeBan==='function'&&tradeBan(s,c)))continue;const R=res.mk[c],z=R&&R.segs&&R.segs.sport;if(!z)continue;
        const X=exoticBy(s,c,act.filter(m=>!m.only||m.only===c),ov,z.size||0);for(const id in X){if(res.by[id]){res.by[id][c]=(res.by[id][c]||0)+X[id];R.exo=(R.exo||0)+X[id];}}}}}catch(e){console.warn('exotic',e);}
    return res;};
  const f0=forecastDemand;forecastDemand=function(md,s,skip){let v=f0(md,s,skip);try{if(yf(s)>=EXOTIC.y&&segOf(md)==='sport'&&!isMoto(md)){const R=mkCountry(s.country,s,[]),z=R&&R.segs&&R.segs.sport;
        if(z){const o={...md,id:-1},X=exoticBy(s,s.country,[o],null,z.size||0);v+=(X[-1]||0);}}}catch(_){errQuiet(_);}return v;};}
// старт героя с вывозом: HERO_START[id].exp = {страна: число дилеров} — импортёр и дилеры в больших городах с первого дня;
// dealersHome — не больше стольких дилеров дома (штучной машине не нужна сеть на всю страну); price — цена первой машины (оценка игры)
{const ng1=newGame;newGame=function(pioneer){const r=ng1.apply(this,arguments);try{const HS=!START1895&&typeof HERO_START!=='undefined'&&HERO_START[pioneer];
    if(HS&&HS.exp&&G&&G.pioneer===pioneer){G.imp=G.imp||{};for(const c in HS.exp){if(c===G.country||!COUNTRIES[c])continue;G.imp[c]=Math.max(G.imp[c]||0,1);G.dealers[c]=Math.max(G.dealers[c]||0,HS.exp[c]);}}
    // 0.72: малый завод своего героя — лицензионная модель и её цена. Кандидаты: машина, подобранная по рынку года, и типичные машины соперников
    // народного и среднего класса; берётся та, что при выпуске этого завода даёт больше прибыли; цена — та, при которой спрос равен выпуску.
    if(G&&G.lateStart&&G.models[0]){const md=G.models[0],keep={};PART_KEYS.concat(['t']).forEach(k=>keep[k]=md[k]);const C=[keep],LIC=!G.origin||G.origin==='lic';   // 0.77: чужие машины по лицензии — только у завода по лицензии (10n-origin77.js)
      if(LIC)for(const k of ['people','middle']){try{const d=rivalDesign(k,G.y);if(d&&d.e)C.push({e:d.e,g:d.g,c:d.c,k:d.k,b:d.b,w:d.w,t:d.t||KIND_TRIM[k]||md.t});}catch(_){errQuiet(_);}}
      let best=null;for(const c of C){Object.assign(md,c);try{md.vol=Math.round(capEff(G)/Math.max(0.2,complexity(md)));}catch(_){errQuiet(_);}md.price=Math.round(refPrice(md,G)/10)*10;let v=-1e18;
        for(let i=0;i<10;i++){try{BP_CACHE.clear();}catch(_){errQuiet(_);}let B=null;try{B=bestPriceFor(md,G);}catch(_){errQuiet(_);}if(!B||!B.price)break;v=B.v;if(B.price===md.price)break;md.price=B.price;}
        if(!best||v>best.v)best={c,v,price:md.price,vol:md.vol};}
      if(best){Object.assign(md,best.c);md.price=best.price;md.vol=best.vol;if(LIC)md.lic=1;else delete md.lic;try{if(G.y>=1961&&typeof normFree==='function')normFree(G,md);}catch(_){errQuiet(_);}}}
    if(HS&&G&&G.pioneer===pioneer){if(HS.dealersHome)G.dealers[G.country]=Math.min(G.dealers[G.country]||1,HS.dealersHome);if(HS.price&&G.models[0])G.models[0].price=HS.price;}}catch(e){console.warn('heroExp',e);}return r;};}
