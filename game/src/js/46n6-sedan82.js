/* ===== 0.82 · 3D (82.21, 82.33 п. 2): угловатый седан 1960–1990-х =====
   Компактные седаны b70 (Fiat 124 и «Жигули», Corolla, Cortina, Volvo 144…) рисовались видом us60c: круглый кузов с покатым носом и фары
   на концах крыльев — как у машин начала 1950-х. Вид sedan82 — тот же строитель box82 (46n5-pony82.js), мерки — из паспорта облика:
   три объёма, ровный борт, стойки, высокая светлая кабина, фары и решётка в одной плоскости; у машин с мотором сзади решётки нет,
   жабры — на задних крыльях. Эмблем, надписей и точных копий нет: размеры машины и общие черты. */
const SED82={
  A:{len:4590,wid:1770,hgt:1385,wb:2770,rear:'notch',doors:4,lamp:'round',nl:1,grl:'wide',tl:'round1',wn:'disc',crease:0,scoop:0,bu:'chrome',mold:1,bh:0.655,nd:0.1,ws:0.6,rk:0.42,rt:0.2,rb:-0.3,tum:0.85,rc:0.13,r:0.31,tw:0.165},
  B:{len:4400,wid:1690,hgt:1385,wb:2560,lamp:'rect',grl:'box',tl:'wide'},
  C:{len:4350,wid:1690,hgt:1380,wb:2550,lamp:'rect',grl:'slot',tl:'wide',bu:'body',black:1,wn:'disc',tw:0.18},
  fiat_124:{grl:'box',gw:0.6,tl:'pair',nl:1,r:0.29,ws:0.54,rt:0.16,rb:-0.26},
  h80_agnelli_5:{len:4030,wid:1625,hgt:1420,wb:2420,grl:'wide',mold:0,tl:'pair',r:0.29,ws:0.54,rt:0.16,rb:-0.26},
  op_kadett:{doors:2,grl:'wide',tl:'round1',r:0.28,ws:0.5,rt:0.2,rb:-0.2,tw:0.14},
  vo_144:{grl:'box',tl:'vert1',r:0.315,ws:0.6,rt:0.12,rb:-0.34,mold:1},
  ty_corolla:{doors:2,grl:'wide',tl:'pair',r:0.28,ws:0.52,rt:0.2,rb:-0.24,tw:0.14},
  hy_cortina:{grl:'wide',tl:'pair',r:0.29,ws:0.56,rt:0.16,rb:-0.3},
  h80_chung_55:{len:4267,wid:1648,hgt:1389,wb:2489,grl:'box',tl:'round1',r:0.29,ws:0.56,rt:0.16,rb:-0.3},
  h80_ford_121:{len:4274,wid:1588,hgt:1438,wb:2489,grl:'wide',tl:'round',r:0.29,ws:0.56,rt:0.16,rb:-0.3,mold:1},
  h80_ford_124:{len:3978,wid:1570,hgt:1384,wb:2400,doors:2,grl:'slot',tl:'pair',r:0.28,ws:0.54,rt:0.18,rb:-0.26,mold:0},
  h80_ford_125:{len:4150,wid:1763,hgt:1270,wb:2388,doors:2,rear:'fast',grl:'slot',tl:'pair',r:0.29,ws:0.66,rk:0.46,rt:0.2,bh:0.68,mold:0},
  h80_hashimoto_151:{len:3820,wid:1445,hgt:1345,wb:2280,doors:2,grl:'wide',tl:'pair',r:0.27,ws:0.52,rt:0.2,rb:-0.24,tw:0.135},
  h80_toyoda_364:{len:4125,wid:1565,hgt:1375,wb:2420,doors:2,nl:2,grl:'wide',tl:'pair',r:0.29,ws:0.58,rt:0.24,rb:-0.26,wn:'disc'},
  h80_laurin_222:{len:4170,wid:1620,hgt:1390,wb:2400,eng:'rear',grl:'none',tl:'round1',r:0.29,ws:0.48,rt:0.14,rb:-0.3},
  h80_renault_328:{len:3989,wid:1490,hgt:1400,wb:2270,eng:'rear',grl:'none',tl:'round1',r:0.29,ws:0.42,rt:0.06,rb:-0.26,mold:0,tw:0.14},
  h80_merosi_257:{len:3890,wid:1590,hgt:1370,wb:2455,rear:'fast',grl:'box',nl:1,tl:'pair',r:0.29,ws:0.48,rt:0.1,rb:-0.5,mold:0},
  h80_citroen_73:{len:4120,wid:1608,hgt:1349,wb:2550,rear:'fast',lamp:'rect',grl:'slot',tl:'pair',r:0.31,ws:0.42,rk:0.5,rt:0.2,rb:-0.62,mold:0,nd:0.15},
  h80_honda_181:{len:4125,wid:1620,hgt:1340,wb:2380,doors:2,rear:'fast',grl:'box',tl:'pair',r:0.28,ws:0.5,rk:0.46,rt:0.16,rb:-0.58,mold:0},
  h80_peugeot_298:{len:4490,wid:1690,hgt:1460,wb:2743,lamp:'rect',grl:'box',tl:'pair',r:0.32,ws:0.6,rt:0.1,rb:-0.34},
  h80_peugeot_297:{len:4442,wid:1612,hgt:1450,wb:2650,grl:'box',tl:'vert1',r:0.32,ws:0.58,rt:0.14,rb:-0.34},
  h80_volvo_374:{len:4800,wid:1707,hgt:1435,wb:2640,lamp:'rect',grl:'box',tl:'pair',bu:'impact',r:0.315,ws:0.6,rt:0.1,rb:-0.34},
  h80_chrysler_54:{len:4670,wid:1790,hgt:1410,wb:2705,grl:'wide',tl:'round1',r:0.315},
  h80_olds_275:{len:4780,wid:1816,hgt:1335,wb:2845,doors:2,nl:2,grl:'wide',tl:'round1',r:0.315,ws:0.7,rt:0.3,rb:-0.18},
  hy_pony:{rear:'fast',grl:'box',tl:'pair',r:0.29,ws:0.56,rt:0.12,rb:-0.5,mold:0},
  rr_shadow:{grl:'tall',nl:2,tl:'vert1',r:0.35,ws:0.66,rt:0.14,rb:-0.36,bh:0.66,mold:1},
  mb_600:{grl:'tall',nl:1,tl:'pair',r:0.35,ws:0.7,rt:0.24,rb:-0.3,bh:0.64,mold:1},
  h80_rao_321:{len:5980,wid:1990,hgt:1640,wb:3720,grl:'tall',tl:'vert1',r:0.38,ws:0.72,rt:0.3,rb:-0.3,bh:0.62,mold:1}};
function sed82P(S){const y=S&&S.y||1965,L=S&&SED82[S.lg],P=L&&typeof legendLook==='function'?legendLook(S.lg)||{}:{},E=y>=1980?SED82.C:y>=1970&&!L?SED82.B:{},D={};['len','wid','hgt','wb'].forEach(k=>{if(P[k])D[k]=P[k];});return Object.assign({},SED82.A,L?{}:E,L||{},D);}
B81_KINDS.sedan82=X=>box82(X,sed82P(X.S));
(function(){const k0=body81Kind;body81Kind=function(S){const k=k0(S);return S&&(k==='us60c'&&(!S.lg||SED82[S.lg])||/^(us60h|pontoon50)$/.test(k)&&SED82[S.lg]&&S.y>=1960)?'sedan82':k;};})();
