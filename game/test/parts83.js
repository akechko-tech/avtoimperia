// 0.83 (83.31, 83.32): «устарело» — только подобное подобным, с причиной; доработка не раньше года основы; внедорожнику видны 4×4.   node game/test/parts83.js
require('./_sv83.js');require('./harness.js')(`{${PRE83}
  LOAD('ford-1970-03');{const s=G;const C=(s.custom||[]).filter(x=>x.k==='c'||x.k==='b');console.log('  свои рамы и кузова: '+C.map(x=>x.name+' '+x.yh+' (из '+x.base+')').join('; '));for(const x of s.custom){const b=byId(OWN_CAT[x.k].arr(),x.base);CK(!b||x.yh>=ownBaseY83(b),x.name+': год '+x.yh+' не раньше основы '+(b&&ownBaseY83(b)));}
    s.y=1969;for(const x of CHASSIS.filter(q=>q.awd))CK(!partDominated('c',x,s,false),x.name+' '+x.y+': не «устарело» в 1969 году');
    const old=unlockedP(CHASSIS,s,false).filter(x=>partDominated('c',x,s,false));CK(old.length>3&&old.every(x=>/есть «/.test(whyOld83('c',x,s,false))),'у обогнанных — причина: '+old.slice(0,2).map(x=>x.name+' — '+whyOld83('c',x,s,false)).join(' | '));}
  // каталог по годам
  let n=0,bw=[],yb=[],vis=[];newGame('ford','us','T','normal');const s=G;s.custom=[];ownSync(s);for(let y=1920;y<=1999;y++){s.y=y;for(const cat of PART_CATS){if(!DOM_HI[cat.k])continue;for(const x of unlockedP(cat.arr(),s,false)){const z=partBetter83(cat.k,x,s,false);if(!z)continue;n++;for(const f of TRAIT83[cat.k])if(x[f]&&!z[f])bw.push(y+' '+x.name);if(y-(x.y||1895)<5)yb.push(y+' '+x.name);}}
    if(y>=1946){const L=unlockedP(CHASSIS,s,false).filter(x=>x.awd);if(L.length&&!L.some(x=>!partDominated('c',x,s,false)))vis.push(y);}}
  CK(n>500,'пометок по каталогу за 80 лет: '+n);CK(!bw.length,'без особого свойства не обгоняют: '+bw.slice(0,4).join('; '));CK(!yb.length,'в первые пять лет — не устарело: '+yb.slice(0,4).join('; '));CK(!vis.length,'полный привод виден каждый год: '+vis.join(','));
  // доработка за 1, 3 и 5 лет до срока: год не раньше года основы
  let k=0,lost=[];s.rd.lvl=17;for(const ck in OWN_CAT){for(const x0 of OWN_CAT[ck].arr()){if(x0.own||x0.moto||!(x0.y>1905))continue;for(const goal of ['light','cheap','strong','rel','econ'].concat(Object.keys(OWN_GOAL)).filter((g,i,a)=>OWN_GOAL[g]&&a.indexOf(g)===i)){s.y=x0.y-3;let x=null;try{x=ownBuild(s,{k:ck,base:x0.id,goal,gl:1,tech:[]});}catch(e){}if(!x)continue;k++;if(x.yh<x0.y)lost.push(x0.name+' '+goal+' '+x.yh);}}}
  CK(k>300&&!lost.length,'проверено доработок '+k+', потеряли год: '+lost.length+' '+lost.slice(0,3).join('; '));
  END('parts83');}`);
