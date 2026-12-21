// 0.82 · экономика, 82.12 — кузов спортивной машины и подбор: купе с середины 1950-х, без кузовов прошлого века и микролитражных у «Среднего» и «Люкса».
//   node game/test/sport82.js
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;START1895=false;BOTS_OFF=true;
  const go=(c,y)=>{newGame('custom',c,'','normal','Т',{y0:y});return G;};let s=go('it',1950);
  CK(!sportBody82('b71')&&sportBody82('b35')&&!sportBody82('b32'),'1950: спортивная — только открытая');
  s=go('it',1970);CK(sportBody82('b73')&&sportBody82('b71')&&sportBody82('b35')&&!sportBody82('b70')&&!sportBody82('b77'),'1970: и купе — «пони-кар», клиновидное; седан и вездеход — нет');
  {const a=autoDesign('sport',s,null,{cap:1}),b=byId(BODIES,a.b);CK(b.y>=1948&&a.t==='t3','подбор спортивной 1970 года: «'+b.name+'», '+b.y);}
  {let html='';const os=openSheet;openSheet=h=>{html=h;};openDesigner('sport');CK(sportBody82(draft.b)&&draft.t==='t3','новая спортивная 1970 года — кузов '+byId(BODIES,draft.b).name);ACT.pick({k:'b',v:'b73'});CK(draft.t==='t3'&&draft.b==='b73','клиновидное купе — в спортивном классе');ACT.pick({k:'b',v:'b70'});CK(draft.t==='t2'&&/родстер или купе/.test(html),'седан — уже не спортивная, с причиной');openSheet=os;}
  s=go('us',1985);for(const k of ['middle','lux','sport']){const b=byId(BODIES,autoDesign(k,s,null,{cap:1}).b);CK((b.y||0)>=1950&&!b.mini&&b.id!=='b75','США 1985, подбор «'+KIND_NAME[k]+'»: «'+b.name+'», '+b.y);}
  for(const y of [1958,1964,1978]){s=go('it',y);const b=byId(BODIES,autoDesign('exo',s).b);CK(sportBody82(b.id)&&!b.mini&&b.y>=1930,y+', подбор суперкара — «'+b.name+'» (была микролитражка)');}
  s=go('us',1950);for(const k of ['people','middle','lux']){const b=byId(BODIES,autoDesign(k,s).b);CK(b.y>=1930,'США 1950, «'+KIND_NAME[k]+'»: «'+b.name+'», '+b.y+' (был «коуч» 1922 года)');}
  s=go('us',1925);{const b=byId(BODIES,autoDesign('sport',s,null,{cap:1}).b);CK(!b.closed,'1925: подбор спортивной — как был, открытая: «'+b.name+'»');}
  console.log((bad?'ЕСТЬ ПРОВАЛЫ':'ВСЁ В ПОРЯДКЕ')+': ok '+ok+', провалов '+bad);if(bad)process.exitCode=1;
}`);
