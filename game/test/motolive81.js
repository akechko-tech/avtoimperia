// 0.81 · трассы (П-2: 4.17, 8.24): живая мотогонка — «Еду сам» в месяц гонки, заезд в 3D, место из заезда в итог мотогонки.
//   node game/test/motolive81.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};ERRLOG.mute=1;BOTS_OFF=true;
  Math.random=(()=>{let a=5;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();
  setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};
  // карта места
  CK(mr81Map({v:'Snaefell Mountain Course',y:1959})==='iom','Турист Трофи — карта острова Мэн');
  CK(mr81Map({v:'Spa-Francorchamps',y:1990})==='m81c_spa','Спа 1990 — настоящая карта автодрома (81.Т6)');
  CK(mr81Map({v:'Assen',y:1971})===null,'Ассен — без карты, построенная трасса');
  function drive(key){
    let s=migrate(__S.read('honda-1971-04'));G=s;s.cash+=1e8;const mb=mrBikes80(s);
    const r=key?mrByKey80(key):mrYear80(1971).find(x=>mb.some(m=>mrClassFor80(x,m))&&mr81Map(x)===null);if(!r)return console.log('нет гонки',key);
    const md=mb.find(m=>mrClassFor80(r,m));s.m=(r.m+11)%12;if(r.m===0){s.y--;}
    CK(mrJoin80(s,r.k,md.id),r.k+': заявка');s.y=r.y;s.m=r.m;
    CK(mr81Can(s,r),r.k+': в месяц гонки можно ехать самому');
    CK(/data-act="mr81Go"/.test(motoRaceCard80(s)),r.k+': кнопка «Еду сам» в календаре мотогонок');
    s.mr81rc=mr81Rc(s,r);const rc=s.mr81rc;CK(raceByKey(rc.key)===rc,r.k+': заезд находится по ключу');
    CK(raceCarsFor(s,rc).length===1&&raceCarsFor(s,rc)[0].id===md.id,r.k+': едет заявленный мотоцикл');
    const F=raceField(rc,s,1,[]);CK(F.length>=3&&F.every(e=>e.cls==='moto'),r.k+': соперники — мотоциклы класса ('+F.length+'): '+F.map(e=>e.name).join(', '));
    const q=mr81Q(s,r);CK(!q[5]||F[0].name.indexOf(String(q[5]).split(' ')[0])>=0,r.k+': первым — мотоцикл победителя года по истории');
    const E=s.mr80[r.k];startRace({rc,mode:'drive',entries:[{drv:'me',car:md.id,md,prep:2,tyre:'soft',gear:0}]});
    CK(R&&R.cars.length===F.length+1,r.k+': на старте все ('+(R&&R.cars.length)+')');
    const me=R.me;me.player=false;let f=0;R.t=0.001;
    while(R&&!R.done&&f<60*900){f++;const dt=1/30;R.t+=dt;R.time+=dt;raceTick(dt);if(!R)break;if(R.endT!==undefined){R.endT-=dt;if(R.endT<=0){finishRace(false);break;}}}
    if(R)finishRace(false);
    CK(E.done&&E.live81,r.k+': итог мотогонки — из живого заезда ('+JSON.stringify(E.live81)+', место '+E.pos+')');
    CK(E.pos===E.live81.pos,r.k+': место в итоге = место в заезде');
    CK(s.raceLog.some(x=>x.key==='mr|'+r.k),r.k+': запись в истории гонок');
    CK(typeof sb!=='undefined'&&/Итоги/.test(sb.innerHTML),r.k+': окно итогов открылось');
    CK(!s.mr81rc,r.k+': заезд закрыт');
    CK(!mr81Can(s,r),r.k+': второй раз не едут');
    console.log('  '+r.k+' ('+(rc.map81||'построенная')+', '+rc.km+' км): '+(E.pos?E.pos+'-е':'сход')+' · '+s.raceLog[s.raceLog.length-1].name);
  }
  drive(null);drive(mrYear80(1971).find(x=>/Snaefell/.test(x.v))?mrYear80(1971).find(x=>/Snaefell/.test(x.v)).k:null);
  console.log(bad?'ОШИБОК: '+bad:'ALL OK ('+ok+')');
}`);
