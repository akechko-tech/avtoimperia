// 0.82 (82.12): рынок класса — не больше, чем есть покупателей; детали машины — не дешевле, чем у её класса
global.__S=require('./saves.js');
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,t)=>{console.log((c?'  ок: ':'ПРОВАЛ: ')+t);c?ok++:bad++;};
const s=G=migrate(__S.read('lamborghini-1980-04'));s.pending=[];const act=()=>s.models.filter(m=>m.status==='prod'),lava=s.models.find(m=>m.name==='Lava 1'),two=(c)=>MOTOSEG.reduce((a,g)=>a+segAnnual(c,g,s),0)/12*SEASON[s.m];
{s.age82=mi(s);const a=mkCountry('jp',s,act()).by[lava.id];s.age82=1;const R=mkCountry('jp',s,act()),b=R.by[lava.id];
  CK(a>150000&&b<a*.55&&b<=two('jp')*.4*1.02,'Lava 1 в Японии: '+fmtN(Math.round(a))+' → '+fmtN(Math.round(b))+' в месяц (двухколёсных в стране — '+fmtN(Math.round(two('jp')))+')');
  CK(R.full82&&R.full82.moto&&R.segs.moto.inc>0&&Math.abs(R.segs.moto.size-R.segs.moto.inc-R.segs.moto.you)<1,'урезан весь класс: соперники тоже — '+fmtN(Math.round(R.segs.moto.inc)));}
CK(cls82Soft(100,100,150)===100&&cls82Soft(115,100,150)===115&&cls82Soft(1000,100,150)<=150&&cls82Soft(200,100,150)>cls82Soft(150,100,150),'предел мягкий: до 115 % истории — как есть, дальше — всё труднее, потолок 150 %');
{const m=act().find(x=>x.name==='Humber'),R=mkCountry('it',s,act()),z=R.segs.middle,h=segAnnual('it','middle',s)/12*SEASON[s.m];CK(z.size<=h*1.5,'«Средний» в Италии с вашими машинами — '+(z.size/h).toFixed(2)+' от истории');
  s.age82=mi(s);const a=matCost(m,s);s.age82=1;const b=matCost(m,s),p=prefP('middle','it',s)*payK(m);CK(a/p<.36&&b/p>.36&&b/p<.5,'Humber на узлах 1940-х: детали — '+Math.round(100*a/p)+' → '+Math.round(100*b/p)+' % цены класса');
  const D=xCostData(m,s);CK(Math.abs(D.rest)<=D.uc*.002+1&&D.M.some(x=>/Нормы/.test(x.l)),'«Как посчитано»: строка «Нормы и покупные узлы», сумма сходится');
  const mo={...m,made:0};CK(matCost(mo,s)>b,'опыт и серия по-прежнему удешевляют детали');}
{CK(softLo82(50,48,.35)===50&&softLo82(24,48,.35)>36&&softLo82(24,48,.35)<40,'ниже порога — вдвое дешевле остаётся на пятую часть');}
{s.pending=[];step();s.pending=[];const h=fullLine82(lava,s),k=s.full82||{};CK(k.jp&&k.jp.moto&&/Рынок класса полон: Япония/.test(h),'на карточке Lava 1: «'+h.replace(/<[^>]+>/g,'')+'»');}
{s.y=1961;s.m=0;const m=act().find(x=>x.name==='Humber');const y=s.y;s.y=1955;CK(cls82F(s)>0&&matCost(m,s)>0,'1955 год: рынок — уже с пределом, детали — по-прежнему');s.y=1949;CK(cls82F(s)===0,'до 1950 года предела нет');}
{START1895=false;newGame('custom','it','','normal','Т',{y0:1975});const q=G;q.pending=[];q.rep=60;q.dealers=q.dealers||{};q.dealers.it=60;const T=2*prefP('sport','it',q),m={...autoDesign('exo',q),id:777,name:'М',status:'prod',launched:mi(q)-12,made:500,vol:100,lastSold:50,lastMade:50,price:Math.round(T*.095)*10};q.models=[m];const r=bestPriceFor(m,q);
  CK(segOf(m)==='sport'&&r.price>=T&&r.price<T*1.6&&m.price===Math.round(T*.095)*10,'суперкар, цена которого отстала от инфляции: '+money(m.price)+' → '+money(r.price)+' — снова суперкар, а не вдвое дешевле');}
{START1895=false;newGame('custom','in','','normal','Т',{y0:1975});const q=G;q.pending=[];q.m=5;q.age82=0;const h=segAnnual('in','people',q)/12*SEASON[5];const R=mkCountry('in',q,[{...autoDesign('people',q),id:7,status:'prod',launched:mi(q),price:1500,made:0,vol:1000}]);const z=R.segs.people;CK(z.size<=h*3.01,'Индия 1975: рынок может вырасти втрое, не больше — '+(z.size/h).toFixed(2));}
{START1895=false;legMake(legById('gt40'));const q=G;let gd=0;while(q.pending.length&&gd++<50){try{resolve(0);}catch(e){q.pending.shift();}}const c=q.cash;step();CK(Math.abs(q.cash-c)<q.last.rev*.15&&q.last.got>q.last.rev*.9,'сценарий «GT40», первый месяц: касса '+money(c)+' → '+money(q.cash)+' (было −$129 млн)');}
console.log(bad?'ЕСТЬ ПРОВАЛЫ: ok '+ok+', провалов '+bad:'ВСЁ В ПОРЯДКЕ: ok '+ok+', провалов 0');if(bad)process.exitCode=1;
`);
