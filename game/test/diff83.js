// 0.83 (83.42): уровни сложности — мерка рекорда, снятые модели, зачёты по расходу топлива, внешнее управление, план года, числа уровней.
//   node game/test/diff83.js        (доли побед ботов — claude/stend-83.42.md, в общий прогон не входят: часы счёта)
require('./_sv83.js');require('./harness.js')(`{${PRE83}
  // 1. мерка рекорда
  G=migrate(JSON.parse(SV83['ford-1957-06']||SV83[Object.keys(SV83).find(k=>/ford-19(57|66)/.test(k))]));const s=G;s.pending=[];let T=domTable(s);
  console.log('  '+dstr(s)+' '+DOM_K.map(k=>k+' '+Math.round(T[k].share*100)+'%').join(', '));
  CK(DOM_K.every(k=>T[k].hist&&T[k].hist.v<1&&T[k].histPct!=null&&Math.abs(T[k].histPct-T[k].share/T[k].hist.v)<1e-9),'рекорд — доля мира за десять лет');
  CK(domHeld(T).length>=2||s.dom,'партия автора 1957 года: условия победы выполнены ('+domHeld(T).join(', ')+')');
  const h=nowCard(s);CK(!/рекорд[а-я]* (всей )?эпохи/i.test(h)&&/Рекорд/.test(nowCard({...s,ui:{...(s.ui||{}),now:'sport'}}))&&!/undefined|NaN/.test(h),'карточка «Где вы сейчас» — про десятилетие');
  // 2. снятые модели
  CK(s.models.every(m=>m.status==='prod'||m.status==='sale'||!m.soldBy),'после загрузки снятые модели ничего не продают');CK(s.ghost83===1,'парк на дорогах пересчитан');
  {const f=JSON.stringify(s.pfleet),s2=migrate(JSON.parse(JSON.stringify(s)));CK(JSON.stringify(s2.pfleet)===f,'повторная загрузка парк не меняет');}
  {const m=s.models.find(m=>m.status==='prod'&&m.soldBy);if(m){m.stock=0;ACT.retire({id:m.id});CK(!m.soldBy,'снята — продаж нет сразу');}}
  // 3. расход топлива: зачёты
  {const q={y:1985,m:0,cash:1e9,models:[],pending:[],log:[],country:'us'};G=q;const c0=q.cash;cafeBill83(q,{y:1980,n:1000,gal:1000/18});CK(q.cash===c0&&q.pending.length===1,'недобор: предупреждение, а не штраф');
    cafeBill83(q,{y:1981,n:1000,gal:1000/26});CK(q.cafeK83.due.length===0,'перевыполнение следующего года закрыло недобор');cafeBill83(q,{y:1983,n:1000,gal:1000/24.5});cafeBill83(q,{y:1984,n:1000,gal:1000/27});CK(q.cash===c0,'запас прошлых лет закрывает недобор');
    cafeBill83(q,{y:1985,n:1e6,gal:1e6/22.5});for(const y of [1986,1987])cafeBill83(q,{y,n:10,gal:10/26});CK(q.cash===c0,'два года ждём');cafeBill83(q,{y:1988,n:10,gal:10/26});CK(q.cash<c0&&c0-q.cash<=250*1e6,'не закрыт за три года — штраф '+money(c0-q.cash));}
  // 4. числа уровней
  for(const k in DIFFS)CK(DIFFS[k].comp<=1&&DIFFS[k].bot.bonus<=1,DIFFS[k].name+': соперники не сильнее настоящих ('+DIFFS[k].comp+')');
  CK(['kids','easy','normal','hard','hist'].every((k,i,a)=>!i||(DIFFS[k].comp>DIFFS[a[i-1]].comp&&DIFFS[k].org>DIFFS[a[i-1]].org&&DIFFS[k].debt<DIFFS[a[i-1]].debt)),'каждый следующий уровень строже');
  CK(Math.abs(DIFFS.easy.comp-0.674)<0.01&&Math.abs(DIFFS.hist.comp-0.796)<0.01&&DIFFS.hist.cash===0.75,'числа — по замеру');
  // 5. внешнее управление
  for(const d of ['kids','easy','normal','hard','hist']){newGame('ford','us','T',d);const s=G;for(let i=0;i<8;i++){s.pending=[];step();}s.helper={on:0};const V=LV83[d];let n=0;
    for(let i=0;i<8;i++){s.pending=[];s.over=true;s.bust={t:mi(s),why:'проба'};s.pending=[{title:'Банкротство',choices:[['Итоги','final']]}];s.loan=5e6;s.cash=-3e6;s.cap=Math.max(s.cap,200);s.plantVal=1e6;if(!mgrCatch83(s))break;const e=s.pending[0];CK(!s.over&&/управляющ/.test(e.title)&&!/undefined|NaN/.test(e.text),d+': вместо закрытия — предложение');resolve('mg83:yes');n++;
      CK(s.cash>0&&s.loan<=5e6*(1-V.wr)+1&&s.cap<200&&!s.over,d+': касса '+money(s.cash)+', долг '+money(s.loan));}
    CK(n===Math.min(8,V.lives),d+': спасают '+n+' раз');}
  {newGame('ford','us','T','normal');const s=G;s.over=true;s.bust={t:0,why:''};s.pending=[{title:'Банкротство',choices:[['Итоги','final']]}];mgrCatch83(s);resolve('mg83:no');CK(s.over&&s.bust&&s.pending.some(e=>e.choices[0][1]==='final'),'отказ — закрытие, как раньше');CK(!mgrCatch83(s),'после отказа не спрашивают');}
  // 6. план года
  {newGame('ford','us','T','kids');const s=G;let n=0;for(let i=0;i<60;i++){s.cash=Math.max(s.cash,2e5);s.over=false;while(s.pending.length)resolve((s.pending[0].choices||[['','ok']])[0][1]);step();}n=s.models.filter(m=>m.by83).length;CK(n>=1,'«Юный магнат»: за пять лет молчания помощник сделал новинок — '+n);
    newGame('ford','us','T','normal');const z=G;for(let i=0;i<40;i++){z.cash=Math.max(z.cash,2e5);z.over=false;while(z.pending.length)resolve((z.pending[0].choices||[['','ok']])[0][1]);step();}CK(!z.models.some(m=>m.by83),'«Норма»: план года не навязывается');}
  END('diff83');}`);
