/* ===== «Автоимперия» 0.88 · язык (88.9): где правило русского языка сидит в самом коде =====
   Обёртка не меняет русскую строку — только сообщает её английский вид: I18N.reg(русское, английское). */
/* какие английские записи голоса уже есть: 1 — диктор, 2 — механик (game/i18n/VOICE.md) */
const I18N_VOICE=0;
{const en=s=>I18N.text(String(s==null?'':s)),reg=(ru,e)=>{if(ru&&e&&/[А-Яа-яЁё]/.test(ru))I18N.reg(ru,e);};
  // «Бельгии» из «Гран-при Бельгии» — в календаре: Belgian GP
  if(typeof shortRace==='function'){const f0=shortRace;shortRace=function(r){const x=f0.apply(this,arguments);try{const n=String(r&&r.name||'');if(x&&x!==n&&/^(Гран-при|Кубок|Гонка)\s/.test(n))reg(x,en(n.split(/[(:—]/)[0].trim()).replace(/\bGrand Prix\b/,'GP').slice(0,24));}catch(e){errQuiet(e);}return x;};}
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
