/* 0.81 · 3D, 81.Т22 — дубли пилотов (слово автора «Убери дубли», 16.12): один человек был записан дважды или трижды —
   из списка игры и из протоколов (p80_, p81_, pj80_) под разным написанием имени. Дубль убирается из DRIVERS; у оставшегося —
   лучшее мастерство, годы обоих, фото, история и латинское имя, если своих не было. В старых сохранениях ид дубля заменяется. */
const DRV81_DUP={"p80_5":"lemaitre","p80_34":"duray","p80_27":"rougier","p80_50":"poge","p80_69":"rigal","p80_76":"kl_guinness","p80_95":"sailer","p80_195":"campbell","p80_209":"kaye_don","p80_146":"segrave","p80_177":"rosenberger","p80_281":"etancelin","p80_244":"birkin","p80_119":"mays","p80_735":"rathmann","p80_823":"hulme","p80_960":"foyt","p80_1190":"mouton","p80_1259":"mouton","p80_1414":"mmartin","p80_1509":"tstewart","p80_55":"p80_20","p80_80":"p80_91","p80_210":"p80_115","p80_128":"p80_127","p80_135":"p80_136","p80_274":"p80_287","p80_286":"p80_287","p80_246":"p80_236","p80_347":"p80_325","p80_377":"p80_551","p80_400":"p80_486","p80_456":"p80_485","p80_580":"p80_613","p80_692":"p80_634","p80_727":"p81_fritz_huschke_von_hanstein","p80_759":"p81_fritz_huschke_von_hanstein","p80_785":"p80_839","p80_904":"p80_905","p80_1008":"p80_1110","p80_1171":"p80_1199","p80_1186":"p80_1220","p80_1227":"p80_1226","p80_1342":"p80_1276","p80_1345":"p80_1278","p80_1408":"p80_1417","p80_1425":"p80_1452","pj80_16":"pj80_15","p81_oscar_alfredo_galvez":"p81_oscar_galvez","p81_giampiero_moretti":"p81_gianpiero_moretti","p81_juan_montoya":"p81_juan_pablo_montoya",
  // 0.82 (82.17): ещё двадцать — видны, когда имена из протоколов записаны по-русски
  "p80_0":"koechlin","p80_4":"a_michelin","p80_35":"rolls","p80_11":"l_renault","p80_23":"hieronimus","p80_16":"h_farman","p80_13":"w_werner","p80_26":"clement","p80_53":"salzer","p80_51":"erle","p80_45":"moore_brabazon","p80_60":"porsche","p80_59":"w_opel","p80_103":"chassagne","p80_83":"ferrari","p80_160":"a_maserati","p80_134":"duff","p80_543":"p80_297","p80_896":"p80_806","p80_1091":"p80_1090"};
(function(){const by=new Map(DRIVERS.map(d=>[d.id,d]));
  Object.keys(DRV81_DUP).forEach(id=>{const d=by.get(id),k=by.get(DRV81_DUP[id]);if(!d||!k||d===k)return;
    k.sk=Math.max(k.sk||0,d.sk||0);k.from=Math.min(k.from,d.from);k.to=Math.max(k.to,d.to);
    try{if(typeof LIC81_PHOTOS!=='undefined'&&!LIC81_PHOTOS[k.id]&&LIC81_PHOTOS[id])LIC81_PHOTOS[k.id]=LIC81_PHOTOS[id];}catch(e){errQuiet(e);}
    try{if(typeof LIC81_BIO!=='undefined'&&!LIC81_BIO[k.id]&&LIC81_BIO[id])LIC81_BIO[k.id]=LIC81_BIO[id];}catch(e){errQuiet(e);}
    try{if(typeof LIC81_LAT!=='undefined'&&!LIC81_LAT[k.id]&&LIC81_LAT[id])LIC81_LAT[k.id]=LIC81_LAT[id];}catch(e){errQuiet(e);}
    const i=DRIVERS.indexOf(d);if(i>=0)DRIVERS.splice(i,1);});})();
function dup81Fix(o,dep){if(!o||typeof o!=='object'||dep>12)return;
  for(const k of Object.keys(o)){const v=o[k];if(typeof v==='string'){if(DRV81_DUP[v])o[k]=DRV81_DUP[v];}else if(v&&typeof v==='object')dup81Fix(v,dep+1);}}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{if(s&&!(s.dup81>=2)){dup81Fix(s,0);s.dup81=2;}}catch(e){errQuiet(e);}return s;};}
