// 0.81 (ТЗ 81.7; 8.48 п. 9): легенды марки — без дублей, две на эпоху (всего шесть), «Готовится к выпуску» со старта, прогноз в листе легенды
//   node game/test/legends81.js
const S=require('./saves.js'),path=require('path');
global.__S=S;global.__SRC=path.join(__dirname,'../src/js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};ERRLOG.mute=1;
  let n=0,m=0;for(const pk in LEGENDS){const L=LEGENDS[pk]||[];n+=L.length;m+=leg81Dedupe(L).length;}
  CK(n-m===11,'дубли легенд слиты: '+(n-m)+' (было '+n+')');
  START1895=false;newGame('volvo','se','','normal','Т');const s=G;
  const L=legendsOf(s),ov=L.filter(x=>/ÖV4/.test(x.name));CK(ov.length===1,'«Вольво»: одна запись ÖV4 в «Легендах марки» ('+ov.map(x=>x.id).join()+')');
  const H=hn81List(s);CK(H.some(o=>/LV Serie 1/.test(o.N.name)&&o.t===1928*12+1),'с первого месяца видно «Готовится к выпуску: LV Serie 1 · февраль 1928»');
  CK(/fc-hn81/.test((tab='models',vModels())),'карточка «Готовится к выпуску» — в «Моделях»');
  const k=H.find(o=>/LV Serie 1/.test(o.N.name)).k;hn81Do(s,k,'late');CK(hn81Due(s,k,HERO_START.volvo.next[k])===1928*12+7,'«Отложить на полгода» — август 1928');
  hn81Do(s,k,'drop');CK(!hn81List(s).some(o=>o.k===k),'«Отменить» — машина снята с подготовки');
  const cand=L.filter(x=>!s.legends||!s.legends[x.id]).slice(0,7),start=Object.keys(s.legends||{}).length;
  s.legends=s.legends||{};const put=(x,y)=>{s.legends[x.id]={y,m:0};};
  put(cand[0],1927);put(cand[1],1928);s.y=1929;CK(legendState(s,cand[2])==='limit','эпоха до 1930: две легенды — третью не начать');
  s.y=1935;CK(['open','locked'].includes(legendState(s,cand[2])),'в 1935 году — снова можно (своя эпоха)');
  put(cand[2],1935);put(cand[3],1940);put(cand[4],1965);put(cand[5],1970);s.y=1975;CK(legendState(s,cand[6])==='limit','всего шесть — седьмую не начать');
  CK(/всего 6 из 6/.test(legendCardHTML(s)),'в заголовке — «легенды эпохи …: выбрано N из 2 · всего N из 6»');
  CK(leg81Used(s)===6&&(start===0||Object.values(s.legends).filter(x=>x.start).length===start),'стартовая модель-легенда места не занимает');
  {const h=(()=>{const L2=legendsOf(s)[0];return legFc81(s,L2);})();CK(/Ожидаемая цена|Цена государства/.test(h)&&/Себестоимость/.test(h)&&/окупится|не окупится/.test(h),'лист легенды: цена, себестоимость, спрос, маржа и окупаемость — до нажатия');}
  console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+ok+')');
}`);
