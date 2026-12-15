/* 0.81 · экономика, 81.3 п. 6 — доля внедорожников в выпуске марок-соперников по годам (research/0.81/econ/suv-brands81.tsv; помощник,
   Википедия, 10-K Ford, таблицы AROnline). Класс «Внедорожник» делили ваша марка и «прочие продавцы»; теперь в нём — Ford (Bronco, Explorer),
   Chevrolet (Blazer, Suburban), Chrysler с Jeep (с 1987 года, покупка AMC), Toyota и Nissan в США, Rover с Land Rover в Британии, Daimler (G) в ФРГ.
   Доля берётся из «Среднего» марки (если его нет — из «Народного») и только там, где класс в стране есть (suvShare81 > 0). Числа — доля
   внедорожников в выпуске или продажах марки; Toyota в Японии и прочие страны без класса — не трогаем. Где знаменатель — только легковые, доля завышена (журнал). */
const SUV_MIX81={us:{'Ford':{1966:0,1970:.009,1980:.04,1986:.05,1990:.077,1995:.108,1997:.173,2000:.204},'Chevrolet':{1969:0,1970:.006,1979:.04,1989:.077,1998:.12},
    'Maxwell / Chrysler':{1986:0,1988:.06,1990:.085,1993:.18,1999:.176},'Toyota (США)':{1983:0,1990:.06,1995:.083,1999:.095},'Nissan (США)':{1986:0,1990:.06,1997:.101}},
  uk:{'Rover':{1970:0,1980:.021,1990:.094,1995:.2,1999:.362}},de:{'Daimler':{1978:0,1979:.007,1990:.021,1995:.012}}};
function suvMix81(c,n,t){const T=SUV_MIX81[c]&&SUV_MIX81[c][n];if(!T||!(t>0))return 0;if(!(suvShare81(c,t)>0))return 0;if(T.y0==null)Object.defineProperty(T,'y0',{value:Math.min(...Object.keys(T).map(Number)),enumerable:false});if(t<T.y0)return 0;return Math.max(0,tabAt(T,t));}
// у марки с классами по годам (mixT, 105k-comps60.js) mix — уже свойство-«геттер» года; поверх него — доля внедорожников того же года (COMP_CLK)
const SUV_MIX81_C=new WeakMap(),SUV_MIX81_L=new WeakMap();   // последний месяц у марки — геттер зовут тысячи раз за ход
for(const c in SUV_MIX81)for(const cp of (COMPS[c]||[])){if(!SUV_MIX81[c][cp.n])continue;const D=Object.getOwnPropertyDescriptor(cp,'mix');if(!D)continue;const get0=D.get?D.get:(()=>D.value);
  Object.defineProperty(cp,'mix',{get(){const M=get0.call(this);if(!M||M.suv!=null)return M;const t=typeof COMP_CLK!=='undefined'&&COMP_CLK>0?COMP_CLK:(typeof G!=='undefined'&&G?yf(G):0);
      const L=SUV_MIX81_L.get(this);if(L&&L.t===t&&L.M===M)return L.o;const o=suvMixOf81(c,cp,M,t);SUV_MIX81_L.set(this,{t,M,o});return o;},enumerable:true,configurable:true});}
function suvMixOf81(c,cp,M,t){{
      const from=M.middle!=null?'middle':M.people!=null?'people':null;if(!from)return M;const x=Math.min(M[from]*0.9,suvMix81(c,cp.n,t));if(!(x>0))return M;
      let C=SUV_MIX81_C.get(M);if(C&&C.x===x)return C.o;const o={...M,suv:x};o[from]=M[from]-x;SUV_MIX81_C.set(M,{x,o});return o;}}
