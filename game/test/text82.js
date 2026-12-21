// 0.82 (82.17 п. 7, 8): тексты всех вкладок и переходов на сохранениях автора — без «undefined», «NaN», длинных дробей и «тыс. машина».
//   node game/test/text82.js            — пять сохранений; ONLY=lamborghini-1980-04 — одно
const S=require('./saves.js'),ONLY=(process.env.ONLY||'lamborghini-1980-04,ford-gt40-1966-05-after-lemans,faw-1962-05,ford-1957-06,rao-1961-09').split(',');
global.__PACKS=ONLY.map(id=>({id,s:S.read(id)}));
require('./harness.js')(`{
  let ok=0,bad=0;console.warn=function(){};console.error=function(){};ERRLOG.mute=1;BOTS_OFF=true;START1895=false;
  const BAD=[[/undefined/,'undefined'],[/\\bNaN\\b/,'NaN'],[/\\d[.,]\\d{5,}/,'длинная дробь'],[/тыс\\.(?:<\\/b>)? (машина|машины|мотоцикл|мотоцикла|дилер|дилера|заказа?)(?![а-я])/,'«тыс.» и не родительный множественного'],[/\\[object/,'[object']],seen={};
  const scan=(where,h)=>{if(typeof h!=='string')return;const t=h.replace(/<(style|script|svg)[\\s\\S]*?<\\/\\1>/g,' ').replace(/<[^>]*>/g,' ').replace(/\\s+/g,' ');
    for(const [rx,n] of BAD){const m=rx.exec(t);if(m){const k=n+'|'+t.slice(Math.max(0,m.index-50),m.index+60);if(!seen[k]){seen[k]=1;bad++;console.log('ПРОВАЛ: '+where+' — '+n+': …'+t.slice(Math.max(0,m.index-90),m.index+70)+'…');}}else ok++;}};
  let W='';const wrap=(nm,f0)=>function(){const h=f0.apply(this,arguments);scan(W+' '+nm,h);return h;};
  vPlant=wrap('vPlant',vPlant);vModels=wrap('vModels',vModels);vMarket=wrap('vMarket',vMarket);vRace=wrap('vRace',vRace);vLog=wrap('vLog',vLog);paperHTML=wrap('газета',paperHTML);
  {const f0=openSheet;openSheet=function(h){scan(W+' лист',h);return f0.apply(this,arguments);};}
  for(const P of __PACKS){G=migrate(P.s);const s=G;W=P.id;
    const go=()=>{for(const t of ['plant','models','market','race','log']){tab=t;try{render();}catch(e){}}
      for(const [t,,list] of JUMP60)for(const [k,nm,mk] of list){W=P.id+' · «'+nm+'»';try{jumpTo(s,t,k,mk);}catch(e){}}W=P.id;
      (s.papers||[]).slice(-15).forEach(p=>{try{paperHTML(p,s);}catch(e){}});(s.log||[]).forEach(l=>scan(P.id+' журнал',l.text));};
    go();for(let i=0;i<2;i++){for(const p of s.pending||[]){try{paperHTML(p,s);}catch(e){}}s.pending=[];try{step();}catch(e){}}go();
    for(const g of SEGK)scan(P.id+' титул',kingName82(g));}
  console.log((bad?'ПРОВАЛ':'OK')+': проверено '+ok+', нарушений '+bad);
}`);
