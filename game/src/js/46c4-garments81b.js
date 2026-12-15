/* ================= 0.81, пункт 4.11 (доделка, 15 декабря): ЖЕНСКИЙ СИЛУЭТ — платье-«трапеция» и женщина в брюках =================
   Автор принял моду по десятилетиям, но два замечания остались:
   • «Платья 1960-х слишком узкие» — 46c3 рисовал прямое платье формой кимоно (радиус внизу 0,2 — труба). Теперь платье 1960-х и позже —
     трапеция: от талии юбка расширяется к подолу (подол выше колена, к 1966–69 — мини); 1950-е (юбка-колокол ниже колена) и 1970-е (макси, клёш) не тронуты;
   • «Женщины в брюках — на мужской фигуре» — женщину в джинсах-клёш и брюках 46i9 делал мужским телом, сужённым. Теперь у неё своё поле облика o.fig='f':
     корпус рисуется женским (уже плечи, талия 0,15, бёдра 0,2), ниже ростом (0,94), лицо и причёска женские, а ноги — брюки или клёш цвета o.trousers.
   Подключено обёрткой mPerson3 (поверх 46c3) и перехватом одного вызова mLathe (юбка → трапеция или таз); общие файлы не правлены.
   Поля: o.fig='f' (тип остаётся 'man', чтобы прочий код не менялся; на время вызова тело — женское), o.flare81 — раструб (как у 46c3).
   Грани: юбка-трапеция и таз — тот же mLathe на пять точек, что и прежняя юбка; ноги — две трубки, как у мужских; простой уровень не тяжелее. */
const G81b={sk:null};
{const l0=mLathe;mLathe=function(M,c,ax,prof,seg,col,mat,o){const K=G81b.sk;
  if(K&&!K.done&&ax==='y'&&prof.length===5&&c[0]===0&&c[1]===0&&c[2]===0&&prof[0][0]===0&&Math.abs(prof[0][1]-K.h)<1e-6&&col===K.col){K.done=1;if(K.skip)return;return l0.call(this,M,c,ax,K.prof,seg,col,mat,o);}
  return l0.apply(this,arguments);};}
// платье-трапеция: радиус по подолу растёт с длиной выше колена (мини — уже, миди и макси — шире), талия не меняется
function g81ALine(o,s,bw,hem,belly){const Y=v=>v*s,X=v=>v*s*bw,rh=Math.min(0.34,0.18+(0.88-hem)*0.33),hm=hem+(0.88-hem)*0.5,rm=0.18+(rh-0.18)*0.5;
  return [[0,Y(hem)],[X(rh),Y(hem)],[X(rm),Y(hm)],[X(0.18),Y(0.88)],[X(0.15)+belly*0.5,Y(0.97)]];}
// женщина в брюках: таз под женским корпусом (бёдра шире талии), дальше ноги рисуются отдельно
function g81Pelvis(o,s,bw,belly,lo){const Y=v=>v*s,X=v=>v*s*bw;if(lo)return [[0,Y(0.8)],[X(0.18),Y(0.87)],[X(0.148)+belly*0.5,Y(0.935)]];return [[0,Y(0.8)],[X(0.16),Y(0.83)],[X(0.18),Y(0.87)],[X(0.165),Y(0.91)],[X(0.148)+belly*0.5,Y(0.935)]];}
function g81FLegs(M,o,s,bw,lo){const Y=v=>v*s,X=v=>v*s*bw,col=o.trousers||'#3f5578',fl=o.flare81,pu=o.legs==='puttee';
  [-1,1].forEach(sd=>{const a=o.walk===undefined?0:Math.sin(o.walk*Math.PI*2+(sd>0?0:Math.PI))*0.42,ca=Math.cos(a),sa=Math.sin(a),hip=[0,Y(0.93),0];
    const R=p=>{if(!a)return p;const dy=p[1]-hip[1],dz=p[2]-hip[2];return [p[0],hip[1]+dy*ca+dz*sa,hip[2]-dy*sa+dz*ca];};
    const H=R([sd*X(0.095),Y(0.93),0]),K=R([sd*X(0.095),Y(0.5),0.01]),M2=R([sd*X(0.093),Y(0.26),0.01]),A=R([sd*X(0.09),Y(0.02),Y(0.03)]);
    const rad=fl?[Y(0.07),Y(0.06),Y(fl[0]*0.95),Y(fl[1]*0.95)]:pu?[Y(0.07),Y(0.062),Y(0.05),Y(0.042)]:[Y(0.07),Y(0.06),Y(0.054),Y(0.05)];
    if(lo)mTube(M,[H,A],[rad[0],fl?Y(fl[1]*0.8):rad[3]],5,col,'cloth');else mTube(M,[H,K,M2,A],rad,12,col,'cloth');});}
{const p0=mPerson3;mPerson3=function(M,o,frame){
  const fig=o.fig==='f'&&o.type==='man',f=o.fx81,fxOk=!!f&&o.coat===f.coat&&o.trousers===f.trousers&&o.top!=='robe'&&!o.kimono;
  const dress=!fig&&o.type==='woman'&&!!o.dress81&&fxOk&&(o.y||0)>=1960&&o.hem!==undefined&&o.hem>=0.25&&!o.kimono;
  if(!fig&&!dress)return p0.apply(this,arguments);
  const lo=o.lod===0,bh=o.bh||1,bw=o.bw||1,belly=o.belly||0;
  if(dress){G81b.sk={done:0,h:o.hem*0.94*bh,col:o.skirt||'#2b2f3a',prof:g81ALine(o,0.94*bh,bw,o.hem,belly)};
    try{return p0.apply(this,arguments);}finally{G81b.sk=null;}}
  // женщина в брюках: на время вызова — женский корпус без юбки (hem 0,15: ни юбки, ни голых голеней), таз и ноги — наши
  const t0=o.type,hem0=o.hem,sk0=o.skirt,s=0.94*bh,pants=o.trousers||'#3f5578';
  G81b.sk={done:0,skip:lo,h:0.15*s,col:pants,prof:g81Pelvis(o,s,bw,belly,lo)};o.type='woman';o.hem=0.15;o.skirt=pants;
  let r;try{r=p0.call(this,M,o,frame);}finally{o.type=t0;o.hem=hem0;o.skirt=sk0;G81b.sk=null;}
  const mm=MLOD;MLOD=lo?0:1;try{g81FLegs(M,o,s,bw,lo);}finally{MLOD=mm;}
  return r;};}
