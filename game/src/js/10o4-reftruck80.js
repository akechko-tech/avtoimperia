/* 0.80 (ТЗ 8.48, п. 6): легковой мотор V8 в эталоне грузовика не используется нигде. Если у эталона грузовика (мировой ряд или ряд страны)
   мотор легковой («V8» без слова «грузовик»), ставится ближайший по мощности мотор грузовика или тяжёлый мотор того же года. */
function truckEng80(e){return !!e&&(!!e.heavy||/грузов|дизел|Diesel|truck/i.test(e.name||''));}
{const f0=rivalCar;rivalCar=function(kind,y,c){const r=f0.apply(this,arguments);try{if(r&&r[2]&&refTruckKind81(kind)){const d=r[2],e=byId(ENGINES,d.e);   /* 0.81 (81.28): только грузовые виды, не штабная и не автобус */
      if(e&&!e.moto&&!truckEng80(e)&&/V8|V-8|V12|Rocket|«восьмёрка»|восьм/i.test(e.name||'')){const hp=d.rhp>0?d.rhp:e.hp;let best=null,bd=1e9;for(const x of ENGINES){if(x.own||x.moto||(x.y||1895)>y+1||!truckEng80(x))continue;const dd=Math.abs(Math.log(x.hp/hp))+0.008*Math.max(0,y-(x.y||1895)-15)+(/дизел|Diesel/i.test(x.name||'')&&!/дизел|Diesel/i.test(e.name||'')?0.15:0);if(dd<bd){bd=dd;best=x;}}
        if(best){const d2={...d,e:best.id};return [r[0],r[1],d2,...r.slice(3)];}}}}catch(e){errQuiet(e);}return r;};}
/* 8.48, п. 6: в Китае и СССР тяжёлый грузовик меряется по своему ряду (ЗИС-150, «Цзефан», ГАЗ-51), а не по мировому ряду США —
   западные грузовики там не продавались. */
const REF_TRUCK_OWN80=['cn','ru'];
{const f0=rivalRef;rivalRef=function(md,y){try{const s=typeof G!=='undefined'?G:null,c=s&&s.country;if(c&&REF_TRUCK_OWN80.includes(c)&&refRow80('truck',y,c)){const b=md&&byId(BODIES,md.b);
      if(b&&b.truck&&!isVanBody(b)&&bodyKind(b)==='truck'){REF_OFF--;try{return refWith(c,()=>f0(md,y));}finally{REF_OFF++;}}}}catch(e){errQuiet(e);}return f0.apply(this,arguments);};}
/* 8.48, п. 6–7: эталон грузовика Китая и СССР после войны — грузовая рама и шины своего времени, у Китая — четырёхтонный кузов
   (ЗИС-150 / «Цзефан»), у СССР — трёхтонный (ГАЗ-51), а не легковая рама с независимой подвеской. */
{const f0=rivalCar;rivalCar=function(kind,y,c){const r=f0.apply(this,arguments);try{const cc=c||(typeof REFC!=='undefined'?REFC:null);
    if(r&&r[2]&&REF_OFF<=0&&REF_TRUCK_OWN80.includes(cc)&&y>=1947&&refTruckKind81(kind,'body')&&refRow80('truck',y,cc)){   /* 0.81 (81.28): только сам грузовик */
      const d={...r[2],c:'c15',w:y>=1948?'w11':'w8',b:cc==='cn'?'b92':'b8'};return [r[0],r[1],d,...r.slice(3)];}}catch(e){errQuiet(e);}return r;};}
