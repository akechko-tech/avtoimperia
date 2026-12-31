/* 0.88 (88.9): английская сборка — тот же русский код, но каждая фраза с подстановками помнит, из чего собрана.
   `Продано ${n} машин`  →  T$`Продано ${n} машин`;   'Продано '+n+' машин'  →  T$`Продано ${n} машин`;   L.join(' · ')  →  J$(L,' · ');
   txt+='…'+x  →  txt=T$`${txt}…${x}`;   n.slice(0,20)  →  S$(n,0,20).  Значение выражений не меняется ни на символ — меняется только то, что engine.js узнаёт происхождение строки. */
const L=require('./lib.js'),{C,CYR}=L;
const rawEsc=s=>s.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${').replace(/\r/g,'\\r').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const isId=c=>/[\w$а-яё]/i.test(c||'');
function code(src,f){if(!CYR.test(src))return {code:src,blk:{}};
  const ast=L.parse(src),S=L.sites(src,ast),ed=[],blk={};let n=0;
  const put=(a,b,t,end)=>ed.push([a,b,t,n++,end?0:1]);   // end — закрывающая правка: стоит раньше открывающих, вложенные — первыми
  const glueOk=s=>{const t=s.strs.join('\u0001');if(CYR.test(t))return !L.GLSL.test(t);if(L.GLSL.test(t)||t.length>4000)return false;if(!s.holes.length)return false;
    // «клей» без русского: нужен, если рядом с подстановкой в тексте (не в теге) есть ещё что-то
    return C.units(L.statOf(s)).some(u=>/\{\d+\}/.test(u.k)&&!/^\{\d+\}$/.test(u.k)&&!/=\s*\{|[#|_$\\\/]\{|[MLCQHVZ]\{\d/.test(u.k));};
  const spliced=new Map();
  for(const s of S){const N=s.node;
    if(s.kind==='T'){if(!s.holes.length||!glueOk(s))continue;put(N.start,N.start,(isId(src[N.start-1])?' ':'')+'T$');}
    else if(s.kind==='C'){if(!s.holes.length||!glueOk(s))continue;const el=s.el;
      let open=(isId(src[N.start-1])?' ':'')+'T$`',prev=N.start;
      el.forEach(e=>{const a=e.node?e.node.start:e.start,b=e.node?e.node.end:e.end;
        if(e.str!=null){put(prev,b,open+rawEsc(e.str));open='';}
        else if(e.tpl){put(prev,a+1,open);open='';put(b-1,b,'');}
        else{put(prev,a,open+'${');open='}';}
        prev=b;});
      put(prev,N.end,open+'`',1);}
    else if(s.kind==='A'){const l=N.left;const simple=x=>x.type==='Identifier'||(x.type==='MemberExpression'&&simple(x.object)&&(!x.computed||x.property.type==='Literal'||x.property.type==='Identifier'))||x.type==='ThisExpression';
      if(!simple(l)||!CYR.test(src.slice(N.right.start,N.right.end)))continue;const t=src.slice(l.start,l.end);
      put(l.end,N.right.start,'=T$`${'+t+'}${');put(N.right.end,N.end,'}`',1);}
    else if(s.kind==='J'){const c=N.callee;put(N.start,N.start,(isId(src[N.start-1])?' ':'')+'J$(');put(c.object.end,N.arguments[0].start,(()=>{let q=src.slice(c.object.end,c.property.start),d=(q.match(/\)/g)||[]).length;return ')'.repeat(d)+',';})());}
    else if(s.kind==='S'){const c=N.callee,o=c.object;put(N.start,N.start,(isId(src[N.start-1])?' ':'')+'S$(');put(o.end,N.arguments[0].start,')'.repeat((src.slice(o.end,c.property.start).match(/\)/g)||[]).length)+',');}
    if(s.kind==='T'||s.kind==='C'){const st=L.statOf(s);if(CYR.test(st)){const B=L.blockHoles(s,src);if(B.length)blk[st]=B;}}}
  // правки — по месту; вложенные не пересекаются
  ed.sort((x,y)=>x[0]-y[0]||x[4]-y[4]||(x[4]?x[3]-y[3]:y[3]-x[3]));
  let out='',p=0;for(const [a,b,t] of ed){if(a<p)throw new Error(f+': правки пересеклись у '+a+': '+src.slice(Math.max(0,a-40),a+60));out+=src.slice(p,a)+t;p=b;}
  out+=src.slice(p);
  return {code:out,blk};}
module.exports={code};
if(require.main===module){const f=process.argv[2];const r=code(L.read(f),f);L.parse(r.code);process.stdout.write(r.code);}
