/* ================= 0.83: «А ЕСЛИ ТЫ НЕ ХОЧЕШЬ ЕХАТЬ УЖЕ» (ТЗ 83.44, пп. 1, 2, 4, 5) =================
   Было: у оборванной гонки два ответа — проехать или посчитать; окно не закрыть. «Выход» в заезде молча снимал машину с гонки.
   • Оборванная гонка: ещё «Не ехать» (взнос назад, ни места, ни схода) и «Решу позже» (до конца месяца; перед следующим — вопрос один раз).
   • Дуэль: «Не ехать» — отказ с потерей ставки, сумма на кнопке. Испытание самолёта — «Не лететь сейчас».
   • «Выход» и «Назад» в заезде — вопрос: продолжить, доверить пилоту (досчёт с нынешнего места), сойти. */
function rzSum83(s,o){const E=s.ent82;return E&&o&&E.key===o.key?E.sum:0;}
function rzChoices83(s,o){const c=rzSum83(s,o);return [['Проехать заново','rz82:drive'],['Посчитать без заезда','rz82:calc'],[`Не ехать${c>0?` · вернуть ${money(c)}`:''}`,'rz82:off'],['Решу позже','rz82:later']];}
function rzEvent83(s,o,last){return {title:last?'Гонка прервалась — что решили?':'Гонка прервалась',deck:o.name||'',text:last?'Месяц кончается, а гонка так и не решена. Закроете без ответа — заявка снимается, взнос возвращается.':'Гонка ждёт решения до конца месяца. Заявка и взнос на месте.',img:'',kicker:'Гонки',own:1,noArt:1,paper:true,rz82:1,
  choices:last?rzChoices83(s,o).slice(0,3):rzChoices83(s,o)};}
function rzClear83(s){delete s.rz83;delete s.rzL83;try{sess82RaceDone();}catch(e){errQuiet(e);}}
// заявка снята: взнос целиком назад, в карьере — и стартовые организаторам
function rzCancel83(s,o){const c=rzSum83(s,o);if(s.ent82&&s.ent82.key===o.key){const sm=s.ent82.sm||0;if(sm&&s.racer)s.racer.earn-=sm;const rc=raceByKey(o.key);if(c>0)entryBack82(s,rc||{key:o.key});else{s.cash+=c;delete s.ent82;}}
  addLog(`«${o.name||'Гонка'}»: заявка снята — заезд оборвала игра.${c>0?` Взнос ${money(c)} возвращён.`:''}`);rzClear83(s);}
function rzOff83(s,o,key){s.pending.shift();if(o){if(key==='rz82:off')rzCancel83(s,o);else{s.rz83=o;s.rzL83=1;}}save();render();}
function rzHeld83(s){const o=s&&s.rz83;return o&&s.rzL83&&!(s.raceDone&&s.raceDone[o.key]!==undefined)?o:null;}
{const f0=step;step=function(){const s=G;try{const o=s&&!s.over&&!(s.pending||[]).length?rzHeld83(s):null;if(o&&!arguments.length){
      if(o.m===mi(s)&&s.rzL83===1){s.rzL83=2;s.pending.push(rzEvent83(s,o,1));save();render();return false;}rzCancel83(s,o);}}catch(e){errNote(e,'оборванная гонка');}return f0.apply(this,arguments);};}
{const f0=adviceList;adviceList=function(s){const T=f0.apply(this,arguments);try{const o=rzHeld83(s);if(o)T.unshift({p:99,icon:'🏁',text:`Гонка «${o.name}» прервалась и ждёт решения — до конца месяца.`,btn:'Решить',tab:'race',run:()=>{if(!s.pending.some(p=>p.rz82))s.pending.unshift(rzEvent83(s,o));render();}});}catch(e){errQuiet(e);}return T;};adviceList.orig=f0.orig||f0;}
// дуэль
function dxOffChoice83(s){return [`Не ехать · ставка ${money((s.dx&&s.dx.stake)||0)} пропадает`,'dx83:off'];}
{const f0=resolve;resolve=function(key){const s=G;if(key==='dx83:off'&&s&&s.dx){const o=s.dx;s.dx=null;s.cash-=o.stake||0;addLog(`Дуэль с «${o.opp||'соперником'}» не состоялась: ставка ${money(o.stake||0)} — сопернику.`,'bad');}return f0.apply(this,arguments);};}
// ---------- «Выход» в заезде ----------
function exitAsk83(){if(!R||R.done)return;if(R.mode!=='drive'||R.fin83||(R.me&&(R.me.fin!==null||R.me.dnf))){finishRace(true);return;}
  let el=document.getElementById('rAsk83');if(el&&!el.hidden){exitGo83('go');return;}
  if(!el){el=document.createElement('div');el.id='rAsk83';el.className='r-tips';el.setAttribute('role','dialog');document.getElementById('rView').appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b)exitGo83(b.dataset.x);});}
  const calc=!R.rec&&!R.dx,self=!!(R.me&&(R.me.drvId==='me'||R.me.drvName==='Вы')||G&&G.mode==='racer'),who=R.me&&R.me.drvName?R.me.drvName:'пилот',pr=R.trk&&R.trk.raceLen>0?Math.round(clamp(R.me.prog/R.trk.raceLen,0,1)*100):0;
  R.hold83=!!R.hold;R.hold=true;el.innerHTML=`<h3>Выйти из заезда?</h3><p class="small">Проехано ${pr} %.</p><button class="btn primary block" data-x="go">Продолжить</button>${calc?`<button class="btn block" data-x="calc" style="position:static">${self?'Доехать без показа<br><small class="muted">Остаток пути посчитает игра</small>':`Доверить пилоту<br><small class="muted">${esc(who)} доедет с этого места без показа</small>`}</button>`:''}<button class="btn block" data-x="quit" style="position:static">${R.rec?'Прекратить попытку':'Сойти с гонки'}</button>`;el.hidden=false;}
function exitGo83(x){const el=document.getElementById('rAsk83');if(el)el.hidden=true;if(!R)return;if(x==='go'){R.hold=!!R.hold83;R.lastT=performance.now();return;}R.hold=false;finishRace(x==='quit');}
