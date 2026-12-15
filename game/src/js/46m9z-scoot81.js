/* ================= 0.81, пункт 4.11 (доделка): ЕЗДОК МОТОРОЛЛЕРА И МОПЕДА В ОДЕЖДЕ СВОЕГО ГОДА (1950–2000) =================
   Было: ездок мотороллера и мопеда брал мотоциклетный набор crewKit51 — чёрная кожанка во все годы (m80Rider в 46m9-moto80.js).
   Стало (набор подставляется на время вызова m80Rider; сам m80Rider, шлем-«реактивка» с 1972 года и ноги не тронуты):
     1950-е  плащ с поясом или пиджак с галстуком, полушлем или непокрытая голова
     1960-е  яркая куртка-ветровка, открытый шлем (чаще), очки на шлеме иногда
     1970-е  кожанка и джинсы, до 1972 года — открытый шлем; потом шлем рисует m80Rider (закрытый с 1990-х — по его правилам)
     1980–2000  яркая куртка, джинсы; шлем — закрытый или открытый (m80Rider)
   Цвета — без надписей. Грани: те же детали, что и раньше (куртка, шлем, руки), у простого уровня не больше. */
const SC81={kit:null};
function sc81Kit(S,K){const y=S.y,r=crewRnd(S,false,'sc81'),pick=a=>a[Math.floor(r()*a.length)],ch=p=>r()<p,hc=()=>pick(['#e8e4d8','#e8e4d8','#c8102e','#2a3a8a','#e8c820','#2a9ab0']);
  const B=Object.assign({},K,{role:'race',own:1,goggles:false,gogUp:false,scarf:0,badge:undefined,tie:undefined,collar81:undefined,sleeve81:undefined,hair81:undefined,sun81:undefined,hood81:undefined,pads81:undefined,panel81:undefined,band:undefined,belt:undefined,glove:'#3a2a1c'});
  if(y<1960){// 1950-е
    if(ch(0.5))Object.assign(B,{top:'coat',coat:pick(['#b8a888','#a89a7a','#8a8a76','#6a6e5a','#5a5e66']),leg81:pick(['#3a3a42','#4a4a52','#5a5048'])});
    else{const c=pick(FS81.suit);Object.assign(B,{top:'overall',coat:c,tie:pick(FS81.ties),leg81:shade(c,-0.05)});}
    if(ch(0.45))Object.assign(B,{cap:'hHalf',hat:pick(['#e8e4d8','#3a3a42','#c8102e','#2a3a8a']),badge:ch(0.5)?'goggles':undefined});else Object.assign(B,{cap:'bare',hair81:'mop'});
    return B;}
  if(y<1970){// 1960-е: ветровка
    Object.assign(B,{top:'overall',coat:pick(['#c8402a','#2a3a6a','#e8e0b0','#6a7a5a','#d8a02a','#c9d6e0','#2a9ab0','#e8e4d8']),leg81:pick(['#4a4a52','#3a4a5a','#6a6458'])});
    if(ch(0.85))Object.assign(B,{cap:'hOpen',hat:hc(),badge:ch(0.4)?'goggles':undefined});else Object.assign(B,{cap:'bare',hair81:'mop'});
    return B;}
  if(y<1980){// 1970-е: кожанка, джинсы
    Object.assign(B,{top:'leather',coat:pick(['#4a3020','#1c1612','#6a4a2a','#3a2a20']),leg81:pick(FS81.jeans),glove:'#1c1612'});
    if(y<1972)Object.assign(B,{cap:'hOpen',hat:hc()});else Object.assign(B,{cap:'bare',hat:hc()});
    return B;}
  // 1980–2000: яркая куртка, джинсы
  if(ch(0.2))Object.assign(B,{top:'leather',coat:pick(['#1c1612','#4a3020','#3a3a42']),leg81:pick(FS81.jeans),glove:'#1c1612'});
  else Object.assign(B,{top:'overall',coat:pick(FS81.bright),leg81:pick(y<1990?FS81.wash:FS81.jeans),glove:pick(['#1c1612','#3a3a42','#e8e4d8'])});
  Object.assign(B,{cap:'bare',hat:hc()});return B;}
{const r0=m80Rider;m80Rider=function(X,sy,sz,hand,feet,o){const S=X.S;if(!X.crew||(S.b!=='mb4'&&S.b!=='mb7')||(S.y||0)<1950||S.style!=='moto')return r0.apply(this,arguments);
  let K=null;try{K=sc81Kit(S,crewKit51(S,false));}catch(e){errQuiet(e);}
  if(!K)return r0.apply(this,arguments);
  const o2=Object.assign({},o||{});if(K.leg81&&!o2.legs)o2.legs=K.leg81;SC81.kit=K;
  try{return r0.call(this,X,sy,sz,hand,feet,o2);}finally{SC81.kit=null;}};}
{const c0=crewKit51;crewKit51=function(S,mech){return SC81.kit&&!mech?SC81.kit:c0.apply(this,arguments);};}
