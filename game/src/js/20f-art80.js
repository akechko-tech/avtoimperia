/* ================= 0.80, блок 12 (ТЗ 8.29): МОТОРОЛЛЕР И МОПЕД НА РИСУНКЕ СБОКУ =================
   Было: рисунок мотоцикла строился по мотору, раме и колёсам — у мотороллера и мопеда в карточке модели, в конструкторе
   и на рынке стоял мотоцикл. Здесь — свои силуэты (то же поле 220×100, земля на 94, нос вправо), как в 3D (46j3-moto80.js):
     мотороллер — маленькие колёса, несущий кузов-«капля» над задним колесом, щиток для ног, руль с фарой (с 1955 года) или фара на крыле;
     мопед до 1957 года — велосипед с моторчиком (рама «ступенька», педали); с 1958 года — Super Cub: колёса 17 дюймов, щиток, мотор под рамой. */
function motoSVG80(md,opt){opt=opt||{};let b=null;try{b=byId(BODIES,md.b);}catch(_){return null;}if(!b||!(b.scooter||b.moped))return null;
  const y=opt.y||(md.launched!=null&&md.status!=='dev'&&md.status!=='draft'?1895+Math.floor(md.launched/12):(typeof G!=='undefined'&&G?G.y:1955));
  const paint=md.paint||'#7a8f88',dark='#17181c',metal='#b9bcc2',rub='#141414',GY=94;let s='';
  const wheel=(cx,R,spokes)=>{const wy=GY-R;let o=`<circle cx="${cx}" cy="${wy}" r="${R}" fill="none" stroke="${rub}" stroke-width="${spokes?2.6:4.4}"/>`;
    if(spokes){o+=`<g class="spin" style="transform-origin:${cx}px ${wy}px">`;for(let i=0;i<16;i++){const a=i/16*Math.PI*2;o+=`<line x1="${cx}" y1="${wy}" x2="${(cx+Math.cos(a)*(R-1.6)).toFixed(1)}" y2="${(wy+Math.sin(a)*(R-1.6)).toFixed(1)}" stroke="${metal}" stroke-width="0.45"/>`;}o+='</g>';}
    else o+=`<circle cx="${cx}" cy="${wy}" r="${R-4}" fill="${metal}"/><circle cx="${cx}" cy="${wy}" r="3" fill="${dark}"/>`;return o;};
  if(b.scooter){const big=y>=1955,R=big?13:11.5,rx=62,fx=154;
    s+=wheel(rx,R,false)+wheel(fx,R,false);
    s+=`<path d="M${rx-24},${GY-R-2} C${rx-26},${GY-46} ${rx-6},${GY-54} ${rx+22},${GY-50} L${rx+40},${GY-40} L${rx+40},${GY-R-4} Z" fill="${paint}"/>`;   // кожух мотора
    s+=`<rect x="${rx+36}" y="${GY-R-6}" width="${fx-rx-58}" height="5" fill="${shade(paint,-0.15)}"/>`;                                                        // пол
    s+=`<path d="M${fx-22},${GY-R-4} L${fx-14},${GY-(big?66:60)} L${fx-8},${GY-(big?66:60)} L${fx-12},${GY-R-2} Z" fill="${paint}"/>`;                           // щиток для ног
    s+=`<path d="M${fx-R-3},${GY-R} A${R+4},${R+4} 0 0 1 ${fx+R+3},${GY-R-2}" fill="none" stroke="${paint}" stroke-width="5"/>`;                                // крыло
    s+=`<line x1="${fx}" y1="${GY-R}" x2="${fx-12}" y2="${GY-(big?72:68)}" stroke="${dark}" stroke-width="2.4"/><line x1="${fx-22}" y1="${GY-(big?73:69)}" x2="${fx-4}" y2="${GY-(big?73:69)}" stroke="${metal}" stroke-width="2"/>`;
    s+=big?`<rect x="${fx-17}" y="${GY-77}" width="10" height="7" rx="2" fill="${paint}"/><circle cx="${fx-6}" cy="${GY-73}" r="3" fill="#f2ecd8"/>`:`<circle cx="${fx+4}" cy="${GY-R-9}" r="3" fill="#f2ecd8" stroke="${metal}" stroke-width="0.8"/>`;
    s+=big?`<rect x="${rx-14}" y="${GY-58}" width="44" height="6" rx="3" fill="#1d1b19"/>`:`<rect x="${rx+6}" y="${GY-60}" width="22" height="6" rx="3" fill="#4a3021"/><line x1="${rx+16}" y1="${GY-54}" x2="${rx+16}" y2="${GY-49}" stroke="${dark}" stroke-width="1.5"/>`;}
  else if(y<1958){const R=22,rx=58,fx=152,BB=[104,GY-24],ST=[84,GY-62],HT=[140,GY-66];   // велосипед с моторчиком
    s+=wheel(rx,R,true)+wheel(fx,R,true);
    s+=`<path d="M${HT[0]},${HT[1]+6} L${BB[0]+6},${BB[1]-4} L${BB[0]},${BB[1]} L${ST[0]},${ST[1]} M${BB[0]},${BB[1]} L${rx},${GY-R} L${ST[0]},${ST[1]}" fill="none" stroke="${paint}" stroke-width="3"/>`;
    s+=`<line x1="${fx}" y1="${GY-R}" x2="${HT[0]}" y2="${HT[1]}" stroke="${dark}" stroke-width="2.2"/><line x1="${HT[0]-8}" y1="${HT[1]-6}" x2="${HT[0]+6}" y2="${HT[1]-4}" stroke="${metal}" stroke-width="2"/>`;
    s+=`<rect x="${ST[0]-8}" y="${ST[1]-4}" width="16" height="4" rx="2" fill="#2a1e16"/><rect x="${BB[0]-7}" y="${BB[1]-12}" width="16" height="14" rx="3" fill="${shade(paint,-0.2)}"/>`;   // седло, моторчик у каретки
    s+=`<circle cx="${BB[0]}" cy="${BB[1]}" r="4" fill="none" stroke="${metal}" stroke-width="1.2"/><line x1="${BB[0]-6}" y1="${BB[1]+6}" x2="${BB[0]+6}" y2="${BB[1]-6}" stroke="${dark}" stroke-width="1.6"/>`;}   // педали
  else{const R=18,rx=60,fx=154;   // Super Cub
    s+=wheel(rx,R,true)+wheel(fx,R,true);
    s+=`<path d="M${fx-12},${GY-64} C${fx-22},${GY-40} ${fx-40},${GY-34} ${rx+30},${GY-38} L${rx+6},${GY-50} L${rx-10},${GY-50} L${rx-16},${GY-40} L${rx+30},${GY-30} C${fx-30},${GY-26} ${fx-18},${GY-30} ${fx-6},${GY-62} Z" fill="${paint}"/>`;   // рама-«ступенька»
    s+=`<path d="M${fx-6},${GY-62} L${fx-14},${GY-28} L${fx-20},${GY-28} L${fx-12},${GY-64} Z" fill="#e9e6dc"/>`;                                                // щиток из пластика
    s+=`<rect x="${rx+22}" y="${GY-30}" width="26" height="14" rx="4" fill="#8a8d92"/>`;                                                                     // мотор под рамой
    s+=`<line x1="${fx}" y1="${GY-R}" x2="${fx-10}" y2="${GY-68}" stroke="${dark}" stroke-width="2.2"/><rect x="${fx-18}" y="${GY-74}" width="16" height="6" rx="2" fill="${paint}"/><circle cx="${fx-3}" cy="${GY-71}" r="3" fill="#f2ecd8"/>`;
    s+=`<rect x="${rx+2}" y="${GY-56}" width="34" height="6" rx="3" fill="#1d1b19"/><rect x="${rx-18}" y="${GY-54}" width="20" height="3" fill="#2a2b2d"/>`;}   // седло, багажник
  return `<svg viewBox="0 0 220 100" class="car moto ${opt.anim?'anim':''}${opt.cls?' '+opt.cls:''}" role="img" aria-label="${esc(md.name||(b.scooter?'Мотороллер':'Мопед'))}"${opt.w?` style="max-width:${opt.w}px"`:''}>${s}</svg>`;}
