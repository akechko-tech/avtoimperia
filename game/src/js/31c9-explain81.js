/* 0.81 · экономика (ТЗ 81.28 п. 3–4): окна «Как посчитано».
   первая строка окна говорит об этом. */
function refBodyOdd81(md,s){try{if(!md||!s)return '';const C=classCompare(md,s,s.country),r=C&&C.ref&&C.ref.md;if(!r)return '';
    const a=byId(BODIES,md.b),b=byId(BODIES,r.b);if(!a||!b||a.moto||b.moto)return '';const ka=bodyKind(a)||rivalKind(md),kb=bodyKind(b);
    if(!kb||kb===ka)return '';if(kb==='truck'&&ka!=='truck')return 'Соперник — на кузове грузовика («'+b.name+'»): сравнение неверно.';
    return '';}catch(e){errQuiet(e);return '';}}
{const f0=xpopChar;xpopChar=function(md,s){const h=f0.apply(this,arguments),w=refBodyOdd81(md,s);return w?h.replace('</div>','</div><p class="xp-w bad">'+esc(w)+'</p>'):h;};}
{const f0=xpopScore;xpopScore=function(md,s){const h=f0.apply(this,arguments),w=refBodyOdd81(md,s);return w?h.replace('</div>','</div><p class="xp-w bad">'+esc(w)+'</p>'):h;};}
