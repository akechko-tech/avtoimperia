/* ================= 0.85: ПУТЬ ГОНЩИКА НА МОТОЦИКЛЕ, 1950–1999 (ТЗ 0.84, ступень 4) =================
   Та же карьера, что на автомобиле (65a-career84.js): места в командах, оценка пилота, напарник, осенние предложения, травмы. Серии — чемпионат
   мира по классам 125, 250, 350 (до 1982) и 500 см³, этапы и победители — по таблицам MRACES80; юниорская ступень — национальные гонки на
   трассах этих же этапов (условный календарь). Гонщики — MRID82: кто в эти годы выступал в этом классе. Остров Мэн до 1976 года — этап чемпионата.
   Едут мотоциклы класса и года (mr81AiBike); мера силы — как у автомобильных серий. Этапы — только с настоящей картой трассы. */
const MW85={mw500:500,mw350:350,mw250:250,mw125:125,m_nat85:250};
Object.assign(SR84,{mw500:{lv:4,pay:.35},mw350:{lv:3,pay:.12},mw250:{lv:2.7,pay:.12},mw125:{lv:2,pay:.06},m_nat85:{lv:1,pay:.012}});
const isMW85=id=>MW85[id]!==undefined;
function moto85(s){return !!(s&&s.mode==='racer'&&s.racer&&s.racer.disc==='moto');}
// карты, собранные для автомобильных серий, — и мотогонкам тех же автодромов (и у магната)
const MRMAP85=[[/Salzburg/i,1969,1999,'m81s_salzburgring'],[/Brno|Masaryk/i,1987,1999,'m81s_100_meilen_von_brunn_automotodrom_brno'],[/Brno|Masaryk/i,1949,1986,'m81r_brno49'],[/Jarama/i,1967,1999,'m81s_circuito_del_jarama'],[/Anderstorp/i,1968,1999,'m81s_anderstorp'],
  [/Mugello/i,1974,1999,'m81s_mugello'],[/Imola/i,1995,1999,'m81s_imola'],[/Imola/i,1960,1994,'m81_imola_1980'],[/Jerez/i,1985,1999,'m81s_circuito_de_jerez'],[/Donington/i,1977,1999,'m81c_donington'],[/Misano/i,1972,1999,'m81s_misano_adriatico'],[/Catalunya|Barcelona-Cat/i,1991,1999,'m81s_circuit_de_cataluna'],
  [/Laguna Seca/i,1957,1987,'m83y_laguna57'],[/Laguna Seca/i,1988,1999,'m81s_laguna_seca'],[/Phillip Island/i,1985,1999,'m81s_phillip_island_grand_prix_circuit'],[/Eastern Creek/i,1990,1999,'m81s_eastern_creek_raceway'],[/Estoril/i,1972,1999,'m81s_circuito_do_estoril'],
  [/[ÖO]sterreichring/i,1969,1995,'m81s_osterreichring_4350'],[/Paul Ricard|Castellet/i,1970,1999,'m81c_ricard'],[/Charade|Clermont/i,1958,1988,'m81c_charade'],[/Rio de Janeiro|Jacarepagu/i,1978,1999,'m81c_jacarepagua'],[/Suzuka/i,1962,1999,'m81s_suzuka'],
  [/Zandvoort/i,1948,1999,'m81s_zandvoort'],[/Le Mans/i,1966,1999,'m81v_bugatti'],[/Hockenheim/i,1970,1981,'m83y_hocken70'],[/Hockenheim/i,1982,1999,'m83y_hocken82'],[/Mallory/i,1956,1999,'m81s_mallory_park'],[/Goodwood/i,1948,1966,'m81s_goodwood_circuit'],[/Oulton/i,1953,1999,'m81s_oulton_park']];
{const f0=mr81Map;mr81Map=function(r){const v=f0.apply(this,arguments);if(v||!r)return v;const t=r.v||'',o=MRMAP85.find(x=>x[0].test(t)&&r.y>=x[1]&&r.y<=x[2]);return o?o[3]:null;};}
/* ---------- серии и этапы ---------- */
const slug85=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]+/g,'_').replace(/^_|_$/g,''),MKS85=/^(MV Agusta|Norton|AJS|Gilera|Moto Guzzi|Moto Morini|Morini|Velocette|Triton|Triumph|BSA|Matchless|Mondial|FB Mondial|Benelli|NSU|DKW|MZ|BMW|Horex|Honda|Yamaha|Suzuki|Kawasaki|Bultaco|Ossa|Derbi|Montesa|Aermacchi|Harley-Davidson|Ducati|EMC|Jawa|ČZ|CZ|Paton|Linto|König|Kreidler|Maico|Morbidelli|MBA|Minarelli|Garelli|Aprilia|Cagiva|Krauser|Casal|Chevallier|Bakker|Bimota|Real|Rotax|Sanvenero|Husqvarna|Seeley|Parilla|Rumi|Puch|Adler|Tohatsu|Bridgestone|Villa|Gazzaniga|Modenas|Elf|ROC|Harris|JJ Cobas|Cobas|Exactweld|Armstrong|Pernod|Ariel|Royal Enfield|Vostok|Восток|Vincent)\b/i,
  mk85=b=>{const t=String(b||'').split('/')[0].replace(/\?+/g,'').trim();if(!t)return '';if(/^NSR/.test(t))return 'Honda';if(/^(TZ|YZR)/.test(t))return 'Yamaha';if(/^RG/.test(t))return 'Suzuki';const m=MKS85.exec(t);return m?(m[1]==='FB Mondial'?'Mondial':m[1]==='Morini'?'Moto Morini':m[1]):/^[A-Za-zÀ-žА-я][A-Za-zÀ-žА-я -]{2,14}$/.test(t)?t:'';};
const MWY85={};   // серия|год → {mk:{марка:очки}, rd:{гонщик: марка}}
let MWON85=0;
// дистанция: по таблице этапа; нет её — обычная для класса, целым числом кругов
function mw85Km(r,q,cc){if(q[3]>20)return Math.round(q[3]);if(q[2]&&r.lap&&q[2]*r.lap>20)return Math.round(q[2]*r.lap);const D={500:125,350:115,250:105,125:85}[cc]||100,l=r.lap||5;return Math.round(l*Math.max(1,Math.round(D/l)));}
// гоночному мотоциклу — спортивный обтекатель: туристский, с кофрами и стеклом, попадал и на Гран-при (и у магната)
{const f0=mr81AiBike;mr81AiBike=function(y){const b=f0.apply(this,arguments);return b&&y>=1970&&byId(BODIES,'mb6')?Object.assign({},b,{b:'mb6',eq:[]}):b;};}
{const f0=rbMd82;rbMd82=function(s){const m=f0.apply(this,arguments);if(m&&s.y>=1970&&byId(BODIES,'mb6'))m.b='mb6';return m;};}
function mwOn85(){if(MWON85)return;MWON85=1;jr84On();const add=r=>{const i=SER81_R.length;SER81_R.push(r);const k=r[0]+'|'+r[1];(SER81_BY[k]=SER81_BY[k]||[]).push(i);};
  const DEF={mw500:['Чемпионат мира, 500 см³',1950,1999],mw350:['Чемпионат мира, 350 см³',1950,1982],mw250:['Чемпионат мира, 250 см³',1950,1999],mw125:['Чемпионат мира, 125 см³',1950,1999],m_nat85:['Национальные мотогонки, 250 см³',1950,1999]};
  for(const id in DEF){const [n,y0,y1]=DEF[id],nat=id==='m_nat85';SER81_DEF[id]=GEN84[id]={n,names:[],cls:'single',kind:'circuit',nat:nat?1:0,y0,y1,gen84:1,moto85:1,src:nat?'условный календарь: трассы чемпионата мира этого года':'этапы чемпионата мира'};SIZE82[id]=[[1950,nat?16:18],[1975,nat?16:22]];SERMK82[id]=[[1950,'Norton,AJS']];
    CHAMPS[id]={short:n,off:true,w:.2,hd:'чемпион серии',big:0,name:()=>n,title:y=>`${n}: чемпион ${y}`,years:y=>y>=y0&&y<=y1,has:rc=>rc.ser81===id,rules:n+'.'};PRZ84[id]=nat?.03:id==='mw500'?.35:.15;}
  for(let y=1950;y<=1999;y++){const seen=new Set(),nats=[];
    MRACES80.filter(r=>r.y===y&&(r.s==='wc'||r.s==='tt'&&y<=1976)).sort((a,b)=>a.m-b.m).forEach(r=>{const map=mr81Map(r);
      r.cl.forEach(q=>{if(/side/i.test(q[0])||clsProd82(r,q[0]))return;const cc=clsCc80(q[0]),id='mw'+cc;if(!DEF[id]||y>DEF[id][2])return;const k=id+'|'+y,Y=MWY85[k]=MWY85[k]||{mk:{},rd:{}};[[q[5],5],[q[6],3],[q[7],2]].forEach(([b,w])=>{const m=mk85(b);if(m)Y.mk[m]=(Y.mk[m]||0)+w;});if(q[4]&&q[5])Y.rd[slug85(q[4])]=mk85(q[5]);
        if(!map||seen.has(id+map+r.m))return;seen.add(id+map+r.m);const rd=MRID82_BY.get('mr82_'+slug85(q[4])),day=r.d?+r.d.split('-')[2]:15,km=mw85Km(r,q,cc);add([id,y,r.m,day,r.s==='tt'?'Турист Трофи, остров Мэн':r.n,r.v||'','',mr81C(r.c)||r.c||'uk',map==='iom'?'road':'circuit',km,rd?rd.n:String(q[4]||''),mk85(q[5]),0,0,0,map,0]);
        if(!nats.some(o=>o[0]===map)&&map!=='iom')nats.push([map,r,day]);});});
    nats.slice(0,8).forEach(([map,r,day])=>add(['m_nat85',y,Math.max(2,r.m),Math.min(28,day+7),`Национальная гонка — ${String(r.n).replace(/^Гран-при /,'трасса Гран-при ')}`,'','',mr81C(r.c)||r.c||'uk','circuit',60,'','',0,0,0,map,0]));}}
{const f0=jr84On;jr84On=function(){const r=f0.apply(this,arguments);if(!MWON85)mwOn85();return r;};}
function mwMakes85(id,y){const cc=MW85[id];for(const d of [0,1,-1,2,-2,3,-3]){const Y=MWY85['mw'+cc+'|'+(y+d)];if(Y&&Object.keys(Y.mk).length>=1){const L=Object.keys(Y.mk).sort((a,b)=>Y.mk[b]-Y.mk[a]);if(L.length<4)[1,-1,2,-2].forEach(e=>{const Z=MWY85['mw'+cc+'|'+(y+e)];if(Z)Object.keys(Z.mk).forEach(m=>{if(!L.includes(m)&&L.length<6)L.push(m);});});return L;}}return ['Norton','AJS','Triumph'];}
{const f0=serMakes82;serMakes82=function(id,y){return isMW85(id)?mwMakes85(id,y).slice(0,8):f0.apply(this,arguments);};}
// гонщики класса: сильные — на марках, на которых в этот год выигрывали; юниорская ступень — те, кто придёт в чемпионат через год-три
const MWP85=new Map();
{const f0=serPeople82;serPeople82=function(id,y){if(!isMW85(id))return f0.apply(this,arguments);const k=id+'|'+y;if(MWP85.has(k))return MWP85.get(k);const cc=MW85[id],nat=id==='m_nat85',mks=mwMakes85(id,y),Y=MWY85['mw'+cc+'|'+y]||{rd:{}},L=[];
  const R0=[...MRID82_BY.values()].filter(d=>nat?d.from-y>=1&&d.from-y<=3:d.from<=y&&d.to>=y&&d.cls.includes(cc)).sort((a,b)=>b.sk-a.sk).slice(0,nat?10:16);
  R0.forEach((d,i)=>{const sl=String(d.id).replace(/^mr82_/,'');let own=Y.rd[sl];for(let e=1;e<=4&&!own;e++)for(const g of [e,-e]){const Z=MWY85['mw'+cc+'|'+(y+g)];if(Z&&Z.rd[sl]&&mks.includes(Z.rd[sl])){own=Z.rd[sl];break;}}L.push({d:Object.assign({},d,{sk:nat?clamp(d.sk-.2,.5,.76):d.sk,main:'moto'}),mk:own||mks[Math.min(mks.length-1,Math.floor(i/ (i<4?2:1.4)))%mks.length],rk:i<3?1:i<7?2:i<11?3:4});});
  const need=(nat?14:12)-L.length;for(let i=0;i<need;i++)L.push({d:{id:`mwx_${id}_${y}_${i}`,n:amName82({key:id+y+'x',host:['uk','it','de','fr','us'][i%5],c:['uk','it','de','fr','us'][i%5],y},i),nat:'',from:y,to:y,sk:.6+.012*(i%6)},mk:mks[(i+1)%mks.length],rk:nat&&L.length<3?2:4});
  MWP85.set(k,L);if(MWP85.size>120)MWP85.delete(MWP85.keys().next().value);return L;};}
{const f0=discPen82;discPen82=function(d,rc){return rc&&isMW85(rc.ser81)?0:f0.apply(this,arguments);};}
{const f0=serOn84;serOn84=function(id,y){if(isMW85(id))jr84On();return f0.apply(this,arguments);};}
/* ---------- в карьере мотогонщика — только мотоциклы, у автогонщика — только автомобили ---------- */
{const f0=open84;open84=function(s,ser){return moto85(s)===isMW85(ser)&&f0.apply(this,arguments);};}
{const f0=picks84;picks84=function(s,y,opt){const L=f0.apply(this,arguments);if(!moto85(s))return L;const ok=L.filter(o=>isMW85(o.ser));if(ok.length||opt&&(opt.better||opt.repl)||!serOn84('m_nat85',y))return ok;
  return seats84('m_nat85',y).sort((a,b)=>a.need-b.need).slice(0,2).map(o=>Object.assign({},o,{y0:y,yTo:y,lead:0,sal:pay84(s,o),sh:.4,bonus:rnd84(pay84(s,o)*.6),until:(y+1-1895)*12+1}));};}
{const f0=guestOffer84;guestOffer84=function(s){return moto85(s)?false:f0.apply(this,arguments);};}
/* ---------- поле и машина ---------- */
const BKC85=new Map();
function mwBike85(y,cc,mk,i){const k=y+'|'+cc;let b=BKC85.get(k);if(!b){b=mr81AiBike(y,cc);BKC85.set(k,b);}return Object.assign({},b,{id:'mw85',name:mk,b:b.b||'mb0',paint:COL82[(i||0)%COL82.length],rp:.02});}
{const f0=raceField;raceField=function(rc){const L=f0.apply(this,arguments);if(!rc||!isMW85(rc.ser81))return L;const cc=MW85[rc.ser81],C={};let n=0;return L.map(e=>{const c=C[e.name]!==undefined?C[e.name]:C[e.name]=n++;return Object.assign({},e,{cls:'moto',spec:undefined,md:mwBike85(rc.y,cc,e.name,c),color:COL82[c%COL82.length],label:`${e.name} ${cc}`});});};}
{const f0=tmpl84;tmpl84=function(rc){const e=f0.apply(this,arguments);if(e&&rc&&isMW85(rc.ser81))e.spec=undefined;return e;};}
{const f0=racerEntryCar;racerEntryCar=function(s,setup){const o=f0.apply(this,arguments);if(o&&setup.rc&&isMW85(setup.rc.ser81)){o.cls='moto';o.spec=undefined;}return o;};}
{const f0=raceRule;raceRule=function(rc){return rc&&isMW85(rc.ser81)?{cars:0,motos:1,txt:'Мотогонка: мотоциклы одного класса.'}:f0.apply(this,arguments);};}
// итоги карьеры считаются в одном зачёте: в них одни мотоциклы
{const f0=raceResults;raceResults=function(rc,res){if(rc&&isMW85(rc.ser81)&&Array.isArray(res))res.forEach(r=>{r.cls='car';r.moto85=1;});return f0.apply(this,arguments);};}
/* ---------- своя команда — пока автомобильная ---------- */
{const f0=tmFound84;tmFound84=function(s){if(moto85(s)){toast('Свою мотокоманду основать пока нельзя');return false;}return f0.apply(this,arguments);};}
/* ---------- начало ---------- */
let DISC85='car';
{const f0=racerNew;racerNew=function(id,c,y,name,diff){const D=DISC85;if(D==='moto'&&id==='custom'){mwOn85();y=Math.max(1950,+y||1950);}const r=f0.call(this,id,c,y,name,diff);if(D==='moto'&&id==='custom'&&G&&G.racer){G.racer.disc='moto';G.racer.sk=.66;}return r;};}
{const f0=migrate;migrate=function(o){if(o&&o.racer&&o.racer.disc==='moto')mwOn85();return f0.apply(this,arguments);};}
{const f0=openNewGame;openNewGame=function(){const os=openSheet;openSheet=function(h){try{if(draft&&draft.hero&&draft.hero.k==='rcustom'&&typeof h==='string'){const m=DISC85==='moto';
      h=h.replace('<div class="label" style="margin-top:14px">Год дебюта</div>',`<div class="label" style="margin-top:14px">На чём</div><div class="chips" style="margin-top:6px"><button class="chip ${m?'':'on'}" data-act="disc85" data-v="car">Автомобиль<small>с 1895 года</small></button><button class="chip ${m?'on':''}" data-act="disc85" data-v="moto">Мотоцикл<small>с 1950 года</small></button></div><div class="label" style="margin-top:14px">Год дебюта</div>`);
      if(m){h=h.replace(/<button class="chip[^"]*" data-act="ryear" data-v="(18\d\d|19[0-4]\d)">[\s\S]*?<\/button>/g,'');Object.keys(MERA85).forEach(y=>{h=h.replace(new RegExp(`(data-act="ryear" data-v="${y}">${y}<small>)[^<]*`),`$1${MERA85[y]}`);});}}}catch(e){errQuiet(e);}return os.call(this,h);};
    try{return f0.apply(this,arguments);}finally{openSheet=os;}};}
const MERA85={1950:'Norton и Gilera',1960:'MV Agusta и Honda',1968:'эпоха Агостини',1977:'двухтактные Yamaha и Suzuki',1985:'500 см³ по-американски',1994:'Дуэн и Honda'};
Object.assign(ACT,{disc85:d=>{const top=sb.scrollTop;ngKeep();DISC85=d.v==='moto'?'moto':'car';if(DISC85==='moto'&&+draft.ry<1950)draft.ry=1950;openNewGame();sb.scrollTop=top;}});
/* ---------- слова: машина → мотоцикл ---------- */
const MTXT85=[[/лучшая машина серии/g,'лучший мотоцикл серии'],[/сильная машина/g,'сильный мотоцикл'],[/средняя машина/g,'средний мотоцикл'],[/слабая машина/g,'слабый мотоцикл'],[/Для этой машины ждали/g,'Для этого мотоцикла ждали'],[/для этой машины/g,'для этого мотоцикла'],[/Команда даёт машину/g,'Команда даёт мотоцикл'],[/на такой машине/g,'на таком мотоцикле'],[/на машине/g,'на мотоцикле'],[/в машине/g,'на мотоцикле'],
  [/Заводская машина/g,'Заводской мотоцикл'],[/машин[аы]?; участники/g,'мотоциклов; участники'],[/календарь условный: трассы взрослых серий этого года/g,'этапы, для которых в игре есть карта трассы'],[/за руль нельзя/g,'в седло нельзя'],[/>За руль</g,'>В седло<'],[/«Формула-3» и местные гонки/g,'национальные гонки'],[/национальные серии и «Формула-2»/g,'чемпионат мира, 125 см³'],[/мировые серии: чемпионат марок, NASCAR, чемпионат США/g,'чемпионат мира, 250 и 350 см³'],[/слабые команды «Формулы-1»/g,'слабые команды класса 500 см³'],[/средние команды «Формулы-1»/g,'средние команды класса 500 см³'],[/сильнее машины/g,'сильнее мотоцикла']];
function mtxt85(t){if(typeof t!=='string')return t;for(const [a,b] of MTXT85)t=t.replace(a,b);return t;}
for(const n of ['vRxMe','vRxRaces']){const f0=n==='vRxMe'?vRxMe:vRxRaces,w=function(s){const h=f0.apply(this,arguments);return moto85(s)?mtxt85(h):h;};if(n==='vRxMe')vRxMe=w;else vRxRaces=w;}
{const f0=openSheet;openSheet=function(h){return f0.call(this,typeof G!=='undefined'&&moto85(G)?mtxt85(h):h);};}
{const f0=pushEvent;pushEvent=function(e){if(e&&typeof G!=='undefined'&&moto85(G)){['title','deck','text'].forEach(k=>{if(e[k])e[k]=mtxt85(e[k]);});}return f0.apply(this,arguments);};}
