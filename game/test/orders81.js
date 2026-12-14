// 0.81 · экономика, ТЗ 81.12 — тендер с шансами и итогом, заказы без «+8 %», очередь, причина «не успевается», свободные места — в заказы.
//   node game/test/orders81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  let sd=9;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};Math.random=rnd;
  START1895=false;BOTS_OFF=true;newGame('volvo','se','','normal','');const s=G;s.cash=1e7;for(let i=0;i<10;i++){s.pending=[];step();}
  // тендер
  let ev=null;for(let g=0;g<200&&!ev;g++){s.pending=[];s.orders=[];s.tenderSaid={};const R=Math.random;Math.random=()=>0.01;try{checkTenders(s);}finally{Math.random=R;}ev=[].concat(s.pending,s.offers||[]).find(e=>e&&e.kicker==='Деловой заказ');if(!ev){s.y++;}}
  CK(!!ev,'тендер пришёл');
  if(ev){const ch=ev.choices.filter(c=>/^tbid81:/.test(c[1]));CK(ch.length===3&&ch.every(c=>/шанс \\d+ %/.test(c[0])),'у каждой из трёх цен — шанс в процентах: '+ch.map(c=>c[0]).join(' | '));
    const p=ch.map(c=>+c[0].match(/шанс (\\d+) %/)[1]);CK(p[0]>=p[1]&&p[1]>=p[2],'дешевле — шанс выше: '+p.join(' ≥ '));
    CK(/Шанс выиграть — из чего он/.test(ev.text)&&/машина против соперников/.test(ev.text)&&/свой завод страны/.test(ev.text),'из чего шанс — строкой в заметке');
    s.pending=[ev];const n0=(s.pending||[]).length;resolve('tbid81:2');const res=[].concat(s.pending,s.digest||[],s.offers||[]).find(e=>e&&e.kicker==='Итог торгов');
    CK(res&&(/Заказ выигран/.test(res.title)||/их цена \\$[\\d\\s ]+ против вашей/.test(res.deck)),'итог тендера — заметкой: выиграли или кто выиграл и по какой цене ('+(res?res.title+' · '+res.deck:'нет')+')');}
  // заказы: без «+8 %», очередь, причина
  const md=s.models.find(m=>m.status==='prod');s.orders=[{id:'a',md:md.id,n:50,left:50,price:1000,due:mi(s)+1,who:'Заказчик А',start:mi(s)-3,ok80:1},{id:'b',md:md.id,n:20,left:20,price:1200,due:mi(s)+6,who:'Заказчик Б',start:mi(s)-3,ok80:1}];
  const h=ordersCard80(s);CK(!/Поднять цену/.test(h)&&/data-act="ord81"[^>]*data-v="up"/.test(h)&&/data-v="down"/.test(h),'в принятом заказе нет «Поднять цену +8 %», есть очередь ▲▼');
  CK(/fold-h/.test(h)&&/2 заказа · ближайший срок/.test(h),'подраздел «Заказы» сворачивается, в свёрнутой строке — число, срок');
  ordDo81(s,1,'up');CK(s.orders[0].id==='b','▲ ставит заказ выше в очереди');
  CK(ordDo80(s,0,'up')==='Цена в заказе твёрдая.','«+8 %» не работает и по старой кнопке');
  // свободные места — в заказ первыми
  md.stock=0;md.lastMade=0;s.orders=[{id:'c',md:md.id,n:60,left:60,price:1000,due:mi(s)+2,who:'Заказчик В',start:mi(s),ok80:1}];s.cap=Math.max(s.cap,400);const l0=60;CK(ordRisk80(s,s.orders[0]),'заказ под угрозой по графику');s.pending=[];step();const o=s.orders.find(x=>x.id==='c');
  const done=l0-(o?o.left:0),sched=Math.ceil(l0/2);CK(done>sched||(s.last.bneck&&(s.last.bneck.cap<0.99||s.last.bneck.lab<0.99)),'заказ под угрозой: свободные места идут в него — сдано '+done+' против '+sched);
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
