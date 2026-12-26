/* ================= 0.83: ДЕТАЛИ — ГОД ДОРАБОТКИ И ВНЕДОРОЖНИК (ТЗ 83.31 п. 4, 83.32) ================= */
function suvKind83(md){try{return isSuv81(md);}catch(e){try{const b=byId(BODIES,md.b);return !!b&&(b.id==='b77'||bodyRoot(b.id)==='b77');}catch(_){errQuiet(_);return false;}}}
// «Из „Комфортабельного вездехода“ 1970 года: легче на 126 кг, дешевле на $263»
function ownNote83(s,x){let t=`Своя разработка ${s.y} года.`;try{const cat=OWN_CAT[x.k],b=cat&&byId(cat.arr(),x.base);if(!b)return t;const L=[],n=(a,c)=>Math.round(Math.abs(a-c));
    if(b.hp&&x.hp>b.hp)L.push(`сильнее на ${n(x.hp,b.hp)} л. с.`);if(b.kg&&x.kg<b.kg)L.push(`легче на ${n(x.kg,b.kg)} кг`);if(b.max&&x.max>b.max*1.005)L.push(`держит на ${n(x.max,b.max)} л. с. больше`);if(b.brk&&x.brk>b.brk*1.005)L.push('тормозит сильнее');if(b.grip&&x.grip>b.grip*1.005)L.push('держит дорогу лучше');
    const d=partCost(b,s)-partCost(x,s);if(d>=1)L.push(`дешевле на ${money(d)}`);t=`${t} Из «${b.name}» ${ownBaseY83(b)} года${L.length?': '+L.slice(0,3).join(', '):''}.`;}catch(e){errQuiet(e);}return t;}
// прежние партии: год по истории — не раньше года основы. Цена в серии не дорожает, пока узел стоит на выпускаемой модели
function ownYearFix83(s){if(!s||s.ownY83||!Array.isArray(s.custom))return;s.ownY83=1;ownSync(s);const by=id=>s.custom.find(x=>x.id===id);
  for(let r=0;r<4;r++)for(const x of s.custom){const cat=OWN_CAT[x.k];if(!cat)continue;const b=by(x.base)||byId(cat.arr(),x.base);if(!b||b===x)continue;const y0=ownBaseY83(b);if((x.yh||0)<y0){x.yh=y0;const used=(s.models||[]).some(m=>m.status==='prod'&&m[x.k]===x.id);if(!used&&y0>(x.y||0))x.y=y0;else if(y0>s.y)x.y83=y0;}}}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);if(s&&s.mode!=='racer'){const g0=G;try{G=s;ownYearFix83(s);}catch(e){errQuiet(e);}finally{G=g0;}}return s;};}
