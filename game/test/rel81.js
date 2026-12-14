// 0.81 (ТЗ 81.27): окно «Надёжность» — одна мера «поломок на 100 машин в год», итог окна равен оценке в карточке
//   node game/test/rel81.js
const S=require('./saves.js'),path=require('path');
global.__S=S;global.__SRC=path.join(__dirname,'../src/js');
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  const S=__S;console.warn=function(){};ERRLOG.mute=1;let n=0,miss=[],mixed=[];
  for(const nm of S.list()){let s;try{s=G=migrate(S.read(nm));}catch(e){continue;}
    for(const m of s.models.filter(x=>x.status==='prod'||x.status==='dev')){let h='';try{h=relPopHTML81(m,s);}catch(e){miss.push(nm+' '+m.name+': '+e.message);continue;}n++;
      if(/Не сошлось/.test(h))miss.push(nm+' '+m.name);
      const D=xCharData(m,s,'rel'),txt=h.replace(/<[^>]+>/g,' ');const mm=txt.match(/оценка (?:1\\/)?√([\\d,]+) = (\\d+)%/);
      if(/×\\d/.test(txt.split('Поломок на 100')[1]||''))mixed.push(nm+' '+m.name);}}
  CK(n>=40,'окон «Надёжность» на сохранениях: '+n);
  CK(!miss.length,'итог окна совпадает с оценкой в карточке у всех: '+miss.slice(0,3).join('; '));
  CK(!mixed.length,'в таблице поломок нет множителей «×»: '+mixed.slice(0,3).join('; '));
  {const s=G=migrate(S.read('volvo-1931-12'));const m=s.models.find(x=>x.status==='prod');const h=relPopHTML81(m,s);
   CK(/Поломок на 100 машин в год/.test(h)&&/Итого/.test(h)&&/оценка/.test(h),'«Вольво» 1931: таблица «поломок на 100», итог и оценка 1/√(во сколько раз чаще)');}
  console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+ok+')');
}`);
