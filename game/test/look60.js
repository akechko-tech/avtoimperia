// 0.60, этап 6, часть 3 — своё оформление новых стран: люди и форма, улицы, цвета завода, музыка. node game/test/look60.js
require('./harness.js')(`
let ok=0,bad=0;const CK=(c,m)=>{if(c)ok++;else{bad++;console.log("FAIL",m);}};
const L=['se','cz','jp'];
// улицы: свой набор, все дома и приметы есть в каталоге
CK(L.every(c=>SCEN_SETS[c]&&SCEN_SETS[c]!==SCEN_SETS.de&&SCEN_SETS[c]!==SCEN_SETS.at&&SCEN_SETS[c]!==SCEN_SETS.cn),'у трёх стран — свой набор декораций, не чужой');
CK(L.every(c=>{const S=SCEN_SETS[c];return S.houses.concat(S.town,[S.church]).every(k=>BLD[k]&&SCENERY[k])&&S.trees.every(k=>SCENERY[k]);}),'дома, церкви и деревья наборов есть в каталоге');
CK(SCEN_SETS.se.houses.includes('house_se')&&SCEN_SETS.jp.town.every(k=>k==='house_jp')&&SCEN_SETS.jp.church==='torii'&&SCEN_SETS.cz.church==='church_at','Швеция — красные дома, Япония — дома-«матия» и тории, Чехия — барочные церкви');
for(const k of ['house_se','house_jp','torii'])for(let v=0;v<3;v++){let M=null,e='';try{M=BLD[k](mulberry32(v+1),v);}catch(x){e=x.message;}CK(M&&M.F.length>10&&M.foot&&M.foot.length===4,k+' '+v+': модель строится '+e);}
CK(['house_se','house_jp','torii'].every(k=>SOLID[k]&&R3SIZE[k]&&CAM_BLOCK[k]),'новые дома — в таблицах препятствий, 3D и камеры');
CK(AMB_FARM.has('house_se')&&AMB_FARM.has('house_jp'),'у новых домов — звуки двора');
// цвета завода и примет
CK(L.every(c=>PLANT_PAL[c]&&PLANT_PAL[c].length===3&&PLANT_PAL[c]!==PLANT_PAL.de&&PLANT_PAL[c]!==PLANT_PAL.at&&PLANT_PAL[c]!==PLANT_PAL.cn),'свои цвета завода у трёх стран');
CK(L.every(c=>LMK_ST[c]&&LMK_ST[c].length===5&&LMK_ST[c]!==LMK_ST.cn&&LMK_ST[c]!==LMK_ST.at),'свои цвета примет');
// люди: кимоно по годам (Гиндза 1925 — 99 % женщин в кимоно)
CK(Math.abs(jpKimono('w',1925)-0.99)<1e-9&&jpKimono('m',1900)>0.6&&jpKimono('m',1955)<0.1&&jpKimono('w',1955)<0.4,'доля кимоно: 1925 — 99 % у женщин; у мужчин падает с 1900 к 1955');
const share=(y)=>{const r=mulberry32(11);let km=0,kw=0,nm=0,nw=0;for(let i=0;i<3000;i++){const o=personLook51(r,y,'crowd','jp');if(o.type==='man'){nm++;if(o.top==='robe')km++;}if(o.type==='woman'){nw++;if(o.kimono)kw++;}}return [km/nm,kw/nw];};
{const a=share(1905),b=share(1925),c=share(1956);console.log('   Япония, доля кимоно (мужчины / женщины): 1905',a.map(x=>x.toFixed(2)).join(' / '),'· 1925',b.map(x=>x.toFixed(2)).join(' / '),'· 1956',c.map(x=>x.toFixed(2)).join(' / '));
  CK(a[0]>0.5&&b[0]>0.3&&b[0]<0.55&&c[0]<0.15&&b[1]>0.95&&c[1]<0.45,'зрители в Японии: кимоно по годам');}
{const r=mulberry32(5);let robe=0,n=0,obi=0,w=0;for(let i=0;i<600;i++){const o=personLook51(r,1910,'crowd','jp');if(o.top==='robe'){robe++;if(o.belt&&o.sash)n++;}if(o.kimono){w++;if(o.obi)obi++;}}CK(robe>0&&n===robe&&w>0&&obi===w,'кимоно мужчин — с поясом, у женщин — с оби');}
{const r=mulberry32(6);let bad2=0;for(let i=0;i<200;i++){const o=personLook51(r,1930,'crowd','jp');if(!['#1c1714','#1a1612','#2a1f18'].includes(o.hair))bad2++;}CK(bad2===0,'в Японии волосы тёмные');}
CK(pplMix('jp',1947).s===0&&pplMix('jp',1938).s>0,'в Японии 1946–1949 годов армии нет — военных в толпе нет');
// форма
{const s0=soldierLook('se',1900),s1=soldierLook('se',1915),s2=soldierLook('se',1930);CK(s0.coat==='#1f2a44'&&s1.coat!==s0.coat&&s1.hat==='campaign'&&s2.hat==='peak'&&s1.stripe,'Швеция: синий m/1886, серый m/1910 с лампасами и шляпой, m/1923 с фуражкой');}
{const j0=soldierLook('jp',1900),j1=soldierLook('jp',1920),j2=soldierLook('jp',1955);CK(j0.hat==='kepi'&&j0.coat==='#1c2238'&&j1.coat==='#8a7a44'&&j1.hat==='peak'&&j2.coat!==j1.coat,'Япония: тёмно-синий с кепи до 1905, потом хаки; после войны — оливковый');}
{const c0=soldierLook('cz',1910),c1=soldierLook('cz',1925);CK(c0.coat===soldierLook('at',1910).coat&&c1.coat!==c0.coat&&c1.legs==='puttee','Чехия: до 1918 — австро-венгерская форма, потом хаки');}
{const def=policeLook('xx',1920);CK(L.every(c=>policeLook(c,1925).coat!==def.coat||policeLook(c,1925).hat!==def.hat)&&policeLook('se',1900).hat==='pickel'&&policeLook('cz',1925).coat==='#6a7262'&&policeLook('jp',1925).sabre,'полиция: шведская каска, зелёно-серое четничество, японская сабля');}
{let e='';try{const r=mulberry32(3);for(const c of L)for(const y of [1900,1925,1950])for(let i=0;i<120;i++){const M=new Mesh();mPerson3(M,personLook51(r,y,i%10===0?'gend':'crowd',c),0);}}catch(x){e=x.message;}CK(!e,'фигуры новых стран строятся без ошибок '+e);}
// музыка
const NEW={own_polka:'cz',own_vals_se:'se',own_march_jp:'jp'};
CK(Object.keys(NEW).every(id=>OWN_MUSIC[id]&&OWN_MUSIC[id].c===NEW[id]&&MUS_C[id]===NEW[id]),'три свои пьесы с пометкой страны');
CK(['polka','vals_se','march_jp'].every(k=>{const T=TUNES[k];const n=T.div*T.beats,bars=T.mel.split('|').map(b=>b.trim().split(/\\s+/));return bars.length===16&&bars.every(b=>b.length===n)&&T.ch.split(' ').length===16&&(!T.trio||T.trio.split('|').every(b=>b.trim().split(/\\s+/).length===n));}),'ноты пьес: 16 тактов, в такте ровно столько долей, сколько в размере');
CK(TUNES.march_jp.mel.split(/[\\s|]+/).filter(t=>/^[A-G]/.test(t)).every(t=>/^(C|D|E|G|A)\\d$/.test(t)),'японский марш — на пентатонике «ёнануки»: без фа и си');
{const s={country:'jp',dealers:{}};const tr=orchTracks().find(t=>t.id==='own_march_jp'),tr2=orchTracks().find(t=>t.id==='own_polka');CK(tr&&tr2&&musWeight(tr,s,'calm')>musWeight(tr2,s,'calm')*3,'дома своя пьеса звучит чаще (вес вчетверо)');}
console.log(bad?'look60: '+ok+' ок, '+bad+' ошибок':'look60: '+ok+' ок, 0 ошибок');
`);
