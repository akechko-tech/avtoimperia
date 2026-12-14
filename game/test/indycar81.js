// 0.81 · трассы: своя машина «Инди» (USAC 1969–1996, IRL 1997–1999) — проект КБ и допуск на «Инди». node test/indycar81.js
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
setupRender=()=>{};setupRaceUI=()=>{};auRaceStart=()=>{};auSfx=()=>{};
newGame('ford','us','T','normal');const s=G;s.y=1974;s.m=0;s.cash=1e9;s.rdept=2;s.models.forEach(m=>m.status='prod');
const indy=RACES.find(r=>r.id==='indy'&&r.y===1974);
ok(indy&&!raceCarsFor(s,indy).some(m=>formulaOk(s,indy,m)),'«Инди» 1974 без своей машины — формульного допуска нет');
const P=formPreview(s,'i_usac69');ok(P&&!P.why&&P.cost>0,'проект «Машина USAC» доступен: '+(P&&(P.why||money(P.cost))));
ok(formStart(s,'i_usac69')&&formBusy(s,'i_usac69'),'проект начат в КБ');
formDone(s,{f:'i_usac69'});ok(indyCar81(s,1974)&&ser81Car(s,indy),'машина USAC построена — по правилам «Инди» 1974 года проходит');
ok(raceCarsFor(s,indy).some(m=>formulaOk(s,indy,m)),'с машиной USAC на «Инди» 1974 есть допуск');
const h=formulaCardHTML(s);ok(/Машина USAC для «Инди»/.test(h)&&/есть машина/.test(h),'карточка «Формульная машина» — строка машины «Инди»');
s.rd.projs=[];s.y=1998;const i98=RACES.find(r=>r.id==='indy'&&r.y===1998);ok(!ser81Car(s,i98)&&formPreview(s,'i_irl97')&&!formPreview(s,'i_irl97').why,'1998: машина USAC не проходит (IRL), проект IRL доступен '+(formPreview(s,'i_irl97')||{}).why);
console.log(fails?'FAILS '+fails:'ALL OK');if(fails)process.exitCode=1;
`);
