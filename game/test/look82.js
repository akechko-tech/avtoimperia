// 0.82: взгляд на общую сборку — пилоты без будущего, без машин и фирм в списке, имена по-русски, начатый сезон «Формулы-1» не обрывается
const fs=require('fs'),path=require('path');global.__SV=f=>fs.readFileSync(path.join(__dirname,'saves',f+'.txt'),'utf8').trim();
require('./harness.js')(`(async()=>{let bad=0,n=0;const ok=(c,m)=>{n++;console.log((c?'OK  ':'FAIL')+' '+m);if(!c)bad++;};
const D=id=>DRIVERS.find(d=>d.id===id);
ok(!/кратн|пожар/.test(drvNote82(D('lauda'),1975))&&/кратн/.test(drvNote82(D('lauda'),1985)),'Лауда: 1975 — без будущего, 1985 — трёхкратный');
{const g=DRIVERS.find(d=>/^гонялся.*1981/.test(d.note)&&!/19[0-7]\\d/.test(d.note));ok(drvNote82(g,1980)===''&&/1981/.test(drvNote82(g,1981)),g.n+': «24 часа» 1981 года в 1980-м не названы');}
const J=/[\\u3040-\\u30ff\\u4e00-\\u9fff]/;ok(!J.test(JSON.stringify(MRACES80)),'мотокалендарь — без иероглифов');
{const L=DRIVERS.filter(d=>d.from<=d.to&&(J.test(d.n.replace(/\\(.*\\)/,''))||/^[A-Za-z .-]+$/.test(d.n)));ok(!L.length,'пилоты — люди с русскими именами: '+L.slice(0,4).map(d=>d.n));}
ok(oldName82('ジム・レッドマン (Jim Redman)')==='Джим Редман'&&oldName82('Jean-Philippe Grand')==='Жан-Филипп Гран'&&oldName82('Ники Лауда')==='Ники Лауда','имена старых партий: '+oldName82('Jean-Philippe Grand'));
await loadCode(__SV('lamborghini-1980-04'));{const t=JSON.stringify(G.titles)+JSON.stringify(G.raceLog.map(x=>x.drv));ok(!J.test(t),'«Ламборгини» 1980: титулы и журнал гонок без иероглифов');const TR=titlesRace(G).find(r=>r.k==='race'),wn=G.raceLog.filter(x=>x.y===1980&&x.place===1).length;ok(TR.you>=15,'«Король гонок» 1980: побед '+TR.you+' из '+wn+' в журнале');const L=[...new Set(G.raceLog.map(x=>x.drv))].filter(x=>/[A-Za-z]{3}/.test(x));ok(L.length<3,'латиницей осталось: '+L.join(', '));}
{const h=trophyCabinetCard(G),n=(h.match(/class="tro80"/g)||[]).length;ok(G.trophies.length>300&&n<=30&&/титул|кубк/.test(h),'кабинет: трофеев '+G.trophies.length+', сразу показано '+n);ok(engr82('«Ламборгини» выигрывает NASCAR Winston Cup: Daytona 500!',17)==='Daytona 500','гравировка — название гонки');}
await loadCode(__SV('ford-gt40-1966-05-after-lemans'));{const s=G,F=s.raceLog.filter(x=>x.y===1966&&/Гран-при/.test(x.name)).length,on=serOn82(s,1966);ok(on.includes('wsc')&&(F<2||on.includes('wc')),'«Форд» 1966: Гран-при уже '+F+', серии '+on);
  const rc=RACES.find(r=>r.y===1966&&r.id==='gergp')||RACES.find(r=>r.y===1966&&/Гран-при Германии/.test(r.name));s.ser80=s.ser80||{};s.ser80[1966]=Object.assign({},s.ser80[1966],{wc:false});const h=raceItem(rc,s);ok(/Нет записи<\\/span>/.test(h)&&/отдел на неё не записан<\\/p>/.test(h)&&!/««|»»/.test(h),'ярлык — два слова, причина строкой ниже');}
{const h=JSON.stringify([G.trophies||[],G.cres,G.dch,G.papers,G.log]);ok(!J.test(h)&&!/John Cooper|Philippe Grand/.test(h),'кубки, итоги, «Гонщик года» — без иероглифов');}
console.log(bad?'FAILED '+bad:'ok '+n);if(bad)process.exitCode=1;})();`);
