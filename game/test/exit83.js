// 0.83 (83.44): оборванная гонка — проехать, посчитать, не ехать, решу позже; деньги и календарь; дуэль.   node game/test/exit83.js
require('./_sv83.js');require('./harness.js')(`{${PRE83}
  localStorage.setItem('avt-intro80',JSON.stringify(Object.fromEntries(Object.keys(INTRO80).map(k=>[k,1]))));// «Первое знакомство» — законные карточки, здесь ни при чём
  const setup=(n)=>{LOAD(n);const s=G;s.cash=1e6;const rc=RACES.find(r=>Math.abs(r.y-s.y)<4);delete s.raceDone[rc.key];s.cash-=5000;rbudAdd(s,5000,0);s.ent82={key:rc.key,t:mi(s),sum:5000};const o={m:mi(s),key:rc.key,name:rc.name,s:{},e:[]};s.rz83=o;s.pending=[{title:'Гонка прервалась',rz82:1,choices:rzChoices83(s,o)}];return {s,o,rc};};
  for(const n of ['ford-1957-06','ford-1970-03','volvo-1931-12']){
    {const {s,o}=setup(n);CK(s.pending[0].choices.length===4&&/вернуть \\$5/.test(s.pending[0].choices[2][0]),n+': четыре ответа, на «Не ехать» — сумма');const sp=rbudOf(s).spent;rzOff83(s,o,'rz82:off');
      CK(s.cash===1e6&&!s.pending.length&&!s.rz83&&(s.raceDone||{})[o.key]===undefined&&rbudOf(s).spent===sp-5000,n+': взнос назад, гонки не было');}
    {const {s,o}=setup(n);rzOff83(s,o,'rz82:later');CK(!s.pending.length&&s.cash===995000&&rzHeld83(s),n+': окно закрыто, гонка ждёт');CK(adviceList(s).some(t=>t.btn==='Решить'),n+': строка в «Делах»');
      CK(step()===false&&s.pending[0]&&s.pending[0].choices.length===3,n+': перед новым месяцем — ещё раз, без «позже»');s.pending=[];const c=s.cash;s.pending=[];const y=mi(s);step();if(mi(s)===y){console.log('   ',n,(s.pending[0]||{}).title);s.pending=[];step();}CK(!s.rz83&&mi(s)===y+1,n+': без ответа — заявка снята, месяц идёт');}}
  {LOAD('volvo-1931-12');const s=G;s.dx={k:'horse',opp:'Молния',stake:700,at:mi(s)};const c=dxOffChoice83(s);CK(/700/.test(c[0]),'дуэль: на кнопке — ставка');const c0=s.cash;s.pending=[{title:'x',choices:[c]}];resolve(c[1]);CK(!s.dx&&s.cash===c0-700&&!s.pending.length,'дуэль: отказ — минус ставка');}
  END('exit83');}`);
