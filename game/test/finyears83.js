// 0.83 (83.24): прибыль по годам, статьи месяца, причина закрытых облигаций, мягкое правило для зрелой фирмы.   node game/test/finyears83.js
require('./_sv83.js');require('./harness.js')(`{${PRE83}
  LOAD('ford-1968-07');let s=G;const Y=fyYears83(s),sum=Y.reduce((a,q)=>a+q.p,0),P=s.hist.profit.reduce((a,b)=>a+b,0);console.log('  '+Y.map(q=>q.y+' '+fyM83(q.p)).join(', '));
  CK(Math.abs(sum-P)<1,'сумма лет = сумма месяцев');CK(Y.find(q=>q.y===1967).p<0,'1967 — убыток');
  const h=fyCard83(s);CK(/1967/.test(h)&&!/undefined|NaN/.test(h),'карточка без пустых мест');FY83_Y=1967;CK((fyCard83(s).match(/data-act="fyM83"/g)||[]).length===12,'нажал на год — 12 месяцев');FY83_Y=null;
  const M=mat81(s);CK(M.bond.ok,'облигации у «Форд Мотор» 1968 года открыты');CK(rate83(s).add>0,'купон выше обычного: +'+(rate83(s).add*100).toFixed(1)+' %');CK(!M.ipo.ok&&/1967 ✗/.test(M.ipo.why)&&/Откроется в январе 1971/.test(M.ipo.why),'акции: назван год и дата — '+M.ipo.why);
  CK(!/у вас 0/.test(finSrc81(s)),'«у вас 0» больше нет');
  const L0=JSON.stringify(s).length;s.pending=[];for(let i=0;i<14;i++){s.pending=[];s.over=false;step();}CK(Object.keys(s.fy83.m).length>=12,'месяцы записаны');const k=Object.keys(s.fy83.m).pop(),r=s.fy83.m[k];CK(Math.abs(r.slice(2).reduce((a,b)=>a+b,0)-r[0])<20,'статьи складываются в прибыль');
  CK(JSON.stringify(s.fy83).length*60/14<L0*0.05,'сохранение растёт меньше чем на 5 %: '+Math.round(JSON.stringify(s.fy83).length*60/14/L0*1000)/10+' %');
  for(const n of ['volvo-1931-12','ford-1957-06','lamborghini-1980-04']){LOAD(n);CK(fyYears83(G).length>0&&!/undefined|NaN/.test(fyCard83(G)+finSrc81(G)),n+': карточка есть');}
  newGame('ford','us','Т','normal');for(let i=0;i<5;i++){G.pending=[];step();}CK(!mat81(G).bond.ok&&/Откроется в январе/.test(mat81(G).bond.why),'молодая фирма: '+mat81(G).bond.why);
  END('finyears83');}`);
