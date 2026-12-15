/* ================= 0.81, пункт 4.11: МЕХАНИКИ И ПИЛОТ В БОКСАХ — ОДЕЖДА ПО МОДЕ ГОДА =================
   Отзыв автора: «механики 1962 и 1998 одинаковые белые». Было: до 1950-го — светлый комбинезон, 1950–1969 — белый, 1970–1993 — осветлённый цвет команды,
   с 1994-го — шлемы. Стало (kit81 и crew81Mesh переписаны здесь; прежние остаются в 49i2-pitcrew81.js):
     1920-е  светлый хаки-комбинезон и кепка                  1930-е  синий рабочий комбинезон и кепка       1940-е  комбинезон цвета хаки, без головного убора
     1950-е  белый или серый комбинезон                       1960-е  комбинезон цвета команды (белая команда — синий)
     1970-е  цвета команды, наушники, полосы на груди и рукавах   1980-е  яркий комбинезон, гарнитура с микрофоном, перчатки
     1990–93 огнеупорный комбинезон, гарнитура, кепка         с 1994-го — огнеупорный комбинезон, перчатки и закрытый шлем с визором (заправка — как у пилота)
   Пилот в боксах: кожаный шлем (до 1950), «пудинг» (1950-е), открытый шлем (1960-е), закрытый шлем с визором (с 1970-х). Цвет команды — как раньше (COUNTRIES[c].race);
   белая команда (Германия) получает свой акцентный цвет по году, чтобы механики не были одинаково белыми. */
function pf81Team(y,col){const sum=hex2rgb(col||'#3a4a6a').reduce((a,b)=>a+b,0);return sum>620?['#c8102e','#2a3a8a','#2a7a4a','#e87a2a','#6a3a8a'][Math.abs(y)%5]:col||'#3a4a6a';}
function pf81Acc(y,team){const sum=hex2rgb(team).reduce((a,b)=>a+b,0);return sum<260||y%3===0?(y%2?'#e8c820':'#f1ece0'):y%3===1?'#f1ece0':'#1c1c22';}
{const k0=kit81;kit81=function(y,col,role){const K=k0(y,col,role);if(y<1906)return K;const team=pf81Team(y,col),acc=pf81Acc(y,team),skin=K.skin||'#d2a37e';
  if(role==='drv'){return Object.assign({},K,y<1930?{top:'#e8e4d8',leg:'#d8d4c8',hat:'leather',hatC:'#5a3f28',acc:'',hs:0,gl:'#5b3e28'}:y<1950?{top:'#f1ece0',leg:'#d8d4c8',hat:'leather',hatC:'#4a3524',acc:'',hs:0,gl:'#5b3e28'}
    :y<1960?{top:'#e8e4d8',leg:'#d8d4c8',hat:'pud',hatC:y%2?'#e8e6de':'#2a3a8a',acc:'',hs:0,gl:'#d8d4c8'}:y<1970?{top:team,leg:team,hat:'open',hatC:'#e8e6de',acc:acc,hs:0,gl:'#d8d4c8'}
    :{top:team,leg:team,hat:'helmet',hatC:y%2?'#e8e6de':acc,acc:acc,hs:0,gl:'#1c1c22'});}
  if(y<1920)return Object.assign({},K,{top:'#3f5a8a',leg:'#37507c',hat:'cap',hatC:'#2f3a52',acc:'',hs:0,gl:0});   // «синяя роба» и кепка
  if(y<1930)return Object.assign({},K,{top:'#b8b090',leg:'#b0a888',hat:'cap',hatC:'#4a5a6a',acc:'',hs:0,gl:0});
  if(y<1940)return Object.assign({},K,{top:'#5a6a7a',leg:'#4f5e6e',hat:'cap',hatC:'#3a3026',acc:'',hs:0,gl:0});
  if(y<1950)return Object.assign({},K,{top:'#8a8a6a',leg:'#7a7a5c',hat:'',hatC:'',acc:'',hs:0,gl:0});
  if(y<1960)return Object.assign({},K,{top:y%2?'#e8e4d8':'#a8a8a4',leg:y%2?'#e0dccf':'#9a9a96',hat:y%3===0?'cap':'',hatC:'#e8e4d8',acc:'',hs:0,gl:0});
  if(y<1970)return Object.assign({},K,{top:team,leg:shade(team,-0.08),hat:'',hatC:'',acc:'',hs:0,gl:0});
  if(y<1980)return Object.assign({},K,{top:team,leg:shade(team,-0.1),hat:'',hatC:'',acc:acc,hs:1,gl:0});
  if(y<1990)return Object.assign({},K,{top:shade(team,0.12),leg:shade(team,-0.05),hat:y%2?'':'cap',hatC:acc,acc:acc,hs:2,gl:'#e8e4d8'});
  if(y<1994)return Object.assign({},K,{top:team,leg:shade(team,-0.12),hat:'cap',hatC:team,acc:acc,hs:2,gl:'#d8d4c8'});
  return Object.assign({},K,{top:team,leg:shade(team,-0.12),hat:'helmet',hatC:y%2?'#f0ece4':acc,acc:acc,hs:0,gl:'#d8d4c8'});};}
{const m0=crew81Mesh;crew81Mesh=function(y,col,role,name,fr){if(y<1906)return m0(y,col,role,name,fr);const C=G3.cache,K=kit81(y,col,role),key='pc81|'+K.top+K.leg+K.hat+'|'+name+'|'+(fr?1:0)+'|f'+K.hatC+K.acc+K.hs+K.gl;if(C[key])return C[key];
  const mb=new MB(),J=pose81(name,fr),sk=K.skin,cl=MID.cloth,gl=K.gl;
  const limb=(a,b,r0,r1,c,m)=>pCyl(mb,a,b,r0,r1,c,6,m===undefined?cl:m);
  limb(J.hip,J.kL,0.075,0.062,K.leg);limb(J.kL,J.aL,0.06,0.05,K.leg);limb(J.hip,J.kR,0.075,0.062,K.leg);limb(J.kR,J.aR,0.06,0.05,K.leg);
  [J.aL,J.aR].forEach(a=>pSph81(mb,[a[0],0.05,a[2]+0.05],0.055,0.055,0.13,y>=1970?'#e8e4d8':'#2a2522',MID.leather,8,4));
  pCyl(mb,[J.hip[0],J.hip[1]-0.06,J.hip[2]],J.ch,0.16,0.18,K.top,8,cl);pCyl(mb,J.ch,J.nk,0.18,0.09,K.top,8,cl);
  if(K.acc){// полосы цвета команды: на груди и вдоль рукавов и штанин, без надписей
    const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],ch2=mid(J.hip,J.ch,0.72);pCyl(mb,[ch2[0],ch2[1]-0.03,ch2[2]],[ch2[0],ch2[1]+0.03,ch2[2]],0.182,0.182,K.acc,8,cl);
    limb(mid(J.sL,J.eL,0.45),mid(J.sL,J.eL,0.7),0.053,0.052,K.acc);limb(mid(J.sR,J.eR,0.45),mid(J.sR,J.eR,0.7),0.053,0.052,K.acc);
    if(y>=1980){limb(mid(J.hip,J.kL,0.3),mid(J.hip,J.kL,0.5),0.077,0.073,K.acc);limb(mid(J.hip,J.kR,0.3),mid(J.hip,J.kR,0.5),0.077,0.073,K.acc);}}
  limb(J.nk,[J.hd[0],J.hd[1]-0.06,J.hd[2]],0.05,0.05,sk,MID.skin);pSph81(mb,J.hd,0.088,0.11,0.095,sk,MID.skin);
  pSph81(mb,[J.hd[0],J.hd[1]-0.01,J.hd[2]+0.085],0.018,0.03,0.02,shade(sk,-0.08),MID.skin,5,3);
  [J.sL,J.sR].forEach(q=>pSph81(mb,q,0.07,0.065,0.07,K.top,cl,8,4));[J.eL,J.eR].forEach(q=>pSph81(mb,q,0.047,0.047,0.047,K.top,cl,6,3));[J.kL,J.kR].forEach(q=>pSph81(mb,q,0.066,0.066,0.066,K.leg,cl,6,3));
  pSph81(mb,[J.hip[0],J.hip[1]-0.02,J.hip[2]],0.17,0.09,0.12,K.leg,cl,8,4);
  const hd=J.hd,hair=y>=1970&&y<1990&&role!=='drv'?'#4a3a2a':'#2c241c';
  if(K.hat==='cap'){pSph81(mb,[hd[0],hd[1]+0.05,hd[2]-0.005],0.1,0.075,0.105,K.hatC,cl,10,4);pBox(mb,hd[0],hd[1]+0.045,hd[2]+0.12,0.075,0.012,0.045,shade(K.hatC,-0.15),cl);}
  else if(K.hat==='helmet'){pSph81(mb,[hd[0],hd[1]+0.015,hd[2]-0.005],0.122,0.13,0.13,K.hatC,MID.paint,12,6);pBox(mb,hd[0],hd[1]-0.02,hd[2]+0.1,0.085,0.055,0.03,'#20262c',MID.glass);
    pCyl(mb,[hd[0]-0.12,hd[1]+0.07,hd[2]],[hd[0]+0.12,hd[1]+0.07,hd[2]],0.128,0.128,K.acc||'#c8102e',10,MID.paint);}   // полоса цвета команды
  else if(K.hat==='open'){pSph81(mb,[hd[0],hd[1]+0.03,hd[2]-0.012],0.12,0.1,0.123,K.hatC,MID.paint,12,5);pCyl(mb,[hd[0]-0.12,hd[1]+0.07,hd[2]-0.01],[hd[0]+0.12,hd[1]+0.07,hd[2]-0.01],0.123,0.123,K.acc||'#c8102e',10,MID.paint);
    pBox(mb,hd[0],hd[1]+0.01,hd[2]+0.098,0.07,0.022,0.015,'#2a2420',MID.leather);}   // открытый шлем и очки на лбу
  else if(K.hat==='pud'){pSph81(mb,[hd[0],hd[1]+0.04,hd[2]-0.01],0.115,0.08,0.118,K.hatC,MID.paint,12,5);pBox(mb,hd[0],hd[1]+0.025,hd[2]+0.115,0.08,0.012,0.03,'#2a2420',MID.leather);}
  else if(K.hat==='leather'){pSph81(mb,[hd[0],hd[1]+0.015,hd[2]-0.005],0.122,0.12,0.125,K.hatC,MID.leather,12,6);pBox(mb,hd[0],hd[1]+0.03,hd[2]+0.1,0.085,0.03,0.02,'#2a2420',MID.leather);}
  else pSph81(mb,[hd[0],hd[1]+0.035,hd[2]-0.012],0.094,0.085,0.1,hair,MID.matte,10,4);
  if(K.hs){// наушники и гарнитура: дужка поверх головы, две чашки и микрофон у рта
    [-1,1].forEach(sd=>pSph81(mb,[hd[0]+sd*0.105,hd[1]+0.0,hd[2]],0.03,0.045,0.045,'#1c1c20',MID.matte,6,4));
    pCyl(mb,[hd[0]-0.105,hd[1]+0.01,hd[2]],[hd[0],hd[1]+0.115,hd[2]-0.01],0.008,0.008,'#2a2a2e',4,MID.metal);pCyl(mb,[hd[0],hd[1]+0.115,hd[2]-0.01],[hd[0]+0.105,hd[1]+0.01,hd[2]],0.008,0.008,'#2a2a2e',4,MID.metal);
    if(K.hs>1){pCyl(mb,[hd[0]-0.105,hd[1]-0.01,hd[2]+0.02],[hd[0]-0.04,hd[1]-0.07,hd[2]+0.09],0.006,0.006,'#2a2a2e',4,MID.metal);pSph81(mb,[hd[0]-0.035,hd[1]-0.07,hd[2]+0.095],0.014,0.014,0.014,'#3a3a3e',MID.matte,5,3);}}
  limb(J.sL,J.eL,0.052,0.045,K.top);limb(J.eL,J.hL,0.045,0.038,K.top);limb(J.sR,J.eR,0.052,0.045,K.top);limb(J.eR,J.hR,0.045,0.038,K.top);
  [J.hL,J.hR].forEach(h=>pSph81(mb,[h[0],h[1]-0.03,h[2]+0.01],0.04,0.05,0.035,gl||sk,gl?MID.leather:MID.skin,6,4));
  const h=J.hR;
  if(J.tool==='hammer'){const d=v3n([h[0]-J.eR[0],h[1]-J.eR[1],h[2]-J.eR[2]]),e=[h[0]+d[0]*0.28,h[1]+d[1]*0.28,h[2]+d[2]*0.28];limb(h,e,0.016,0.016,'#7a5a3a',MID.wood);pCyl(mb,[e[0]-0.06,e[1],e[2]],[e[0]+0.06,e[1],e[2]],0.04,0.04,'#b8733a',8,MID.metal);}
  if(J.tool==='gun'){pCyl(mb,[0,h[1],h[2]-0.12],[0,h[1],h[2]+0.14],0.05,0.04,'#2d2f33',8,MID.metal);pCyl(mb,[0,h[1]-0.02,h[2]-0.12],[0,h[1]-0.25,h[2]-0.3],0.012,0.012,'#1b1b1b',4,MID.tyre);}
  if(J.tool==='can'){pBox(mb,0,h[1]-0.14,h[2]+0.08,0.13,0.3,0.08,'#9c2a22',MID.paint,0);pCyl(mb,[0,h[1]+0.1,h[2]+0.16],[0,h[1]-0.1,h[2]+0.42],0.025,0.015,'#8a8a86',6,MID.metal);}
  if(J.tool==='nozzle')pCyl(mb,[0,h[1],h[2]],[0,h[1]-0.08,h[2]+0.3],0.045,0.03,'#5a5c60',8,MID.metal);
  return C[key]=g3Mesh(mb);};}
