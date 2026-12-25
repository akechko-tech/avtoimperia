// 0.83 (83.3, 83.4, 83.17): кольца замкнуты и настоящей длины, повороты по именам, облик Северной петли, длительность.   node game/test/rings83.js
const fs=require('fs'),path=require('path');global.window=global.window||{};global.__TER=path.join(__dirname,'../../docs/terrain');global.__FS=fs;
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}${RPRE83}
  for(const f of __FS.readdirSync(__TER))if(/^(m83r_|m81c_sarthe|m81c_spa|m81r_sud)/.test(f))eval(__FS.readFileSync(__TER+'/'+f,'utf8'));
  const SER=SER81_R.map((q,i)=>ser81Play(q,i)?ser81Race(q,i):null).filter(Boolean),RE=/Spa-Franc|N.rburgring|^Ards|Pescara|Phoenix Park|Sarthe|^Le Mans/i;let n=0,gap=[],open=[],who={};
  for(const rc of [...RACES,...SER]){const P=pass80(rc);if(!P||!P.v||!RE.test(P.v)||rc.y<1921||/^N.rburgring$/.test(P.v)&&rc.y>=1984||!P.lap||P.lap<5)continue;if(rc.t!=='circuit'&&rc.t!=='endurance'&&rc.t!=='road')continue;
    const T=buildTrack(rc,55);n++;const id=T.real&&T.real.d.id||'—';who[id]=(who[id]||0)+1;if(!T.closed)open.push(rc.key+' '+id);else if(Math.abs(T.len/1000/P.lap-1)>0.05)gap.push(rc.key+' '+id+' '+(T.len/1000).toFixed(2)+' / '+P.lap);}
  console.log('  гонок '+n+' '+JSON.stringify(who));CK(n>90,'гонок на кольцах '+n);CK(!open.length,'все замкнуты '+open.slice(0,8));CK(!gap.length,'длина по паспорту ±5 % '+gap.slice(0,12));
  const G1=(id,y)=>RACES.find(r=>r.id===id&&r.y===y);
  {const T=buildTrack(G1('begp',1968),70),B=bends83(T),L=turnPts83(T).map(q=>q.n),S=smapSVG(T,T.rc);console.log('  Спа 1968: '+(T.len/1000).toFixed(2)+' км, медленных '+B.s.length+', быстрых '+B.f.length+', круг '+B.sec.toFixed(0)+' с; '+L.join(', '));
    CK(T.closed&&Math.abs(T.len-14100)<310,'Спа 1968 — 14,1 км');CK(B.s.length<=3&&B.s.length>=1,'медленных поворотов не больше трёх: '+B.s.length);CK(L.length>=9&&L[0]==='О Руж'&&L[L.length-1]==='Ла Сурс','порядок поворотов '+L);
    CK(!/собор|монастыр/i.test(S.html)&&/медленных, до 100/.test(S.html)&&!/крутых/.test(S.html)&&/около <b>/.test(S.html),'карточка');CK(/Круг 14,1 км/.test(S.html),'одно число длины');}
  {const rc=G1('degp',1968),T=buildTrack(rc,68),B=bends83(T),L=turnPts83(T).map(q=>q.n);let y0=1e9,y1=-1e9;for(const p of T.pts){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
    console.log('  Нюрбургринг 1968: '+(T.len/1000).toFixed(2)+' км, перепад '+(y1-y0).toFixed(0)+' м, медленных '+B.s.length+', быстрых '+B.f.length+', круг '+B.sec.toFixed(0)+' с, поворотов с именем '+L.length);
    CK(T.closed&&Math.abs(T.len-22835)<457,'22,8 км');CK(y1-y0>270&&y1-y0<320,'перепад '+(y1-y0).toFixed(0));const w=['Зюдкере','Нордкере','Хатценбах','Флюгплац','Аремберг','Фуксрёре','Аденауэр Форст','Брайдшайд','Бергверк','Карусель','Хоэ-Ахт','Брюннхен','Пфланцгартен','Швальбеншванц','Дёттингер Хоэ'].map(q=>L.indexOf(q));CK(w.every((v,i)=>v>=0&&(!i||v>w[i-1])),'повороты по порядку '+w);
    let h=[];for(let i=0;i<T.n;i++)for(const it of T.spr[i]||[])if(it.off!==undefined&&Math.abs(it.off)<T.W/2+12&&/house|farm|cottage|fachwerk|church|^wall$|^hay$|^pole$|barn|pub/.test(it.t||''))h.push(it.t);CK(!h.length,'у полотна нет домов, стенок, стогов '+h.slice(0,5));CK(T.cfg.noln83,'без осевой');CK(T.cfg.dur>400,'длительность '+T.cfg.dur);
    const S=scnFor(rc);CK(S.h0>=14,'старт не раньше 14:00: '+S.h0);RACE83(rc,{seed:4,ai:1});CK(R.wx.rain||R.scn&&R.scn.wetEver,'дождь');R.mode='watch';GO83(5);CK((R.wetK||0)>0.3||R.wx.rain,'мокро с первых секунд '+R.wetK);R=null;}
  {const S=buildTrack(G1('nurb1927',1927)||G1('eifel',1927),40);CK(S.closed&&S.len>27000,'полный круг 1927 года '+(S.len/1000).toFixed(1));const s=buildTrack(G1('spa24',1925),35);CK(turnPts83(s).some(q=>q.n==='Ансьен Дуан'),'Спа 1925 — старая таможня');}
  END('rings83');}`);
