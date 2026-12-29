// 84.7: договор с командой — обязан ехать; штраф, слава, разрыв; отпроситься; расчёт до 1950 года — на машине команды.
require('./_sv83.js');global.__SV=require('./saves.js').read('ms-1903-08');
require('./harness.js')(`{${PRE83}
const T0=setTimeout;let Q=[];setTimeout=f=>{Q.push(f);return 0;};const FL=()=>{while(Q.length)Q.shift()();};
let SH='';openSheet=(f=>function(h){SH=h;return f.apply(this,arguments);})(openSheet);
const pickEv=k=>{const e=G.pending[0],i=e.choices.findIndex(c=>c[1]===k);if(i<0)throw Error('нет выбора '+k+': '+e.choices.map(c=>c[1]));G.pending.shift();racerResolve(G,k);FL();return e;};
const mk=(y,n)=>{SEED(y);RRS=null;R=null;racerNew('custom','fr',y,'Тест','normal');G.pending=[];const X=G.racer;X.fame=30;G.cash=1e6;X.car=racerCarOffers(G)[0];
 if(y<1950){const t=racerTeamsNow(G).filter(t=>t.c==='fr')[0]||racerTeamsNow(G)[0];X.team={n:t.n,c:t.c,sal:300,sh:.4,bonus:100,until:mi(G)+30,from:mi(G)};}
 else{X.rate=60;const o=seats84('wsc',y)[0];X.team=Object.assign({},o,{y0:y,yTo:y,sal:500,sh:.3,bonus:100,until:(y+1-1895)*12+1});inject84(G);}return X;};
for(const y of [1903,1925,1955,1985]){const X=mk(y),L=RACES.filter(r=>r.y===y&&!r.match&&dutyCt87(G,r));CK(L.length>0,y+': гонок команды — '+L.length);
 const rc=L.find(r=>racerPrivOk(r)&&r.m>=G.m&&!r.ser81)||L.find(r=>racerPrivOk(r));if(!rc){console.log(y,'частников не берут');continue;}
 G.m=rc.m;SH='';RRS=null;racerOpenRace(rc.key);CK(/По договору вы едете за/.test(SH)&&/Сравнение машин/.test(SH)&&/на тонну/.test(SH),y+': заявка говорит об обязанности и сравнивает машины');
 RRS.works='';racerRaceSheet();CK(/нарушить договор/.test(SH),y+': своя машина — нарушение');
 const c0=G.cash,f0=X.fame;let started=0;const sr=startRace;startRace=()=>{started++;};realLoad=(a,b)=>b();const co=confirmOnce;confirmOnce=()=>false;racerGo();CK(!started&&G.cash===c0,y+': без подтверждения не едет');confirmOnce=()=>true;const B=breach87(G,rc);racerGo();confirmOnce=co;startRace=sr;
 CK(started===1&&X.fame===f0-B.fame&&(!X.team||X.team.br87===1),y+': штраф '+B.fine+', слава '+f0+' → '+X.fame);CK(G.pending.some(e=>/Штраф|выгнала/.test(e.title)),y+': событие');}
// отпроситься
{const X=mk(1925),L=RACES.filter(r=>r.y===1925&&dutyCt87(G,r)&&racerPrivOk(r)&&!r.major);const a=L[0]||null;if(a){G.m=a.m;CK(leave87(G,a)&&!duty87(G,a),'отпустили');X.dt87={};CK(!leave87(G,a),'второй раз в году новичка не отпускают');X.fame=80;CK(leave87(G,a),'знаменитого — отпускают');}else console.log('нет небольшой гонки команды 1925');}
// конец месяца: вопрос, пропуск три раза — разрыв; расчёт — на машине команды
{const X=mk(1903);Math.random=(()=>{let i=0;return()=>[.95,.93,.97][i++%3];})();let asks=0,gone=0;for(let i=0;i<60&&X.team&&G.y<1907;i++){X.team.until=mi(G)+30;step();while(G.pending.length){const e=G.pending[0];if(e.choices.some(c=>c[1]==='rx:dt:skip')){asks++;pickEv('rx:dt:skip');}else G.pending.shift();}}CK(asks===3&&!X.team,'три прогула — договор разорван (вопросов '+asks+')');}
{const X=mk(1903);let n=0;for(let i=0;i<9;i++){step();while(G.pending.length){const e=G.pending[0];if(e.choices.some(c=>c[1]==='rx:dt:calc')){n++;pickEv('rx:dt:calc');}else G.pending.shift();}}const w=G.raceLog.filter(r=>r.y===1903);CK(n>0&&w.length>=n&&w.every(r=>r.works),'расчёт — на машине команды: '+w.length+', нарушений '+(X.team&&X.team.br87||0));}
{const X=mk(1903);X.car=null;let n=0;for(let i=0;i<9;i++){step();G.pending=[];}CK(G.raceLog.some(r=>r.works),'вопрос закрыли без ответа — заезд рассчитан, игра не застряла: '+G.m+'.'+G.y);}
// травма — не прогул
{const X=mk(1903);G.inj={me:{until:mi(G)+20,sev:2,txt:'перелом'}};for(let i=0;i<8;i++){step();CK(!G.pending.some(e=>e.kicker==='Гонка команды')||0,'травма: не зовут');G.pending=[];}CK(!X.team.br87,'травма — без штрафа');}
// тексты
{const X=mk(1903);pushEvent({title:'Контракт',text:'a',choices:[['Подписать','rx:sign']]});CK(G.pending.some(e=>/обязательно/.test(e.text)),'условие видно до подписи');CK(/Гонки команды — обязательно/.test(vRxMe(G)),'договор 1903');}
{mk(1985);CK(/Гонки команды — обязательно/.test(vRxMe(G)),'договор 1985');}
{G=migrate(JSON.parse(JSON.stringify(__SV)));G.pending=[];CK(typeof vRxMe(G)==='string','партия автора');for(let i=0;i<6;i++){step();G.pending=[];}CK(G.y===1904||G.m!==__SV.m,'партия автора идёт дальше');}
END('duty87');}`);
