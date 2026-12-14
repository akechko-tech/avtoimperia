// 0.81 (81.10): вызовы — «×» в «Делах» убирает строку вызова; вызов на гонку — только там, где есть присутствие; цифры и карточка соперника.
//   node game/test/tips81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  newGame('volvo','se','Вольво','normal','');const s=G;for(let i=0;i<3;i++){s.pending=[];step();}
  // «×» убирает строку «Новый вызов»
  const f0=chalOffers;chalOffers=function(){return [{id:'tst',kind:'sales',title:'Продажи: класс «Грузовой» против Tidaholm',sub:'до конца года',stake:4500,C:{type:'sales'}}];};
  s.chal=null;s.chalSeen80={};let T=adviceList(s),t=T.find(x=>/Новый вызов/.test(x.text||''));CK(!!t,'в «Делах» есть строка нового вызова');
  CK(tipCanHide(t),'у строки вызова есть «×»');tipHideKey(s,tipKey(t),12);T=adviceList(s);CK(!T.some(x=>/Новый вызов/.test(x.text||'')),'после «×» строки нет');
  chalOffers=f0;
  // гонка в стране без дилеров — не вызывают; своя страна — можно
  Object.keys(s.dealers).forEach(k=>{if(k!=='se')s.dealers[k]=0;});CK(!chal81RaceOk(s,{c:'intl'}),'Гран-при Испании (intl) «Вольво», которая торгует только в Швеции, — не вызывают');CK(!chal81RaceOk(s,{c:'it'}),'гонка в Италии без дилеров — не вызывают');CK(chal81RaceOk(s,{c:'se'}),'своя страна — можно');
  s.dealers.fr=3;CK(chal81RaceOk(s,{c:'fr'}),'есть дилеры во Франции — можно');
  // карточка соперника и цифры
  const who=chal81WhoText(s,'Tidaholm');CK(/Кто это/.test(who)&&/Тидахольм|Tidaholm/.test(who)&&/с 1903 года/.test(who),'карточка Tidaholm: история и данные игры');
  s.cs81={'se|truck':{you:[5,6,7],them:{0:[10,9,8]}}};const ci=(COMPS.se||[]).findIndex(x=>x.n==='Tidaholm');s.cs81['se|truck'].them[ci]=[10,9,8];
  const nt=chal81NumsText(s,{type:'sales',c:'se',g:'truck',ci,mq:'Tidaholm',end:mi(s)+6,hc:1});CK(/у вас продано 18, у Tidaholm — 27/.test(nt)&&/Шансы выиграть/.test(nt)&&/%/.test(nt),'цифры обеих сторон и шанс: '+nt.slice(0,120));
  CK(chal81Chance(100,100,1)===50&&chal81Chance(200,100,1)>85&&chal81Chance(50,100,1)<15,'шанс: ровня 50 %, вдвое больше — почти наверняка');
  // газета вызова: цифры и «кто это»
  const T2=chalNewsText(s,{type:'sales',c:'se',g:'truck',ci,mq:'Tidaholm',end:mi(s)+6,hc:1,per:6,y:s.y,stake:4500},'Глава марки Tidaholm','');CK(/Цифры:/.test(T2.text)&&/Кто это:/.test(T2.text),'в газете вызова — цифры и кто это');
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));
}`);
