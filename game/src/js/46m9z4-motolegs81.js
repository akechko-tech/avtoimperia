/* ===== 0.81 · 3D (замечание автора 15.12): визор шлема дорожного мотоциклиста и ноги пилотов формул 1925–1959 =====
   1) Шлем мотоциклиста до 1988 года. У мотоцикла 1976+ (46m9-moto80.js) на открытом шлеме торчал плоский «полудиск» — козырёк-визор вперёд, как поля.
      Теперь: полудиск не рисуется; шлем — оболочка h81Shell (46c3-garments81.js), визор у закрытого заподлицо.
        закрытый шлем с визором заподлицо — с 1972 года, как в принятой автором галерее одежды (4.11); до 1972 — как было (moto60).
      Мотороллеры и мопеды (scoot80, moped80) не затронуты.
   2) Ноги у пилота формул 1925–1959 (gp25, gp40: пилот в открытом кокпите). Раньше пилот сидел без ног. Теперь — b81Legs, как у формул 1961+:
      бедро 0,45, голень 0,44 м, пилот сидит почти прямо, колени согнуты, ступни у педалей в носу под щитком. Ноги — только в подробном уровне
      (простой уровень без изменений, число граней то же); колени не выше борта кокпита, ноги узкие — внутри корпуса. */
const MOTO81={y:0};
{const k0=B81_KINDS.moto80;B81_KINDS.moto80=function(X){const m0=mLathe,y0=MOTO81.y;MOTO81.y=(X.S&&X.S.y)||0;
  mLathe=function(M,c,ax,prof,seg,col,mat,o){if(ax==='z'&&mat==='glass'&&col==='#3a3d42'&&o&&o.a0===0&&o.a1===Math.PI)return;return m0.apply(this,arguments);};   // «полудиск» визора
  try{return k0.apply(this,arguments);}finally{mLathe=m0;MOTO81.y=y0;}};}
{const h0=m80Helmet;m80Helmet=function(M,cx,cy,cz,hs,col,full,hi,visor){if(!full&&MOTO81.y>=1972)full=true;return h0.call(this,M,cx,cy,cz,hs,col,full,hi,visor);};}
// ---------- ноги пилотов формул 1925–1959 ----------
function gp81Legs(X,x,sy,z,hz,hy,o){if(!X.hi||!X.crew)return;o=o||{};
  b81Legs(X,x,sy,z,hz+(o.dz||0.42),sy-(o.dy||0.15),'#3a3a42',{kneeMax:hy-(o.km||0.06),reach:0.97,sp:o.sp||0.55,rs:0.8});}
['gp25','gp40'].forEach(k=>{const k0=B81_KINDS[k];if(!k0)return;
  B81_KINDS[k]=function(X){const d0=X.drvF;X.drvF=function(x,sy,z,hz,hy){const r=d0.apply(this,arguments);gp81Legs(X,x,sy,z,hz,hy,{});return r;};
    try{return k0.apply(this,arguments);}finally{X.drvF=d0;}};});
