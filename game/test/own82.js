// 0.82 · экономика: ТЗ 82.22 (суд по патенту — по обстоятельствам дела) и 82.26 (удержать конструктора — от жалованья).
//   node game/test/own82.js
global.__S=require('./saves.js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  // ===== 82.26 =====
  {const s=G=migrate(__S.read('lamborghini-1980-04'));const big=poachCost(s);
   CK(bizRev(s)>5e9&&big>=50000&&big<1e6,'фирма с оборотом '+money(bizRev(s))+' в год: удержать конструктора — '+money(big)+' (было 392 млн)');
   const r0=s.world.my.r12;s.world.my.r12=12e6*1;const small=poachCost(s);s.world.my.r12=12e9;const huge=poachCost(s);s.world.my.r12=r0;
   CK(huge/small>1.2&&huge/small<=3,'оборот $1 млн и $1 млрд в месяц: '+money(small)+' и '+money(huge)+' — разница не больше чем втрое');
   const c0=s.country;s.country='us';const us=poachCost(s);s.country=c0;CK(us>=100000&&us<=450000,'США, 1980 год: '+money(us));
   s.pending=[];s.poachEng=null;s.poachEngT=-999;const k=Object.keys(s.firms).find(q=>{const F=s.firms[q];return F&&F.st==='ok'&&!F.mo&&!F.kf&&F.i!=='farm'&&F.cash>0;}),F=s.firms[k],R0=Math.random;Math.random=()=>0.01;
   CK(firmPoachEng(s,{riv:[]},F,'people'),'предложение пришло');Math.random=R0;const e=s.pending[0];CK(e&&/в год/.test(e.text)&&/Отпустить/.test(e.text)&&/Яно/.test(e.text)&&e.text.indexOf(money(s.poachEng.cost))>0&&!/undefined|NaN/.test(e.text),'в окне — жалованье, цена и последствия каждого выбора');
   s.poachEng.cost=483782300;e.deck='удержать — '+money(483782300);e.choices[0][0]='Удержать: '+money(483782300);const q=migrate(JSON.parse(JSON.stringify(s)));
   CK(q.poachEng.cost===poachCost(q)&&q.pending.some(z=>/Удержать/.test((z.choices||[[]])[0][0]||'')&&z.choices[0][0].indexOf(money(q.poachEng.cost))>0),'старое предложение в сохранении — по новой цене');}
  // ===== 82.22 =====
  {const s=G=migrate(__S.read('lamborghini-1980-04'));s.pending=[];
   const tab=(s.custom||[]).filter(x=>x.pat).map(x=>Object.keys(x.cp||{'':0}).map(k=>{const C=ownClaim(s,x,k||undefined);return x.name+' ← '+(k?firmName(s,s.firms[k]):'—')+': '+Math.round(C.p*100)+' %'+(C.sure?' бесспорно':'');}).join('; ')).join('\\n');
   if(process.env.V)console.log(tab);
   const x=s.custom.find(z=>z.name==='Break 110'),F=s.firms['jp:13'];const C=ownClaim(s,x,'jp:13');
   CK(!C.sure&&C.plus.length&&C.minus.length&&/1966|до вашего патента/.test(C.minus.map(q=>q.t).join()),'«Break 110» против '+firmName(s,F)+': '+Math.round(C.p*100)+' % — '+suitWhy82(C).replace(/\\n/g,' | '));
   // дело одинаковое, меняется одно обстоятельство
   const y=JSON.parse(JSON.stringify(x));y.pat={until:mi(s)+100,y:s.y,nov:0};y.tech=['hyd'];y.yh=s.y;y.brk=0.979;y.ease=1.5;y.ser=mi(s)-20;y.cp={'jp:13':mi(s)};const F0=suitOwnWay82;
   suitOwnWay82=()=>null;const A=ownClaim(s,y,'jp:13');suitOwnWay82=()=>[1955,'дисковые тормоза'];const B=ownClaim(s,y,'jp:13');suitOwnWay82=F0;
   CK(A.p>0.5,'улучшение известного узла, копия снята сразу, своего пути у соперника нет: '+Math.round(A.p*100)+' %');
   CK(B.p<A.p-0.2&&/свои работы/.test(B.minus[0].t),'у соперника свой исторический узел: '+Math.round(B.p*100)+' %');
   y.pat.nov=2;CK(ownClaim(s,y,'jp:13').sure,'узел раньше истории — дело бесспорное');y.pat.nov=0;
   // шанс показан до иска и совпадает с расчётом
   s.custom.push(y);y.id='xk99';ownSync(s);s.legal={own:[]};const p=ownClaim(s,y,'jp:13').p;ownEvent(s,'own:sue:xk99:jp:13');const o=s.legal.own[0];CK(o&&o.p===p,'шанс в деле — тот же, что в окне: '+p);
   CK(ownClaimText(s,y,ownClaim(s,y,'jp:13')).indexOf(Math.round(p*100)+' %')>0,'шанс назван в тексте');
   // проигрыш: почему и что дальше
   const R0=Math.random;Math.random=()=>0.999;const go=n=>{for(let i=0;i<n;i++){s.m++;if(s.m>11){s.m=0;s.y++;}ownLegalMonth(s,{});}};go(OWN_SUIT_M);Math.random=R0;
   const e=s.pending.filter(q=>/Суд проигран/.test(q.title)).pop();CK(e&&/Главный довод/.test(e.text)&&/продолжает выпускать/.test(e.text)&&!/присуждено вам/.test(e.text)&&!/−/.test(e.text)&&e.choices.length===3,'проигрыш — с причиной, без «присуждено вам» и минуса: '+(e?e.text.split('\\n')[0]:'нет'));
   s.pending=[];ownEvent(s,'own:appeal:xk99:jp:13');const a=s.legal.own[0];CK(a&&a.app===1&&a.p<p&&a.p>=0.03&&a.amt>ownSuitCost(s)&&a.until-mi(s)===suitAppM82(s),'апелляция: шанс '+(a&&a.p)+', '+(a&&money(a.amt))+' в месяц, '+suitAppM82(s)+' мес.');
   Math.random=()=>0.999;go(18);Math.random=R0;const e2=s.pending.filter(q=>/Суд проигран/.test(q.title)).pop();CK(e2&&e2.choices.length===1&&!s.legal.own.length,'после апелляции — конец дела');
   ownEvent(s,'own:peace:xk99:jp:13');CK(s.legal.own.length===1&&s.legal.own[0].k==='lic'&&s.legal.own[0].amt<=ownLicFee(s,F,y)*0.3+100,'мировая без признания: лицензия за четверть платы');}
  // сколько выигрывают: 400 дел с шансом p
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
