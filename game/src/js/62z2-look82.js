/* 0.82: взгляд на общую сборку перед пробой №1 (сохранения автора 1966 и 1980 годов)
   • ярлык гонки — два слова, причина — строкой ниже (четыре строки капслоком в овале не читались);
   • о пилоте — только то, что уже было: в июле 1980 года нет «24 часов Ле-Мана» 1981-го и «трёхкратного чемпиона» Лауды. */
const PILL82=[[/^Этап серии|^Серия/,'Нет записи'],[/^Без гоночного отдела/,'Нужен отдел']];
{const f0=raceItem;raceItem=function(rc,s){const h=f0.apply(this,arguments);try{const st=raceStatus(rc,s);if(!st||st[2]||String(st[0]).length<27)return h;const p=PILL82.find(x=>x[0].test(st[0]));
    return h.replace(/<span class="pill ([^"]*)">[^<]*<\/span><\/div>/,(m,c)=>`<span class="pill ${c}">${p?p[1]:'Закрыто'}</span></div><p class="small muted" style="margin-top:4px">${esc(st[0])}</p>`);}catch(e){errQuiet(e);return h;}};}
// примечание о пилоте на этот год: части с годом из будущего — вон; «N-кратный», «шесть побед» без года — к концу карьеры
function drvNote82(d,y){const t=d&&d.note||'';if(!t)return '';const L=t.split(/;\s*/).filter(x=>{const Y=(x.match(/\b(18|19|20)\d\d\b/g)||[]).map(Number);if(Y.length)return Math.min(...Y)<=y&&(Math.max(...Y)<=y||!/^гонялся:/.test(x));return !/кратн|побед|титул|чемпион|после пожара/i.test(x)||y>=(d.to||y)-1;});const r=L.join('; ');return r?r.charAt(0).toUpperCase()+r.slice(1):'';}
// старые партии: имена пилотов в титулах и журнале гонок латиницей и иероглифами — как в игре сейчас (98z-names82.js оставляет прежнее имя в d.lat82)
let OLDN82=null;
function oldName82(n){if(!n||!/[A-Za-z]{2}|[\u3040-\u30ff\u4e00-\u9fff]/.test(n))return n;if(JP82[n])return JP82[n];
  if(!OLDN82){OLDN82=new Map();DRIVERS.forEach(d=>{if(d.lat82&&!d.junk82)OLDN82.set(d.lat82,d.n);});}return OLDN82.get(n)||ruName82(n)||n;}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{if(s&&s.ru82!==1){s.ru82=1;(s.raceLog||[]).forEach(x=>{if(x&&x.drv)x.drv=oldName82(x.drv);});
    (s.titles||[]).forEach(t=>{const m=/^(Гонщик года \d{4}: )(.+)$/.exec(t&&t.name||'');if(m)t.name=m[1]+oldName82(m[2]);});
    if(s.kings&&s.kings.lines)s.kings.lines=s.kings.lines.map(x=>String(x).replace(/^(Гонщик года — )([^(]+?)( \()/,(q,a,b,c)=>a+oldName82(b)+c));}}catch(e){errQuiet(e);}return s;};}
/* Этапы серий: ключ гонки — номер строки в таблице серий, а после первой пробы 0.81 таблицу пересобрали — в «Ламборгини» 1980 года 26 побед сезона
   стояли под чужими номерами: «Король гонок» показывал одну победу из 27, зачёт серии — ноль. Номер — по серии, году и названию этапа. */
function s81Fix82(s){const M={};let n=0;(s.raceLog||[]).forEach(x=>{const m=/^s81_([a-z0-9_]+?)_(\d+)-(\d+)$/.exec(x&&x.key||'');if(!m||x.y<s.y-1)return;const ok=i=>SER81_R[i]&&SER81_R[i][0]===m[1]&&SER81_R[i][1]===x.y&&ser81Race0(SER81_R[i],i).name===x.name;if(ok(+m[2]))return;
    const i=(SER81_BY[m[1]+'|'+x.y]||[]).find(ok);if(i>=0&&i!==undefined){M[x.key]=ser81Key(SER81_R[i],i);n++;}});if(!n)return 0;
  ['cres','raceDone'].forEach(q=>{const o=s[q];if(!o)return;const V={};Object.keys(M).forEach(k=>{if(o[k]!==undefined){V[M[k]]=o[k];delete o[k];}});Object.assign(o,V);});
  (s.raceLog||[]).forEach(x=>{if(x&&M[x.key])x.key=M[x.key];});(s.trophies||[]).forEach(t=>{if(t&&M[t.rk])t.rk=M[t.rk];});return n;}
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{if(s)s81Fix82(s);}catch(e){errQuiet(e);}return s;};}
// имена пилотов прежних версий — и в итогах гонок, кубках и таблице «Гонщик года» (раньше поправлены титулы и журнал)
{const m0=migrate;migrate=function(){const s=m0.apply(this,arguments);try{if(s&&s.ru82!==2){s.ru82=2;for(const k in s.cres||{}){const x=s.cres[k];if(x&&x.d)x.d=oldName82(x.d);}
    for(const y in s.dch||{}){const R=s.dch[y]&&s.dch[y].rows;for(const k in R||{})if(R[k]&&R[k].n)R[k].n=oldName82(R[k].n);}
    oldName82('Xx');const fix=(o,Q)=>{if(o)Q.forEach(q=>{if(typeof o[q]==='string'&&/[A-Za-z]{3}/.test(o[q]))o[q]=o[q].replace(/[A-ZÉ][\w.'’À-ɏ-]+(?: [A-ZÉ][\w.'’À-ɏ-]+){1,3}/g,m=>OLDN82.get(m)||m);});};
    (s.trophies||[]).forEach(t=>fix(t,['sub','story','pt','drv']));(s.papers||[]).forEach(t=>fix(t,['title','deck','text','caption']));(s.log||[]).forEach(t=>fix(t,['text']));}}catch(e){errQuiet(e);}return s;};}
