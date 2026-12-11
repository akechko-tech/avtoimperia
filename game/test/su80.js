// 0.80, блок 13 (4.22): СССР после 1960 года — вывоз по годам, советские марки на рынках Британии и Швеции, новые герои Поляков и Васильев.
//   node game/test/su80.js
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  CK(ussrExpY80(1970)===84800&&ussrExpY80(1978)===388000&&ussrExpY80(1959)===0,'вывоз СССР: 1970 — 84,8 тыс., 1978 — 388 тыс., до 1960 — нет');
  const i=COMPS.uk.findIndex(c=>/из СССР/.test(c.n));CK(i>=0&&COMPS.se.some(c=>/из СССР/.test(c.n)),'советские марки — импортом в Британии и Швеции');
  const s=migrate(__S.read('ford-1957-06'));G=s;CK(s.comps.uk.length===COMPS.uk.length,'старое сохранение получает новую строку соперника');
  s.y=1988;s.m=0;const v=compVol(COMPS.uk[i],s);CK(v>25000&&v<36000,'Lada в Британии 1988 года — около 30 тыс. ('+Math.round(v)+'), по SMMT 30 728');
  for(const h of ['polyakov','vasiliev']){newGame(h,'ru','','normal','');const g=G;CK(g.soviet&&g.y===HERO_START[h].y,h+': старт '+g.y+', завод государственный');
    let e='';try{for(let k=0;k<6;k++){g.pending=[];step();}}catch(x){e=x.message;}CK(!e&&g.plan80,h+': полгода по плану без ошибок '+e);}
  const L=legById('vaz66');legMake(L);const g=G;g.y=1971;g.m=0;for(let k=0;k<13;k++){g.pending=[];step();}CK(g.uexp80&&g.uexp80[1971]>0,'ВАЗ 1971 года: «Автоэкспорт» вывозит часть выпуска');
  newGame('ford','us','','normal','');CK(!G.soviet,'американской фирме — не план');
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));}`);
