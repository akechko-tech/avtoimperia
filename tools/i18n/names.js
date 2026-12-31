#!/usr/bin/env node
/* 0.88 (88.9): имена собственные из данных самой игры → game/i18n/names.json {русское: исходное написание}.
   Пары берутся там, где в данных рядом стоят русское имя и латинское (поля wiki, img, i; NAMES82; LIC81_LAT, DRIVER_WIKI; главы марок HEADS81),
   и принимаются, только если звучат одинаково (скелет согласных). Обратной транслитерации нет: чего в данных нет — переводит человек. */
const L=require('./lib.js'),{CYR,isStr,fs,path,I18}=L;
const LATIN=s=>/[A-Za-z]{2}/.test(s)&&!CYR.test(s);
const clean=s=>String(s).replace(/\s*\([^)]*\)\s*/g,' ').replace(/_/g,' ').replace(/\.(jpg|jpeg|png|svg|webp)$/i,'').replace(/\s+/g,' ').trim();
/* скелет: гласные прочь, согласные — классами */
const RU={б:'P',п:'P',в:'F',ф:'F',у:'',д:'T',т:'T',к:'K',г:'K',х:'K',с:'S',з:'S',ш:'S',щ:'S',ч:'S',ж:'S',ц:'S',л:'L',р:'R',м:'M',н:'N'};
const skR=s=>[...s.toLowerCase()].map(c=>RU[c]||'').join('').replace(/(.)\1+/g,'$1');
const skL=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'s').replace(/ø/g,'o').replace(/ł/g,'v').replace(/sch|sh|tch|ch|cz|cs|sz|zs|dž|č|š|ž/g,'S').replace(/ph/g,'F').replace(/x/g,'KS').replace(/th/g,'T').replace(/gn/g,'N').replace(/ck|q|k|g|h(?=[aeiouy])/g,'K').replace(/c(?=[eiy])/g,'S').replace(/c/g,'K').replace(/[sz]/g,'S').replace(/[bp]/g,'P').replace(/[vfw]/g,'F').replace(/[dt]/g,'T').replace(/l/g,'L').replace(/r/g,'R').replace(/m/g,'M').replace(/n/g,'N').replace(/j(?=[aeou])/g,'S').replace(/[^A-Z]/g,'').replace(/(.)\1+/g,'$1');
function lcs(a,b){const D=new Array(b.length+1).fill(0);for(let i=1;i<=a.length;i++){let p=0;for(let j=1;j<=b.length;j++){const t=D[j];D[j]=a[i-1]===b[j-1]?p+1:Math.max(D[j],D[j-1]);p=t;}}return D[b.length];}
/* фамилия (последнее слово) должна звучать так же, имя целиком — похоже */
function like(ru,en){const a=skR(ru),b=skL(en);if(!a||!b)return 0;const r=2*lcs(a,b)/(a.length+b.length);const wr=ru.split(/[\s-]+/),we=en.split(/[\s-]+/);const la=skR(wr[wr.length-1]),lb=skL(we[we.length-1]);const l=la&&lb?2*lcs(la,lb)/(la.length+lb.length):la===lb?1:0.5;return Math.min(r,l+0.15)*(Math.abs(wr.length-we.length)>1?0.8:1);}
const PERS=/^[А-ЯЁ][А-Яа-яё'’.-]*(?: (?:де|да|ди|фон|ван|дер|ден|ла|ле|дю|дос|цу|[А-ЯЁ][А-Яа-яё'’.-]*))+$/;
const out=new Map();   // русское → {en, w, src}
function add(ru,en,w,src,sure){ru=String(ru||'').replace(/^«([^»]*)»$/,'$1').trim();en=clean(en);if(!ru||!en||!CYR.test(ru)||!LATIN(en)||ru.length>60||en.length>60)return;if(/[;!?(]/.test(ru)||/[;!?(«»"]|\s-/.test(en))return;const q=like(ru,en);if(sure&&(q<0.35||/Кубок|гонк/i.test(ru)))return;
  if(!sure){const we=en.split(' '),wr=ru.split(' ');if(!PERS.test(ru)||!we.every(x=>/^(?:\p{Lu}|d['’]|(?:de|da|di|von|van|der|den|la|le|du|el|y|of|dos|zu)$)/u.test(x))||/\d/.test(en)||wr.length!==we.length||wr.length<2||q<0.72)return;}
  const o=out.get(ru);if(!o||w>o.w||(w===o.w&&en.length>o.en.length&&en.normalize('NFD').length>o.en.normalize('NFD').length))out.set(ru,{en,w,src,q:Math.round(q*100)/100});}
function lits(n,o){if(!n)return;o=o||{};return n;}
const wiki={},lat={},drv={};
for(const f of L.files()){const src=L.read(f);if(!CYR.test(src)&&!/WIKI/.test(src))continue;const ast=L.parse(src);
  L.walk(ast,(n,p)=>{
    if(n.type==='VariableDeclarator'&&n.init&&n.init.type==='ObjectExpression'&&n.id.type==='Identifier'){const nm=n.id.name;const each=fn=>n.init.properties.forEach(q=>{if(q.type==='Property'&&isStr(q.value))fn(q.key.name||q.key.value,q.value.value);});
      if(nm==='DRIVER_WIKI')each((k,v)=>{wiki[k]=v;});if(nm==='LIC81_LAT')each((k,v)=>{lat[k]=v;});if(nm==='NAMES82')each((k,v)=>add(v,k.replace(/^["']|["']$/g,''),1,'NAMES82',1));}
    if(n.type==='ObjectExpression'){const o={};n.properties.forEach(q=>{if(q.type==='Property'&&isStr(q.value))o[q.key.name||q.key.value]=q.value.value;});
      if(o.id&&(o.n||o.name)&&CYR.test(o.n||o.name))drv[o.id]=o.n||o.name;
      for(const b of ['wiki','img','i','byWiki','en','lat'])if(o[b]&&LATIN(o[b]))for(const a of ['name','n','cap','who','co','by','t','title','mq','city'])if(o[a]&&CYR.test(o[a])&&o[a].length<50&&!/[,:.]\s/.test(o[a]))add(o[a],o[b],b==='wiki'?3:2,f+':'+a+'/'+b);}
    if(n.type==='ArrayExpression'){for(let i=0;i+1<n.elements.length;i++){const a=n.elements[i],b=n.elements[i+1];if(a&&b&&isStr(a)&&isStr(b)){if(CYR.test(a.value)&&LATIN(b.value))add(a.value,b.value,2,f);else if(LATIN(a.value)&&CYR.test(b.value))add(b.value,a.value,2,f);}}}});}
for(const k in drv){if(wiki[k])add(drv[k],wiki[k],5,'DRIVER_WIKI',1);if(lat[k])add(drv[k],lat[k],4,'LIC81_LAT',1);}
const R={};for(const k of [...out.keys()].sort((a,b)=>a<b?-1:1))R[k]=out.get(k).en;
if(require.main===module){fs.writeFileSync(path.join(I18,'names.json'),'{\n'+Object.keys(R).map(k=>JSON.stringify(k)+':'+JSON.stringify(R[k])).join(',\n')+'\n}\n');// общий глоссарий для переводчика: свои строки (glossary_manual.tsv) + люди из данных
  const M=fs.readFileSync(path.join(I18,'glossary_manual.tsv'),'utf8').trimEnd(),hv=new Set(M.split('\n').map(l=>l.split('\t')[0]));
  fs.writeFileSync(path.join(I18,'glossary.tsv'),'# русское\tанглийское\tвид\tпояснение   (собирается: node tools/i18n/names.js; править glossary_manual.tsv)\n'+M+'\n# раздел: люди — исходное написание из данных игры\n'+Object.keys(R).filter(k=>!hv.has(k)).map(k=>k+'\t'+R[k]+'\tчеловек\t').join('\n')+'\n');
  console.log('имён',Object.keys(R).length);if(process.argv.includes('-v'))for(const [k,o] of out)console.log([k,o.en,o.q,o.src].join('\t'));}
module.exports={out,R};
