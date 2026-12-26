/* ===== 0.83 · 3D (83.21): прежний строитель больше не рисует ничего =====
   Правило для всех кузовов: у года без подробной модели берётся подробная модель ближайшего года того же кузова —
   раньше срока самая ранняя, позже — самая поздняя. Раньше такие годы (внедорожник до 1970-го, тракторы после 1924-го, универсал с 1960-го,
   фаэтоны и «коуч» из КБ раньше срока) рисовал прежний строитель без фар и дверей. */
const NEAR83=new Map();
function near83(S,k0){if(!S||S.nr83||typeof S.y!=='number'||!S.style)return null;const c=[S.style,S.b||'',S.lg||'',S.cc||'',S.num?1:0,S.mq?1:0,S.y].join('|');let r=NEAR83.get(c);
  if(r===undefined){r=null;for(let d=1;d<=110&&!r;d++)for(const y of [S.y-d,S.y+d]){if(y<1885||y>2010)continue;const k=k0(Object.assign({},S,{y}));if(k&&B81_KINDS[k]){r={y,k};break;}}if(!r&&S.style==='carriage'&&S.b!=='b1'){const Q=near83(Object.assign({},S,{b:'b1'}),k0)||(k0(Object.assign({},S,{b:'b1'}))?{y:S.y,k:k0(Object.assign({},S,{b:'b1'}))}:null);if(Q)r=Object.assign({b:'b1'},Q);}/* лимузин на шасси экипажа до 1901 года — экипаж */
    NEAR83.set(c,r);}
  return r;}
(function(){const k0=body81Kind;body81Kind=function(S){const k=k0(S);if(k||!S||S.nr83)return k;return near83(S,k0)?'near83':'';};
  B81_KINDS.near83=X=>{const N=near83(X.S,k0);if(!N)return null;return B81_KINDS[N.k](Object.assign({},X,{S:Object.assign({},X.S,Object.assign({y:N.y,nr83:1},N.b?{b:N.b}:{})),y:N.y}));};})();
/* Универсал b41 с 1960 года: тот же строитель, что у угловатых седанов (box82, 46n5-pony82.js), — длинная крыша, пять дверей. */
const WAG83={
  A:{len:4750,wid:1800,hgt:1430,wb:2750,rear:'fast',hatch:1,wag:1,doors:4,bp:1,lamp:'round',nl:1,grl:'wide',tl:'vert1',wn:'disc',crease:0,scoop:0,bu:'chrome',mold:1,bh:0.64,nd:0.1,ws:0.62,rk:0.42,rt:-0.66,rb:-0.9,tum:0.87,rc:0.12,r:0.315,tw:0.17,fo:0.42},
  B:{lamp:'rect',nl:1,grl:'box',tl:'vert2',bu:'impact'},C:{lamp:'rect',grl:'slot',tl:'vert2',bu:'plast',tw:0.185,wn:'disc'},D:{len:4700,wid:1790,lamp:'rect',grl:'slot',tl:'vert2',bu:'body',black:1,wn:'alloy',tw:0.195,rk:0.56,rt:-0.56}};
B81_KINDS.wagon83=X=>{const y=X.S.y;return box82(X,Object.assign({},WAG83.A,y>=1988?WAG83.D:y>=1980?WAG83.C:y>=1970?WAG83.B:{}));};
(function(){const k0=body81Kind;body81Kind=function(S){return S&&S.b==='b41'&&!S.lg&&S.y>=1960&&!/^gp|moto/.test(S.style||'')?'wagon83':k0(S);};})();
