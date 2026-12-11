// 0.80, 8.19 п. 12: слабость героя в классе закрывается покупкой марки этого класса (Форд — люкс — Lincoln, 1922).
//   node game/test/prof80.js
require('./harness.js')(`{let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  newGame('ford','us','','normal','');const s=G;s.y=1922;s.m=0;
  const b0=PB().seg.lux;CK(b0===0.85,'Форд: люкс −15 % ('+b0+')');
  const i=COMPS.us.findIndex(c=>maMainClass(c,s,'us')==='lux'&&compAlive(c,s));CK(i>=0,'в США 1922 года есть живая марка люкса: '+(COMPS.us[i]||{}).n);
  CK(/можно закрыть/.test(pathHTML80('ford')),'в «Пути к успеху» — как закрыть слабость');
  holdList(s).push({c:'us',i,mode:'sub',st:0.25,t:mi(s)});CK(PB().seg.lux===0.85,'четверть марки — вычет остаётся');
  s.hold[0].st=0.51;s._pf80=null;CK(PB().seg.lux===1,'51 % марки люкса — вычет снят');
  CK(PB().seg.people===1.08&&PB().lineCap===1.15,'остальной профиль Форда — прежний');
  const n0=s.log.length;startFundsMonth(s);CK(s.log.slice(n0).some(l=>/Слабость закрыта делом/.test(l.text)),'строка в журнале');
  CK(/вычет снят/.test(pathHTML80('ford')),'в «Пути» — вычет снят');
  s.hold=[];startFundsMonth(s);CK(PB().seg.lux===0.85&&s.log.some(l=>/вернулся/.test(l.text)),'продали марку — вычет вернулся');
  newGame('lamborghini','it','','normal','');CK(PB().seg.people<1,'Ламборгини: народный — минус');
  newGame('honda','jp','','normal','');G.y=1949;COMP_CLK=1949;const ni=COMPS.jp.find(c=>c.n==='Nissan');CK(/грузовики 70/.test(compTruckTag80(ni)),'8.23 п. 5: Nissan 1949 — «грузовики 70 % выпуска»: '+compTruckTag80(ni));
  {const g=G;g.company='Тоёда';const e=ENGINES.find(x=>/^Ford Kent/.test(x.name)),n=e?patNm80(g,e):'нет Ford Kent';CK(n.indexOf('Мотор «Тоёда», ')===0&&n.indexOf('в истории — Ford Kent')>0,'8.47 п. 8: свой патент — «'+n+'»');
   g.company='Форд Мотор';g.pioneer='ford';CK(patNm80(g,e)===e.name,'у Форда свой мотор — под прежним именем');}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));}`);
