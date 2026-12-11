/* ================= 0.80, блок 5 (ТЗ, раздел 5: 5.7 и 5.15): ПРОИСХОЖДЕНИЯ «СВОЕГО ГЕРОЯ» — ПО ПРИМЕРУ ПОБЕДИТЕЛЯ =================
   Слово автора 8 декабря: «Нам нужны те марки, которые были успешны, которые оставили свой след». У каждого происхождения пример —
   марка, которая на этом пути поднялась (проигравшие остаются в газете соперниками):
     • завод по лицензии — SEAT (1950, Fiat), Hyundai (1968, Ford Cortina), Maruti (1983, Suzuki), Proton (1985, Mitsubishi);
     • мотоциклетный завод — Honda (легковая — 1963 год), BMW (Isetta, 1955);
     • авиационный завод — Subaru (360, 1958), Saab (92, 1949);
     • завод грузовиков — Mazda (R360, 1960);
     • пятое — мастерская богатого основателя (5.7), путь Ламборгини: тракторы и деньги, в 1963 году — своя фирма, 350 GTV на салоне
       в Турине, в 1964-м — 350 GT в Женеве, в 1966-м — Miura. Свои большие деньги, крошечная мастерская, сильные инженеры
       (у Ламборгини — Бидзаррини, Даллара, Стансани), первая машина — спортивная легенда. Дилеров и имени нет, машина дорогая. */
Object.assign(ORIGINS.lic,{ex:'SEAT, Hyundai, Maruti, Proton',t:'Завод построен на деньги государства и банков под проверенную чужую модель. Так начинали SEAT в 1950 году (51% — у государственного института INI, 7% — у Fiat), Hyundai, который с 1968 года собирал Ford Cortina, Maruti с моделью Suzuki (1983) и Proton с Mitsubishi (1985).'});
Object.assign(ORIGINS.moto,{ex:'Honda, BMW',t:'Ваши мотоциклы знает вся страна, а покупатель пересаживается в автомобиль. Так пришла Honda — с T360 и S500 в 1963 году; BMW в 1955 году спасла Isetta с мотором от мотоцикла.'});
Object.assign(ORIGINS.air,{ex:'Subaru, Saab',t:'Самолёты больше не заказывают, а инженеры и цеха остались. Так пришли Subaru (завод Nakajima; Subaru 360, 1958 год) и Saab (Saab 92, 1949 год, обтекаемый кузов).'});
Object.assign(ORIGINS.truck,{ex:'Mazda',t:'Грузовики кормят завод, легковая машина — следующий шаг. Так пришла Mazda: трёхколёсный грузовичок с 1931 года, легковая R360 — в 1960-м.'});
ORIGINS.rich={n:'Мастерская богатого основателя',ex:'Lamborghini',kind:'sport',
  t:'Вы богаты делом в другой отрасли и строите машину своей мечты. Так Ферруччо Ламборгини, тракторный фабрикант, основал фирму в 1963 году: 350 GTV на салоне в Турине, 350 GT в Женеве в 1964-м, Miura — в 1966-м.',
  has:'Свои большие деньги, мастерская на несколько машин в день, сильные инженеры и спортивная машина — легенда с первого дня.',
  no:'Ни имени, ни дилеров; мастерская крошечная, машина дорогая — покупателей мало, и каждого надо завоевать.'};
ORIGIN_IDS.push('rich');
const ORIGIN_RICH_PLANT=0.3,ORIGIN_RICH_KB=3;
{const sp0=startPlan;startPlan=function(pioneer,country,opt){const ST=sp0.apply(this,arguments);if(ST&&ST.late&&ST.org==='rich'){ST.cap=Math.max(50,Math.round(ST.cap*ORIGIN_RICH_PLANT/10)*10);ST.big=false;}return ST;};}
// машина-легенда мастерской: та же «самая прибыльная» спортивная машина первого дня, но с именем, бонусом легенды и строкой истории
const LEGEND_RICH80={id:'org_rich_gt',name:'ГТ основателя',y:1960,kind:'sport',rep:4,nostart:1,fx:{appeal:1.2,cost:1},t:'Как Lamborghini 350 GT (1964): большой мотор впереди, кузов ручной работы, всё лучшее, что можно купить у поставщиков, — машина, которой основатель хотел утереть нос соперникам.',d:{}};
LEGEND_BY[LEGEND_RICH80.id]=LEGEND_RICH80;
{const os0=originSetup;originSetup=function(s){os0.apply(this,arguments);try{if(s.origin!=='rich')return;const md=s.models[0];
    s.rd.lvl=Math.max(s.rd.lvl||1,kbByVol(capEff(s)*12)+ORIGIN_RICH_KB);s.aw=s.aw||{};s.aw[s.country]=Math.max(s.aw[s.country]||0,0.15);
    if(md){Object.assign(LEGEND_RICH80.d,{e:md.e,g:md.g,c:md.c,k:md.k,b:md.b,t:md.t,w:md.w});md.legend=LEGEND_RICH80.id;s.legends=s.legends||{};s.legends[LEGEND_RICH80.id]={y:s.y,m:s.m,start:1};}
    s.dealers[s.country]=Math.max(2,Math.round((s.dealers[s.country]||4)*0.3));}catch(e){errQuiet(e);}};}
