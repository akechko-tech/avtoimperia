// 0.81 · экономика, ТЗ 81.9 — преимущества героя видны: что, сколько, где действует.
//   node game/test/adv81.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  START1895=false;BOTS_OFF=true;newGame('volvo','se','','normal','');const s=G;s.pending=[];step();
  const ev=[].concat(s.pending,s.digest||[],s.offers||[]).find(e=>e&&e.kicker==='Ваши преимущества');
  CK(ev&&/Шведская сталь и подшипники SKF: \\+8 %/.test(ev.text)&&/Детали дешевле|Поставки через SKF/.test(ev.text),'первый месяц «Вольво» — заметка «Ваши преимущества» с числами: '+(ev?ev.deck:'нет'));
  const h=heroAdvHTML81(s);CK(/где действуют/.test(h)&&/Приёмка узлов поставщиков/.test(h)&&/Гарантии на первые машины/.test(h),'в карточке героя — где действует каждое преимущество; про гарантию — что не найдено');
  const md=s.models.find(m=>m.status==='prod');const D=xScoreData(md,s);CK(D.X.some(r=>/Шведская сталь и SKF|Шведская сталь и подшипники SKF — свойство «Вольво»/.test(r.l)),'в «Как посчитано» → «Итог» — строка «Шведская сталь и подшипники SKF — свойство «Вольво»»');
  let n=0,miss=[];for(const k in PIONEERS){if(k==='custom')continue;const t={pioneer:k};const L=heroAdv81(t);n++;if(!L.length&&Object.keys(PIONEERS[k].b||{}).some(x=>!/^air/.test(x)))miss.push(k);}
  CK(!miss.length,'у всех '+n+' героев с преимуществами (кроме авиации) — строки «где действует»'+(miss.length?': нет у '+miss.join(', '):''));
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);
}`);
