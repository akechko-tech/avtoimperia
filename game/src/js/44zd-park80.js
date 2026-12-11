/* 0.80, блок 7 (8.50 п. 6): Монца — автодром в королевском парке: деревья парка вокруг всей трассы, без телеграфных столбов
   и полей (41-race.js — poleLine, 49c-world.js — поля и роща). Гран-при Италии в Монце и сама Монца (1922 и дальше). */
function parkTrack80(rc){return !!rc&&(rc.track==='monza'||/^monza/.test(rc.id||'')||(rc.id==='itgp'&&typeof REAL_RACES!=='undefined'&&REAL_RACES.itgp&&(REAL_RACES.itgp.years||[]).includes(rc.y)));}
{const f0=trackCfg;trackCfg=function(rc){const c=f0.apply(this,arguments);try{if(c&&parkTrack80(rc))c.park=1;}catch(e){errQuiet(e);}return c;};}
