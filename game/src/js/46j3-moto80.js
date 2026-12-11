/* ================= 0.80, блок 12 (ТЗ 8.29): МОТОРОЛЛЕР И МОПЕД В 3D =================
   Было: кузов мотороллера (mb4) и мопеда (mb7) рисовался мотоциклом — облик строился только по мотору, раме и колёсам.
   Образцы (research/0.80/looks/forms.jsonl):
     scooter — Vespa 125 1948 (колёса 8 дюймов, база ≈ 1160 мм, несущий кузов, кожух мотора справа, щиток для ног; фара на крыле),
               Lambretta 125 LD 1951, Fuji Rabbit S-601 Superflow 1959 (крупнее, фара на руле), Honda Juno K 1954;
     moped   — до 1957 года велосипед с моторчиком: VéloSoleX (мотор над передним колесом), NSU Quickly 1953 (рама-«ступенька»,
               педали); с 1958 года — Honda Super Cub C100: колёса 17 дюймов, рама-«ступенька» из стального листа, щиток из пластика,
               мотор под рамой, багажник.
   Седок сидит прямо, ноги — на полу мотороллера или на подножках мопеда. */
const W80_TWO={};
function w80Rider(X,sy,sz,hand,feet,legCol){const {M,S,crew,hi}=X;if(!crew)return;const kit=crewKit51(S,false);MTAG.l=3;
  mCrew3(M,0,sy,sz,kit,false,S,hand);const tr=legCol||shade(kit.coat,-0.3);
  feet.forEach(ft=>{const s=ft[0]<0?-1:1,hp=[s*0.09,sy+0.05,sz+0.02],F2=[ft[0],ft[1]+0.07,ft[2]-0.02],kn=legKnee(hp,F2,0.44,0.45);kn[0]=s*Math.max(0.14,Math.abs(kn[0]));
    X.tube([hp,kn],[0.075,0.058],tr,'cloth');X.tube([kn,F2],[0.056,0.044],tr,'cloth');mRBox(M,ft[0]-0.04,ft[1]+0.005,ft[2]-0.09,ft[0]+0.04,ft[1]+0.085,ft[2]+0.1,0.025,'#2b1d14','leather');});
  MTAG.l=0;M.eye=[0,sy+0.84,sz+0.03];}
W80_TWO.scooter=X=>{const {M,S,K,B,hi,col,tube}=X,y=S.y,big=y>=1955,n=hi?3:1,r=big?0.23:0.2,tw=big?0.1:0.09,wb=big?1.28:1.16,zF=wb/2,zR=-wb/2;
  X.setWt('disc');X.WH(0,r,zF,r,tw,false,true);X.WH(0,r,zR,r,tw,false,false);
  const P=(z,w,yb,yt,rr)=>({z,p:rsec(w,w*0.9,yb,yt,rr*0.5,rr,n,'o')});
  // кожух мотора сзади — «капля» над задним колесом
  const C=[P(-0.05,0.12,0.24,0.5,0.1),P(-0.2,0.24,0.2,0.66,0.18),P(-0.55,0.27,0.22,0.68,0.2),P(zR-0.12,0.2,0.3,0.6,0.16),P(zR-0.3,0.07,0.42,0.52,0.05)];mLoft2(M,C,col,'paint',{wrap:true});mCap(M,C[0],col,'paint',1);
  // пол и щиток для ног
  B(-0.17,0.2,-0.08,0.17,0.25,zF-0.18,shade(col,-0.1));mRBox(M,-0.12,0.15,zF-0.22,0.12,0.25,zF-0.12,0.03,col,'paint');
  const Sh=[{z:zF-0.12,p:rsec(0.22,0.12,0.25,big?1.0:0.92,0.04,0.08,n,'o')},{z:zF-0.18,p:rsec(0.23,0.13,0.25,big?1.0:0.92,0.04,0.08,n,'o')}];mLoft2(M,Sh,col,'paint',{wrap:true});mCap(M,Sh[0],col,'paint',1);mCap(M,Sh[1],col,'paint',-1);
  // переднее крыло и вилка, рулевая колонка, руль
  mSweep(M,0,arcPath(r,zF,r+0.04,-0.2,Math.PI*0.75,hi?8:4),tw+0.05,0.02,col,[r,zF]);
  const hy=big?1.06:0.98;tube([[0,r,zF],[0,0.9,zF-0.2],[0,hy,zF-0.24]],0.025,K.dark,'paint',5);
  mRBox(M,-0.12,hy-0.02,zF-0.3,0.12,hy+0.05,zF-0.18,0.02,big?col:K.dark,'paint');tube([[-0.34,hy+0.03,zF-0.3],[0.34,hy+0.03,zF-0.3]],0.013,'#8a8f96','chrome',4);
  if(big)X.headlamp(0,hy+0.0,zF-0.12,0.065,'bowl');else X.headlamp(0,r+0.3,zF+0.08,0.06,'bowl');   // фара на руле (с 1955 года) или на крыле
  // седло: у ранних — одиночное на пружине, у поздних — длинное
  if(big)mRBox(M,-0.13,0.68,zR+0.05,0.13,0.76,-0.15,0.05,'#1d1b19','leather');else{mRBox(M,-0.12,0.74,-0.42,0.12,0.8,-0.15,0.05,'#4a3021','leather');tube([[0,0.66,-0.3],[0,0.74,-0.3]],0.02,K.dark,'paint',4);}
  X.tailLamp(0,0.6,zR-0.28);if(S.num)X.plate([0,0.52,zR-0.32],[0,0,-1],[1,0,0],0.18,0.12);
  w80Rider(X,big?0.76:0.8,-0.3,[0,hy+0.03,zF-0.32,0.34],[[-0.12,0.25,0.25],[0.12,0.25,0.25]]);
  M.exh=[[0.15,0.2,zR]];return {len:[zR-0.35,zF+r+0.1],track:0.3,lean:1};};
W80_TWO.moped=X=>{const {M,S,K,B,hi,col,tube}=X,y=S.y,cub=y>=1958,n=hi?3:1,dark=K.dark;
  X.setWt('wire');
  if(!cub){// велосипед с моторчиком: колёса 26 дюймов, рама «ступенька», педали; моторчик у каретки (Quickly) или над колесом (Solex)
    const r=0.33,wb=1.12,zF=wb/2,zR=-wb/2,solex=S.cc==='fr';X.WH(0,r,zF,r,0.04,false,true);X.WH(0,r,zR,r,0.04,false,false);
    const HT=[zF-0.18,0.98],BB=[0.0,0.32],ST=[zR+0.32,0.88];
    tube([[0,HT[1]-0.18,HT[0]],[0,BB[1]+0.06,BB[0]+0.12],[0,BB[1],BB[0]]],0.026,col,'paint',5);tube([[0,BB[1],BB[0]],[0,ST[1],ST[0]]],0.024,col,'paint',5);
    tube([[0,ST[1],ST[0]],[0,r,zR]],0.016,col,'paint',4);tube([[0,BB[1],BB[0]],[0,r,zR]],0.016,col,'paint',4);
    tube([[0,r,zF],[0,HT[1],HT[0]],[0,1.12,HT[0]-0.04]],0.018,dark,'paint',4);tube([[-0.3,1.12,HT[0]-0.08],[0.3,1.12,HT[0]-0.08]],0.012,'#8a8f96','chrome',4);
    mRBox(M,-0.09,ST[1]+0.04,ST[0]-0.12,0.09,ST[1]+0.1,ST[0]+0.12,0.03,'#2a1e16','leather');
    if(solex)mRBox(M,-0.1,r+0.18,zF-0.12,0.1,r+0.38,zF+0.12,0.04,'#1b1c1f','paint');   // мотор над передним колесом
    else{mRBox(M,-0.11,BB[1]-0.04,BB[0]-0.05,0.11,BB[1]+0.2,BB[0]+0.25,0.05,col,'paint');mLathe(M,[0,0.62,0.12],'z',[[0.07,-0.18],[0.08,0],[0.07,0.12],[0,0.13]],8,col,'paint');}
    mSweep(M,0,arcPath(r,zF,r+0.04,-0.1,Math.PI*0.6,hi?8:4),0.07,0.015,col,[r,zF]);mSweep(M,0,arcPath(r,zR,r+0.04,Math.PI*0.35,Math.PI*1.05,hi?8:4),0.07,0.015,col,[r,zR]);
    X.headlamp(0,0.9,zF-0.08,0.05,'bowl');X.tailLamp(0,0.56,zR-0.34);
    w80Rider(X,ST[1]+0.1,ST[0]-0.02,[0,1.12,HT[0]-0.1,0.3],[[-0.14,BB[1]-0.02,BB[0]+0.02],[0.14,BB[1]+0.12,BB[0]-0.08]]);
    return {len:[zR-r-0.05,zF+r+0.05],track:0.3,lean:1};}
  // Super Cub: колёса 17 дюймов, щиток из пластика, рама-«ступенька», мотор под рамой, багажник
  const r=0.29,wb=1.18,zF=wb/2,zR=-wb/2;X.WH(0,r,zF,r,0.065,false,true);X.WH(0,r,zR,r,0.065,false,false);
  const Fr=[{z:zF-0.15,p:rsec(0.09,0.08,0.62,0.86,0.03,0.04,n,'o')},{z:zF-0.3,p:rsec(0.1,0.09,0.42,0.7,0.04,0.04,n,'o')},{z:-0.1,p:rsec(0.1,0.09,0.32,0.46,0.04,0.04,n,'o')},{z:-0.3,p:rsec(0.13,0.12,0.36,0.68,0.05,0.06,n,'o')},{z:zR+0.05,p:rsec(0.12,0.11,0.5,0.72,0.05,0.06,n,'o')}];
  mLoft2(M,Fr,col,'paint',{wrap:true});mCap(M,Fr[4],col,'paint',-1);
  const Sh=[{z:zF-0.1,p:rsec(0.2,0.1,0.36,0.88,0.05,0.06,n,'o')},{z:zF-0.16,p:rsec(0.21,0.11,0.36,0.88,0.05,0.06,n,'o')}];mLoft2(M,Sh,'#e9e6dc','matte',{wrap:true});mCap(M,Sh[0],'#e9e6dc','matte',1);mCap(M,Sh[1],'#e9e6dc','matte',-1);   // белый щиток из пластика
  mSweep(M,0,arcPath(r,zF,r+0.04,-0.15,Math.PI*0.7,hi?8:4),0.1,0.02,col,[r,zF]);mSweep(M,0,arcPath(r,zR,r+0.04,Math.PI*0.3,Math.PI*1.1,hi?8:4),0.1,0.02,col,[r,zR]);
  mRBox(M,-0.1,0.2,-0.18,0.1,0.38,0.12,0.04,'#7c7f84','metal');   // мотор под рамой
  tube([[0,r,zF],[0,0.95,zF-0.12],[0,1.0,zF-0.16]],0.022,dark,'paint',4);mRBox(M,-0.12,0.98,zF-0.24,0.12,1.04,zF-0.08,0.03,col,'paint');tube([[-0.3,1.02,zF-0.2],[0.3,1.02,zF-0.2]],0.012,'#8a8f96','chrome',4);
  X.headlamp(0,1.0,zF-0.06,0.055,'bowl');mRBox(M,-0.12,0.74,-0.5,0.12,0.8,-0.14,0.04,'#1d1b19','leather');B(-0.13,0.74,zR-0.16,0.13,0.76,-0.5,'#2a2b2d','metal');   // седло, багажник
  X.tailLamp(0,0.68,zR-0.16);if(S.num)X.plate([0,0.6,zR-0.18],[0,0,-1],[1,0,0],0.16,0.1);
  w80Rider(X,0.8,-0.3,[0,1.02,zF-0.22,0.3],[[-0.14,0.3,0.05],[0.14,0.3,0.05]]);
  M.exh=[[0.12,0.25,zR]];return {len:[zR-r-0.05,zF+r+0.05],track:0.3,lean:1};};
