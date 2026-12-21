/* ================= 0.82 · календарь и серии: КЛЮЧИ ЭТАПОВ СЕРИЙ В СТАРЫХ ПАРТИЯХ =================
   Ключ этапа — s81_<серия>_<номер строки SER81_R>-<год>. Между пробами 0.81 таблица росла и чистилась, и номера съехали: в сохранении автора
   «Ламборгини» 1980 года Нашвилл — s81_nascar_3785, а сейчас строка 3785 — другая гонка. Поэтому пройденные этапы считались непройденными
   (их можно было проехать второй раз), а в календарь гонщиков они не попадали. При загрузке: по журналу гонок (в нём есть имя этапа) находятся
   опоры «старый номер — новый», остальные номера — по ближайшей опоре с проверкой серии и года. Сверка — один раз на партию и только если номера съехали. */
const SK82_RE=/s81_([a-z][a-z0-9_]*?)_(\d+)(-(\d{4}))?(?![\d-])/g;
function sk82Row(i,id,y){const r=SER81_R[i];return !!r&&r[0]===id&&(!y||r[1]===y);}
function serKeys82(s){if(!s||!Array.isArray(s.raceLog)||s.sk82===SER81_R.length)return s;const A=[];let off=0;
  s.raceLog.forEach(e=>{const m=/^s81_(.+)_(\d+)-(\d{4})$/.exec(e.key||'');if(!m)return;const n=+m[2],y=+m[3],t=String(e.name||''),L=(SER81_BY[m[1]+'|'+y]||[]).filter(i=>{const r=SER81_R[i];return [r[4],r[5],r[6]].some(x=>x&&x.length>3&&t.endsWith(x));});
    if(L.length===1)A.push([n,L[0]]);if(!sk82Row(n,m[1],y)||L.length&&!L.includes(n))off++;});
  s.sk82=SER81_R.length;if(!off)return s;A.sort((a,b)=>a[0]-b[0]);
  const map=(id,n,y)=>{const a=A.find(x=>x[0]===n);if(a)return a[1];let d=0,b=1e9;for(const x of A)if(Math.abs(x[0]-n)<b){b=Math.abs(x[0]-n);d=x[1]-x[0];}
    for(let k=0;k<400;k++)for(const q of k?[k,-k]:[0])if(sk82Row(n+d+q,id,y))return n+d+q;return -1;};
  const MP=new Map();const j=JSON.stringify(s).replace(SK82_RE,(t,id,n,q,y)=>{const k=id+'|'+n+'|'+(y||'');let v=MP.get(k);if(v===undefined){v=map(id,+n,y?+y:0);MP.set(k,v);}return v<0?t:`s81_${id}_${v}${q||''}`;});
  const o=JSON.parse(j);try{Object.assign(s,o);}catch(e){return o;}return s;}
{const m0=migrate;migrate=function(s){try{serKeys82(s);}catch(e){errQuiet(e);}return m0.apply(this,arguments);};}
