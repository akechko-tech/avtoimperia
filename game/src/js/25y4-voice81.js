/* ================= 0.81 (ТЗ 81.17, п. 2) — голос диктора: один голос на партию, повтор сам, без кнопки посреди кадра =================
   Слово автора (партия «Вольво», 1928): «голос не грузится», «то женский, то мужской», внизу кадра — «Голос не загрузился · Повторить».
   Было (23b-voice.js): запись не пришла — фразу читал синтезатор телефона (у многих — женский голос), иначе — строка с кнопкой.
   Стало:
   - запись не загрузилась — сама пробуем ещё раз через 1,2 с; второй сбой — кадр идёт текстом без голоса, внизу одна строка
     «Голос недоступен» на 5 с (без кнопки), причина — в журнале ошибок игры (раздел «проглоченные», ключ «голос: …»);
   - один диктор: если в этой партии уже звучала запись — фразы без записи и сорванные записи синтезатор телефона не читает
     (иначе в одном фильме два голоса); синтезатор — только когда записей нет совсем (нет сети с самого начала);
   - заранее грузятся до четырёх следующих фраз (раньше — одна: следующая вытесняла предыдущую). */
const VOICE81={live:0,retry:1200,pool:[],att:0,shown:0};
function voiceLog81(t,spk,why){try{const key='голос: '+why,Q=ERRLOG.quiet;let r=Q.find(x=>x.key===key);const h=voiceHash(t,spk);
    if(r){r.n++;r.st='последний — '+h;return;}if(Q.length>=ERRLOG.qmax)return;const C=errCtx();
    Q.push({key,msg:'голос диктора: '+(why==='block'?'браузер не дал включить звук':'запись не загрузилась (два раза)')+' — «'+String(t).slice(0,48)+'»',st:'запись '+h,n:1,d:C.d,tab:C.tab});}catch(_){errQuiet(_);}}
voiceFail80=function(t,spk,why){try{VOICE.fail={t,spk,why,at:Date.now()};if(typeof document==='undefined'||!document.body)return;
    let el=document.getElementById('voicefail');if(!el){el=document.createElement('div');el.id='voicefail';el.className='voicefail';document.body.appendChild(el);}
    el.innerHTML=`<span>${why==='block'?'Браузер не дал включить голос — коснитесь экрана':'Голос недоступен'}</span>`;el.style.display='flex';VOICE81.shown++;
    clearTimeout(VOICE.failT);VOICE.failT=setTimeout(()=>{try{el.style.display='none';}catch(_){errQuiet(_);}},5000);}catch(e){errQuiet(e);}};
voiceSay=function(text,spk,onEnd){voiceStop();const t=String(text||'').trim();if(!t||!reelVoiceOn())return 0;const d=voiceDur(t,spk);
  if(!d){if(VOICE81.live)return 0;return ttsSay(t,onEnd)?Math.max(2.5,t.length/13):0;}
  const a=VOICE.el||(VOICE.el=new Audio());a.preload='auto';let done=false,tries=0;
  const fin=()=>{if(done)return;done=true;a.onended=a.onerror=null;clearTimeout(VOICE81.rt);if(VOICE.cb===fin)VOICE.cb=null;onEnd&&onEnd();};
  const fail=(why,att)=>{if(done||att!==VOICE81.att||VOICE.cb!==fin)return;VOICE81.att++;
    if(why!=='block'&&tries<1){tries++;clearTimeout(VOICE81.rt);VOICE81.rt=setTimeout(()=>{if(!done&&VOICE.cb===fin)start();},VOICE81.retry);return;}
    a.onended=a.onerror=null;voiceLog81(t,spk,why);
    if(!VOICE81.live&&why!=='block'&&ttsSay(t,()=>fin()))return;   // записей в этой партии ещё не было — читает телефон, как раньше
    voiceFail80(t,spk,why);clearTimeout(VOICE81.rt);VOICE81.rt=setTimeout(fin,d*1000);};   // текст без голоса — кадр стоит своё время
  const start=()=>{const att=++VOICE81.att;a.onended=fin;a.onerror=()=>fail('load',att);
    try{a.src=voiceUrl(t,spk,tries>0)/* 89.6: вторая попытка — мимо зеркала, в релиз */;if(tries&&a.load)a.load();}catch(e){errQuiet(e);}a.volume=1;VOICE.cb=fin;VOICE.t=performance.now();
    let p;try{p=a.play();}catch(e){fail('load',att);return;}
    if(p&&p.then)p.then(()=>{VOICE81.live=1;}).catch(e=>{if(e&&e.name==='AbortError')return;fail(e&&e.name==='NotAllowedError'?'block':'load',att);});else VOICE81.live=1;};
  start();return d;};
voicePreload=function(text,spk){const t=String(text||'').trim();if(!t||!voiceDur(t,spk))return;const u=voiceUrl(t,spk);
  if(VOICE81.pool.some(a=>a.u81===u))return;try{const a=new Audio();a.preload='auto';a.src=u;a.u81=u;VOICE.pre=a;VOICE81.pool.push(a);if(VOICE81.pool.length>4)VOICE81.pool.shift();}catch(e){errQuiet(e);}};
// фильм о герое: грузим заранее и фразу через одну (листание и короткие кадры успевают)
{const g0=sagaGo;sagaGo=function(i){const r=g0.apply(this,arguments);try{const Q=SAGAP;const nx=Q&&Q.ch&&Q.ch.sc&&Q.ch.sc[i+2];if(nx)sagaPreload(nx.say||nx.line||'',sagaVoiceOf(nx));}catch(_){errQuiet(_);}return r;};}
