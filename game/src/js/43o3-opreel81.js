/* ===== 0.81 · медиа (6.8, П-2): ролик-хроника перед исторической операцией =====
   Слово автора (0.80, 6.8): «Перед знаковой миссией известной военной операции — клип, рассказывающий эту историю, про важность».
   В 0.80 сделан бриф лётчика (49j5-brief80.js); ролика с голосом не было. Теперь у каждой исторической операции (FR_HIST, 92 + Первая
   мировая) — свой ролик кинохроники: титр (название, дата, место), что происходит и зачем операция — из того же паспорта операции
   (у каждого — источник в research/0.80/sky/ops/), кадры — авиационная хроника фильмотеки; голос — диктор игры (фразы ролика попадают
   в список записей голоса через tools/export_voice.js, как вся кинохроника). Тон — хроника: что, где, зачем; без сцен боя.
   Где: в приказе на вылет — кнопка «▶ Хроника операции»; в «Кинохронике» ролик остаётся. */
function opReel81Id(h){return 'op:'+h.id;}
function opReel81Sents(t){return String(t||'').replace(/\s+/g,' ').replace(/([.!?…])\s+(?=[«А-ЯЁA-Z0-9])/g,'$1\u0001').split('\u0001').filter(Boolean);}
(function(){if(typeof FR_HIST==='undefined'||typeof REELS==='undefined')return;
  for(const h of FR_HIST){const id=opReel81Id(h);if(REELS[id])continue;const S=opReel81Sents(h.d);if(!S.length)continue;
    const half=Math.ceil(S.length/2),a=S.slice(0,half).join(' '),b=S.slice(half).join(' ');
    const sh=[{c:h.n,s:h.w},{v:'aviation',cap:h.w,say:`${h.w}. ${a}`}];if(b)sh.push({v:'war_convoy',cap:h.n,say:b});
    REELS[id]={t:h.n,y:h.y,mus:'march',op81:1,sh};}})();
// приказ на вылет — с кнопкой хроники; ролик — в «Кинохронику»
{const f0=frHistNews;frHistNews=function(s){const n0=(s&&s.pending||[]).length;const r=f0.apply(this,arguments);try{
    (s.pending||[]).slice(n0).forEach(P=>{if(P.kicker!=='Фронт · приказ на вылет')return;const h=FR_HIST.find(x=>x.n===P.title&&x.T===mi(s));if(!h)return;const id=opReel81Id(h);if(!REELS[id])return;
      reelUnlock(s,id);if(!(P.choices||[]).some(c=>c[1]==='reel:'+id))P.choices=[P.choices[0],['▶ Хроника операции','reel:'+id]].concat(P.choices.slice(1));});}catch(e){errQuiet(e);}return r;};}
