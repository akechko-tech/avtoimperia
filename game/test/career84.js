// 0.84, ступень 1: карьера гонщика до 1999 года — лестница, договоры, оценка пилота, травмы, титулы, сохранение. node game/test/career84.js
require('./_sv83.js');require('./_race83.js');const C=require('./_c84.js');
require('./harness.js')(`{${PRE83}${RPRE83}${C}const L=(X,f)=>(X.seas||[]).findIndex(f);
  // серии и места
  jr84On();CK(!ser81Avail(G||(newGame('ford','us','T','normal'),G),1968).some(x=>GEN84[x]),'юниорских серий у магната нет');
  let miss=[];for(let y=1950;y<=1999;y++)for(const id of ['f3_84','f2_84','lm_84'])if(ser81PlayN(id,y)<2)miss.push(id+y);CK(miss.length<=3,'юниорские серии есть каждый год: нет '+miss.join());
  const nm=new Set();let bd84=0;for(let y=1950;y<=1999;y++){const S=seats84('f1',y);if(S.length<4)bd84++;S.forEach(o=>{if(!o.rep||!(o.need>=44&&o.need<=93))bd84++;nm.add(o.n);});}CK(!bd84&&nm.size>40,'места «Формулы-1» в каждом году, команд за полвека — '+nm.size);
  CK(seats84('f1',1968).some(o=>o.n==='Lotus'&&o.mateN==='Грэм Хилл'),'Lotus 1968: напарник — Грэм Хилл');
  // карьеры ботом: пять эпох
  const E=[['uk',1950,3],['us',1960,4],['de',1970,5],['it',1980,6],['jp',1989,7]],up=[];
  for(const [c,y,z] of E){const yrs=Math.min(14,1999-y),r=BOT84(c,y,z,yrs,{}),X=G.racer,S=X.seas||[];CK(!r.er.length,c+' '+y+': без ошибок '+r.er.join().slice(0,300));CK(S.length>=yrs-2&&S.filter(e=>e.s>=2).length>=S.length*.7,c+' '+y+': сезонов '+S.length+', полных '+S.filter(e=>e.s>=2).length);
    CK(G.cash>0&&X.starts>=yrs*4,c+' '+y+': касса '+Math.round(G.cash)+', стартов '+X.starts);up.push(Math.max(...S.map(e=>SR84[e.ser].lv)));if(process.env.V)console.log(c,y,'оценка',Math.round(X.rate),'ступень',up[up.length-1],S.map(e=>e.ser+':'+e.pl).join(' '));}
  CK(up.filter(v=>v>=2.9).length>=3,'за карьеру до мировых серий доходят: '+up.join());
  // оценка: шестое на слабой машине дороже победы на лучшей
  racerNew('custom','uk',1968,'Т','normal');G.pending=[];const X=G.racer;X.rate=60;const F=seats84('f1',1968).sort((a,b)=>a.need-b.need),mk=o=>({...o,y0:1968,yTo:1968,sal:1,sh:.2,bonus:0,until:1e9}),rc=rounds84('f1',1968)[3];
  const try_=(o,pos)=>{X.rate=60;X.team=mk(o);G.m=rc.m;FLD84={k:'',T:null};TMP84={k:'',e:null};const T=field84(rc,G).slice(0,13),res=[];for(let p=1;p<=14;p++)res.push(p===pos?{pos:p,you:true}:{pos:p,dnf:null,drv:'a'+p});rateAdd84(G,rc,res,res[pos-1],pos,X.team);return X.rate-60;};
  const a=try_(F[0],6),b=try_(F[F.length-1],2);CK(a>b,'шестое на '+F[0].n+' (+'+a.toFixed(1)+') дороже второго на '+F[F.length-1].n+' ('+b.toFixed(1)+')');
  // поле: заменённого пилота нет, напарник есть, один раз «вы»
  X.team=mk(seats84('f1',1968).find(o=>o.n==='Lotus'));X.rate=80;TMP84={k:'',e:null};RRS={key:rc.key,works:'Lotus'};startRace({rc,mode:'watch',racer:1,entries:[{drv:'me',md:racerRaceMd(G,rc),prep:aiPrep(rc),tyre:'soft',gear:0,works:'Lotus'}]});const Q=R.cars;CK(Q.filter(c=>c.you).length===1&&!Q.some(c=>!c.you&&c.drvId===X.team.rep)&&Q.some(c=>c.drvId===X.team.mate),'в поле — вы вместо '+X.team.repN+', напарник '+X.team.mateN);
  const me=Q.find(c=>c.you),mt=Q.find(c=>c.drvId===X.team.mate);CK(Math.abs(me.vtop/mt.vtop-1)<.04,'машина как у напарника: '+(me.vtop*3.6|0)+' и '+(mt.vtop*3.6|0));R=null;
  // «Формула-3» медленнее «Формулы-1»
  {X.team=null;const v=(ser)=>{const r=rounds84(ser,1968)[1]||rounds84(ser,1968)[0],T=buildTrack(r,60);return Math.max(...raceField(r,G,0,[]).map(e=>mkRaceCar(e,1968,T).vtop))*3.6;};G.reg81={1968:{f3_84:1,f2_84:1}};ser81Inject(G);const f3=v('f3_84'),f2=v('f2_84'),f1=v('f1');CK(f3<f2-15&&f2<f1-15&&f3>180&&f3<250,'скорости: «Ф-3» '+Math.round(f3)+', «Ф-2» '+Math.round(f2)+', «Ф-1» '+Math.round(f1));}
  // травма: лечение на срок, гонки без вас, возвращение; карьера не кончается
  racerNew('custom','it',1962,'Т','normal');G.pending=[];sign84(G,{...seats84('f3_84',1962)[0],y0:1962,yTo:1962,sal:200,sh:.4,bonus:10},1);G.pending=[];{const r=rounds84('f3_84',1962)[1];G.m=r.m;const res=[{pos:1,drv:'Первый',name:'Lola'},{pos:2,you:true,dnf:'авария',drv:'Т',label:'Cooper',works:G.racer.team.n,inj:{sev:3,months:6,retire:true,txt:'тяжёлые переломы'},dmg:60}];racerResults(r,res,'sim',{});const I=injOf(G,'me');CK(I&&I.until-mi(G)===10&&!G.over,'тяжёлая травма: лечение 10 месяцев, карьера продолжается');CK(/лечение/i.test(G.pending.map(e=>e.deck).join()),'газета сообщает о лечении');
    const st=G.racer.starts;G.pending=[];for(let i=0;i<11;i++){while(G.pending.length){const e=G.pending[0],k=e.choices[0][1];resolve(k);if(G.pending[0]===e)G.pending.shift();}step();if(i<8&&G.racer.starts!==st)break;}CK(G.racer.starts===st&&!injOf(G,'me'),'на время лечения стартов нет, потом — снова в строю');}
  // сохранение: договор и календарь после загрузки
  {racerNew('custom','us',1970,'Т','normal');G.pending=[];sign84(G,{...seats84('lm_84',1970)[0],y0:1970,yTo:1970,sal:200,sh:.4,bonus:10},1);const J=JSON.stringify(G),n=rounds84('lm_84',1970).length;for(let i=RACES.length-1;i>=0;i--)if(RACES[i].ser81)RACES.splice(i,1);G=migrate(JSON.parse(J));CK(n>=5&&rounds84('lm_84',1970).length===n&&ct84(G)&&ct84(G).ser==='lm_84','после загрузки — те же '+n+' этапов');}
  // война: дождаться мира
  {racerNew('custom','fr',1938,'Т','normal');G.pending=[];let ok=0;for(let i=0;i<30&&!ok;i++){while(G.pending.length){const e=G.pending[0],K=e.choices.map(c=>c[1]);if(K.includes('rx:peace')){resolve('rx:peace');ok=1;break;}resolve(K[K.length-1]);if(G.pending[0]===e)G.pending.shift();}if(!ok)step();}CK(ok&&G.y===1946&&G.cash>0,'война: сразу в 1946 год');}
  // до 1950 года: расчёт без заезда
  {racerNew('custom','fr',1905,'Т','normal');G.pending=[];racerBuy(0);let n=0;for(let i=0;i<14;i++){G.pending=[];RACES.filter(r=>r.y===G.y&&r.m===G.m&&racerStatus(r,G)[2]).forEach(r=>{G.pending=[];if(run84(G,r,1))n++;});step();}CK(n>=1&&G.racer.starts===n,'1905 год: расчётом проехано '+n);}
  // итог карьеры
  {BOT84('uk',1960,9,6,{});racerFinal(G);const e=G.pending.find(e=>e.kicker==='Итоги');CK(e&&/Лучший сезон/.test(e.text),'итог карьеры называет лучший сезон');}
  END('career84');}`);
