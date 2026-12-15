/* 0.81 · экономика, 81.48 (решение автора 14 декабря) — маржа дилера по годам и стране, а не 16 % на весь век.
   Источники — research/0.81/econ/dealer-income.tsv: США — до 1910 года прежние 16 % (данных нет — research/0.81/econ/not-found.tsv), 18 % в 1917-м (NADA, 1945: «28 лет, чтобы поднять скидку дилеру с 18 до 28 %»), 24 % в 1920-х, 20 % в 1935 году (NADA, 359 дилеров),
   21,4 % в 1939–1941, около 20 % в 1946 (OPA), 12 % у Ford в 1958-м, 14,7 % в 1960–1966, 8–20 % до 1980-го, 6–14 % в 1987-м, 6,6 % в 1994-м,
   6,4 % в 1999-м. Япония — 9,6 % (1963 и 1997); Британия — 15–17 % в начале 1990-х, 8–12 % в 1998-м; Франция — 13 % в конце 1990-х.
   Где своей строки нет — как в США. «Обычная» политика — маржа года; «Маленькая» и «Щедрая» — на четверть меньше и больше (как было 12 и 20 к 16). */
const DMARG81={us:{1895:0.16,1910:0.16,1917:0.18,1923:0.24,1929:0.24,1935:0.2,1940:0.214,1946:0.2,1958:0.12,1963:0.147,1975:0.13,1987:0.1,1994:0.066,1999:0.064},
  jp:{1950:0.2,1963:0.096,1997:0.096},uk:{1985:0.13,1991:0.16,1998:0.1},fr:{1985:0.13,1998:0.13}};
function dMarg81(c,t){const T=DMARG81[c],U=DMARG81.us;if(T){const ys=Object.keys(T).map(Number);if(t>=Math.min(...ys))return tabAt(T,t);}return tabAt(U,t);}
const DPOL81_K={low:0.75,std:1,high:1.25};let DMARG81_ON=true;   // false — прежние 12/16/20 % на весь век (сценарии проверок, выверенные под 16 %)
{const f0=dMargin;dMargin=function(s){s=s||G;try{if(DMARG81_ON&&s&&s.y){const k=DPOL81_K[s.dpol]||1;return Math.round(dMarg81(s.country,yf(s))*k*1000)/1000;}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
// подписи политики — с числами года
for(const k of ['low','std','high'])if(DPOL[k]){const d0=DPOL[k].d;Object.defineProperty(DPOL[k],'d',{get(){try{if(DMARG81_ON&&typeof G!=='undefined'&&G&&G.y){const m=Math.round(dMarg81(G.country,yf(G))*DPOL81_K[k]*1000)/10;
  return k==='std'?`${String(m).replace('.',',')} % цены — как у всех в ${G.y} году`:d0.replace(/^\d+% цены/,`${String(m).replace('.',',')} % цены`);}}catch(e){errQuiet(e);}return d0;},enumerable:true,configurable:true});}
// и сама доля в кнопках «Скидка дилерам» (там читают DPOL[k].m) — маржа года
for(const k of ['low','std','high'])if(DPOL[k]){const m0=DPOL[k].m;Object.defineProperty(DPOL[k],'m',{get(){try{if(DMARG81_ON&&typeof G!=='undefined'&&G&&G.y)return Math.round(dMarg81(G.country,yf(G))*DPOL81_K[k]*1000)/1000;}catch(e){errQuiet(e);}return m0;},enumerable:true,configurable:true});}
