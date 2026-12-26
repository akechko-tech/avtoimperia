// 0.83 · 3D (83.21): у каждого кузова в любом году — подробная модель; прежний строитель не вызывается ни разу. node game/test/gap83.js
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;if(bad<25)console.log('FAIL',m);}};
newGame('ford','us','T','normal');G.pending=[];let n=0,built=0;
BODIES.forEach(b=>{const mt=/^mb/.test(b.id),md=mt?{id:1,t:'t1',e:'me3',c:'mf3',g:'mt2',k:'k1',w:'mw2',b:b.id,kind:'moto'}:{id:1,t:'t1',e:'e10',g:'g3',c:'c5',k:'k2',b:b.id,w:'w3'};
  for(let y=Math.max(1895,Math.floor(b.y)-10);y<=2000;y++)for(const prep of mt||b.truck?[0]:[0,2]){let S=null;try{S=modelSpec(md,prep,y,{});}catch(e){CK(false,b.id+' '+y+' '+e.message);continue;}n++;
    const k=body81Kind(S);CK(k&&B81_KINDS[k],b.id+' '+S.style+' '+y+': нет подробной модели');
    if(y%25===5||y===2000){let M=null;try{M=carModel(Object.assign({},S,{lod:'lo',crew:1}));}catch(e){CK(false,b.id+' '+y+' '+e.message);}built++;CK(M&&M.F.length>40&&M.len&&M.len[1]>M.len[0],b.id+' '+S.style+' '+y+': строится на простом уровне');}}});
CK(n>5000,'проверено пар «кузов — год»: '+n);
// ближайший год: раньше срока — самая ранняя, позже — самая поздняя
{const S={style:'tourer',b:'b36',y:1935,key:'q'};CK(body81Kind(S)==='near83','армейский вездеход 1935 года — по ближайшему году');const a=carModel(Object.assign({},S,{lod:'hi'})),b=carModel({style:'tourer',b:'b36',y:1940,key:'q',lod:'hi'});CK(Math.abs(a.F.length-b.F.length)<20,'та же модель, что в 1940 году: '+a.F.length+' и '+b.F.length);}
// внедорожник: эпохи, уровни отделки и привод меняют машину
const F=o=>{const M=carModel(Object.assign({style:'sedan',b:'b77',key:'s',color:'#7a3b2a',lod:'hi',crew:0},o));let top=0;M.F.forEach(f=>f.p.forEach(p=>{if(p[1]>top)top=p[1];}));return {n:M.F.length,top,len:M.len[1]-M.len[0],w:M.wheels.length,c:new Set(M.F.map(f=>f.c||f.col)).size};};
[1955,1965,1975,1985,1995].forEach(y=>[0,1,2].forEach(tl=>{const f=F({y,tl,awd:1});CK(f.n>12000&&f.n<26000,'внедорожник '+y+' ур. '+tl+': '+f.n+' граней');CK(f.top>1.7&&f.top<1.95,'высота '+f.top.toFixed(2));CK(f.len>4.2&&f.len<5.1,'длина '+f.len.toFixed(2));CK(f.w===4,'четыре колеса');}));
CK(F({y:1965,tl:1,awd:1}).top-F({y:1965,tl:1,awd:0}).top>0.05,'без полного привода посадка ниже');
CK(F({y:1968,tl:0,awd:1}).n!==F({y:1968,tl:2,awd:1}).n,'уровни отделки видны');
{const md={id:1,t:'t2',e:'e10',g:'g3',c:'c21',k:'k2',b:'b77',w:'w3'},S=modelSpec(md,0,1980,{});CK(S.tl===2&&S.awd===1&&/\\|s21$/.test(S.key),'уровень и привод — в облике модели: '+S.key);}
CK(body81Kind({style:'sedan',b:'b41',y:1966})==='wagon83','универсал 1966 года');
console.log(bad?'ИТОГ: провалов '+bad+' из '+(ok+bad):'ИТОГ: все '+ok+' проверок пройдены (построено '+built+')');if(bad)process.exitCode=1;
`);
