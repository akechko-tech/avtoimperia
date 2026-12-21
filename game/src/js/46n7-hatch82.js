/* ===== 0.82 · 3D (82.21): угловатые хэтчбеки, хардтопы и большие седаны 1960–1990-х =====
   Продолжение 46n5-pony82.js и 46n6-sedan82.js: тот же строитель box82, мерки из паспорта облика.
     hatch82 — хэтчбек b72 с 1974 года и ранние хэтчбеки-легенды: два объёма, крутая пятая дверь, фары и решётка в одной плоскости;
     hard82  — большой американский хардтоп b33 с 1960 года: длинный прямой кузов без средней стойки, четыре фары по краям широкой решётки
               (у us60h решётка пробивалась сквозь кузов, а фары стояли над ней);
     lux82   — большой седан b74: высокая решётка, прямоугольные фары, широкие фонари. Эмблем и точных копий нет. */
const HATCH82={
  A:{len:3705,wid:1610,hgt:1400,wb:2400,rear:'fast',hatch:1,doors:2,bp:1,lamp:'round',nl:1,grl:'box',tl:'pair',wn:'disc',crease:0,scoop:0,bu:'impact',mold:0,bh:0.64,nd:0.13,ws:0.42,rk:0.46,rt:-0.12,rb:-0.52,tum:0.84,rc:0.12,r:0.285,tw:0.155,fo:0.55},
  B:{lamp:'rect',bu:'plast',tl:'vert2',mold:1,grl:'slot',nd:0.15},
  S:{len:3350,wid:1490,hgt:1370,wb:2110,grl:'slot',r:0.27,tw:0.14,ws:0.36,rt:-0.06,rb:-0.46,bh:0.63},// малолитражка b34 с 1970 года
  fd_fiesta:{lamp:'rect',tl:'vert2',grl:'box'},
  pg_205:{lamp:'rect',bu:'plast',tl:'vert2',grl:'slot',mold:1,nd:0.16,rt:-0.1,rb:-0.56},
  fiat_uno:{doors:4,lamp:'rect',bu:'plast',tl:'vert2',grl:'slot',mold:1,nd:0.2,bh:0.62,rk:0.5,rt:-0.2,rb:-0.5},
  sk_favorit:{doors:4,lamp:'rect',bu:'plast',tl:'pair',grl:'slot',nd:0.16,rt:-0.06,rb:-0.56},
  hy_excel:{lamp:'rect',bu:'plast',tl:'pair',grl:'slot',mold:1,rt:0.02,rb:-0.66,fo:0.5},
  h80_merosi_258:{len:4000,wid:1620,hgt:1340,wb:2415,lamp:'rect',nl:2,bu:'plast',tl:'pair',grl:'slot',mold:1,rt:-0.02,rb:-0.6},
  rn_5:{lamp:'rect',bu:'plast',tl:'vert2',grl:'slot',bh:0.62,rt:-0.02,rb:-0.52,fo:0.5},
  fiat_127:{lamp:'rect',bu:'chrome',tl:'vert2',rt:0,rb:-0.56},
  h80_agnelli_6:{len:3595,wid:1525,hgt:1325,wb:2225,lamp:'rect',mold:1,bu:'chrome',tl:'vert2',rt:0,rb:-0.56},
  h80_agnelli_7:{len:3380,wid:1460,hgt:1445,wb:2160,lamp:'rect',bu:'plast',tl:'vert2',grl:'slot',bh:0.6,nd:0.12,rt:-0.26,rb:-0.46,rk:0.3,tum:0.88,r:0.275},
  h80_bianchi_39:{len:3230,wid:1480,hgt:1360,wb:2038,lamp:'rect',bu:'chrome',tl:'vert2',rt:-0.08,rb:-0.42,ws:0.36},
  hn_civic:{bu:'chrome',tl:'pair',rt:0.02,rb:-0.52,ws:0.4}};
const HARD82={
  A:{len:5600,wid:1980,hgt:1370,wb:3080,rear:'notch',doors:2,lamp:'round',nl:2,grl:'wide',tl:'pair',wn:'disc',crease:0,scoop:0,bu:'chrome',mold:1,bh:0.68,nd:0.1,ws:0.92,rk:0.5,rt:0.32,rb:-0.42,r:0.35,tw:0.19,fo:0.42,cab:0,roof:'white'},
  B:{len:5650,wid:1990,hgt:1350,lamp:'rect',bu:'impact',mold:0,crease:1,roof:'vinyl',tl:'pair',tw:0.2},
  C:{len:5250,wid:1900,hgt:1370,wb:2950,lamp:'rect',nl:2,grl:'tall',bu:'impact',mold:1,roof:'',tl:'vert1',tw:0.2,ws:0.8}};
const LUX82={
  A:{len:4960,wid:1870,hgt:1420,wb:2865,rear:'notch',doors:4,lamp:'rect',nl:1,grl:'tall',tl:'wide',wn:'alloy',crease:0,scoop:0,bu:'impact',mold:1,bh:0.655,nd:0.11,ws:0.62,rk:0.46,rt:0.2,rb:-0.36,tum:0.83,rc:0.14,r:0.335,tw:0.2,fo:0.44},
  B:{bu:'body',black:1},
  h80_chung_58:{len:4578,wid:1750,hgt:1410,wb:2650,grl:'slot',nl:2,wn:'disc',r:0.31},
  h80_chung_59:{len:4865,wid:1725,hgt:1430,wb:2735,grl:'box',nl:2,wn:'disc',r:0.315}};
function box82Tab(T,S,E){const L=S&&S.lg&&T[S.lg],P=L&&typeof legendLook==='function'?legendLook(S.lg)||{}:{},D={};['len','wid','hgt','wb'].forEach(k=>{if(P[k])D[k]=P[k];});return Object.assign({},T.A,L?{}:E||{},L||{},D);}
B81_KINDS.hatch82=X=>{const S=X.S,E=S.y>=1981?HATCH82.B:null;return box82(X,box82Tab(HATCH82,S,S.b==='b34'?Object.assign({},E,HATCH82.S,E?{lamp:'rect',tl:'vert2'}:{}):E));};
B81_KINDS.hard82=X=>box82(X,box82Tab(HARD82,X.S,X.S.y>=1980?HARD82.C:X.S.y>=1970?HARD82.B:null));
B81_KINDS.lux82=X=>box82(X,box82Tab(LUX82,X.S,X.S.y>=1984?LUX82.B:null));
(function(){const k0=body81Kind;body81Kind=function(S){const k=k0(S);if(!S)return k;
  if(k==='hatch74'&&(!S.lg||HATCH82[S.lg])||(k==='hatch65'||k==='kei')&&HATCH82[S.lg])return 'hatch82';
  if(k==='small60'&&!S.lg&&S.y>=1970)return 'hatch82';if(k==='us60h'&&!S.lg)return 'hard82';if(k==='sclass'&&(!S.lg||LUX82[S.lg]||S.lg==='mb_w116'))return 'lux82';
  if(k==='hatch74'&&SED82[S.lg])return 'sedan82';return k;};})();
// легенды, у которых тип кузова из паспорта не совпадает с кузовом игры: вездеход рисовался седаном или суперкаром, хэтчбек — седаном, купе — суперкаром
const LGK82={h80_tata_353:'luxoff80',h80_tata_355:'luxoff80',h80_tata_356:'luxoff80',h80_lamborghini_208:'luxoff80',h80_tata_357:'hatch91',h80_chung_60:'pony82',h80_toyoda_364:'sedan82',h80_citroen_72:'jeep40'};
(function(){const k0=body81Kind;body81Kind=function(S){return S&&S.lg&&LGK82[S.lg]&&S.y>=1960&&!S.num?LGK82[S.lg]:k0(S);};})();
// полка панели приборов до лобового стекла — у всех кузовов на b81Shell (раньше между панелью и стеклом зияла чёрная щель)
{const w=(f0,late)=>function(M,X,o){const r=f0.apply(this,arguments);try{const H=B81SHL;if(MLOD===1&&H&&H.M===M&&o&&H.zWb-0.03>o.zf+0.2)b81Cowl(M,H.Sh,o.zf+0.2,o.ytop-0.042,H.zWb-0.008,Math.min(o.hw*1.06,H.Sh.hw(H.zWb)-0.05),late||!/^#/.test(o.col||'')?(o.col||'#16171a'):shade(o.col,-0.08));}catch(e){errQuiet(e);}return r;};
  b81Dash50=w(b81Dash50,0);b81Dash70=w(b81Dash70,1);b81Dash90=w(b81Dash90,1);}
