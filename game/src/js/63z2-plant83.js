/* ===== 0.83 (83.46): «Мощности» — крупно свои машины, места мелко; большая стройка — с оценкой, хватит ли покупателей =====
   Было: «239 машин в месяц» крупно, а завод делал 49; «строится ещё 862» — без слова о том, кто их купит. */
function capMade83(s){const n=s.last&&s.last.made;return n>0?Math.round(n):0;}
function capHead83(s,cap){const n=capMade83(s),c=Math.round(cap),t=`<span class="num">${fmtN(c)}</span> ${word82(c,'машин')} в месяц`;return n&&n<c*.85?`<span class="num">${fmtN(n)}</span> ${word82(n,'машин')} за прошлый месяц</h3><p class="small muted">Завод может до ${fmtN(c)} ${word82(c,'машин')} в месяц</p><h3 hidden>`:t;}
// места, на которые есть покупатели: спрос прошлого месяца на модели в производстве
function capNeed83(s){let u=0;(s.models||[]).forEach(m=>{if(m.status==='prod')u+=(m.lastDem||0)*placesOf(m,s);});const B=s.last&&s.last.capBy;return u+(B?(B.ord||0)+(B.mil||0):0);}
function capPlan83(s,add){const b=(s.capBuild||[]).reduce((a,x)=>a+(x.units||0),0)+(add||0);return capEff(s)*(1+b/Math.max(1,s.cap));}
function capWarn83(s){const b=(s.capBuild||[]).reduce((a,x)=>a+(x.units||0),0);if(!b)return '';const p=capPlan83(s),n=capNeed83(s);if(!(n>0)||p<=n*1.5)return '';
  return `<p class="small warn" style="margin-top:4px">После стройки — ${fmtN(Math.round(p))} ${word82(Math.round(p),'мест')} в месяц, а покупателей и заказов сейчас на ${fmtN(Math.round(n))}. Без новой модели или рынка цех будет простаивать.</p>`;}
{const f0=capUseHTML;capUseHTML=function(s){let h=f0.apply(this,arguments);try{h+=capWarn83(s);}catch(e){errQuiet(e);}return h;};}
