// 0.81 · трассы, 81.Т22: карточка-лицензия пилота вместо фото, истории с источником. node test/lic81.js
require('./harness.js')(`
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++;};
let err=0,flag=0,pflag=0,pnat=0;DRIVERS.forEach(d=>{try{const h=lic81CardHTML(d);drvBioHTML(d,{drivers:[]});drvPhoto(d);if(h.includes('lic81-flag'))flag++;
  if(/^p80_/.test(d.id)){if(h.includes('lic81-flag'))pflag++;if(LIC81_NAT[d.id])pnat++;}}catch(e){err++;}});
ok(err===0,'карточка, история и значок строятся у всех '+DRIVERS.length+' пилотов');
ok(pflag===pnat,'у пилотов из протоколов флаг только по истории пилота ('+pflag+'), не по стране гонки');
ok(Object.values(LIC81_BIO).every(v=>/^https?:\\/\\//.test(v[2])),'у каждой истории помощников есть ссылка на источник ('+Object.keys(LIC81_BIO).length+')');
const F=DRIVERS.find(x=>x.id==='fangio'),S=DRIVERS.find(x=>x.id==='senna'),N=DRIVERS.find(x=>x.id==='nuvolari');
ok(lic81Titles(F).filter(t=>t.what==='чемпион мира').length===5,'Фанхио — пять титулов чемпиона мира');
ok(lic81Nat(S)==='br'&&lic81Titles(S).length===3,'Сенна — Бразилия, три титула');
ok(lic81Era(N)==='c30'&&lic81Era(F)==='c50'&&lic81Era(S)==='c90','вид карточки по эпохе');
ok(lic81Wins(F).some(w=>w.y===1957&&/Монако/.test(w.name)),'победы — по паспортам гонок (Фанхио, Монако 1957)');
const h=drvBioHTML(N,{drivers:[]});ok(h.includes('lic81 c30')&&!/<img[^>]+drivers\\//.test(h),'в истории — карточка, фото не подставляется');
ok(!/\\bimg\\/drivers\\//.test(lic81CardHTML(F)),'без файла автора фото на карточке нет');
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);`);
