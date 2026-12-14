/* 0.81 · экономика, 81.23 — «Где взять деньги» при плане поверх нового экрана финансов основной сессии (30q2-fin81.js, finSrc81):
   при плановой экономике раздел — ассигнования министерства, госбанк, помощь СССР (planFinHTML81, 11p3-task81.js); иначе — как у основной сессии. */
if(typeof finSrc81==='function'){const f0=finSrc81;finSrc81=function(s){try{if(planOn(s)&&typeof planFinHTML81==='function')return planFinHTML81(s);}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
