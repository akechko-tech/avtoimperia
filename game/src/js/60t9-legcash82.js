/* ================= 0.82 (82.34 п. 4): СЦЕНАРИЙ БОЛЬШОЙ ФИРМЫ — С ДЕНЬГАМИ ДИЛЕРОВ В ПУТИ =================
   Дилеры платят заводу через месяц-два (13b-economy.js). Сценарий начинался так, будто до первого дня фирма ничего не продавала: «Форд» 1964 года за три месяца
   терял $240 млн из $600 млн — детали и зарплата уже платятся, а выручка ещё в пути. Действующий завод получает и за прошлые месяцы: очередь платежей в первый
   месяц — как при ровной работе. Только там, где безденежье — не часть истории («Форд» 1921 года и «Тоёта» 1949-го — как были). */
const LEGCASH82=new Set(['gt40','fer64','mini59']);
{const f0=legMake;legMake=function(L){const s=f0.apply(this,arguments);try{if(L&&LEGCASH82.has(L.id)&&G&&!G.ar)G.ar0_82=1;}catch(e){errQuiet(e);}return s;};}
{const f0=arCollect;arCollect=function(s,R){try{if(s&&s.ar0_82){delete s.ar0_82;if(!s.ar&&(DIF().ar??1)&&!s.plan80&&R>0){const sp=arSplit(s);let c=0;s.ar=[];for(let i=sp.length-1;i>=0;i--){c+=sp[i];s.ar[i]=R*c;}}}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
