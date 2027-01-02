/* ===== «Автоимперия» 0.88 · язык (88.9): где правило русского языка сидит в самом коде =====
   Обёртка не меняет русскую строку — только сообщает её английский вид: I18N.reg(русское, английское). */
/* какие английские записи голоса уже есть: 1 — диктор, 2 — механик (game/i18n/VOICE.md) */
const I18N_VOICE=0;
{const en=s=>I18N.text(String(s==null?'':s)),reg=(ru,e)=>{if(ru&&e&&/[А-Яа-яЁё]/.test(ru))I18N.reg(ru,e);};
  // «Бельгии» из «Гран-при Бельгии» — в календаре: Belgian GP
  if(typeof shortRace==='function'){const f0=shortRace;shortRace=function(r){const x=f0.apply(this,arguments);try{const n=String(r&&r.name||'');if(x&&x!==n){let e=en(n.split(/[(:—]/)[0].trim()).replace(/\bGrand Prix\b/,'GP');if(e.length>24)e=e.slice(0,25).replace(/\s+\S*$/,'').slice(0,24);if(!/[А-Яа-яЁё]/.test(e))reg(x,e);}}catch(e){errQuiet(e);}return x;};}
  // гравировка на призе: обрезаем уже английское название, а не русское
  if(typeof engr82==='function'){const f0=engr82;engr82=function(n,k){const x=f0.apply(this,arguments);try{if(/[А-Яа-яЁё]/.test(x)){const e=en(String(n||'').replace(/^.*?выигрывает\s+/,'')).replace(/^.*?\bwins\s+(?:the\s+)?/i,'').replace(/[“”"!]/g,'');if(!/[А-Яа-яЁё]/.test(e))reg(x,f0(e,k));}}catch(e){errQuiet(e);}return x;};}
  // «Вы повторили путь Алена Проста» — имя в родительном падеже (77g-ach89.js)
  if(typeof gen89==='function'){const f0=gen89;gen89=function(n){const x=f0.apply(this,arguments);try{if(x!==n)reg(x,en(n));}catch(e){errQuiet(e);}return x;};}
  // щиты достижений и титулы (77g-ach89.js, 77f-champ89.js): фамилия прописными, «чемпионы …» по серии, короткое имя гонки
  {const R=(ru,e)=>{if(ru&&e&&!/[А-Яа-яЁё]/.test(e))reg(ru,e);},low=e=>e.replace(/^Champion/,'champion').replace(/^(World|Series) /,x=>x.toLowerCase());
  if(typeof surn89==='function'){const f0=surn89;surn89=function(n){const x=f0.apply(this,arguments);try{const e=en(n);if(x!==n&&!/[А-Яа-яЁё]/.test(e)){const W=e.replace(/\s*\(.*$/,'').split(' ');let i=W.length-1;if(/^(Jr|Sr)\.?$/.test(W[i]))i--;const p=W.findIndex((w,j)=>j>0&&j<i&&/^(de|di|van|von|der|la|da)$/i.test(w));const q=W.slice(p>0?p:i).join(' ');R(x,q);R(x.toUpperCase(),q.toUpperCase());}}catch(e){errQuiet(e);}return x;};}
  const title=n=>{const e=en(n).replace(/\s*\([^)]*\)/g,'').replace(/ \/ .*$/,'');return /hampionship/.test(e)?e.replace(/\s*[Cc]hampionship\b/,' champion'):/[А-Яа-яЁё]/.test(e)?'':e+' champion';};
  if(typeof hd89==='function'){const f0=hd89;hd89=function(id,y){const x=f0.apply(this,arguments);try{const n=String(CHAMPS[id].name(y));if(/^(Чемпионат |Немецкий чемпионат)/.test(n)&&x!=='чемпион серии'&&x!==(CHAMPS[id].hd||''))R(x,title(n));}catch(e){errQuiet(e);}return x;};}
  if(typeof serNm89==='function'){const f0=serNm89;serNm89=function(ser){const x=f0.apply(this,arguments);try{if(!SER89_N[ser]&&ser!=='other'){const n=(SER81_DEF[ser]||(typeof GEN84!=='undefined'&&GEN84[ser])||{}).n;if(n){R(x[0],title(n));R(x[1].replace(/[«»]/g,''),en(x[1]));}}}catch(e){errQuiet(e);}return x;};}
  // «Титулов чемпиона Америки» делает replace() в def89: по-английски — «US titles»
  try{const H=q=>{const d=def89(q);if(!d||!/^Титулов чемпиона/.test(d.head))return;const c=serNm89(q.split(':')[2])[0],e=en(c).replace(/^Champion of (the )?/,'');let t=/ champion$/i.test(e)?e.replace(/ champion$/i,' titles'):e+' titles';reg(d.head,(t.charAt(0).toUpperCase()+t.slice(1)).replace(/^America titles/,'US titles'));};
    for(const q of Object.keys(TT89)){H('me:t:'+q);H('firm:t:'+q);}}catch(e){errQuiet(e);}
  // «чемпионы мира» делает replace() в many89 — той же заменой по-английски
  try{const A=['мира','мира по ралли','мира в гонках спортивных машин','Европы','Америки','NASCAR','CART','серии'].map(k=>'чемпион '+k);for(const k of A)R(k.replace('чемпион','чемпионы'),en(k).replace(/\b([Cc])hampion\b/,'$1hampions'));
    for(const id in CHAMPS)for(const y of [1930,1960,1975,1990]){let h='';try{h=hd89(id,y);}catch(e){continue;}if(/^чемпион /.test(h))R(h.replace('чемпион','чемпионы'),en(h).replace(/\b([Cc])hampion\b/,'$1hampions'));}}catch(e){errQuiet(e);}
  try{const L=[],cut=e=>e.split(/[:(]/)[0].replace(/ hill climb/,'').trim();for(let y=1895;y<2001;y++)L.push([`титул ${y} года`,`${y} title`]);for(const r of (typeof DRV89!=='undefined'?DRV89:[])){const s=String(r[6]).split(/[:(]/)[0].replace(/^Подъём на (гору )?|^Подъём (?=в )/,'').trim(),e=cut(en(r[6]));if(!/[А-Яа-яЁё]/.test(e))L.push([s,e],[s.split(',')[0],e.split(',')[0]]);}for(const r of (typeof BRL89!=='undefined'?BRL89:[])){const a=String(r[14]||'').split(/,\s*(?=[^,]*$)/),e=en(r[14]).split(/,\s*(?=[^,]*$)/);if(a.length>1&&a.length===e.length)a.forEach((x,i)=>{if(!/[А-Яа-яЁё]/.test(e[i]))L.push([x,e[i]]);});}I18N.add(L);}catch(e){errQuiet(e);}}
  // «первыми в мире: мотор бесклапанный 6 цил. 40 л.с.» — имя детали без марки (botFirst, 17b)
  try{const K={e:['мотор','engine'],g:['коробка передач','gearbox'],c:['шасси','chassis'],k:['тормоза','brakes'],b:['кузов','body'],w:['колёса и шины','wheels and tyres']},L=[];
    (typeof ALL_PARTS==='function'?ALL_PARTS():[]).forEach(q=>{const k=K[String(q.id)[0]]||['узел','component'],n=String(q.name||''),e=en(n);if(/[А-Яа-яЁё]/.test(e))return;const w=e.toLowerCase().indexOf(k[1])<0?' '+k[1]:'';
      L.push(/,/.test(n)?[k[0]+' '+n.replace(/^[^,]+,\s*/,''),e.replace(/^[^,]+,\s*/,'')+w]:[k[0]+' «'+n+'»',e+w]);});
    // мотогонщик (mtxt85): «машина» → «мотоцикл» в готовом тексте — то же с переводом
    if(typeof mtxt85==='function'&&I18N.D){const S=[['Formula 3 and local races','national races'],['national series and Formula Two','World Championship, 125 cc'],['notional calendar: this year’s circuits of the senior series','rounds with a circuit map in the game']];
      const T=t=>{for(const [a,b] of S)t=t.split(a).join(b);return t.replace(/\b(?:cars and drivers)\b/g,'motorcycles and riders').replace(/\bcars\b/g,'motorcycles').replace(/\bcar\b/g,'motorcycle').replace(/\bCar\b/g,'Motorcycle').replace(/No driving/g,'No riding').replace(/no driving/g,'no riding').replace(/\b(?:At|Behind) the wheel\b/g,'In the saddle').replace(/\b(?:at|behind) the wheel\b/g,'in the saddle');};
      const re=/машин|за руль|За руль|календарь условный|Формул/;for(const [k,v] of [...I18N.D]){if(k.length>700||!re.test(k))continue;const q=mtxt85(k);if(q!==k)L.push([q,typeof v==='string'?T(v):{...v,t:T(v.t)}]);}}
    I18N.add(L);}catch(e){errQuiet(e);}
  // энциклопедия: сначала английская Википедия, русская — если английской статьи нет; свой ключ хранения
  if(typeof wkKey==='function'&&typeof wikiFetch1==='function'){wkKey=w=>'wk-en:'+(w[1]||'')+'|'+(w[0]||'');
    wikiExtract=async function(w){if(!w)return null;const k=wkKey(w),c=wikiLoad(k);if(c)return c.none?null:c;if(typeof navigator!=='undefined'&&navigator.onLine===false)return null;let out=null;
      for(const [lang,title] of [['en',w[1]],['ru',w[0]]]){if(!title)continue;try{out=await wikiFetch1(lang,title);}catch(e){out=null;}if(out)break;}
      WK_CACHE[k]=out||{none:1};if(out)wikiStore(k,out);return out;};}
  /* ---------- голос (game/i18n/VOICE.md) ----------
     Ключ записи — от русской строки, как в русской сборке: код игры не меняется. Свой указатель (voice/index-en.js → VOICE_INDEX_EN),
     свои релизы (voice-en-<знак>) и свой файл механика (voice/nav-en.js → NAV_VOICE_EN). Пока записей нет — системный английский голос и титры. */
  const script=(src,ok)=>{try{const q=document.createElement('script');q.src=src;q.async=true;q.onload=ok;q.onerror=ok;document.head.appendChild(q);}catch(e){ok();}};
  if(typeof voiceLoad==='function')voiceLoad=function(){if(VOICE.idx)return Promise.resolve(VOICE.idx);return VOICE.loadP||(VOICE.loadP=new Promise(res=>{const ok=()=>{VOICE.idx=window.VOICE_INDEX_EN||{};res(VOICE.idx);};if(window.VOICE_INDEX_EN||!(I18N_VOICE&1))ok();else script('voice/index-en.js',ok);}));};
  if(typeof voiceUrl==='function')voiceUrl=function(t,spk){const h=voiceHash(t,spk);return MEDIA_REL+'voice-en-'+h[0]+'/'+h+'.mp3';};
  if(typeof navPackLoad==='function')navPackLoad=function(){return NAVPACK.p||(NAVPACK.p=new Promise(res=>{const ok=()=>res(window.NAV_VOICE_EN||null);if(window.NAV_VOICE_EN||!(I18N_VOICE&2))ok();else script('voice/nav-en.js',ok);}));};
  if(typeof ttsPick==='function')ttsPick=function(){if(!window.speechSynthesis)return null;const V=(speechSynthesis.getVoices()||[]).filter(v=>/^en/i.test(v.lang)),gb=V.filter(v=>/GB/i.test(v.lang)),f=L=>L.find(v=>/premium|enhanced|natural|neural|wavenet|online/i.test(v.name));return f(gb)||f(V)||gb[0]||V[0]||null;};
  try{TTS_VOICE=null;if(window.AndroidTTS&&AndroidTTS.lang)AndroidTTS.lang('en');}catch(e){errQuiet(e);}
  if(typeof ttsSay==='function'){const f0=ttsSay;ttsSay=function(t,cb){return f0.call(this,en(t),cb);};}
  // даты слотов: 31.12.2026 → 31 Dec 2026
  try{const f0=Date.prototype.toLocaleDateString;Date.prototype.toLocaleDateString=function(l,o){return f0.call(this,l==='ru-RU'&&!o?'en-GB':l,l==='ru-RU'&&!o?{day:'numeric',month:'short',year:'numeric'}:o);};}catch(e){errQuiet(e);}
}
