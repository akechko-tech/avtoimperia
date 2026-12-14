// 0.81 · экономика, П-2 5.14 — поздние марки героями: Honda-авто 1963, Mazda 1931, Subaru 1958, Kia 1962, Maruti 1983 (research/0.81/econ/heroes81.jsonl).
// Герои выключены флагом HERO81_ON до клипа и голоса (сессия сценариев и медиа); проверка включает флаг сама.
//   node game/test/heroes81.js
global.HERO81_ON=true;
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};console.error=function(){};ERRLOG.mute=1;
  const seed=k=>{let a=k;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647;};};START1895=false;
  const H={honda63:[1963,7,'van'],mazda:[1931,9,'tri'],subaru:[1958,4,null],kia:[1962,0,'tri'],maruti:[1983,11,null]};
  for(const k in H){const P=PIONEERS[k],S=HERO_START[k];CK(P&&P.name&&P.bio&&P.plus.length>=2&&P.minus.length>=1&&S&&S.lead&&HERO_PASS80[k]&&HERO_PASS80[k].path,k+': имя, справка, сильные и слабые, старт, путь');
    seed(162);newGame(k,P.c,'','normal','');const s=G,md=s.models[0];CK(s.y===H[k][0]&&s.m===H[k][1],k+': старт '+s.y+'/'+s.m);
    if(H[k][2])CK(bodyKind(byId(BODIES,md.b))===H[k][2],k+': первая машина — '+H[k][2]+' ('+md.name+')');
    CK(byId(ENGINES,md.e).y<=s.y,k+': мотор не из будущего');
    let err='';for(let i=0;i<12;i++){try{s.pending=[];step();}catch(e){err=e.message;break;}}CK(!err&&!s.over,k+': год без решений — без ошибок и разорения '+err);
    CK(!compsOf(P.c,s).some(c=>c.n===HERO_BRAND[k][1]),k+': своей марки нет среди соперников');CK(heroAdv81({pioneer:k}).length>=2,k+': преимущества — строками');}
  CK(HERO_START.subaru&&PIONEERS.subaru.b.seg.mini>1&&HERO_START.maruti.kit===1,'Subaru — малолитражки, Maruti — сборка из комплектов');
  console.log((bad?'ПРОВАЛОВ '+bad:'ok')+' · heroes81 '+ok+'/'+(ok+bad));if(bad)process.exitCode=1;
}`);
