// 0.60, этап 9: гонки 1930–1960 — календарь, команды, гонщики, чемпионаты Европы и мира, Ле-Ман 1955 года, рекорды, физика до 300 км/ч
require('./harness.js')(`
let bad=0,n=0;const CK=(c,t)=>{n++;if(!c){bad++;console.log('  FAIL',t);}else console.log('  ok ',t);};
Math.random=(()=>{let a=5;return()=>{a=(a*16807)%2147483647;return a/2147483647;};})();
newGame('custom','fr','Т','normal');
const RC=k=>RACES.find(r=>r.key===k);
// календарь
{const keys={};RACES.forEach(r=>keys[r.key]=(keys[r.key]||0)+1);CK(!Object.values(keys).some(v=>v>1),'у каждой гонки свой ключ');}
CK([1930,1935,1950,1955,1960].every(y=>RACES.filter(r=>r.y===y).length>=8),'в 1930, 1935, 1950, 1955 и 1960 годах — не меньше восьми гонок');
CK(!RC('lemans-1936')&&!RC('gpacf-1955')&&!RC('degp-1955')&&!RC('swissgp-1955')&&!RC('itgp-1930')&&!RC('begp-1959')&&!RC('begp-1957'),'отменённые гонки: Ле-Ман 1936, Франция, Германия и Швейцария 1955, Италия 1930, Бельгия 1957 и 1959');
CK(!RACES.some(r=>r.y>=1940&&r.y<=1945&&r.c!=='us'&&r.id!=='mille'&&r.id!=='targa'&&r.id!=='tripoli')&&!!RC('mille-1940')&&!!RC('tripoli-1940')&&!!RC('indy-1941')&&!RC('indy-1942'),'война: в Европе гонок нет, кроме «Тысячи миль», «Тарги» и Триполи 1940 года; Инди — до 1941-го');
CK(!RC('mille-1958')&&!RC('panam-1955')&&!RC('swissgp-1955'),'после 1955–1957 годов: нет «Тысячи миль», «Карреры» и Гран-при Швейцарии');
CK(RC('itgp-1937').track===undefined&&RC('itgp-1938').track==='monza'&&/Ливорно/.test(RC('itgp-1937').hist),'Гран-при Италии 1937 года — в Ливорно, 1938-го — снова Монца');
CK(RC('czgp-1930').first&&/Морген/.test(RC('czgp-1930').win)&&RC('czgp-1930').host==='cz'&&RC('czgp-1930').m===8,'Гран-при Масарика: 28 сентября 1930 года, победитель первого года, трасса Чехословакии');
CK(RC('tamagawa-1936').c==='jp'&&RC('sewinter-1931').terr==='snow'&&RC('segp-1955').t==='endurance'&&RC('segp-1933').t==='circuit','новые трассы новых стран: Тамагава, лёд Рэмена, Гран-при Швеции');
CK(RC('monaco-1937').m===7&&RC('lemans-1956').m===6&&RC('bgp-1948').m===9,'месяц по источнику: Монако 1937 — август, Ле-Ман 1956 — июль, Сильверстоун 1948 — октябрь');
{const pre=RACES.find(r=>r.id==='acerbo'&&r.y<1940);CK(RC('acerbo-1957').name==='Гран-при Пескары'&&(!pre||pre.name!=='Гран-при Пескары'),'Кубок Ачербо после войны — Гран-при Пескары (0.61: в плотные годы проходной Кубок Ачербо из календаря уходит)');}
// команды и гонщики
const s=G;s.y=1937;
const TM=k=>fieldTeams(RC(k),s,1).map(t=>t.n);
CK(TM('degp-1937').includes('Mercedes-Benz')&&TM('degp-1937').includes('Auto Union')&&!TM('degp-1937').includes('Offenhauser'),'Гран-при Германии 1937 года: Mercedes-Benz и Auto Union; машин Индианаполиса нет');
CK(TM('indy-1950').length>=5&&!TM('indy-1950').some(n=>MKC82[n]&&MKC82[n]!=='us'),'Инди-500 1950 года — только американские машины');
CK(TM('indy-1952').includes('Ferrari')&&TM('indy-1939').includes('Maserati'),'в Индианаполисе — Ferrari 1952 года и Maserati Шоу');
CK(!TM('monaco-1956').includes('Mercedes-Benz')&&TM('itgp-1955').includes('Mercedes-Benz')&&!TM('itgp-1951').includes('Mercedes-Benz'),'Mercedes-Benz — до 1955 года, в 1951-м его нет');
CK(TM('begp-1950').includes('Alfa Romeo')&&!TM('itgp-1949').includes('Alfa Romeo')&&!TM('itgp-1952').includes('Alfa Romeo'),'Alfa Romeo: 1950 — есть, 1949 и 1952 — нет');
CK(TM('tamagawa-1936').length===0,'на Тамагаве заводских команд нет');
{const f=raceField(RC('tamagawa-1936'),s,0,[]);CK(f.every(c=>!c.drvId),'на Тамагаве — местные любители, не звёзды Гран-при: '+f.map(c=>c.drvName).join(', '));}
{const mb=RACE_TEAMS.find(t=>t.n==='Mercedes-Benz'&&t.from===1934);CK(teamDrivers(mb,1937).some(d=>d.id==='caracciola')&&!teamDrivers(mb,1937).some(d=>d.id==='chiron')&&teamDrivers(mb,1936).some(d=>d.id==='chiron'),'Широн — в Mercedes-Benz только в 1936 году, Караччола — и в 1937-м');}
{const ok=['moss','fangio','ascari_a','brabham','vukovich','rosemeyer'].every(id=>DRIVERS.some(d=>d.id===id));CK(ok&&DRIVERS.filter(d=>d.to>=1950).length>=35,'гонщики пятидесятых: Мосс, Фанхио, Аскари, Брэбем, Вукович; активных после 1950 года — '+DRIVERS.filter(d=>d.to>=1950).length);}
CK(!drvAllowed(DRIVERS.find(d=>d.id==='fangio'),RC('indy-1950'))&&drvAllowed(DRIVERS.find(d=>d.id==='ascari_a'),RC('indy-1952'))&&!drvAllowed(DRIVERS.find(d=>d.id==='vukovich'),RC('monaco-1955')),'Фанхио в Инди-500 не едет, Аскари в 1952 году — едет; Вукович в Монако не едет');
// чемпионаты
CK(champsOf(1935).includes('euro')&&champRaces('euro',1935).length===6&&!champsOf(1934).includes('euro')&&!champsOf(1933).includes('euro'),'чемпионат Европы 1935 года — шесть этапов; в 1933–1934 годах его нет');
CK(champsOf(1950).includes('wc')&&champRaces('wc',1950).map(r=>r.id).sort().join()==='begp,bgp,gpacf,indy,itgp,monaco,swissgp'&&champRaces('wc',1957).some(r=>r.id==='acerbo'),'чемпионат мира 1950 года — семь этапов (с Инди-500); Пескара — этап 1957-го');
CK(champValue('wc',RC('bgp-1950'),1,false)===8&&champValue('wc',RC('bgp-1950'),6,false)===0&&champValue('wc',RC('bgp-1960'),6,false)===1&&champValue('wc',RC('bgp-1960'),1,true)===0,'очки чемпионата мира: 8 за победу, за шестое — с 1960 года');
CK(champValue('euro',RC('degp-1935'),1,false)===1&&champValue('euro',RC('degp-1935'),5,false)===4&&champValue('euro',RC('degp-1935'),2,true)===6,'чемпионат Европы: 1 за победу, 4 за финиш, 6 за сход');
CK(!CHAMPS.gp.has(RC('itgp-1950'))&&CHAMPS.gp.has(RC('targa-1950'))&&!CHAMPS.gp.has(RC('degp-1935')),'сезон прессы — по гонкам вне официального чемпионата');
CK(CHAMPS.aaa.name(1955).includes('AAA')&&CHAMPS.aaa.name(1956).includes('USAC'),'с 1956 года чемпионат Америки ведёт USAC');
{s.season={};s.cres={};s.raceDone={};s.titles=[];s.y=1935;
  champRaces('euro',1935).forEach((rc,i)=>{s.cres[rc.key]={w:'x'};champRecord(s,rc,[{name:'Mercedes-Benz'},{name:'Auto Union'},{name:s.company,dnf:i===2}]);});
  const tb=champTable(s,'euro',1935);CK(tb[0].n==='Mercedes-Benz'&&tb[0].pts===6&&tb.find(r=>r.you).pts===3*5+6,'таблица чемпионата Европы: меньше — лучше (Mercedes-Benz — 6 очков за шесть побед)');
  s.pending=[];champFinish(s,'euro',1935);CK(champTable(s,'euro',1935)[0].n==='Mercedes-Benz'&&s.season[champKey('euro',1935)].done,'чемпионат Европы завершён, чемпион — Mercedes-Benz');}
// Ле-Ман 1955 года
{s.y=1955;s.m=5;s.pending=[];s.wseen={};s.rdept=2;worldCheck(s);const ev=s.pending.find(e=>e.world==='lm55');
  CK(!!ev&&!ev.img&&!ev.reel&&/больше восьмидесяти зрителей/.test(ev.text)&&ev.choices.length===2,'Ле-Ман 1955 года: газета без картинки и ролика, два выбора');
  s.models.forEach(m=>{m.launched=(1952-1895)*12;});   // 0.82: очень старая модель гонку на выносливость не проходит
  const open=RACES.filter(r=>r.y===1955&&r.m>=5).find(r=>{const m0=s.m;s.m=r.m;const o=raceStatus(r,s)[2];if(!o)s.m=m0;return o;});   // 0.82: запись — в месяц гонки
  s.pending=[ev];resolve(ev.choices[1][1]);CK(!!open&&s.rdept===0&&raceStatus(open,s)[2]===false&&/ушли из гонок/.test(raceStatus(open,s)[0]),'«закрыть гоночный отдел»: отдела нет, запись на гонки 1955 года закрыта ('+(open?open.name:'нет открытой гонки')+')');
  s.y=1956;s.m=0;CK(raceStatus(RC('monaco-1956'),s)[0].indexOf('ушли')<0,'с января 1956 года запрет снят');}
// рекорды
CK(lsrAt(1936,0)[1]>480&&lsrAt(1948,0)[1]>630&&/Кобб/.test(lsrAt(1950,0)[2])&&REC_CLS.lsr.where(1940)==='Бонневиль, Юта','рекорд на суше: 1935 — больше 300 миль в час, 1947 — Кобб, 634 км/ч, Бонневиль');
CK(Math.round(mrecWR(1937))===280&&Math.round(mrecWR(1956))===339&&mrecWR(1950)>279&&mrecWR(1950)<291&&/Хенне/.test(mrecWho(1940))&&/Херц/.test(mrecWho(1957)),'рекорд мотоцикла: 279,5 км/ч в 1937 году (Хенне), 339 — в 1956-м (Херц); 0.80 — ступенями и с именами');
// физика: заезд 1955 года на Монце без нечисел, скорости — 250–300 км/ч
{
  const rc=RC('itgp-1955');s.y=1955;s.m=8;s.raceQuit=0;
  const md={...aiCarMd(1955),b:(lastOf(BODIES,1955,x=>!x.truck&&!x.moto)||BODIES[0]).id,name:'Тест',paint:'#c00',made:1};
  startRace({rc,mode:'sim',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0}],quiet:1});
  const L=lastRace&&lastRace.res||[];CK(L.length>=8&&L.some(r=>!r.dnf),'Монца 1955 года: заезд прошёл, финишировавшие есть ('+L.filter(r=>!r.dnf).length+' из '+L.length+')');
  CK(L.filter(r=>r.dnf==='авария'||r.dnf==='гонщик ранен').length<=4,'аварий на Монце 1955 года не больше четырёх ('+L.filter(r=>r.dnf==='авария'||r.dnf==='гонщик ранен').length+')');}
{const ids={},dup=[];DRIVERS.forEach(d=>{if(ids[d.id])dup.push(d.id);ids[d.id]=1;});CK(!dup.length,'у каждого гонщика свой id'+(dup.length?' — повторы: '+dup.join(', '):''));
  const A=DRIVERS.find(d=>d.id==='ascari'),B=DRIVERS.find(d=>d.id==='ascari_a');CK(A&&B&&A.to===1925&&B.from===1940&&/Антонио/.test(A.n)&&/Альберто/.test(B.n),'Антонио и Альберто Аскари — два разных гонщика');
  const yrs=id=>RACES.filter(r=>r.id===id||r.series===id||String(r.key||'').indexOf(id+'-')===0).map(r=>r.y);
  CK(!RACES.some(r=>(r.id==='degp'||r.series==='degp')&&r.y===1933)&&!RACES.some(r=>(r.id==='tt'||r.series==='tt')&&r.y===1952),'Гран-при Германии 1933 года и Турист Трофи 1952 года не было');}
console.log(bad?'ОШИБОК: '+bad:'всё в порядке ('+n+')');if(bad)process.exitCode=1;
`);
