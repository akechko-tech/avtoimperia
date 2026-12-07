/* ================= ИГРА ДО 2000 ГОДА, блок 2: рисунки кузовов 1960–2000 =================
   То же поле, что у прежних рисунков (220×100, земля на 94, нос вправо), в цвете модели. Силуэты: трёхобъёмный седан шестидесятых,
   «пони-кар», хэтчбек, клин, микроавтомобиль, вездеход и кроссовер, большой и обтекаемый седаны, минивэн, родстер, фургон, тягач. */
const ART2000={b70:'sedan6',b71:'pony',b72:'hatch',b84:'hatch9',b73:'wedge',b81:'wedge8',b75:'kei',b77:'suv',b79:'cross',b74:'sedan7',b78:'aero',b76:'mvan',b80:'mx',b88:'tvan',b86:'semi',b87:'semi8'};
function carSVG2000(md,opt){opt=opt||{};let p;try{p=parts(md);}catch(_){return null;}const k=p&&p.b?ART2000[bodyRoot(p.b.id)]:null;if(!k)return null;
  const paint=md.paint||'#1b1d22',dark='#15161a',glass='#a9c6db',chrome='#cfd3da',black='#2a2b2f',deep=typeof shade==='function'?shade(paint,-0.25):dark,GY=94,lux=md.t==='t2';
  const wheel=(cx,R,alloy)=>{const wy=GY-R;return `<circle cx="${cx}" cy="${wy}" r="${R}" fill="${dark}"/><circle cx="${cx}" cy="${wy}" r="${R-3.6}" fill="${alloy?'#d9dce2':chrome}"/><g class="spin" style="transform-origin:${cx}px ${wy}px">`+
    (alloy?[0,1,2,3,4].map(i=>{const a=i/5*Math.PI*2;return `<line x1="${cx}" y1="${wy}" x2="${(cx+Math.cos(a)*(R-4)).toFixed(1)}" y2="${(wy+Math.sin(a)*(R-4)).toFixed(1)}" stroke="#8e939c" stroke-width="2"/>`;}).join(''):`<circle cx="${cx}" cy="${wy}" r="${R-6}" fill="none" stroke="${dark}" stroke-width="1" stroke-dasharray="2.5 3"/>`)+`</g><circle cx="${cx}" cy="${wy}" r="1.8" fill="${dark}"/>`;};
  const arch=(cx,R)=>`<path d="M${cx-R-3},${GY-R+2} A${R+3},${R+3} 0 0 1 ${cx+R+3},${GY-R+2}Z" fill="${dark}"/>`;
  const r=(x,y,w,h,f,rx,op)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx?` rx="${rx}"`:''} fill="${f}"${op?` opacity="${op}"`:''}/>`;
  const P=(d,f)=>`<path d="${d}" fill="${f}"/>`,lamp=(x,y,w)=>r(x,y,w||5,3.4,'#f4eccc',1),tail=(x,y)=>r(x,y,3,5,'#b8322a',1);
  let b='',w='',sh=[110,84],late=0;
  const car=(o)=>{b+=P(o.body,paint);(o.glass||[]).forEach(g=>b+=P(g,glass));if(o.line)b+=r(o.line[0],o.line[1],o.line[2],1.3,o.plastic?black:chrome);
    b+=r(o.fb[0],o.fb[1],7,4,o.plastic?black:chrome,1.5)+r(o.rb[0],o.rb[1],7,4,o.plastic?black:chrome,1.5)+lamp(o.fb[0]-4,o.fb[1]-9,o.lw)+tail(o.rb[0]+3,o.rb[1]-11);
    if(o.skirt)b+=r(o.rx-o.R-2,80,o.fx-o.rx+2*o.R+4,3,black);
    b+=arch(o.rx,o.R)+arch(o.fx,o.R);w=wheel(o.rx,o.R,o.alloy)+wheel(o.fx,o.R,o.alloy);sh=[(o.rx+o.fx)/2,o.sw||92];};
  if(k==='sedan6')car({body:'M20,80 V62 Q20,58 26,58 H76 L88,40 Q90,37 96,37 H132 Q138,37 141,41 L152,57 L196,59 Q203,60 203,66 V80Z',glass:['M92,55 L97,41 H112 V55Z','M116,55 V41 H131 L143,55Z'],line:[26,66,172],fb:[200,73],rb:[14,73],rx:62,fx:160,R:11});
  else if(k==='pony')car({body:'M16,80 V64 Q16,60 22,59 L58,57 L84,41 Q88,38 96,38 H118 Q124,38 128,43 L138,56 L198,60 Q205,61 205,67 V80Z',glass:['M88,54 L95,42 H108 V54Z','M112,54 V42 H118 L130,54Z'],line:[22,67,178],fb:[202,73],rb:[10,73],rx:56,fx:166,R:11.5});
  else if(k==='hatch'||k==='hatch9'){const n=k==='hatch9';car({body:n?'M30,80 V58 Q30,48 40,40 Q45,35 54,35 H118 Q126,35 132,41 L148,56 L188,60 Q198,62 198,69 V80Z':'M30,80 V60 Q30,52 36,46 L46,38 Q49,36 54,36 H122 Q128,36 132,41 L146,58 L190,61 Q198,62 198,68 V80Z',
      glass:n?['M46,54 Q46,42 54,40 H82 V54Z','M86,54 V40 H116 Q122,40 126,44 L138,54Z']:['M50,56 V41 H82 V56Z','M86,56 V41 H120 L136,56Z'],line:n?null:[36,67,156],fb:[195,74],rb:[24,74],rx:62,fx:164,R:n?11.5:11,plastic:1,skirt:n,alloy:n&&lux});late=n;}
  else if(k==='wedge'||k==='wedge8'){const n=k==='wedge8';car({body:n?'M14,80 V60 L20,52 H34 V56 L70,56 L100,41 Q104,39 110,39 H130 L152,55 L206,72 V80Z':'M16,80 V70 L24,62 L70,58 L100,42 Q104,40 110,40 H128 L150,56 L204,72 V80Z',glass:['M104,55 L112,44 H127 L142,56Z'],fb:[201,76],rb:[10,74],rx:52,fx:170,R:12,plastic:1,skirt:1,alloy:1,lw:8});
    if(n)b+=r(14,48,26,3,paint)+r(18,50,3,8,paint)+r(34,50,3,8,paint);b+=r(74,62,18,2,black)+r(74,66,18,2,black);}
  else if(k==='kei')car({body:'M52,80 V54 Q52,40 62,38 H126 Q132,38 136,44 L146,58 L168,61 Q174,62 174,68 V80Z',glass:['M60,56 V43 H92 V56Z','M96,56 V43 H124 L136,56Z'],line:[56,68,116],fb:[171,74],rb:[46,74],rx:72,fx:152,R:9,sw:60});
  else if(k==='suv'||k==='cross'){const n=k==='cross';car({body:n?'M24,76 V50 Q24,38 36,36 H124 Q132,36 138,42 L152,56 L190,60 Q200,62 200,69 V76Z':'M22,76 V44 Q22,36 30,36 H128 Q134,36 138,42 L148,56 L194,58 Q202,59 202,66 V76Z',
      glass:n?['M32,54 Q32,42 40,41 H62 V54Z','M66,54 V41 H94 V54Z','M98,54 V41 H122 Q128,42 130,46 L140,54Z']:['M28,54 V41 H60 V54Z','M64,54 V41 H92 V54Z','M96,54 V41 H126 L138,54Z'],line:n?null:[28,64,170],fb:[198,70],rb:[16,70],rx:60,fx:164,R:13.5,plastic:1,skirt:n,alloy:n});
    b+=`<circle cx="18" cy="58" r="9" fill="${black}"/><circle cx="18" cy="58" r="4" fill="${n?paint:chrome}"/>`;}
  else if(k==='sedan7')car({body:'M14,80 V62 Q14,57 22,56 H70 L86,39 Q89,36 96,36 H138 Q144,36 148,41 L160,56 L200,58 Q207,59 207,66 V80Z',glass:['M90,54 L96,40 H116 V54Z','M120,54 V40 H137 L150,54Z'],line:[20,66,184],fb:[204,73],rb:[8,73],rx:56,fx:168,R:12});
  else if(k==='aero'){car({body:'M16,80 V64 Q16,58 26,57 L66,55 L92,39 Q95,36 102,36 H134 Q140,36 144,40 L160,56 L196,60 Q205,62 205,69 V80Z',glass:['M90,54 L98,40 H116 V54Z','M120,54 V40 H134 Q138,41 140,44 L152,54Z'],fb:[202,74],rb:[10,74],rx:58,fx:168,R:11.5,plastic:1,skirt:1,alloy:lux});late=1;}
  else if(k==='mvan'){car({body:'M24,80 V46 Q24,34 36,34 H128 Q138,34 146,44 L168,58 L192,62 Q200,63 200,70 V80Z',glass:['M30,54 V40 H58 V54Z','M62,54 V40 H96 V54Z','M100,54 V40 H128 Q134,40 140,46 L154,54Z'],fb:[197,74],rb:[18,74],rx:60,fx:166,R:11.5,plastic:1,skirt:1});b+=r(60,58,1,20,deep)+r(98,58,1,20,deep);late=1;}
  else if(k==='mx'){car({body:'M24,80 V64 Q24,58 32,58 H92 L96,56 H132 L150,58 L192,62 Q200,63 200,70 V80Z',glass:['M118,57 L126,45 H130 L138,57Z'],fb:[197,74],rb:[18,74],rx:60,fx:164,R:10.5,plastic:1,skirt:1,alloy:1});
    b+=`<rect x="98" y="50" width="10" height="8" rx="3" fill="#3c3f47"/><circle cx="103" cy="46" r="4.2" fill="#e0b894"/>`;}
  else if(k==='tvan')car({body:'M22,80 V40 Q22,34 28,34 H140 Q146,34 150,40 L160,54 L190,58 Q198,59 198,66 V80Z',glass:['M126,54 V40 H140 L151,54Z'],line:[26,66,168],fb:[195,73],rb:[16,73],rx:58,fx:166,R:11.5});
  else if(k==='semi'||k==='semi8'){const n=k==='semi8';b+=r(10,22,124,52,'#d8d6cf',2)+r(10,72,124,3,black)+r(10,22,124,2,'#b9b6ad');for(let i=1;i<6;i++)b+=r(10+i*20.6,24,0.8,48,'#b9b6ad');
    b+=P(n?'M138,80 V26 Q138,20 144,20 H178 Q186,20 190,30 L200,54 V80Z':'M142,80 V34 Q142,30 146,30 H180 Q186,30 188,36 L198,56 V80Z',paint)+P(n?'M168,50 V30 H180 Q184,31 186,35 L192,50Z':'M168,52 V36 H182 L190,52Z',glass);
    if(n)b+=P('M138,26 Q138,12 150,12 H170 L178,20 H144Z',paint);b+=r(196,74,8,4,n?black:chrome,1.5)+lamp(196,66)+r(132,76,12,3,black);
    b+=arch(32,10)+arch(54,10)+arch(150,10.5)+arch(184,10.5);w=wheel(32,10)+wheel(54,10)+wheel(150,10.5)+wheel(184,10.5);sh=[108,100];}
  if(late)b+=r(196,66,6,3,'#e8e2c8',1);
  const shadow=`<ellipse cx="${sh[0]}" cy="${GY+2}" rx="${sh[1]}" ry="3" fill="#000" opacity=".28"/>`,xmlns=opt.standalone?' xmlns="http://www.w3.org/2000/svg" width="220" height="100"':'';
  return `<svg${xmlns} viewBox="0 0 220 100" class="car ${opt.anim?'anim':''}" role="img" aria-label="${esc(md.name||'Автомобиль')}">${shadow}<g class="body">${b}</g>${w}</svg>`;}
