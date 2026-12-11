/* 0.80, блок 4 (ТЗ 8.27): действия замены узла — после таблицы действий (60-actions.js). Правила — в 16c2-swap80.js. */
// проект, начатый из карточки модели, помнит модель
{const a0=ACT.ownStart;ACT.ownStart=function(){const s=G,mdId=OWN_UI.md,n0=rdActive(s).length;const r=a0.apply(this,arguments);
    try{if(mdId!=null&&rdActive(s).length===n0+1){const pj=rdActive(s)[rdActive(s).length-1];if(pj&&pj.kind==='own')pj.forMd=mdId;}}catch(e){errQuiet(e);}return r;};
  ACT.mdSwap=function(d){const s=G,md=(s.models||[]).find(m=>m.id===+d.id);if(!md)return;const why=swapWhy(s,md,d.k,d.x);if(why){toast(capF(why));return;}
    if(swapDo(s,md,d.k,d.x)){save();rerender();flushToasts();}};}
