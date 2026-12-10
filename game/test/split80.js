// 0.80, пункт 8.18: раздел компании по антимонопольному делу — по согласию и по суду — в десяти партиях.
// После раздела все вкладки открываются, два месяца проходят, журнал ошибок пуст. Живые соперники включены.
// Партии: сохранения автора (Форд после первого раздела, Хонда с мотоциклами, Тоёда с военной техникой и заводами за границей),
// и новичок 1973 года с двумя моделями. (У прогона Форда 1944 года делить нечего: война, дома продаётся одна модель.)
const S=require('./saves.js');global.__S=S;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S;console.warn=function(){};console.error=function(){};BOTS_OFF=false;START1895=false;ERRLOG.mute=1;
  const adv=()=>{const t0=mi(G);for(let i=0;i<8&&mi(G)===t0&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];let mv=false;for(const k of C){if(!k)continue;try{resolve(k);}catch(e){errNote(e,'событие');}if(G.pending[0]!==P){mv=true;break;}}if(!mv)G.pending.shift();}step();}return mi(G)-t0;};
  const sweep=()=>{const s=G;for(const t of ['plant','models','market','race','log']){tab=t;render();}
    for(const c of ['world',s.country]){mk9Set(s,c);tab='market';render();}mk9Set(s,s.country);
    for(const [t,,list] of JUMP60)for(const [k,nm,mk] of list)jumpTo(s,t,k,mk);
    for(const m of s.models)if(typeof modelSheetHTML==='function')modelSheetHTML(m,s);tab='plant';};
  const newbie=()=>{let a=7;const r0=Math.random;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};newGame('custom','us','','normal','Т',{y0:1973});Math.random=r0;
    const s=G,m=s.models[0],m2=JSON.parse(JSON.stringify(m));m2.id=s.nextId++;m2.name='Т-2';m2.price=Math.round(m.price*1.3/10)*10;delete m2.lic;s.models.push(m2);for(let i=0;i<3;i++)adv();return s;};
  const packs=[['ford-1957-06',false],['ford-1957-06',true],['honda-1971-04',false],['honda-1971-04',true],['toyoda-1960-04',false],['toyoda-1960-04',true],['toyoda-1961-06',false],['toyoda-1961-06',true],['новичок-1973',false],['новичок-1973',true]];
  for(const [id,forced] of packs){let thrown='';errClear();
    try{if(id==='новичок-1973')newbie();else G=migrate(S.read(id));const s=G;errClear();s.pending=[];
      const cash0=s.cash,n0=s.models.filter(m=>m.status==='prod').length;s.anti=s.anti||{st:'none',n:0};s.anti.st='suit';s.anti.n=24;
      const R=antiSplit(s,forced),spun=s.models.filter(m=>m.spun).length;
      CK(R&&spun>=1&&s.models.filter(m=>m.status==='prod').length===n0-1&&s.cash>cash0,id+' ('+(forced?'по суду':'по согласию')+'): модель выделена, в кассу пришла оценка');
      sweep();const d1=adv();sweep();const d2=adv();sweep();
      CK(d1===1&&d2===1,id+': после раздела два месяца проходят');
    }catch(e){thrown=e.message+' @ '+String(e.stack||'').split('\\n').slice(1,3).join(' ← ');}
    CK(!thrown&&!ERRLOG.list.length,id+' ('+(forced?'суд':'согласие')+'): все вкладки открываются, журнал ошибок пуст'+(thrown?' — '+thrown:'')+(ERRLOG.list[0]?' — '+ERRLOG.list[0].where+': '+ERRLOG.list[0].msg:''));}
  console.log((bad?'ПРОВАЛ':'OK')+': '+ok+' из '+(ok+bad));if(bad)process.exitCode=1;
}`);
