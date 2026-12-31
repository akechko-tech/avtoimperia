/* 0.88 (88.9): разбор исходников игры для перевода. Парсер — acorn (tools/i18n/vendor, MIT), в игру не входит. */
const fs=require('fs'),path=require('path');
const acorn=require('./vendor/acorn.js'),C=require('../../game/i18n/rt/core.js');
const ROOT=path.join(__dirname,'../..'),SRC=process.env.SRC||path.join(ROOT,'game/src/js'),I18=path.join(ROOT,'game/i18n');
const CYR=C.CYR;
const files=()=>fs.readdirSync(SRC).filter(f=>f.endsWith('.js')).sort();
const read=f=>fs.readFileSync(path.join(SRC,f),'utf8');
const parse=(src,o)=>acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true,...o});
const isStr=n=>n.type==='Literal'&&typeof n.value==='string';
const GLSL=/gl_(Position|FragColor|FragCoord|InstanceID)|precision (high|medium|low)p|\buniform \w+ \w+|#version|\bvoid main\b/;
const tplText=n=>n.quasis.map(q=>q.value.raw).join(' ');
/* выражение заведомо строковое */
function strish(n){if(!n)return false;if(isStr(n)||n.type==='TemplateLiteral')return true;if(n.type==='BinaryExpression'&&n.operator==='+')return strish(n.left)||strish(n.right);
  if(n.type==='ConditionalExpression')return strish(n.consequent)&&strish(n.alternate);if(n.type==='ParenthesizedExpression')return strish(n.expression);return false;}
function walk(n,fn,p,pk,anc){if(!n||typeof n.type!=='string')return;anc=anc||[];if(fn(n,p,pk,anc)===false)return;const a=anc.concat(n);
  for(const k in n){if(k==='type'||k==='start'||k==='end'||k==='loc')continue;const v=n[k];if(Array.isArray(v)){for(const x of v)if(x&&x.type)walk(x,fn,n,k,a);}else if(v&&typeof v.type==='string')walk(v,fn,n,k,a);}}
/* операнды цепочки a+b+c (левоассоциативной) */
function chain(n){const L=[];let x=n;while(x.type==='BinaryExpression'&&x.operator==='+'){L.unshift(x.right);x=x.left;}L.unshift(x);return L;}
/* конец области операнда до «+» (пропуская пробелы, скобки, комментарии) */
function plusPos(src,p){for(;;){const c=src[p];if(c==='+')return p;if(src.startsWith('/*',p)){p=src.indexOf('*/',p)+2;continue;}if(src.startsWith('//',p)){p=src.indexOf('\n',p)+1;continue;}if(p>=src.length)return -1;p++;}}
/* все «места» файла: шаблоны и склейки (site: strs, holes) */
function sites(src,ast){const out=[],inner=new Set();
  walk(ast,(n,p,pk,anc)=>{
    if(n.type==='BinaryExpression'&&n.operator==='+'&&!(p&&p.type==='BinaryExpression'&&p.operator==='+'&&pk==='left')&&!inner.has(n)){
      const L=chain(n);let k=L.findIndex(strish);if(k<0)return;
      const el=[];if(k>=2){const e=plusPos(src,L[k-1].end);el.push({hole:1,start:n.start,end:e,nodes:L.slice(0,k)});}else if(k===1)el.push({hole:1,node:L[0]});
      for(let i=k;i<L.length;i++){const x=L[i];if(isStr(x)){inner.add(x);el.push({str:x.value,node:x});}else if(x.type==='TemplateLiteral'){inner.add(x);el.push({tpl:x,node:x});}else el.push({hole:1,node:x});}
      const strs=[''],holes=[];el.forEach(e=>{if(e.str!=null)strs[strs.length-1]+=e.str;else if(e.tpl){e.tpl.quasis.forEach((q,i)=>{strs[strs.length-1]+=q.value.cooked;if(i<e.tpl.expressions.length){holes.push(e.tpl.expressions[i]);strs.push('');}});}else{holes.push(e.node||{type:'Raw',start:e.start,end:e.end,nodes:e.nodes});strs.push('');}});
      out.push({kind:'C',node:n,el,strs,holes,p,pk,anc});return;}
    if(n.type==='TemplateLiteral'&&!inner.has(n)&&!(p&&p.type==='TaggedTemplateExpression')){
      out.push({kind:'T',node:n,strs:n.quasis.map(q=>q.value.cooked),holes:n.expressions,p,pk,anc});return;}
    if(isStr(n)&&CYR.test(n.value)&&!inner.has(n))out.push({kind:'L',node:n,strs:[n.value],holes:[],p,pk,anc});
    if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&!n.callee.computed&&!n.optional&&!n.callee.optional&&/^(slice|substring|substr)$/.test(n.callee.property.name)&&n.arguments.length===2&&n.arguments[0].type==='Literal'&&n.arguments[0].value===0&&n.callee.object.type!=='Super')out.push({kind:'S',node:n});
    if(n.type==='AssignmentExpression'&&n.operator==='+='&&strish(n.right))out.push({kind:'A',node:n});
    if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&!n.callee.computed&&!n.optional&&!n.callee.optional&&n.callee.property.name==='join'&&n.arguments.length===1&&n.callee.object.type!=='Super'&&isStr(n.arguments[0])&&/[ ·,;—]/.test(n.arguments[0].value))out.push({kind:'J',node:n});
  });return out;}
/* статичный текст места: подстановки — {1}, {2}… */
const statOf=s=>s.strs.map((q,i)=>q+(i<s.holes.length?'{'+(i+1)+'}':'')).join('');
/* подстановка приносит блочный HTML? — видно по её исходнику (кроме заведомо коротких фраз) */
function blockHoles(s,src){const out=[];s.holes.forEach((h,i)=>{let b=false;const see=n=>walk(n,x=>{if(b)return false;const t=isStr(x)?x.value:x.type==='TemplateLiteral'?tplText(x):null;if(t!=null&&C.HASBLK.test(t)){b=true;return false;}});(h.nodes||[h]).forEach(see);if(!b){ // кусок, который сам начинается с тега и стоит вплотную к чужому тегу, — отдельная фраза, а не продолжение этой
      const L0=s.strs[i],R0=s.strs[i+1],edge=/>\s*$/.test(L0)||/^\s*</.test(R0);if(edge){let tg=false;(h.nodes||[h]).forEach(n=>walk(n,x=>{const t=isStr(x)?x.value:x.type==='TemplateLiteral'?x.quasis[0].value.cooked:null;if(t!=null&&/^\s*<[a-z]/i.test(t))tg=true;}));b=tg;}}
    if(b)out.push(i+1);});return out;}
module.exports={fs,path,acorn,C,ROOT,SRC,I18,CYR,files,read,parse,isStr,GLSL,tplText,strish,walk,chain,plusPos,sites,statOf,blockHoles};
