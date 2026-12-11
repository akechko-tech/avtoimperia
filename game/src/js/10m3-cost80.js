/* 0.80, блок 5 (5.16): детали у своих поставщиков Европы — по уровню цен страны (описание и мерка — 105s-cost80.js).
   Отдельный файл: множитель ложится поверх правила 0.76 (10m-econ76.js — детали Европы по размеру рынка, как в США). */
{const f0=partCountry;partCountry=function(s){const k=f0.apply(this,arguments),c=s.country,t=yf(s);if(!COST80_EU[c]||t<=1946||s.soviet)return k;
    const r=priceLvl80(c,Math.floor(t)),f=clamp((t-1946)/8,0,1);return k*(1+(Math.pow(r,0.6)-1)*f);};}
