// 0.80, блок 3 (ТЗ 8.34; М2): кредит с кнопки — общая проверка оплаты; бюджет разработки — по месяцам.   node game/test/pay80.js
const S=require('./saves.js'),fs=require('fs'),path=require('path');global.__S=S;global.__SRC=path.join(__dirname,'../src/js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S,fs=require('fs');console.warn=function(){};console.error=function(){};BOTS_OFF=false;START1895=false;ERRLOG.mute=1;
  const load=n=>{G=migrate(S.read(n));errClear();return G;};
  // ---------- общая проверка оплаты ----------
  {const s=load('honda-1971-04');s.loan=0;const room0=maxLoan(s);
   PAY_CREDIT=false;s.cash=1000;CK(noPay(s,1001)&&!noPay(s,1000)&&crAttr(s,5000)==='','в прогонах node кредит с кнопки выключен: хватает только кассы');
   PAY_CREDIT=true;s.cash=1000000;
   CK(room0>2e6&&canPay(s,1000000)&&canPay(s,1000000+room0)&&!canPay(s,1000001+room0),'хватает кассы или кассы вместе со свободной ссудой (лимит '+room0+')');
   CK(crAttr(s,900000)===''&&crAttr(s,1500000)==='data-cr="500000"'&&/^data-no="\\d+"$/.test(crAttr(s,1000000+room0+777)),'признак на кнопке: ничего / «столько-то в кредит» / «столько-то не хватает»: '+crAttr(s,1500000)+' · '+crAttr(s,1000000+room0+777));
   CK(crNeed(s,1500400)===501000&&crNeed(s,5)===0,'в кредит — недостающее, с округлением до тысячи');
   const t=crNoteText(s,500000);CK(/В кредит — \\$500.000 под [\\d,]+% годовых: проценты \\+\\$[^.]+ в месяц\\. Долг станет \\$500.000, свободного лимита останется \\$/.test(t)&&!/NaN|undefined/.test(t),'предупреждение под кнопкой: сумма, ставка, проценты в месяц, долг после, остаток лимита — '+t);
   // покупка в кредит: ссуда — сразу и ровно на недостающее
   const c0=s.cash;s.cash-=1500400;const n=creditAfter(s,c0);CK(n===501000&&s.loan===501000&&s.cash===600&&/Покупка — в кредит/.test(JSON.stringify(G.log.slice(0,3))+JSON.stringify(G.log.slice(-3))),'после покупки банк дал ровно недостающее: ссуда '+s.loan+', касса '+s.cash);
   CK(creditAfter(s,s.cash)===0,'без покупки ссуда сама не растёт');
   // банк закрыт, плановая экономика, гонщик
   const cs0=creditState;creditState=function(){return {k:'crash',add:0.035,lim:0.4,closed:true,t:'Биржевой крах: кредит закрыт'};};
   s.cash=1000;CK(noPay(s,2000)&&/data-no="1000"/.test(crAttr(s,2000))&&/банк закрыл кредит: биржевой крах/.test(crNoText(s,1000)),'банк закрыл кредит — кнопка серая и говорит почему: '+crNoText(s,1000));creditState=cs0;
   s.loan=maxLoan(s);CK(noPay(s,2000)&&/лимит кредита \\$[^,]+, свободно \\$0/.test(crNoText(s,1000)),'лимит выбран — «Не хватает …: лимит кредита …, свободно $0»');
   s.loan=0;s.mode='racer';CK(noPay(s,2000)&&crAttr(s,2000)==='','карьера гонщика: кредита с кнопки нет');delete s.mode;
   s.soviet={t:0};CK(noPay(s,2000)&&/завод живёт по плану/.test(crNoText(s,1000)),'плановая экономика: кредита с кнопки нет');delete s.soviet;
   // крупная сумма — вторым нажатием
   const lim=maxLoan(s);let said='';const t0=toast;toast=m=>{said=m;};
   CK(crConfirm(s,{cr:String(Math.floor(lim*0.2))},'x')===true&&crConfirm(s,{cr:String(Math.ceil(lim*0.3))},'x')===false&&/Нажмите ещё раз — «Да, в кредит»/.test(said)&&crConfirm(s,{cr:String(Math.ceil(lim*0.3))},'x')===true,'больше четверти лимита — второе нажатие «Да, в кредит»');toast=t0;}
  // ---------- все траты игрока идут через общую проверку ----------
  {const UI='30-views 30b-moto-ui 30c-air-ui 31-sheets 60-actions 60b-air-act 105c-deals 105d-rebuy 105e-moto 105f-mdeals 105h-air 105i-deals51 105b-trade 10-model 10c-legends 10d-equip 10e-kit 10e2-equip2000 10f-risk 16b-study 16c-own 16d-patents61 11f-trials 18-shows 40-race-setup 43b-drivers 43k-records 43n-formula61 44-race-ui 43j-airstate60'.split(' ');
   const left=[];let n=0;for(const f of UI){const src=fs.readFileSync(__SRC+'/'+f+'.js','utf8');n+=(src.match(/noPay\\(|canPay\\(/g)||[]).length;
     for(const m of src.matchAll(/\\b[sG]\\.cash<(?!=)\\s*([^;)]{0,24})/g)){if(/^(0\\b|-)/.test(m[1])||/\\*3/.test(src.slice(m.index,m.index+40)))continue;left.push(f+': '+m[0]);}}
   CK(left.length===0&&n>=130,'проверок «хватает ли кассы» вне общей функции на кнопках трат не осталось (через неё — '+n+')'+(left.length?': '+left.slice(0,5).join(' | '):''));}
  // ---------- бюджет разработки — по месяцам (М2) ----------
  {PAY_CREDIT=true;const s=load('honda-1971-04');s.cash=5e7;s.loan=0;
   const P=devSplit(1000003,7);CK(P.first+P.per*6===1000003&&P.n===7&&devNeed(1000003,7)===P.first+P.per&&devNeed(500,1)===500,'бюджет делится на месяцы без остатка: первый взнос '+P.first+', дальше по '+P.per);
   draft={name:'Проба',...rivalDesign('middle',s.y),paint:PAINTS[0].id,open:null};try{draft.eq=eqAuto(draft,'middle',s);}catch(e){draft.eq=[];}
   const md0={...draft,eq:eqOf(draft).slice()},dc=devCost(md0,s),mo=devMonths(md0),n0=s.models.length,c0=s.cash;
   const cs=closeSheet;closeSheet=function(){};const rr=rerender;rerender=function(){};let thrown='';try{ACT.startdev({});}catch(e){thrown=e.message;}closeSheet=cs;rerender=rr;
   const m=s.models[s.models.length-1],Q=devSplit(dc,mo);
   CK(!thrown&&s.models.length===n0+1&&m.status==='dev'&&m.devPay&&Math.abs((c0-s.cash)-Q.first)<2&&Math.abs(m.devPay.left-(dc-Q.first))<2,'«Начать разработку»: из кассы ушёл только первый взнос ('+Math.round(c0-s.cash)+' из '+Math.round(dc)+', '+mo+' мес.)'+(thrown?' — '+thrown:''));
   CK(/первый взнос \\$[^,]+, дальше по \\$.+ в месяц — \\d+ мес\\./.test(devBtnText(dc,mo)),'кнопка говорит, как пойдут деньги: '+devBtnText(dc,mo).replace(/<[^>]+>/g,' '));
   const row0=devPayRowHTML(s,s.last);CK(/Разработка новых моделей — взнос месяца/.test(row0)&&/впереди ещё \\$/.test(row0),'в «Финансах» — строка о взносах на разработку');
   // месяц за месяцем: к запуску в серию уплачена вся сумма
   let paid=Q.first,months=0;const adv=()=>{const t0=mi(G);for(let i=0;i<8&&mi(G)===t0&&!G.over;i++){let g=0;while(G.pending.length&&g++<40){const P=G.pending[0],K=(P.choices||[]).map(x=>x[1]),C=[K.find(x=>/(No|Skip|skip|Ok|ok|no)$/.test(x)),K[K.length-1],K[0]];let mv=false;for(const k of C){if(k===undefined)continue;const n=G.pending.length;try{resolve(k);}catch(e){}if(G.pending.length<n||G.pending[0]!==P){mv=true;break;}}if(!mv)G.pending.shift();}if(!G.over)step();}};
   let perSeen=0;while(m.status==='dev'&&months<40){adv();months++;const x=(s.last&&s.last.devp)||0;paid+=x;if(x>0&&m.status==='dev')perSeen=x;}
   CK(m.status!=='dev'&&months===mo&&Math.abs(paid-dc)<3&&(!m.devPay||!(m.devPay.left>0)),'за '+months+' мес. разработки уплачено всё: '+Math.round(paid)+' из '+Math.round(dc));
   CK(mo<2||Math.abs(perSeen-Q.per)<2,'взнос месяца — равная доля ('+Math.round(perSeen)+')');
   // не хватает даже на первый взнос — кнопка не работает; хватает с кредитом — работает
   s.cash=100;s.loan=maxLoan(s);draft={name:'Проба 2',...rivalDesign('middle',s.y),paint:PAINTS[0].id,open:null};draft.eq=[];const n1=s.models.length;closeSheet=function(){};rerender=function(){};try{ACT.startdev({});}catch(e){}
   CK(s.models.length===n1,'нет денег и лимит выбран — разработка не начинается');
   s.loan=0;const need=devNeed(devCost({...draft,eq:[]},s),devMonths(draft));s.cash=Math.max(0,Math.round(need*0.4));const cB=s.cash;PAY_ACT={c0:cB};try{ACT.startdev({});}catch(e){}const got=autoCredit(s);PAY_ACT=null;closeSheet=cs;rerender=rr;
   CK(s.models.length===n1+1&&s.loan>0&&s.cash>=0&&s.cash<1000&&/Покупка — в кредит/.test(JSON.stringify(G.log.slice(0,3))+JSON.stringify(G.log.slice(-3))),'кассы не хватает, а ссуда есть — разработка начата в кредит: ссуда '+s.loan+', касса '+Math.round(s.cash));}
  // ---------- черновик модели не теряется ----------
  {const s=load('honda-1971-04');draftKeep=null;draft={name:'Черновик 5',...rivalDesign('middle',s.y),paint:PAINTS[0].id,open:null};draftStash();draft=null;
   CK(!!draftKeep&&/Продолжить черновик «Черновик 5»/.test(draftKeepHTML()),'лист закрыли — черновик модели сохранён, на первом шаге — «Продолжить черновик»');
   const rd=renderDesigner;renderDesigner=function(){};CK(draftBack()&&draft&&draft.name==='Черновик 5'&&draftKeep===null,'«Продолжить черновик» — конструктор с теми же узлами');renderDesigner=rd;
   draft={sy:1900};draftStash();CK(draftKeep===null,'черновик новой игры за черновик модели не принимается');draft=null;}
  console.log(bad?'ОШИБОК: '+bad+' (прошло '+ok+')':'OK: '+ok+' из '+ok);if(bad)process.exitCode=1;
}`);
