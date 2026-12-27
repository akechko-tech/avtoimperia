// 0.85: путь гонщика на мотоцикле — серии по классам, поле, карьера ботом, живой заезд
require('./_sv83.js');require('./_race83.js');const BOT=require('./_c84.js');
require('./harness.js')(`{${PRE83}${RPRE83}${BOT}
try{mwOn85();
 for(const y of [1950,1957,1963,1970,1978,1986,1996]){const n=ser81PlayN('mw500',y),P=serPeople82('mw500',y),f=RACES.length;CK(n>=(y<1970?3:5),y+': этапов 500 см³ с картой '+n);CK(P.length>=10&&P.every(x=>x.mk&&!/[?0-9]/.test(x.mk)),y+': гонщики и марки '+P.slice(0,3).map(x=>x.d.n+' '+x.mk).join(', '));}
 CK(!serOn84('mw350',1990)&&serOn84('mw350',1975),'350 см³ — до 1982 года');CK(serPeople82('mw500',1970)[0].d.n==='Джакомо Агостини'&&serPeople82('mw500',1970)[0].mk==='MV Agusta','1970: Агостини на MV Agusta');CK(serPeople82('mw500',1996).some(x=>x.d.n==='Мик Дуэн'&&x.mk==='Honda'),'1996: Дуэн на Honda');
 DISC85='moto';for(const [c,y,z] of [['it',1950,3],['uk',1960,5],['us',1977,9],['fr',1985,4]]){const r=BOT84(c,y,z,Math.min(12,1999-y),{}),X=G.racer,S=X.seas||[];CK(!r.er.length,c+' '+y+': без ошибок '+r.er.join().slice(0,300));CK(X.disc==='moto'&&S.length>=8&&S.every(e=>isMW85(e.ser)),c+' '+y+': сезонов '+S.length+', только мотоциклы');CK(S.reduce((a,e)=>a+e.s,0)>=S.length*2.4,c+' '+y+': этапов '+S.reduce((a,e)=>a+e.s,0));}
 // живой заезд
 BOT84('uk',1977,5,0,{});G.pending=[];sign84(G,Object.assign({},seats84('mw500',1977)[2],{y0:1977,yTo:1978,lead:0,sal:4000,sh:.3,bonus:3000}),1);const rc=rounds84('mw500',1977)[1];CK(!!rc&&rc.km>=80&&rc.km<=200,'дистанция '+(rc&&rc.km));G.y=1977;G.m=rc.m;RACE84=rc;
 RRS={key:rc.key,works:G.racer.team.n,prep:2,tyre:'soft',gear:0,mode:'drive'};const md=racerRaceMd(G,rc);CK(isMoto(md),'едете на мотоцикле: '+md.name);SEED(5);startRace({rc,mode:'drive',racer:1,entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0,works:RRS.works}]});
 CK(R&&R.cars.length>=10&&R.cars.every(c=>c.cls==='moto'),'в заезде одни мотоциклы: '+(R&&R.cars.length));const v=R.cars.map(c=>c.vtop*3.6);CK(Math.max(...v)<330&&Math.min(...v)>170,'скорости '+Math.round(Math.min(...v))+'–'+Math.round(Math.max(...v)));GO83(20);CK(R.cars.some(c=>c.vx>20),'поехали');
 R.cars.forEach((c,i)=>{c.fin=R.trk.raceLen/45+i;c.dnf=null;});const q0=Q84;Q84=1;finishRace(false);Q84=q0;CK(G.raceDone[rc.key]>0,'место записано: '+G.raceDone[rc.key]);CK(table84(G,'mw500',1977).length>5,'таблица чемпионата');
 // автогонщику мотоциклы не предлагают
 DISC85='car';BOT84('uk',1965,5,2,{});CK((G.racer.seas||[]).every(e=>!isMW85(e.ser))&&!G.racer.disc,'карьера на автомобиле — прежняя');CK(!ser81Avail(G).some(x=>isMW85(typeof x==='string'?x:x&&x.id)),'в сериях магната их нет');
}catch(e){CK(false,'ошибка: '+(e&&e.stack||e));}
END('motocar85');}`);
