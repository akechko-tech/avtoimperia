/* ================= ГОЛОС ДИКТОРА: заранее записанный живой голос (нейросеть Silero) вместо синтезатора телефона ================= */
// Каждая строка текста + голос → ключ (FNV-1a) → voice/<ключ>.mp3; длительности — в voice/index.js (window.VOICE_INDEX).
// Голоса: aidar — диктор кинохроники; baya — рассказчица фильма о герое; eugene — мужские роли, xenia — женские роли.
// Нет записи (например, текст с названием вашей компании) — читает синтезатор устройства.
const VOICE={idx:null,el:null,cb:null,loadP:null,unlocked:false,t:0};
const VOICE_SILENT='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAACAAAA/oAR0dHR0dHR0dHR0dHYmJiYmJiYmJiYmJifHx8fHx8fHx8fHx8fJaWlpaWlpaWlpaWlrGxsbGxsbGxsbGxsbHLy8vLy8vLy8vLy8vl5eXl5eXl5eXl5eXl////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQC1AAAAAAAAAP6yysejgAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NAxKQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80LEowAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/80DEpAAAA0gAAAAAVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsSjAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVQ==';
function voiceHash(text,spk){let h=0x811c9dc5;const s=(spk||'aidar')+'|'+String(text||'').replace(/\s+/g,' ').trim();for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0');}
function voiceLoad(){if(VOICE.idx)return Promise.resolve(VOICE.idx);if(VOICE.loadP)return VOICE.loadP;
  VOICE.loadP=new Promise(res=>{if(window.VOICE_INDEX){VOICE.idx=window.VOICE_INDEX;res(VOICE.idx);return;}
    try{const s=document.createElement('script');s.src='voice/index.js';s.async=true;s.onload=()=>{VOICE.idx=window.VOICE_INDEX||{};res(VOICE.idx);};s.onerror=()=>{VOICE.idx={};res(VOICE.idx);};document.head.appendChild(s);}catch(e){VOICE.idx={};res(VOICE.idx);}});
  return VOICE.loadP;}
function voiceDur(text,spk){const d=VOICE.idx&&VOICE.idx[voiceHash(text,spk)];return d||0;}
// В приложении (страница с file://) звук голоса берётся с сайта игры; без сети — говорит голос телефона
const VOICE_REMOTE='https://akechko-tech.github.io/avtoimperia/';
// 0.38: записи голоса и музыки лежат в релизах GitHub (сайт Pages вмещает 1 ГБ — медиа больше): voice-<первый знак хэша>/<хэш>.mp3, music/<id>.m4a
const MEDIA_REL='https://github.com/akechko-tech/avtoimperia/releases/download/';
function voiceUrl(text,spk){const h=voiceHash(text,spk);return MEDIA_REL+'voice-'+h[0]+'/'+h+'.mp3';}
// Разрешить звук: браузеры дают играть голос только после нажатия — «разогреваем» проигрыватель прямо в обработчике нажатия
function voiceUnlock(){if(VOICE.unlocked)return;try{const a=VOICE.el||(VOICE.el=new Audio());a.src=VOICE_SILENT;const p=a.play();if(p&&p.then)p.then(()=>{VOICE.unlocked=true;}).catch(()=>{});else VOICE.unlocked=true;}catch(e){errQuiet(e);}}
// Сказать строку. Возвращает длительность в секундах (0 — голоса нет); onEnd — когда договорит
function voiceSay(text,spk,onEnd){voiceStop();const t=String(text||'').trim();if(!t||!reelVoiceOn())return 0;const d=voiceDur(t,spk);
  if(d){const a=VOICE.el||(VOICE.el=new Audio());a.preload='auto';let done=false;const fin=()=>{if(done)return;done=true;a.onended=a.onerror=null;if(VOICE.cb===fin)VOICE.cb=null;onEnd&&onEnd();};
    a.onended=fin;a.onerror=()=>{if(ttsSay(t,onEnd)){done=true;return;}voiceFail80(t,spk,'load');fin();};a.src=voiceUrl(t,spk);a.volume=1;VOICE.cb=fin;VOICE.t=performance.now();
    const p=a.play();if(p&&p.catch)p.catch(e=>{if(!e||e.name!=='AbortError')voiceFail80(t,spk,e&&e.name==='NotAllowedError'?'block':'load');setTimeout(fin,d*1000);});return d;}
  if(ttsSay(t,onEnd))return Math.max(2.5,t.length/13);return 0;}
// 0.36: строка по частям («1903 год.» + остальное): все части записаны — живой голос читает их подряд; иначе 0 (решает вызывающий)
function voiceSayParts(parts,spk,onEnd){const P=(parts||[]).map(p=>String(p||'').trim()).filter(Boolean);if(P.length<2)return P.length&&voiceDur(P[0],spk)?voiceSay(P[0],spk,onEnd):0;
  if(!reelVoiceOn()||!P.every(p=>voiceDur(p,spk)))return 0;const tok={};let i=0;
  const next=()=>{if(VOICE.seq!==tok)return;if(i>=P.length){VOICE.seq=null;onEnd&&onEnd();return;}const p=P[i++];voiceSay(p,spk,next);VOICE.seq=tok;};
  VOICE.seq=tok;next();return P.reduce((a,p)=>a+voiceDur(p,spk),0);}
function voicePreload(text,spk){const t=String(text||'').trim();if(!t||!voiceDur(t,spk))return;try{const a=new Audio();a.preload='auto';a.src=voiceUrl(t,spk);VOICE.pre=a;}catch(e){errQuiet(e);}}
function voiceStop(){VOICE.seq=null;try{if(VOICE.el){VOICE.el.onended=VOICE.el.onerror=null;VOICE.el.pause();}}catch(_){errQuiet(_);}VOICE.cb=null;ttsStop();}
function voicePause(on){try{if(VOICE.el&&VOICE.el.src&&!VOICE.el.src.startsWith('data:')){if(on)VOICE.el.pause();else{const p=VOICE.el.play();if(p&&p.catch)p.catch(()=>{});}}}catch(_){errQuiet(_);}try{if(window.speechSynthesis){on?speechSynthesis.pause():speechSynthesis.resume();}}catch(_){errQuiet(_);}}
// Голос героя фильма: женские роли — xenia, мужские — eugene
const VOICE_FEM=/^(Алиса|Ольга|Раймонда|Эми(?= )|Кэтрин|Тимина|Лётчица|Клара|Барбара|Адальджиза|Графиня|Паолина|Баронесса|Княгиня|Королева|Берта|Мерседес|Мари|Мария|Жанна|Анна|Элиза|Эмма|Люси|Джейн|Роза|Кристина|Луиза|Катарина|Жозефина|Маргарита|Эдит|Ирэн|Изабель|Элен|Сюзанна|Аделаида|Каролина|Лаура|Лиза|Софи|Мадлен|Мать|Мама|Жена|Дочь|Сестра|Бабушка|Вдова|Госпожа|Мадам|Миссис|Синьора|Фрау|Хозяйка|Секретарша|Продавщица|Горничная|Служанка|Учительница|Журналистка|Медсестра|Работница|Девушка|Женщина|Дама)/i;
function voiceOfWho(who){return VOICE_FEM.test(String(who||'').trim())?'xenia':'eugene';}
try{setTimeout(()=>voiceLoad(),1500);}catch(e){errQuiet(e);}

/* 0.80 (ТЗ 8.41, п. 4, слово автора: «почему-то в клипе не было голоса»): ролик не молчит молча. Запись не загрузилась, а синтезатора
   в телефоне нет — на экране строка «Голос не загрузился» и кнопка «Повторить». Если звук запретил сам браузер (до первого
   нажатия) — так и сказано. Строка одна на экран, исчезает сама. */
function voiceFail80(t,spk,why){try{VOICE.fail={t,spk,why,at:Date.now()};if(typeof document==='undefined'||!document.body)return;let el=document.getElementById('voicefail');
    if(!el){el=document.createElement('div');el.id='voicefail';el.className='voicefail';document.body.appendChild(el);}
    el.innerHTML=`<span>${why==='block'?'Браузер не дал включить голос':'Голос не загрузился'}</span><button class="btn sm" data-act="voiceRetry">Повторить</button>`;el.style.display='flex';
    clearTimeout(VOICE.failT);VOICE.failT=setTimeout(()=>{try{el.style.display='none';}catch(_){errQuiet(_);}},9000);}catch(e){errQuiet(e);}}
function voiceRetry80(){const F=VOICE.fail;try{const el=document.getElementById('voicefail');if(el)el.style.display='none';}catch(_){errQuiet(_);}if(!F)return;VOICE.fail=null;try{voiceUnlock();}catch(_){errQuiet(_);}voiceSay(F.t,F.spk,null);}
