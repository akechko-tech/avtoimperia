// 0.81 (ТЗ 81.5): «Империя» — гонки: только высший результат и его годы, порядок по престижу; порядок подразделов
//   node game/test/empire81.js
const S=require('./saves.js'),path=require('path');
global.__S=S;global.__SRC=path.join(__dirname,'../src/js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S;console.warn=function(){};ERRLOG.mute=1;
  const s=G=migrate(S.read('lamborghini-1968-05'));s.raceLog=[];delete s.rbest81;delete s.rb81seen;
  const add=(id,y,p,n)=>s.raceLog.push({y,key:id+'-'+y,name:n,model:'X',place:p,drv:'',major:true,team:[p]});
  [1960,1962,1964,1966,1968].forEach(y=>add('lemans',y,3,'24 часа Ле-Мана'));          // 5 × третье → бронза и 5 лет
  add('monaco',1961,2,'Гран-при Монако');[1950,1951,1952,1953,1954,1955,1956,1957,1958,1959].forEach(y=>add('monaco',y,3,'Гран-при Монако')); // 1 × 2-е + 10 × 3-е → серебро и 1 год
  add('mcrally',1965,1,'Ралли Монте-Карло');add('mcrally',1966,1,'Ралли Монте-Карло');add('mcrally',1967,2,'Ралли Монте-Карло');
  add('board',1925,5,'Дощатый трек');                                                   // без подиума — в списке нет
  add('x12345',1930,1,'Местная гонка');
  const R=rb81Rows(s),by=id=>R.find(r=>r.id===id);
  CK(by('lemans')&&by('lemans').best===3&&by('lemans').yrs.length===5,'5 × третье место → бронза и 5 лет: '+JSON.stringify(by('lemans')));
  CK(by('monaco')&&by('monaco').best===2&&by('monaco').yrs.join()==='1961','1 × второе + 10 × третье → серебро и один год: '+JSON.stringify(by('monaco')&&by('monaco').yrs));
  CK(by('mcrally')&&by('mcrally').best===1&&by('mcrally').yrs.join()==='1965,1966','победы — только годы побед');
  CK(!by('board'),'гонки без подиума в списке нет');
  CK(R.map(r=>r.id).join()==='mcrally,monaco,lemans,x12345','порядок — по уровню гонки (89.11: Монте-Карло, Монако и Ле-Ман — мировые, внутри — лучшее место; местная — ниже): '+R.map(r=>r.id).join());
  rb81Sync(s);const n0=Object.keys(s.rbest81).length;rb81Sync(s);CK(Object.keys(s.rbest81).length===n0&&s.rbest81.lemans.all.length===5,'повторный проход журнала не задваивает результаты');
  tab='log';const h=vLog(),pos=id=>h.indexOf('id="'+id+'"');
  CK(pos('sec-dom')>=0&&pos('sec-dom')<pos('sec-board')&&pos('sec-board')<pos('fc-ach80')&&pos('fc-ach80')<pos('fc-rbest81')&&pos('fc-rbest81')<pos('sec-titles'),'порядок «Империи»: где мы сейчас → вызовы → достижения → гонки → остальное');
  CK(/class="(?:ach81|sh89)/.test(h)&&/из \\d+<\\/span>/.test(h),'достижения — карточками с редкостью и счётчиком «N из M»');
  console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+ok+')');
}`);
