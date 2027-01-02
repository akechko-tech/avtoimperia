/* ================= AUDIO: music of the era + race sounds ================= */
const AU={ctx:null,on:{music:true,sfx:true},next:0,step:0,timer:0,style:'',race:null};
try{const a=JSON.parse(localStorage.getItem('avt-audio')||'null');if(a)AU.on=a;}catch(e){errQuiet(e);}
// 0.36: живая 3D-заставка снова включена у всех один раз (отзыв: «снова примитивная заставка, сделай 3D»); выключить можно в настройках
try{if(AU.on&&AU.on.demoV!==36){AU.on.demoV=36;if(AU.on.demo===false)delete AU.on.demo;localStorage.setItem('avt-audio',JSON.stringify(AU.on));}}catch(e){errQuiet(e);}
const mtof=n=>440*Math.pow(2,(n-69)/12);
function auInit(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return;}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{const c=new C();AU.ctx=c;AU.master=c.createGain();
    // 0.51, тема 10: ограничитель на выходе — эффекты, мотор и окружение шли на выход без него и в сумме могли перегружать (треск, визг)
    try{const lim=c.createDynamicsCompressor();lim.threshold.value=-5;lim.knee.value=4;lim.ratio.value=14;lim.attack.value=0.003;lim.release.value=0.16;AU.master.connect(lim);lim.connect(c.destination);AU.lim=lim;}catch(_){AU.master.connect(c.destination);}
    AU.mus=c.createGain();AU.mus.connect(AU.master);AU.fx=c.createGain();AU.fx.connect(AU.master);
    const comp=c.createDynamicsCompressor();AU.mus.disconnect();AU.mus.connect(comp);comp.connect(AU.master);
    const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noise=b;
    auApply();AU.next=c.currentTime+0.1;AU.timer=setInterval(auSched,30);}catch(e){errQuiet(e);}
  musicLoad();orchLoad();try{insLoad();}catch(e){errQuiet(e);}try{enLoad();}catch(e){errQuiet(e);}
}
function auApply(){try{localStorage.setItem('avt-audio',JSON.stringify(AU.on));}catch(e){errQuiet(e);}if(AU.ctx)musicPlay();if(!AU.ctx)return;const t=AU.ctx.currentTime;AU.mus.gain.setTargetAtTime(AU.on.music?(R?0.07:0.16):0,t,0.3);AU.fx.gain.setTargetAtTime(AU.on.sfx?0.55:0,t,0.1);}
document.addEventListener('pointerdown',auInit,{capture:true});
document.addEventListener('keydown',auInit,{capture:true});
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec);}
function vPiano(n,t,dur,v){const c=AU.ctx,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type='triangle';o2.type='sine';o.frequency.value=mtof(n);o2.frequency.value=mtof(n+12);o2.detune.value=4;
  const g2=c.createGain();g2.gain.value=0.35;o2.connect(g2);g2.connect(g);o.connect(g);f.type='lowpass';f.frequency.value=2600;g.connect(f);f.connect(AU.mus);env(g,t,0.006,v,dur*1.6);o.start(t);o2.start(t);o.stop(t+dur*1.8);o2.stop(t+dur*1.8);}
function vBass(n,t,dur,v){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=mtof(n);o.connect(g);g.connect(AU.mus);env(g,t,0.01,v,dur*1.2);o.start(t);o.stop(t+dur*1.4);}
function vNoise(t,dur,v,type,freq,dest){const c=AU.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=AU.noise;f.type=type;f.frequency.value=freq;s.connect(f);f.connect(g);g.connect(dest||AU.mus);env(g,t,0.003,v,dur);s.start(t,Math.random()*0.5);s.stop(t+dur+0.05);}
/* ---------- живые инструменты: сэмплы FluidR3_GM (фортепиано, духовые, струнные, аккордеон, банджо, ударные) ---------- */
// Каждый инструмент — одна «нарезка» mp3: ноты через малую терцию; нужная нота — ближайший сэмпл с поправкой высоты.
// Пока сэмплы не загрузились (или устройство без Web Audio) — играет старый синтезатор.
const INS={idx:null,buf:{},dead:{},loadP:null};
function insLoad(){if(INS.loadP)return INS.loadP;
  INS.loadP=new Promise(res=>{const go=()=>{INS.idx=window.SAMPLES_INDEX||null;if(!INS.idx||!AU.ctx){res(false);return;}
      const L=Object.keys(INS.idx.inst);let left=L.length;
      // сэмпл: из сети (сайт) или из pack.js (приложение открыто с file:// — там fetch не работает)
      const bytes=k=>{const P=window.SAMPLES_PACK;if(P&&P[k]){const s=atob(P[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return Promise.resolve(u.buffer);}
        return fetch('samples/'+INS.idx.inst[k].file).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();});};
      L.forEach(k=>{const I=INS.idx.inst[k];bytes(k).then(b=>new Promise((ok,no)=>AU.ctx.decodeAudioData(b,ok,no))).then(B=>{INS.buf[k]=B;
          // «пустые» ячейки (нота вне диапазона инструмента) — не брать
          const d=B.getChannelData(0),sr=B.sampleRate,n=(I.notes||I.hits||[]).length,dead=[];for(let q=0;q<n;q++){let e=0,c=0;for(let j=Math.floor(q*I.slot*sr),m=Math.min(d.length,j+Math.floor(0.4*sr));j<m;j+=7){e+=d[j]*d[j];c++;}if(c&&Math.sqrt(e/c)<0.004)dead.push(q);}INS.dead[k]=dead;})
        .catch(()=>{}).finally(()=>{if(--left<=0)res(true);});});};
    const file=location.protocol==='file:',js=(src,cb,fail)=>{try{const s=document.createElement('script');s.src=src;s.async=true;s.onload=cb;s.onerror=fail;document.head.appendChild(s);}catch(e){fail();}};
    const ready=()=>file&&!window.SAMPLES_PACK?js('samples/pack.js',go,go):go();
    if(window.SAMPLES_INDEX){ready();return;}
    js('samples/index.js',ready,()=>res(false));});
  return INS.loadP;}
// Нота инструмента: n — MIDI, t — время, dur — длина, v — громкость (0…1), dest — куда (по умолчанию музыка)
function inst(name,n,t,dur,v,dest){const I=INS.idx&&INS.idx.inst[name],B=INS.buf[name],c=AU.ctx;
  // 0.24: нет семпла — тишина, а не «пиканье» генератора
  if(!I||!B||!c)return;
  const notes=I.notes,dead=INS.dead[name]||[];let k=-1,bd=1e9;for(let q=0;q<notes.length;q++){if(dead.includes(q))continue;const d=Math.abs(n-notes[q]);if(d<bd){bd=d;k=q;}}if(k<0)return;
  const src=c.createBufferSource(),g=c.createGain(),rate=Math.pow(2,(n-notes[k])/12);src.buffer=B;src.playbackRate.value=rate;src.connect(g);g.connect(dest||AU.mus);
  const hold=I.hold||1.2,end=Math.min(I.slot-0.06,Math.max(0.12,Math.min(dur,hold)+0.35)),rel=Math.min(0.25,0.06+dur*0.08);
  g.gain.setValueAtTime(v,t);if(dur<hold){g.gain.setValueAtTime(v,t+dur);g.gain.setTargetAtTime(0.0001,t+dur,rel/3);}
  src.start(t,k*I.slot,end);}
// Ударные: kick, snare, rim, hat, hatp, crash, ride, wood, tri, tamb, clap, brush, tom, cym
function drum(name,t,v,dest){const I=INS.idx&&INS.idx.inst.drums,B=INS.buf.drums,c=AU.ctx;
  if(!I||!B||!c){if(name==='kick')vKick(t,v*0.6);else vNoise(t,name==='crash'||name==='cym'?0.4:0.07,v*0.25,name==='snare'||name==='brush'?'bandpass':'highpass',name==='snare'?1800:7000,dest);return;}
  const k=I.hits.indexOf(name);if(k<0)return;const src=c.createBufferSource(),g=c.createGain();src.buffer=B;src.connect(g);g.connect(dest||AU.mus);g.gain.value=v;src.start(t,k*I.slot,I.slot-0.05);}
// Оркестровки танцев эпохи: мелодия, подголосок, аккорды, бас, ударные
const ARR={rag:{mel:'honky',ch:'piano',bass:'piano',dr:0},cake:{mel:'piano',ch:'banjo',bass:'tuba',dr:1},march:{mel:'cornet',mel2:'trumpet',ch:'trombone',bass:'tuba',dr:2},
  waltz:{mel:'violin',ch:'pizz',bass:'bass',dr:0},tango:{mel:'accordion',mel2:'violin',ch:'piano',bass:'bass',dr:0},fox:{mel:'clarinet',ch:'banjo',bass:'tuba',dr:3},
  charl:{mel:'trumpet',mel2:'clarinet',ch:'banjo',bass:'tuba',dr:4},jazz:{mel:'clarinet',mel2:'trumpet',ch:'piano',bass:'bass',dr:5},
  hymn:{mel:'trumpet',ch:'trombone',bass:'tuba',dr:0},
  /* 0.60: свинг, буги-вуги, мюзет, баллада, рок-н-ролл — если нет записи оркестра, мелодию ведут инструменты из набора */
  swing:{mel:'trumpet',mel2:'clarinet',ch:'piano',bass:'bass',dr:5},boogie:{mel:'piano',ch:'piano',bass:'piano',dr:0},musette:{mel:'accordion',mel2:'violin',ch:'banjo',bass:'bass',dr:0},
  ballad:{mel:'clarinet',mel2:'violin',ch:'strings',bass:'bass',dr:0},rock:{mel:'trumpet',mel2:'organ',ch:'piano',bass:'bass',dr:5}};/* 0.41: гимн на церемонии — духовой оркестр, без ударных */
function vKick(t,v){const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(45,t+0.12);o.connect(g);g.connect(AU.mus);env(g,t,0.004,v,0.2);o.start(t);o.stop(t+0.3);}
const CH={M:[0,4,7],D:[0,4,7,10],m:[0,3,7],m7:[0,3,7,10],M6:[0,4,7,9]};
const STY={
  rag:{bpm:96,div:4,swing:0,prog:[[0,'M'],[0,'M'],[7,'D'],[7,'D'],[0,'M'],[0,'D'],[5,'M'],[5,'m'],[0,'M'],[9,'D'],[2,'D'],[7,'D'],[0,'M'],[7,'D'],[0,'M'],[0,'M']],key:60},
  march:{bpm:112,div:2,swing:0,prog:[[0,'M'],[0,'M'],[7,'D'],[7,'D'],[7,'D'],[7,'D'],[0,'M'],[0,'M'],[5,'M'],[5,'M'],[0,'M'],[9,'D'],[2,'D'],[7,'D'],[0,'M'],[0,'M']],key:58},
  jazz:{bpm:128,div:2,swing:0.62,prog:[[0,'D'],[5,'D'],[0,'D'],[0,'D'],[5,'D'],[5,'D'],[0,'D'],[9,'D'],[2,'m7'],[7,'D'],[0,'M6'],[7,'D']],key:65},
  // 0.14: новые танцы эпохи — вальс, кекуок, танго, фокстрот, чарльстон
  waltz:{bpm:160,div:1,beats:3,prog:[[0,'M'],[0,'M'],[7,'D'],[7,'D'],[7,'D'],[7,'D'],[0,'M'],[0,'M'],[5,'M'],[5,'M'],[0,'M'],[0,'M'],[2,'D'],[7,'D'],[0,'M'],[0,'M']],key:62},
  cake:{bpm:94,div:4,beats:2,prog:[[0,'M'],[0,'M'],[7,'D'],[7,'D'],[0,'M'],[0,'M'],[5,'M'],[5,'M'],[0,'M'],[9,'D'],[2,'D'],[7,'D'],[0,'M'],[7,'D'],[0,'M'],[0,'M']],key:65},
  tango:{bpm:116,div:4,beats:2,prog:[[0,'m'],[0,'m'],[7,'D'],[7,'D'],[7,'D'],[7,'D'],[0,'m'],[0,'m'],[5,'m'],[5,'m'],[0,'m'],[0,'m'],[7,'D'],[7,'D'],[0,'m'],[0,'m']],key:57},
  fox:{bpm:116,div:2,beats:4,swing:0.58,prog:[[0,'M6'],[9,'m7'],[2,'m7'],[7,'D'],[0,'M6'],[9,'m7'],[2,'m7'],[7,'D'],[5,'M6'],[5,'m'],[0,'M6'],[9,'D'],[2,'m7'],[7,'D'],[0,'M6'],[0,'M6']],key:63},
  charl:{bpm:132,div:2,beats:4,swing:0.55,prog:[[4,'D'],[4,'D'],[9,'D'],[9,'D'],[2,'D'],[2,'D'],[7,'D'],[7,'D'],[0,'M6'],[0,'M6'],[4,'D'],[4,'D'],[9,'D'],[2,'D'],[7,'D'],[0,'M6']],key:60}
};
// Свои мелодии «Автоимперии» (сочинены для игры): ноты по шестнадцатым (марш, регтайм, танго) или четвертям (вальс); «-» — тянуть, «.» — пауза
// 0.38: марш сочинён заново — пунктирный ритм, ясная линия с кульминацией и своё трио; оркестровка — духовой оркестр без лишних слоёв (была «какофония»)
const TUNES={
  avto:{name:'«Автоимперия», марш',bpm:116,div:4,beats:4,sty:'march',y:1895,
    mel:'C5 - - D5 E5 - - F5 G5 - - - E5 - C5 - | D5 - - E5 F5 - - G5 B5 - - - - - - - | C6 - - B5 C6 - D6 - E6 - - - C6 - G5 - | A5 - - G5 F5 - E5 - D5 - - - - - . . | C5 - - D5 E5 - - F5 G5 - - - E5 - C5 - | F5 - - G5 A5 - - C6 A5 - - - F5 - - - | G5 - - A5 B5 - C6 - D6 - - - B5 - G5 - | C6 - - - - - - - . . . . G4 - - - | E5 - - A5 C6 - - B5 A5 - - - E5 - - - | F5 - - A5 D6 - - C6 A5 - - - F5 - - - | G5 - - B5 D6 - - F6 D6 - B5 - G5 - - - | C6 - - - - - - - E5 - F5 - G5 - - - | C5 - - D5 E5 - - F5 G5 - - - E5 - C5 - | A5 - - G5 A5 - - C6 F6 - - - C6 - A5 - | G5 - - A5 B5 - - D6 F6 - E6 - D6 - B5 - | C6 - - - - - - - - - - - . . . .',
    ch:'C G7 C G7 C F G7 C Am Dm G7 C C F G7 C',
    // 0.38: трио (напевная вторая часть в субдоминанте) — в оркестровой записи звучит тихо, потом торжественно
    trio:'A4 - - - - - - - C5 - - - F5 - - - | A5 - - - - - - - G5 - - - F5 - - - | E5 - - - - - - - G5 - - - Bb5 - - - | G5 - - - - - - - - - - - - - - - | E5 - - - - - - - G5 - - - C6 - - - | Bb5 - - - - - - - G5 - - - E5 - - - | F5 - - - - - - - A5 - - - C6 - - - | A5 - - - - - - - - - - - . . . . | A5 - - - - - - - C6 - - - Eb6 - - - | D6 - - - - - - - Bb5 - - - F5 - - - | A5 - - - - - - - F5 - - - C5 - - - | D5 - - - - - - - F#5 - - - A5 - - - | Bb5 - - - - - - - D6 - - - G5 - - - | E5 - - - - - - - G5 - - - Bb5 - - - | A5 - - - - - - - F5 - - - C5 - - - | F5 - - - - - - - - - - - - - - -',
    tch:'F F C7 C7 C7 C7 F F F7 Bb F D7 Gm C7 F F'},
  reel:{name:'«Кинохроника», регтайм',bpm:96,div:4,beats:2,sty:'rag',y:1899,
    mel:'A5 - C6 A5 - F5 - . | G5 A5 - F5 - . C5 - | Bb5 - G5 E5 - C5 - . | A5 - - - F5 - . . | A5 - C6 A5 - F5 - A5 | F#5 A5 - D6 - C6 A5 - | Bb5 - G5 D5 - G5 - Bb5 | A5 - - - G5 - . . | D6 - Bb5 F5 - Bb5 - D6 | C6 - A5 F5 - A5 - C6 | B5 - G5 D5 - F5 - B5 | C6 - - - Bb5 - G5 - | A5 - C6 A5 - F5 - A5 | F#5 - A5 D6 - C6 - A5 | G5 - Bb5 E5 - G5 - C5 | F5 - - - - - . .',
    ch:'F F C7 F F D7 Gm C7 Bb F G7 C7 F D7 C7 F'},
  valse:{name:'«Вальс гонщиков»',bpm:150,div:1,beats:3,sty:'waltz',y:1895,
    mel:'A4 D5 F#5 | A5 - - | G5 F#5 E5 | A5 - - | G5 E5 C#5 | E5 - - | F#5 E5 D5 | F#5 - - | B5 - A5 | G5 - D5 | F#5 - E5 | D5 - A4 | B4 D5 G#5 | A5 - G5 | F#5 - E5 | D5 - -',
    ch:'D D A7 A7 A7 A7 D D G G D D E7 A7 D D'},
  tango:{name:'«Танго мотора»',bpm:112,div:4,beats:2,sty:'tango',y:1913,
    mel:'E5 - - A5 - - C6 B5 | A5 - - - - . E5 - | G#5 - - B5 - - D6 C6 | B5 - - - - . E5 - | D6 - - B5 - - G#5 E5 | B5 - - - - . . . | C6 - - A5 - - E5 C5 | A5 - - - - . . . | F5 - - A5 - - D6 C6 | A5 - - - - . F5 - | E5 - - A5 - - C6 E6 | C6 - - - - . . . | B5 - - G#5 - - E5 D5 | E5 - - G#5 - - B5 D6 | C6 - - B5 - - A5 G#5 | A5 - - - - - . .',
    ch:'Am Am E7 E7 E7 E7 Am Am Dm Dm Am Am E7 E7 Am Am'},
  // 0.41: гимны на вручении призов (мелодии народные, записаны по нотам; звучат без сети). cue — только церемония, не плейлист
  hymn_uk:{name:'«God Save the King»',bpm:92,div:2,beats:3,sty:'hymn',y:1745,cue:1,passes:1,k:-2,
    mel:'G4 - G4 - A4 - | F#4 - - G4 A4 - | B4 - B4 - C5 - | B4 - - A4 G4 - | A4 - G4 - F#4 - | G4 - - - - - | D5 - D5 - D5 - | D5 - - C5 B4 - | C5 - C5 - C5 - | C5 - - B4 A4 - | B4 - C5 B4 A4 G4 | B4 - - C5 D5 - | E5 C5 B4 - A4 - | G4 - - - - -',
    ch:'G D7 G G D7 G G G C D7 G G D7 G'},
  hymn_fr:{name:'«Марсельеза»',bpm:104,div:4,beats:4,sty:'hymn',y:1792,cue:1,passes:1,k:-2,
    mel:'. . . . . . . . . . . . D4 - - D4 | G4 - - - G4 - - - A4 - - - A4 - - - | D5 - - - - - B4 - G4 - - G4 B4 - - G4 | E5 - - - C6 - - - - - - - A5 - - F#5 | G5 - - - - - - - . . . . D4 - - D4 | G4 - - - G4 - - - A4 - - - A4 - - - | D5 - - - - - B4 - G4 - - G4 B4 - - G4 | E5 - - - C6 - - - - - - - A5 - - F#5 | G5 - - - - - - - - - - - . . . .',
    ch:'D7 G G D7 G G G D7 G'},
  // 0.60, этап 6, часть 3: свои пьесы новых стран — чешская полька для духового оркестра, шведский вальс, японский марш на пентатонике «ёнануки» (без четвёртой и седьмой ступени)
  polka:{name:'«Полька из Болеслава»',bpm:122,div:4,beats:4,sty:'march',y:1900,soft:1,
    mel:'E5 - G5 - C6 - G5 - E5 - G5 - C6 - - - | B5 - C6 - D6 - C6 - B5 - A5 - G5 - - - | F5 - G5 - B5 - G5 - F5 - G5 - B5 - - - | A5 - B5 - C6 - B5 - A5 - G5 - F5 - - - | D5 - F5 - B5 - F5 - D5 - F5 - B5 - - - | C6 - B5 - A5 - G5 - F5 - E5 - D5 - - - | E5 - G5 - C6 - G5 - E5 - D5 - C5 - - - | C5 - - - G5 - - - C6 - - - . . . . | E5 - G5 - Bb5 - G5 - E5 - G5 - Bb5 - - - | A5 - C6 - F6 - C6 - A5 - C6 - F6 - - - | D6 - C6 - A5 - F5 - D6 - C6 - A5 - - - | G5 - E5 - C5 - E5 - G5 - - - C6 - - - | B5 - - - A5 - - - G5 - F5 - D5 - - - | F5 - E5 - D5 - E5 - F5 - G5 - A5 - B5 - | C6 - - - G5 - - - E5 - - - G5 - - - | C6 - - - - - - - . . . . . . . .',
    ch:'C C G7 G7 G7 G7 C C C7 F F C G7 G7 C C',
    trio:'A5 - - - C6 - - - A5 - - - F5 - - - | G5 - - - A5 - - - Bb5 - - - A5 - - - | G5 - - - Bb5 - - - G5 - - - E5 - - - | C6 - - - Bb5 - - - A5 - - - G5 - - - | E5 - - - G5 - - - Bb5 - - - D6 - - - | C6 - - - Bb5 - - - G5 - - - E5 - - - | F5 - - - A5 - - - C6 - - - A5 - - - | F5 - - - - - - - . . . . C5 - - - | A5 - - - C6 - - - Eb6 - - - C6 - - - | D6 - - - - - - - Bb5 - - - F5 - - - | D6 - - - C6 - - - Bb5 - - - D6 - - - | C6 - - - A5 - - - F5 - - - A5 - - - | G5 - - - A5 - - - Bb5 - - - C6 - - - | D6 - - - C6 - - - Bb5 - - - G5 - - - | A5 - - - - - - - C6 - - - A5 - - - | F5 - - - - - - - - - - - . . . .',
    tch:'F F C7 C7 C7 C7 F F F7 Bb Bb F C7 C7 F F'},
  vals_se:{name:'«Вальс у Гёта-Эльв»',bpm:144,div:1,beats:3,sty:'waltz',y:1905,
    mel:'E5 - B4 | E5 F#5 G5 | F#5 - D5 | B4 - - | C5 - A4 | C5 D5 E5 | D5 - B4 | G4 - - | E5 - B4 | E5 F#5 G5 | A5 - F#5 | D6 - - | C6 B5 A5 | G5 - F#5 | E5 - - | E5 - .',
    ch:'Em Em B7 B7 Am Am G G Em Em D D Am B7 Em Em'},
  march_jp:{name:'«Марш Иокогамы»',bpm:112,div:4,beats:4,sty:'march',y:1900,soft:1,
    mel:'C5 - - D5 E5 - - G5 A5 - - - G5 - E5 - | G5 - - A5 C6 - - A5 G5 - - - - - . . | D5 - - E5 G5 - - A5 G5 - - - E5 - D5 - | E5 - - D5 C5 - - - - - - - . . . . | A5 - - G5 E5 - - G5 A5 - - - C6 - A5 - | G5 - - E5 D5 - - E5 G5 - - - - - . . | D5 - - E5 G5 - - A5 D6 - - - C6 - A5 - | C6 - - - - - - - . . . . G5 - - - | C6 - - A5 G5 - - E5 G5 - - - A5 - C6 - | A5 - - G5 E5 - - D5 E5 - - - - - . . | D5 - - E5 G5 - - A5 G5 - - - E5 - D5 - | G5 - - - A5 - - - G5 - E5 - D5 - - - | C5 - - D5 E5 - - G5 A5 - - - G5 - E5 - | A5 - - C6 D6 - - C6 A5 - - - G5 - E5 - | D5 - - E5 G5 - - A5 G5 - - - D5 - - - | C5 - - - - - - - . . . . . . . .',
    ch:'C C G7 C Am C G7 C C Am Dm7 G7 C Am G7 C'},
  // 0.60, этап 12: пьесы 1930–1950-х — свинг биг-бэнда, буги-вуги, вальс-мюзет, баллада, рок-н-ролл, марш автозавода, военный вальс
  swing:{name:'«Свинг сборочной линии»',bpm:160,div:2,beats:4,sty:'swing',y:1936,
    mel:'C5 - D5 F5 - - A5 - | G5 F#5 - D5 - . . . | Bb4 - D5 F5 - - Bb5 - | A5 G5 - E5 - . . . | C5 - D5 F5 - - A5 - | C6 A5 - F#5 - . D5 - | E5 - G5 Bb5 - A5 G5 - | F5 - - - . . . . | D5 - F5 G5 - D5 F5 - | Db5 - F5 Ab5 - - F5 - | B4 - D5 F5 - - G5 - | Bb5 - A5 G5 - E5 C5 - | C5 - D5 F5 - - A5 - | C6 A5 - F#5 - . D5 - | G5 - Bb5 C6 - Bb5 G5 E5 | F5 - - - - . . .',
    ch:'F6 D7 Gm7 C7 F6 D7 C7 F6 Bb6 Bbm G7 C7 F6 D7 C7 F6'},
  boogie:{name:'«Буги-вуги ремонтной ямы»',bpm:150,div:2,beats:4,sty:'boogie',y:1938,
    mel:'C5 Eb5 E5 G5 - . A5 G5 | Bb5 - G5 - E5 - C5 - | C5 Eb5 E5 G5 - . A5 G5 | Bb5 - C6 - Bb5 G5 - . | F5 Ab5 A5 C6 - . D6 C6 | Eb6 - C6 - A5 - F5 - | C5 Eb5 E5 G5 - . A5 G5 | Bb5 - G5 - E5 - C5 - | D6 - B5 - G5 - F5 - | C6 - A5 - F5 - Eb5 - | E5 G5 - C6 - Bb5 G5 - | G5 - B5 - D6 - . .',
    ch:'C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7'},
  musette:{name:'«Мюзет у заставы»',bpm:176,div:2,beats:3,sty:'musette',y:1934,
    mel:'D5 Eb5 D5 C#5 D5 G5 | Bb5 - - - A5 G5 | F#5 G5 F#5 E5 F#5 A5 | C6 - - - Bb5 A5 | A5 Bb5 A5 G#5 A5 C6 | D6 - C6 - Bb5 A5 | Bb5 - G5 - D5 - | G5 - - - . . | G5 Ab5 G5 F#5 G5 C6 | Eb6 - - - D6 C6 | D6 Eb6 D6 C#6 D6 Bb5 | G5 - - - A5 Bb5 | C#6 - - A5 G5 E5 | F#5 - A5 - C6 - | Bb5 - A5 - G5 D5 | G5 - - - . .',
    ch:'Gm Gm D7 D7 D7 D7 Gm Gm Cm Cm Gm Gm A7 D7 Gm Gm'},
  ballad:{name:'«Огни шоссе», баллада',bpm:72,div:2,beats:4,sty:'ballad',y:1947,
    mel:'G4 - Bb4 - Eb5 - - D5 | C5 - - - G4 - . . | Ab4 - C5 - F5 - - Eb5 | D5 - - - - - . . | G4 - Bb4 - Eb5 - G5 - | G5 - E5 - Bb4 - C5 - | Ab5 - G5 - F5 - Eb5 - | D5 - - - . . Bb4 - | C5 - Eb5 - F5 - Ab5 - | Eb5 - - - B4 - Ab4 - | G4 - Bb4 - Eb5 - G5 - | G5 - - - E5 - . . | F5 - - - A5 - C6 - | Bb5 - Ab5 - F5 - D5 - | Eb5 - - - G5 - - F5 | Eb5 - - - - - . .',
    ch:'Eb6 Cm7 Fm7 Bb7 Eb6 C7 Fm7 Bb7 Ab6 Abm Eb6 C7 F7 Bb7 Eb6 Eb6'},
  rock:{name:'«Рок-н-ролл на автостраде»',bpm:168,div:2,beats:4,sty:'rock',y:1955,
    mel:'G4 - G4 Bb4 B4 - D5 - | E5 - D5 - B4 - G4 - | G4 - G4 Bb4 B4 - D5 - | F5 - E5 - D5 - B4 - | C5 - C5 Eb5 E5 - G5 - | A5 - G5 - E5 - C5 - | G4 - G4 Bb4 B4 - D5 - | E5 - D5 - B4 - G4 - | A5 - - - F#5 - D5 - | G5 - - - E5 - C5 - | D5 - B4 - D5 - G5 - | F#5 - A5 - . . . .',
    ch:'G7 G7 G7 G7 C7 C7 G7 G7 D7 C7 G7 D7'},
  march_su:{name:'«Марш автозавода»',bpm:120,div:4,beats:4,sty:'march',y:1932,soft:1,
    mel:'G4 - - G4 C5 - - - E5 - - - G5 - - - | F5 - - E5 D5 - - - B4 - - - G4 - - - | C5 - - D5 E5 - - - G5 - - - C6 - - - | B5 - - - - - - - . . . . G5 - - - | A5 - - G5 F5 - - - E5 - - - A5 - - - | D5 - - - F5 - - - A5 - - - D6 - - - | B5 - - A5 G5 - - - F5 - - - D5 - - - | C5 - - - - - - - . . . . G4 - - - | A4 - - A4 C5 - - - F5 - - - A5 - - - | G5 - - - E5 - - - C5 - - - E5 - - - | F#5 - - G5 A5 - - - D6 - - - C6 - - - | B5 - - - - - - - G5 - - - . . . . | E5 - - F5 G5 - - - C6 - - - E6 - - - | C6 - - B5 A5 - - - E5 - - - A5 - - - | G5 - - - F5 - - - D5 - - - B4 - - - | C5 - - - - - - - . . . . . . . .',
    ch:'C G7 C G7 Am Dm G7 C F C D7 G7 C Am G7 C',
    trio:'A4 - - - - - - - C5 - - - F5 - - - | A5 - - - - - - - G5 - - - F5 - - - | G5 - - - - - - - E5 - - - C5 - - - | Bb4 - - - - - - - . . . . C5 - - - | E5 - - - - - - - G5 - - - Bb5 - - - | A5 - - - G5 - - - E5 - - - G5 - - - | F5 - - - - - - - A5 - - - C6 - - - | A5 - - - - - - - . . . . F5 - - - | D6 - - - - - - - Bb5 - - - F5 - - - | D5 - - - F5 - - - Bb5 - - - D6 - - - | C6 - - - - - - - A5 - - - F5 - - - | F#5 - - - A5 - - - C6 - - - A5 - - - | Bb5 - - - - - - - G5 - - - D5 - - - | E5 - - - G5 - - - Bb5 - - - E5 - - - | F5 - - - A5 - - - C6 - - - A5 - - - | F5 - - - - - - - . . . . . . . .',
    tch:'F F C7 C7 C7 C7 F F Bb Bb F D7 Gm C7 F F'},
  vals_war:{name:'«Вальс в затемнённом городе»',bpm:132,div:1,beats:3,sty:'waltz',y:1942,
    mel:'E5 A5 C6 | B5 - A5 | G#5 - E5 | B5 - - | D6 C6 B5 | G#5 - B5 | A5 - E5 | C5 - - | D5 F5 A5 | D6 - C6 | C6 B5 A5 | E5 - - | D#5 F#5 A5 | G#5 - B5 | A5 - E5 | A4 - -',
    ch:'Am Am E7 E7 E7 E7 Am Am Dm Dm Am Am B7 E7 Am Am'},
  hymn_us:{name:'«The Star-Spangled Banner»',bpm:88,div:4,beats:3,sty:'hymn',y:1814,cue:1,passes:1,k:-2,
    mel:'. . . . . . . . F4 - - D4 | Bb3 - - - D4 - - - F4 - - - | Bb4 - - - - - - - D5 - C5 - | Bb4 - - - D4 - - - E4 - - - | F4 - - - - - - - F4 - F4 - | D5 - - - - - C5 - Bb4 - - - | A4 - - - - - - - G4 - A4 - | Bb4 - - - Bb4 - - - F4 - - - | D4 - - - Bb3 - - - - - - -',
    ch:'Bb Bb Bb Bb F7 Bb F7 Bb Bb'}
};
function noteMidi(t){const m=/^([A-G])(#|b)?(\d)$/.exec(t);if(!m)return 60;return {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(+m[3]+1)*12;}
function chordOf(t){const m=/^([A-G])(#|b)?(.*)$/.exec(t);const pc=({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12)%12;return [60+pc,({'':'M',m:'m','7':'D',m7:'m7','6':'M6'})[m[3]]||'M'];}
const MUSIC_Q=[
 ['Daisy Bell Bicycle Built for Two Edison',1895,'song'],['Washington Post march',1895,'march'],['Semper Fidelis march',1896,'march'],['Stars and Stripes Forever',1897,'march'],
 ['Maple Leaf Rag',1899,'rag'],['Over the Waves Rosas waltz',1900,'waltz'],['Skaters Waltz Waldteufel',1900,'waltz'],['Peacherine Rag',1901,'rag'],
 ['The Entertainer Joplin',1902,'rag'],['Elite Syncopations',1902,'rag'],['Weeping Willow rag',1903,'rag'],['Entry of the Gladiators',1904,'march'],
 ['In My Merry Oldsmobile',1905,'song'],['Merry Widow Waltz',1906,'waltz'],['Dill Pickles rag',1906,'rag'],['Frog Legs Rag',1906,'rag'],
 ['Pineapple Rag',1908,'rag'],['Black and White Rag',1908,'rag'],['Take Me Out to the Ball Game 1908',1908,'song'],['Shine On Harvest Moon',1909,'song'],
 ['By the Light of the Silvery Moon',1909,'song'],['Solace Joplin',1909,'rag'],['Grace and Beauty rag',1909,'rag'],['Temptation Rag',1909,'rag'],
 ['Come Josephine in My Flying Machine',1910,'song'],['Alexanders Ragtime Band',1911,'song'],['Its a Long Way to Tipperary',1914,'march'],['Colonel Bogey March',1914,'march'],
 ['Keep the Home Fires Burning',1915,'song'],['Pack Up Your Troubles',1915,'song'],['Over There 1917',1917,'march'],['Livery Stable Blues',1917,'jazz'],
 ['Tiger Rag Original Dixieland Jass Band',1918,'jazz'],['Darktown Strutters Ball',1917,'jazz'],['Swanee Jolson',1920,'song'],['Crazy Blues Mamie Smith',1920,'jazz'],
 ['Whispering Paul Whiteman',1920,'jazz'],['Royal Garden Blues',1920,'jazz'],['Aint We Got Fun',1921,'song'],['Yes We Have No Bananas',1923,'song'],
 ['Dipper Mouth Blues',1923,'jazz'],['Wolverine Blues',1923,'jazz'],['Rhapsody in Blue 1924',1924,'jazz'],['Charleston 1925',1925,'jazz'],
 ['Sweet Georgia Brown 1925',1925,'jazz'],['Bye Bye Blackbird Gene Austin',1926,'song'],['Black Bottom Stomp',1926,'jazz'],['West End Blues',1928,'jazz'],
 ['Liberty Bell march Sousa',1895,'march'],['El Capitan march Sousa',1896,'march'],['The Thunderer Sousa',1895,'march'],['Under the Double Eagle march',1897,'march'],
 ['Radetzky March',1900,'march'],['Alte Kameraden',1899,'march'],['National Emblem march',1906,'march'],['Anchors Aweigh',1907,'march'],['Blaze Away march',1902,'march'],
 ['Sambre et Meuse',1905,'march'],['Marche Lorraine',1908,'march'],['Pomp and Circumstance Elgar',1902,'march'],['The Great Little Army Alford',1916,'march'],
 ['Original Rags Joplin',1899,'rag'],['Swipesy cakewalk',1900,'rag'],['At a Georgia Camp Meeting',1898,'rag'],['The Cascades Joplin',1904,'rag'],['The Chrysanthemum Joplin',1904,'rag'],
 ['Gladiolus Rag',1907,'rag'],['Wall Street Rag',1909,'rag'],['Twelfth Street Rag',1914,'rag'],['Magnetic Rag Joplin',1914,'rag'],['Nola Arndt',1916,'rag'],['Kitten on the Keys',1921,'rag'],
 ['Blue Danube waltz',1900,'waltz'],['Emperor Waltz Strauss',1905,'waltz'],['Gold and Silver waltz Lehar',1902,'waltz'],['Estudiantina waltz',1900,'waltz'],['Wiener Blut',1905,'waltz'],
 ['Valse triste Sibelius',1904,'waltz'],['Bethena waltz Joplin',1905,'waltz'],['Destiny waltz Baynes',1912,'waltz'],['Missouri Waltz',1916,'waltz'],
 ['Hello Ma Baby',1899,'song'],['Bill Bailey Wont You Please Come Home',1902,'song'],['Give My Regards to Broadway',1904,'song'],['Yankee Doodle Boy Billy Murray',1904,'song'],
 ['Meet Me in St Louis 1904',1904,'song'],['Wait Till the Sun Shines Nellie',1905,'song'],['Glow Worm Lincke',1907,'song'],['Beside the Seaside',1909,'song'],['Row Row Row 1912',1912,'song'],
 ['Ballin the Jack',1913,'song'],['Poor Butterfly',1917,'song'],['K-K-K-Katy',1918,'song'],['Dardanella',1919,'song'],['Avalon Al Jolson',1920,'song'],['April Showers Jolson',1921,'song'],
 ['Toot Toot Tootsie',1922,'song'],['Tea for Two 1925',1925,'song'],['Aint She Sweet 1927',1927,'song'],
 ['La Madelon',1914,'song'],['Frou-frou chanson',1898,'song'],['La Petite Tonkinoise',1906,'song'],['Sous les ponts de Paris',1913,'song'],['Mon homme Mistinguett',1920,'song'],['Valencia Mistinguett',1926,'song'],
 ['O Sole Mio Caruso',1905,'song'],['Funiculi Funicula',1900,'song'],['Santa Lucia Caruso',1910,'song'],['Vesti la giubba Caruso',1907,'song'],['Torna a Surriento',1905,'song'],
 ['Burlington Bertie',1900,'song'],['Hold Your Hand Out Naughty Boy',1913,'song'],['Berliner Luft Lincke',1904,'song'],
 ['Memphis Blues',1912,'jazz'],['St Louis Blues 1914',1915,'jazz'],['Clarinet Marmalade',1918,'jazz'],['At the Jazz Band Ball',1918,'jazz'],['Fidgety Feet',1918,'jazz'],
 ['Canal Street Blues King Oliver',1923,'jazz'],['King Porter Stomp Morton',1923,'jazz'],['Tin Roof Blues',1923,'jazz'],['Jelly Roll Blues',1924,'jazz'],['Heebie Jeebies Armstrong',1926,'jazz'],
 ['Muskrat Ramble',1926,'jazz'],['Potato Head Blues',1927,'jazz'],['Singin the Blues Bix',1927,'jazz'],['Weather Bird',1928,'jazz'],
 ['In the Good Old Summer Time',1902,'song'],['Sweet Adeline',1903,'song'],['Sidewalks of New York',1895,'song'],['A Hot Time in the Old Town',1896,'song'],['My Wild Irish Rose',1899,'song'],['Hiawatha Moret intermezzo',1902,'rag'],
 ['Creole Belles',1900,'rag'],['Smoky Mokes',1899,'rag'],['Whistling Rufus',1899,'rag'],['Under the Bamboo Tree',1902,'song'],['Oh You Beautiful Doll',1911,'song'],['Everybodys Doin It',1911,'song'],
 ['Waiting for the Robert E Lee',1912,'song'],['When Irish Eyes Are Smiling',1912,'song'],['Peg o My Heart',1913,'song'],['Ragtime Cowboy Joe',1912,'song'],['Too Much Mustard',1913,'rag'],['Castle Walk Europe',1914,'jazz'],
 ['Down Home Rag',1913,'rag'],['El Choclo tango',1913,'tango'],['La Cumparsita',1917,'tango'],['La Morocha tango',1905,'tango'],['Rodriguez Pena tango',1911,'tango'],['El Entrerriano tango',1897,'tango'],
 ['Hindustan 1918',1918,'song'],['Till We Meet Again 1918',1918,'song'],['Smiles 1917',1917,'song'],['Japanese Sandman',1920,'jazz'],['Margie 1920',1920,'song'],['Stumbling Confrey',1922,'jazz'],
 ['Chicago That Toddling Town',1922,'song'],['Three OClock in the Morning waltz',1922,'waltz'],['Somebody Stole My Gal',1923,'jazz'],['Everybody Loves My Baby',1924,'jazz'],['Yes Sir Thats My Baby',1925,'song'],['Five Foot Two Eyes of Blue',1925,'song'],
 ['Amur Waves waltz',1906,'waltz'],['On the Hills of Manchuria waltz',1906,'waltz'],['Farewell of Slavianka',1912,'march'],['Waves of the Danube Ivanovici',1900,'waltz'],['Tales from the Vienna Woods',1900,'waltz'],['Voices of Spring Strauss',1900,'waltz'],
 ['Florentiner March Fucik',1907,'march'],['Invercargill march',1909,'march'],['Caissons Go Rolling Along',1918,'march'],['Mademoiselle from Armentieres',1918,'song'],['St Louis Tickle',1904,'rag'],['Cannon Ball Rag',1905,'rag'],
 ['Nobody Bert Williams',1905,'song']];
const ST_NAME={rag:'регтайм',march:'марш',jazz:'джаз',song:'песня',waltz:'вальс',tango:'танго',cake:'кекуок',fox:'фокстрот',charl:'чарльстон',swing:'свинг',boogie:'буги-вуги',musette:'мюзет',ballad:'баллада',rock:'рок-н-ролл'},ST_DEFY={rag:1905,march:1915,jazz:1922,song:1910,waltz:1900,tango:1914};
// 0.18: в гонке по умолчанию без музыки — слышно мотор, шины и толпу; включается кнопкой ♪ в гонке или в настройках
if(!AU.on.mode)AU.on.mode='era';if(AU.on.race===undefined||!AU.on.v18){AU.on.race=false;AU.on.v18=1;}
AU.tracks={};AU.el=null;AU.pl=[];AU.idx=0;AU.paused=false;AU.synth=null;AU.errs=0;
const musKey=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').split(' ').filter(w=>w.length>3&&!/^(1\d{3}|rag|blues|march|waltz|band|original)$/.test(w));
async function musicLoad(){
  if(window.MUSIC_MANIFEST){AU.tracks=window.MUSIC_MANIFEST;musBuild(true);return;}
  try{const c=JSON.parse(localStorage.getItem('avt-mus')||'null');if(c&&c.v===5&&Date.now()-c.t<20*864e5){AU.tracks=c.tr;musBuild(true);return;}}catch(e){errQuiet(e);}
  // 0.24: пока ищем записи на Викискладе (это небыстро), уже играют свои записи оркестра — они рядом с игрой
  if(!AU.pl.length)musBuild(true);
  try{
    const api='https://commons.wikimedia.org/w/api.php?format=json&origin=*&action=query';const au=document.createElement('audio');const ogg=!!au.canPlayType('audio/ogg; codecs=vorbis');
    const found=[];let qi=0;
    const worker=async()=>{while(qi<MUSIC_Q.length){const [q,y,st]=MUSIC_Q[qi++];
      try{const sr=await fetch(api+'&list=search&srnamespace=6&srlimit=4&srsearch='+encodeURIComponent(q+' filetype:audio')).then(r=>r.json());
        const kw=musKey(q);const t=((sr.query||{}).search||[]).map(x=>x.title).filter(t=>!/midi|\.mid\b|ringtone|dectalk|slowed|remix|synth|vocoder|pronunciation|prononciation|lingua libre/i.test(t)&&!/^File:(LL-Q\d|[A-Z][a-z](-[a-z]{2})?-)/.test(t)&&(!kw.length||kw.filter(w=>t.toLowerCase().includes(w)).length>=(kw.length>=3?2:1)));
        if(t.length)found.push({q,y,st,titles:t.slice(0,2)});}catch(e){errQuiet(e);}}};
    await Promise.all([0,1,2,3,4,5].map(worker));
    const all=[...new Set(found.flatMap(f=>f.titles))],info={};
    for(let i=0;i<all.length;i+=40){const vi=await fetch(api+'&prop=videoinfo&viprop=url|size|mime|derivatives|extmetadata&titles='+encodeURIComponent(all.slice(i,i+40).join('|'))).then(r=>r.json());
      Object.values((vi.query||{}).pages||{}).forEach(p=>{if(p.videoinfo)info[p.title]=p.videoinfo[0];});}
    const out={};const seen=new Set();
    for(const f of found){for(const t of f.titles){const v=info[t];if(!v||v.size>14e6||v.size<150e3||seen.has(t))continue;
      const lic=(((v.extmetadata||{}).LicenseShortName||{}).value||'');if(!/public domain|pd|cc/i.test(lic))continue;
      const mp3=(v.derivatives||[]).find(d=>/mpeg|mp3/.test(d.type||'')||d.transcodekey==='mp3');
      const src=mp3?mp3.src:(/mpeg/.test(v.mime)?v.url:(ogg&&/ogg/.test(v.mime)?v.url:null));if(!src)continue;
      seen.add(t);(out[f.st]=out[f.st]||[]).push({src,y:f.y,title:t.replace(/^File:/,'').replace(/\.[a-z0-9]+$/i,'').replace(/_/g,' '),page:v.descriptionurl||('https://commons.wikimedia.org/wiki/'+encodeURIComponent(t))});break;}}
    AU.tracks=out;try{localStorage.setItem('avt-mus',JSON.stringify({v:5,t:Date.now(),tr:out}));}catch(e){errQuiet(e);}
  }catch(e){errQuiet(e);}
  musBuild(true);
}
/* ---------- 0.19: оркестровые записи (военные оркестры США, Musopen, пластинки 1920-х) — вместо оркестриона ---------- */
const ORCH={idx:null,loadP:null};const ORCH_BASE=()=>(location.protocol==='file:'?VOICE_REMOTE:'');
const ORCH_ST={march:'марш',galop:'галоп',waltz:'вальс',rag:'регтайм',cake:'кекуок',jazz:'джаз',fox:'фокстрот',tango:'танго',polka:'полька',classic:'классика',silent:'музыка немого кино',swing:'свинг',boogie:'буги-вуги',musette:'мюзет',ballad:'баллада',rock:'рок-н-ролл'};
// указатель оркестровых записей — с сайта игры; без сети — синтезатор, а через минуту (новая гонка, ролик) пробуем снова
function orchLoad(){if(ORCH.idx)return Promise.resolve(ORCH.idx);if(ORCH.loadP)return ORCH.loadP;
  if(ORCH.failT&&Date.now()-ORCH.failT<60000)return Promise.resolve({});
  ORCH.loadP=new Promise(res=>{if(window.MUSIC_INDEX){ORCH.idx=window.MUSIC_INDEX;res(ORCH.idx);return;}
    const fail=()=>{ORCH.loadP=null;ORCH.failT=Date.now();res({});};
    try{const s=document.createElement('script');s.src=ORCH_BASE()+'music/index.js';s.async=true;
      s.onload=()=>{ORCH.idx=window.MUSIC_INDEX||{};ORCH.failT=0;res(ORCH.idx);AU.sig='';musBuild(false);};s.onerror=()=>{s.remove();fail();};document.head.appendChild(s);}catch(e){fail();}});
  return ORCH.loadP;}
// 0.23: короткие оркестровые темы (фанфара кинохроники и праздника, темы соперников в пари) — файлы рядом с игрой (в APK вшиты);
// нет файла или звук не пустили — прежние семплы или синтезатор (fb)
const CUE={};
// 0.50 (отзыв: «во время награждения и после играют одновременно две мелодии — в честь победы в гонке и в игре, получается каша»):
// у мелодии по поводу (гимн церемонии, фанфары, тема пари) — один канал. Пока она звучит, граммофон игры стоит на паузе целиком
// (раньше он лишь приглушался до восьмой части громкости, а если был выключен на время гонки — после финиша включался поверх гимна);
// вторая мелодия по поводу не накладывается: более важная (гимн — 3, фанфары — 2, тема — 1) сменяет прежнюю, менее важная не звучит вовсе
// (выигранный матч: фанфары праздника шли вместе с победной темой пари). Кончилась — граммофон продолжает с того же места, мягко.
function cueBegin(a,prio){const c=AU.cue;let was=!!(AU.el&&!AU.el.paused),want=0;
  if(AU.synth&&AU.synth.cue){if(prio<3)return false;const p=AU.synth.prev||{};was=was||!!p.el;AU.synth=p.synth&&!p.synth.cue?p.synth:null;}
  if(c&&c.a!==a&&!c.a.paused&&!c.a.ended){if((c.prio||0)>prio)return false;AU.cue=null;was=was||c.was;want=c.want||0;try{clearInterval(c.a.fadeI);clearTimeout(c.a.capT);c.a.pause();}catch(_){errQuiet(_);}}
  else if(c){was=was||c.was;want=c.want||0;}
  AU.cue={a,prio,was,want,t:Date.now()};if(AU.el&&!AU.el.paused)try{AU.el.pause();}catch(_){errQuiet(_);}
  clearTimeout(AU.duckT);clearInterval(AU.duckI);AU.ducked=0;
  if(!a.cueEv){a.cueEv=1;['ended','pause','error'].forEach(ev=>a.addEventListener(ev,()=>cueEnd(a)));}
  clearTimeout(AU.cueT);AU.cueT=setTimeout(()=>cueEnd(a),60000);return true;}
function cueEnd(a){const c=AU.cue;if(!c||c.a!==a)return;AU.cue=null;clearTimeout(AU.cueT);
  if(c.was||c.want)setTimeout(()=>{if(AU.cue||(AU.synth&&AU.synth.cue))return;try{musicPlay(c.want===2);if(AU.el&&!AU.el.paused)musDuck(0.1);}catch(_){errQuiet(_);}},350);}
// мелодию по поводу обрывает сам игрок: «следующая», «пауза», музыка гонки, выключение музыки
function cueStop(){const c=AU.cue;if(!c)return;AU.cue=null;clearTimeout(AU.cueT);try{clearInterval(c.a.fadeI);clearTimeout(c.a.capT);c.a.pause();}catch(_){errQuiet(_);}}
// 0.51, тема 10 (писк и задвоение). Запись «по поводу» запускается не мгновенно: пока она грузится, play() ещё не выполнен. Если в эту долю
// секунды её сменяет более важная мелодия, игрок жмёт «паузу» или стартует гонка, pause() обрывает ожидание, и play() завершается отказом
// «прервано». Раньше любой отказ считался поломкой записи: её помечали негодной до конца сеанса и тут же запускали запасную мелодию.
// Отсюда и «задвоение» (запасная — поверх той, что прервала), и «писк» (гимн на церемониях дальше играл синтезатор, а не оркестр).
// Теперь «прервано» — не ошибка: запись цела, запасная не нужна. Запрет автозапуска тоже не портит запись — играет запасная, в следующий раз — запись.
function cuePlayFail(a,e,fb){const nm=e&&e.name||'';if(nm==='AbortError')return;if(nm!=='NotAllowedError')a.bad=1;cueEnd(a);if(fb)fb();}
function auCue(id,vol,fb,prio){let a=CUE[id];if(a&&a.bad){if(fb)fb();return;}
  try{if(!a){a=CUE[id]=new Audio('music/own_cue_'+id+'.m4a');a.preload='auto';a.addEventListener('error',()=>{a.bad=1;});}
    if(!cueBegin(a,prio||1))return;
    a.volume=clamp(vol*(AU.on.vol!==undefined?AU.on.vol:1),0,1);try{a.currentTime=0;}catch(_){errQuiet(_);}
    const p=a.play();if(p&&p.catch)p.catch(e=>cuePlayFail(a,e,fb));}catch(e){if(a){a.bad=1;cueEnd(a);}if(fb)fb();}}
// 0.30: ФАНФАРЫ ПО ПОВОДУ — настоящие записи оркестров (файлы рядом с игрой, в APK вшиты: music/fan_*.m4a);
// без файла — свои оркестровые темы игры. Победа — «Первый сигнал» горна (его трубят на ипподромах), кубок — дробь и «Грандиозо»,
// титул — трубы «Аиды», рекорд — «Сигнал адъютанта», первенство — «К знамени», медаль — туш, сделка — «Сбор», наследие —
// «Труба добровольца» Кларка, дуэль — «В атаку!»
const FANF={win:['fan_win','own_cue_win'],cup:['fan_cup','own_cue_fanfare'],title:['fan_title','fan_cup','own_cue_fanfare'],record:['fan_record','own_cue_fanfare'],
  first:['fan_first','fan_record','own_cue_fanfare'],medal:['fan_medal','own_cue_fanfare'],deal:['fan_deal','own_cue_fanfare'],legacy:['fan_legacy','fan_title','own_cue_fanfare'],duel:['fan_duel','own_cue_win']};
function auFanfare(kind){if(!AU.ctx&&typeof auInit==='function')try{auInit();}catch(_){errQuiet(_);}const L=FANF[kind]||FANF.cup,I=(ORCH&&ORCH.idx)||{},loc=typeof location!=='undefined'&&location.protocol==='file:';
  const own=(L.find(x=>/^own_/.test(x))||'own_cue_fanfare').slice(8),cue=()=>auCue(own,0.8,()=>{try{auReelFanfare();}catch(_){errQuiet(_);}});
  const id=L.find(x=>/^fan_/.test(x)&&!(CUE[x]&&CUE[x].bad)&&(loc||(I[x]&&remoteOk())));
  if(!id){cue();return;}
  auCueSrc(id,'music/'+id+'.m4a',0.85,cue,FANF_SEC[kind]||9);}   // 0.38: фанфары эпохи (fan_*) остались рядом с игрой — звучат и без сети
const FANF_SEC={win:8,cup:10,title:12,record:8,first:10,medal:8,deal:8,legacy:14,duel:8};
// 0.41: музыка вручения приза — как на той церемонии: победителю гимн страны (своя мелодия игры — без сети; нет мелодии —
// запись оркестра из библиотеки, нет сети — фанфары кубка); 2–3-му месту — марш страны или туш
function auAward(a,place){if(!AU.ctx&&typeof auInit==='function')try{auInit();}catch(_){errQuiet(_);}if(!AU.ctx||!AU.on.music)return '';
  const m=(a&&a.music)||{},I=(ORCH&&ORCH.idx)||{},rec=(m.rec||[]).find(id=>I[id]&&!(CUE[id]&&CUE[id].bad));
  // 0.48 (отзыв: «Марсельеза — очень противная пищалка»): гимн — запись духового оркестра (media: anthem → own_hymn_*.m4a, в APK вшита);
  // синтезатор из нарезок — только если записи нет
  if(place===1&&m.tune&&TUNES[m.tune]){const rid='own_'+m.tune;if(!(CUE[rid]&&CUE[rid].bad)){auCueSrc(rid,'music/'+rid+'.m4a',0.85,()=>{if(!auTuneCue(m.tune))auFanfare('cup');},22,3);return 'hymn';}
    if(auTuneCue(m.tune))return 'tune';}
  if(rec&&remoteOk()){auCueSrc(rec,musicUrl89(rec),place===1?0.85:0.7,()=>auFanfare(place===1?'cup':'medal'),place===1?16:9,3);return 'rec';}
  auFanfare(place===1?'cup':'medal');return 'fanfare';}
function auCueSrc(id,src,vol,fb,maxSec,prio){let a=CUE[id];if(a&&a.bad){if(fb)fb();return;}
  try{if(!a){a=CUE[id]=new Audio(src);a.preload='auto';a.addEventListener('error',()=>{a.bad=1;});}
    if(!cueBegin(a,prio||2))return;/* 0.50: звучит более важная мелодия — эта молчит (и запасная тоже) */
    clearInterval(a.fadeI);const v0=clamp(vol*(AU.on.vol!==undefined?AU.on.vol:1),0,1);a.volume=v0;try{a.currentTime=0;}catch(_){errQuiet(_);}
    // 0.30: длинную запись (фанфары) после maxSec плавно уводим — праздник короче оркестровой пьесы
    if(maxSec){clearTimeout(a.capT);a.capT=setTimeout(()=>{if(a.paused)return;const t0=performance.now();a.fadeI=setInterval(()=>{const k=1-(performance.now()-t0)/1800;if(k<=0){clearInterval(a.fadeI);try{a.pause();}catch(_){errQuiet(_);}return;}try{a.volume=v0*k;}catch(_){errQuiet(_);}},60);},maxSec*1000);}
    const p=a.play();if(p&&p.catch)p.catch(e=>cuePlayFail(a,e,fb));}catch(e){if(a){a.bad=1;cueEnd(a);}if(fb)fb();}}
// 0.25: короткая тема (фанфары, тема соперника) звучит не поверх музыки, а вместо неё: музыка приглушается и потом плавно возвращается
function musDuck(sec){const el=AU.el;if(!el||el.paused)return;const v0=()=>R?0.2:0.5;clearTimeout(AU.duckT);clearInterval(AU.duckI);
  try{el.volume=Math.min(el.volume,v0()*0.12);}catch(_){errQuiet(_);}AU.ducked=1;
  AU.duckT=setTimeout(()=>{AU.duckI=setInterval(()=>{const t=v0();let v=Math.min(t,(el.volume||0)+t*0.06);try{el.volume=v;}catch(_){v=t;}if(v>=t-1e-3){clearInterval(AU.duckI);AU.ducked=0;}},90);},Math.max(800,sec*1000+300));}
// 0.22: свои мелодии игры в оркестровке — файлы рядом с игрой (в APK вшиты): играют и без сети
const OWN_MUSIC={own_avto:{cap:'«Автоимперия», марш (духовой оркестр)',st:'march',y:1895,mood:'triumph',by:'Мелодия «Века моторов», духовой оркестр'},
  own_aero:{cap:'«Авиационный марш» (духовой оркестр)',st:'march',y:1909,mood:'lively',by:'Мелодия «Века моторов», духовой оркестр'},/* 0.39 */
  own_pole:{cap:'«Вальс над полем» (салонный оркестр)',st:'waltz',y:1910,mood:'calm',by:'Мелодия «Века моторов», салонный оркестр'},
  own_reel:{cap:'«Кинохроника», регтайм (фортепиано)',st:'rag',y:1899,mood:'lively',by:'Мелодия «Века моторов», фортепиано'},
  own_valse:{cap:'«Вальс гонщиков» (оркестр)',st:'waltz',y:1895,mood:'calm',by:'Мелодия «Века моторов», салонный оркестр'},
  own_tango:{cap:'«Танго мотора» (оркестр)',st:'tango',y:1913,mood:'drama',by:'Мелодия «Века моторов», оркестр танго'},
  // 0.24: вместо «оркестриона» — живые оркестры: диксиленд, кекуок, фокстрот в зале, чарльстон
  own_cake:{cap:'«Кекуок клаксонов» (фортепиано и банджо)',st:'cake',y:1898,mood:'lively',by:'Мелодия «Века моторов», фортепиано и банджо'},
  own_fox:{cap:'«Фокстрот на набережной» (оркестр)',st:'fox',y:1914,mood:'calm',by:'Мелодия «Века моторов», танцевальный оркестр'},
  own_jazz:{cap:'«Гаражный джаз» (джаз-бэнд)',st:'jazz',y:1917,mood:'lively',by:'Мелодия «Века моторов», джаз-бэнд'},
  own_charl:{cap:'Чарльстон «Полный газ» (оркестр)',st:'charl',y:1923,mood:'lively',by:'Мелодия «Века моторов», горячий джаз-оркестр'},
  // 0.60: пьесы новых стран — дома звучат чаще (вес своей страны)
  own_polka:{cap:'«Полька из Болеслава» (духовой оркестр)',st:'march',y:1900,mood:'lively',by:'Мелодия «Века моторов», духовой оркестр',c:'cz'},
  own_vals_se:{cap:'«Вальс у Гёта-Эльв» (оркестр)',st:'waltz',y:1905,mood:'calm',by:'Мелодия «Века моторов», салонный оркестр',c:'se'},
  own_march_jp:{cap:'«Марш Иокогамы» (духовой оркестр)',st:'march',y:1900,mood:'lively',by:'Мелодия «Века моторов», духовой оркестр',c:'jp'},
  // 0.60, этап 12: пьесы 1930–1950-х (своя страна — у мюзета и марша автозавода)
  own_swing:{cap:'«Свинг сборочной линии» (биг-бэнд)',st:'swing',y:1936,mood:'lively',by:'Мелодия «Века моторов», биг-бэнд'},
  own_boogie:{cap:'«Буги-вуги ремонтной ямы» (фортепиано)',st:'boogie',y:1938,mood:'lively',by:'Мелодия «Века моторов», фортепиано буги-вуги'},
  own_musette:{cap:'«Мюзет у заставы» (аккордеон)',st:'musette',y:1934,mood:'calm',by:'Мелодия «Века моторов», оркестр мюзет',c:'fr'},
  own_ballad:{cap:'«Огни шоссе», баллада (тенор-саксофон и струнные)',st:'ballad',y:1947,mood:'calm',by:'Мелодия «Века моторов», танцевальный оркестр'},
  own_rock:{cap:'«Рок-н-ролл на автостраде» (ансамбль)',st:'rock',y:1955,mood:'lively',by:'Мелодия «Века моторов», рок-н-ролльный ансамбль'},
  own_march_su:{cap:'«Марш автозавода» (духовой оркестр)',st:'march',y:1932,mood:'triumph',by:'Мелодия «Века моторов», духовой оркестр',c:'ru'},
  own_vals_war:{cap:'«Вальс в затемнённом городе» (оркестр)',st:'waltz',y:1942,mood:'sad',by:'Мелодия «Века моторов», салонный оркестр'}};
// 0.24: сеть подводит (три чужие записи подряд не загрузились) — 10 минут играем только свои записи оркестра, вшитые в игру
function remoteOk(){return !AU.remoteOff||Date.now()-AU.remoteOff>600000;}
// 0.30: страна записи (для плейлиста «Эпоха»: свои песни — чаще)
const MUS_C=(()=>{const o={},put=(c,ids)=>ids.split(' ').forEach(k=>o[k]=c);
  put('ru','kalinka ukhnem kurgan slavianka ruslan bumblebee swan_waltz flowers_waltz czardas steppes russian_rag');
  put('de','radetzky gypsy_baron marek_weber roses_south merry_wives tritsch thunder_polka blue_danube kaiserwalzer rixdorf_1914 post_horn poet_peasant vienna_day light_cavalry mondnacht gladiators florentiner hungarian1 hungarian4 hd5_nikisch brahms3');
  put('fr','cancan genevieve princesses danse_slave clair_de_lune golliwog gymnopedie marionette_1903');
  put('it','core_ngrato tell_finale');
  put('cz','own_polka');put('se','own_vals_se');put('jp','own_march_jp');put('fr','own_musette');put('ru','own_march_su');
  put('uk','tipperary colonel_bogey pomp mogul warriors_dance jupiter mercury first_suite faded_picture any_old_time');
  return o;})();
// 0.37: музыка под момент. Записи, у которых есть последний год (гимн Империи — до 1917, «Рабочая Марсельеза» — до 1918);
// что происходит в стране сейчас: война — марши и драма, революция — драма и марши, кризис — грусть и покой,
// праздник (победа, рекорд, титул — пару месяцев) — торжество; в 1920-х — джаз и фокстрот (у Советской России — свои песни)
const MUS_TO={tsar_hymn:1917,worker_marseillaise:1918};
function musMoment(s){if(!s)return 'calm';const c=s.country,t=s.y+(s.m||0)/12;
  if(c==='ru'&&t>=1917.15&&t<1921.3)return 'rev';
  try{if(econ(s.y,s.m,c).war)return 'war';}catch(_){errQuiet(_);}
  try{const k=creditState(s).k;if(k==='panic'||k==='crash'||k==='tight')return 'crisis';}catch(_){errQuiet(_);}
  if(s.celebT!=null&&mi(s)-s.celebT<=2)return 'fest';return 'calm';}
const MUS_MOOD_W={war:{march:2.6,drama:2,sad:1.5,triumph:1.3,comic:0.35,lively:0.8,calm:0.8},rev:{drama:2.6,march:2.2,sad:1.5,comic:0.3,lively:0.6,calm:0.7},
  crisis:{sad:2.6,calm:1.6,drama:1.3,triumph:0.4,comic:0.5,lively:0.7},fest:{triumph:3.2,lively:1.6,race:1.4,sad:0.4,drama:0.8},calm:{}};
const MUS_ST_W={war:{march:1.8,jazz:0.5,charl:0.4,fox:0.7,rag:0.7,cake:0.6},rev:{march:1.6,jazz:0.3,charl:0.2,fox:0.4,rag:0.4,cake:0.4},crisis:{waltz:1.3,classic:1.3},fest:{march:1.5},calm:{}};
// вес записи: страна (своя — вчетверо, у Советской России — вшестеро; страны, где у вас дилеры, — в полтора раза), момент, давно ли звучала
function musWeight(t,s,ctx){let w=1;const home=s&&s.country;
  if(t.c&&s){w*=t.c===home?(s.soviet?6:4):(s.dealers&&(s.dealers[t.c]||0)>0)?1.6:1;}
  // своя страна — по-своему: в России и Италии чужой джаз реже; у Советской России — только изредка
  if(s&&!t.c&&MUS_JAZZ[t.st]&&(home==='ru'||home==='it'))w*=s.soviet?(t.st==='rock'?0.15:(typeof MUS_ERA2000!=='undefined'&&MUS_ERA2000[t.st])?0.6:0.35):0.7;   // 0.75: твист, диско и синтезаторы — это и советская эстрада
  const M=MUS_MOOD_W[ctx]||{},S=MUS_ST_W[ctx]||{};w*=(M[t.mood]||1)*(S[t.st]||1);
  if(s&&s.y>=1920&&(((!s.soviet||(typeof MUS_ERA2000!=='undefined'&&MUS_ERA2000[t.st]))&&MUS_JAZZ[t.st])||t.st==='via'))w*=musEraW(t,s.y);if(s&&t.st==='via')w*=home!=='ru'?0.12:s.soviet?0.17:0.6;   // 0.75: песни ВИА — для России; у остальных — изредка
  // 0.60: «в духе времени» — записи старше 25 лет в тридцатые–пятидесятые звучат реже (классика — нет: она не стареет), старше 40 — ещё реже
  if(s&&s.y>=1930&&t.y)w*=musAgeW(t,s.y);   // 0.75: правило возраста — в 50a-music2000.js (с шестидесятых радио играет своё время)
  const h=AU.recent||[];const k=h.indexOf(t.title);if(k>=0)w*=0.08+0.9*(h.length-1-k)/Math.max(1,h.length);   // 0.75: реже — только что звучавшая (было наоборот: последняя в списке получала почти полный вес)
  return w;}
// 0.39: записи, которые не стоит ставить в граммофон (отзыв: «Друзья мсье» — однообразный скрежет): изношенные акустические валики
// Проверка записей по шипению в тихих местах (доля энергии выше 3 кГц, плоскость шума), треску и динамике: 15 самых изношенных валиков — вон
const MUS_BAN={fragson_amis:1,school_days:1,hot_time:1,billy_dream:1,italian_street:1,mill_stream:1,ballgame_1908:1,rainbows:1,sweetheart:1,louisville_lou:1,rainy_blues:1,steamboat_bill:1,sammy_1905:1,carolina_morning:1,farm_paree:1,devil_town:1};
function orchTracks(){const I=Object.assign({},OWN_MUSIC,ORCH.idx||{});return Object.keys(I).filter(id=>!MUS_BAN[id]&&!(I[id]&&I[id].cue)&&(/^own_/.test(id)||remoteOk())).map(id=>{const m=I[id],own=/^own_/.test(id);return {orch:true,own,id,src:own?'music/'+id+'.m4a':MEDIA_REL+'music/'+id+'.m4a',title:m.cap||id,y:m.y||1900,st:m.st||'march',mood:m.mood||'lively',by:m.by||'',lic:m.lic||'',page:m.page||'',c:m.c||MUS_C[id]||''};});}
// оркестр по настроению и году (для кинохроники): зерно — чтобы у ролика всегда был один и тот же марш
// 0.60: под ролик — запись своего времени (не старше 25 лет), если таких с нужным настроением хотя бы две
function orchPick(mood,y,seed){const bad=AU.badSrc||{},L0=orchTracks().filter(t=>t.y<=y+3&&!bad[t.src]);if(!L0.length)return null;
  const E=L0.filter(t=>t.y>=y-25||t.st==='classic'),L=E.filter(t=>t.mood===mood).length>=2?E:L0;const M=L.filter(t=>t.mood===mood),P=M.length?M:L;return P[hashStr(String(seed||mood)+y)%P.length];}
function musAll(){const L=[];if(remoteOk())for(const st in AU.tracks)(AU.tracks[st]||[]).forEach(t=>{if(/^LL-Q\d|^[A-Z][a-z](-[a-z]{2})?-/.test(t.title||''))return;L.push(Object.assign({st,y:ST_DEFY[st]||1910},t));});return L.concat(orchTracks());}
// 0.60: танцы эпохи — джаз двадцатых уступает свингу с середины тридцатых, рок-н-ролл приходит в 1955 году
const MUS_JAZZ={jazz:1,fox:1,charl:1,swing:1,boogie:1,ballad:1,rock:1};
function musEraW(t,y){const st=t.st;if(y<1930)return 1.4;
  if(st==='swing'||st==='boogie')return y>=1935&&y<1955?1.6:y>=1955?1.1:1.0;
  if(st==='ballad')return y>=1940?1.5:1.1;if(st==='rock')return y>=1955?1.8:0.5;
  return y<1936?1.4:y<1946?1.0:0.8;}
function eraStyles(y){return y<1906?['cake','rag','waltz']:y<1912?['rag','waltz','march']:y<1919?['march','tango'].concat(y>=1914?['fox']:['rag']):y<1923?['jazz','fox','tango','waltz']:y<1930?['jazz','charl','fox','tango']:['jazz','fox','waltz','tango'];}
function musSynth(){const y=G?G.y:1895,all=AU.on.mode==='all',sts=all?['rag','march','jazz','waltz','cake','tango','fox','charl']:eraStyles(y),R2=['I','II','III'];
  const L=Object.keys(TUNES).filter(k=>!TUNES[k].cue&&(all||TUNES[k].y<=y)).map(k=>({synth:true,st:'tune',tune:k,y:TUNES[k].y,title:'Мелодия игры: '+TUNES[k].name}));
  return L.concat((all?[0]:[0,1]).flatMap(v=>sts.map(st=>({synth:true,st,v,y,title:'Оркестрион: '+ST_NAME[st]+' '+R2[v]}))));}
function musBuild(start){
  const y=G?G.y:1895;let L=musAll();
  if(AU.on.mode!=='all'){L=L.filter(t=>!(MUS_TO[t.id]&&MUS_TO[t.id]<y));let E=L.filter(t=>t.y<=y+1&&(t.orch||t.y>=y-14));if(E.length<5)E=L.filter(t=>t.y<=y+3).sort((a,b)=>b.y-a.y).slice(0,5);if(E.length<3)E=L.slice().sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y)).slice(0,4);L=E;}
  // 0.19: есть оркестровые записи — синтезатор не нужен; без сети — оркестрион и мелодии игры
  // 0.24: синтезатора («оркестриона») в плейлисте больше нет совсем — свои записи оркестра вшиты в игру; не играет ничего — тишина
  {const bad=AU.badSrc||{};L=L.filter(t=>!bad[t.src]);}
  // 0.29: свои мелодии игры — только когда записей эпохи мало (без сети) или в режиме «Все»: долго их не послушаешь
  if(AU.on.mode!=='all'){const real=L.filter(t=>!t.own),fresh=real.filter(t=>t.st!=='classic'&&t.y>=y-12);if(real.length>=6&&fresh.length>=6)L=real;}   // 0.75: «записей эпохи хватает» — это шесть записей не старше двенадцати лет; после 1950-х чужих записей нет — играют свои
  // 0.30: песни своей страны звучат чаще, стран, где у вас дилеры, — в полтора раза: Шаляпин в России, Карузо в Италии, Брюан во Франции.
  // 0.37: и под момент (война, революция, кризис, праздник), и вперемешку каждый раз по-новому (раньше порядок зависел только от года)
  const ctx=AU.on.mode==='all'?'calm':musMoment(G);AU.ctx0=ctx;AU.shuf=AU.shuf||(Math.random()*1e9|0);
  const rnd=mulberry32(hashStr(AU.on.mode+y+(G?G.country:'')+ctx)+AU.shuf);
  L=L.map(t=>({t,k:Math.pow(rnd(),1/Math.max(0.01,musWeight(t,G,ctx)))})).sort((a,b)=>b.k-a.k).map(o=>o.t);
  // 0.51, этап 10: недавно слышанное — в конец (50z-audio51.js): каждый год плейлист тасуется заново, и без этого записи возвращались
  if(typeof musFresh==='function')L=musFresh(L);
  if(typeof musCycle==='function')L=musCycle(L,G,ctx,rnd);   // 0.75: с шестидесятых — «репертуар эпохи» (50a-music2000.js)
  // 0.29: первой звучит запись эпохи, а не своя мелодия игры
  if(start&&!L.cyc){const k=L.findIndex(t=>!t.own);if(k>0)L.unshift(L.splice(k,1)[0]);}
  const cur=AU.pl[AU.idx],sig=L.map(t=>t.title).sort().join('|');
  if(sig===AU.sig&&!start)return;AU.sig=sig;AU.pl=L;
  const k=cur?L.findIndex(t=>t.title===cur.title):-1;
  if(k>=0)AU.idx=k;else{AU.idx=0;if(!start&&cur&&!cur.synth&&AU.el&&!AU.el.paused){AU.pl.splice(0,0,cur);}else musicPlay(true);}
  musUI();
}
function musCur(){return AU.pl[AU.idx]||null;}
function musicPlay(force){
  if(AU.synth&&AU.synth.cue&&!force&&AU.on.music&&!AU.paused){musUI();return;}/* 0.41: гимн на церемонии доиграет */
  // 0.50: идёт мелодия по поводу — граммофон ждёт её конца (кто и зачем просил музыку — запомним); музыку выключили совсем — молчит и она
  // (начался фильм о герое, кинохроника или полёт — там нужна тишина: мелодия обрывается)
  if(AU.cue&&AU.cue.a.paused&&Date.now()-AU.cue.t>2500)AU.cue=null;/* запись встала сама, а событие не пришло */
  if(AU.cue){if(!AU.on.music||AU.sagaHold||AU.flyHold||AU.reelHold)cueStop();else{AU.cue.want=Math.max(AU.cue.want||0,force?2:1);if(AU.el&&!AU.el.paused)try{AU.el.pause();}catch(_){errQuiet(_);}musUI();return;}}
  // 0.36: пока идёт фильм о герое (рассказ голосом), музыка на паузе — потом продолжается с того же места
  const tr=musCur(),want=AU.on.music&&!AU.paused&&!AU.sagaHold&&!AU.flyHold&&!AU.reelHold&&(!R||R.demo||AU.on.race)&&tr;/* 0.82 (82.13): гонка заставки за меню музыку не глушит *//* 0.39: в полёте граммофон молчит */
  if(!want){if(AU.el&&!AU.el.paused)AU.el.pause();AU.synth=null;AU.real=false;musUI();return;}
  if(tr.synth){if(AU.el&&!AU.el.paused)AU.el.pause();AU.real=false;if(force||!AU.synth||AU.synth.title!==tr.title){AU.synth=tr;AU.step=0;tr.end=0;AU.mel=0;}AU.nowPlaying=null;musUI();return;}
  AU.synth=null;AU.real=true;
  if(!AU.el){AU.el=new Audio();AU.el.preload='auto';AU.el.addEventListener('ended',()=>musNext(1));
    // 0.39: записи сменяются мягко — в конце громкость сходит на нет за три секунды, в начале поднимается за две (вместо обрыва и щелчка)
    AU.el.addEventListener('timeupdate',()=>{const el=AU.el;if(!el||AU.ducked||!isFinite(el.duration)||el.duration<12)return;const base=R&&!R.demo?0.2:0.5,t=el.currentTime,left=el.duration-t;const k=Math.min(1,t/2)*Math.min(1,Math.max(0,left-0.3)/3);const v=base*(0.15+0.85*k);if(Math.abs(el.volume-v)>0.01)try{el.volume=v;}catch(_){errQuiet(_);}});
    AU.el.addEventListener('playing',()=>{AU.errs=0;const tr=AU.nowPlaying;if(tr&&!tr.own)AU.remoteErr=0;});
    AU.el.addEventListener('error',()=>{if(AU.el.getAttribute('src'))musErr();});}
  if(!AU.ducked)AU.el.volume=R&&!R.demo?0.2:0.5;
  if(force||AU.el.getAttribute('src')!==tr.src){AU.el.src=tr.src;AU.nowPlaying=tr;try{if(typeof musHeard==='function')musHeard(tr);}catch(_){errQuiet(_);}
    // 0.37: что звучало недавно — в следующих плейлистах реже (последние 14 записей)
    AU.recent=(AU.recent||[]).filter(x=>x!==tr.title);AU.recent.push(tr.title);if(AU.recent.length>14)AU.recent.shift();}
  if(AU.el.paused){const pr=AU.el.play();if(pr&&pr.catch)pr.catch(()=>{});}
  musUI();
}
// 0.24: запись не загрузилась — пропускаем её; три чужие подряд — сеть подводит: играем свои записи оркестра (вшиты в игру).
// Не играет совсем ничего — тишина (синтезатора больше нет)
function musErr(){const tr=AU.nowPlaying;if(tr){AU.badSrc=AU.badSrc||{};AU.badSrc[tr.src]=1;if(!tr.own)AU.remoteErr=(AU.remoteErr||0)+1;}AU.errs=(AU.errs||0)+1;
  const local=AU.pl.filter(t=>t.own&&!(AU.badSrc||{})[t.src]);
  if((AU.remoteErr||0)>=3&&local.length){AU.remoteOff=Date.now();AU.remoteErr=0;AU.errs=0;AU.sig='';AU.pl=local;AU.idx=0;musicPlay(true);return;}
  if(AU.errs<AU.pl.length){musNext(1);return;}
  AU.pl=[];AU.idx=0;AU.errs=0;AU.noMusic=1;if(AU.el&&AU.el.pause)AU.el.pause();musUI();}
function musNext(d,user){if(user)cueStop();if(!AU.pl.length)musBuild(true);const n=AU.pl.length;if(!n)return;const bad=AU.badSrc||{};let k=0;do{AU.idx=((AU.idx+d)%n+n)%n;}while(++k<n&&AU.pl[AU.idx]&&bad[AU.pl[AU.idx].src]);AU.paused=false;if(!AU.on.music){AU.on.music=true;auApply();}musicPlay(true);}
function musToggle(){cueStop();if(!AU.on.music){AU.on.music=true;AU.paused=false;auApply();return;}AU.paused=!AU.paused;musicPlay();}
function musMode(){AU.on.mode=AU.on.mode==='all'?'era':'all';try{localStorage.setItem('avt-audio',JSON.stringify(AU.on));}catch(e){errQuiet(e);}AU.sig='';musBuild(true);toast(AU.on.mode==='all'?'Вся фонотека 1895–1929':'Музыка текущей эпохи');}
function musUI(){const tr=musCur(),on=AU.on.music&&!AU.paused;
  const txt=tr?(tr.synth?tr.title:tr.orch?tr.title+(tr.by&&!tr.title.includes(tr.by)?' — '+tr.by:''):tr.title.replace(/\s*\(.*?\)/g,' ').replace(/\s+/g,' ').trim().slice(0,60)+(tr.y?' · '+tr.y:'')):AU.noMusic?'Записи не загрузились — музыки нет':'Фонотека загружается…';
  document.querySelectorAll('.plTitle').forEach(e=>{e.textContent=txt;});
  document.querySelectorAll('.plPlay').forEach(e=>{e.textContent=on?'❚❚':'▶';});
  document.querySelectorAll('.plMode').forEach(e=>{e.textContent=AU.on.mode==='all'?'Все':'Эпоха';});
  const sb=document.getElementById('sndBtn');if(sb)sb.style.opacity=AU.on.music?1:0.4;}
function styleFor(){const y=G?G.y:1895;return y<1912?'rag':y<1920?'march':'jazz';}
// Мелодия новых танцев: ближайший к прошлой ноте звук аккорда — линия идёт плавно, изредка скачет
// 0.23: мелодия оркестриона — не выше си второй октавы (без писка)
const mcap=n=>n>83?n-12:n;
function melPick(root,tones,rnd,lo,hi){const prev=AU.mel||((lo+hi)>>1),C=[];
  for(let o=-24;o<=36;o+=12)tones.forEach(i=>{const n=root+o+i;if(n>=lo&&n<=hi)C.push(n);});
  if(!C.length)return prev;let best=C[0],bw=-1e9;C.forEach(n=>{const d=Math.abs(n-prev),w=(d===0?0.35:d<=4?1.6:d<=7?0.9:0.25)+rnd()*0.9;if(w>bw){bw=w;best=n;}});
  AU.mel=best;return best;}
// Пьеса кончилась — следующая в плейлисте
function musEnd(SY,t){if(SY.end)return;SY.end=1;setTimeout(()=>{if(AU.synth!==SY)return;if(SY.cue){auTuneCueEnd(SY);return;}musNext(1);},Math.max(0,(t-AU.ctx.currentTime)*1000+400));}
// 0.41: мелодия игры по поводу (гимн на церемонии): звучит один раз вместо музыки, потом музыка возвращается
function auTuneCue(key){const T=TUNES[key];if(!T||!AU.ctx)return false;if(AU.synth&&AU.synth.cue)return true;
  const prev={synth:AU.synth,step:AU.step,mel:AU.mel,el:!!(AU.el&&!AU.el.paused)||!!(AU.cue&&(AU.cue.was||AU.cue.want))};cueStop();if(AU.el&&!AU.el.paused)try{AU.el.pause();}catch(_){errQuiet(_);}
  AU.synth={synth:true,st:'tune',tune:key,title:'Церемония: '+T.name,cue:1,prev};AU.step=0;AU.mel=0;AU.next=Math.max(AU.next,AU.ctx.currentTime+0.25);musUI();return true;}
function auTuneCueEnd(SY){if(AU.synth!==SY)return;const p=SY.prev||{};AU.synth=null;if(p.synth&&!p.synth.cue){AU.synth=p.synth;AU.step=p.step||0;AU.mel=p.mel||0;p.synth.end=0;}
  musicPlay();}
// Своя мелодия игры: мелодия по нотам, аккомпанемент — по стилю пьесы (живыми инструментами)
function tuneStep(SY,t,play){const T=TUNES[SY.tune],beat=60/T.bpm,sub=beat/T.div,spb=T.div*T.beats,A=ARR[T.sty]||ARR.rag;
  // 0.23: как и в оркестре — ниже, без писка: марш в фа мажоре, регтайм и танго — на кварту ниже
  if(!T._m){const A0=T.mel.replace(/\|/g,' ').trim().split(/\s+/),ca=T.ch.trim().split(/\s+/).map(chordOf);T._k=T.k!=null?T.k:T.sty==='march'?-7:T.sty==='waltz'?0:-5;
    // 0.38: у марша есть трио — части идут как у Сузы: A, A, трио, трио (и всё один раз); у остальных — три прохода одной части
    if(T.trio){const Tr=T.trio.replace(/\|/g,' ').trim().split(/\s+/),ct=T.tch.trim().split(/\s+/).map(chordOf);T._m=A0.concat(A0,Tr,Tr);T._c=ca.concat(ca,ct,ct);T._sec=A0.length;T._passes=1;}
    else{T._m=A0;T._c=ca;T._sec=0;T._passes=T.passes||3;}}
  const M=T._m,len=M.length,idx=AU.step%len,pass0=Math.floor(AU.step/len),pass=T._sec?Math.floor(idx/T._sec)%2:pass0,quiet=T._sec&&Math.floor(idx/T._sec)===2,bar=Math.floor(idx/spb),pos=idx%spb,ch=T._c[bar%T._c.length],root=ch[0]+T._k,tones=CH[ch[1]];
  if(play&&!SY.end){/* 0.41: после последней ноты не начинать сначала, пока ждём смены пьесы */
    if(T.sty==='hymn'){if(SY.began){if(pos===0)inst('tuba',root-24,t,beat*T.beats*0.95,0.42);if(pos%T.div===0)tones.forEach(i=>inst('trombone',root-12+i,t,beat*0.95,0.13));}}
    else if(T.sty==='waltz'){if(pos===0)inst('bass',root-24,t,beat*0.9,0.5);else tones.forEach(i=>inst('pizz',root-12+i,t,beat*0.35,0.18));}
    else if(T.sty==='tango'){const hab=[1,0,0,1,1,0,1,0];if(hab[pos])inst('bass',root-24+(pos===3||pos===6?7:0),t,sub*(pos===0?2.6:1.6),0.5);if(pos===4||pos===6)tones.forEach(i=>inst('piano',root-12+i,t,sub*0.7,0.16));}
    else{const h=spb/2;if(pos===0||pos===h)inst(A.bass,root-24+(pos===h?7:0),t,beat*0.9,0.5);if(pos===h/2||pos===h+h/2)tones.forEach(i=>inst(A.ch,root-12+i,t,beat*0.35,0.17));
      if(T.sty==='march'){if(pos===0)drum('kick',t,quiet?0.25:0.5);if(pos===h&&!quiet)drum('crash',t,0.12);if(pos===spb-T.div||pos===spb-T.div/2)drum('snare',t,quiet?0.15:0.3);}}
    const tok=M[idx];if(tok!=='-'&&tok!=='.'){let d=1;while(M[(idx+d)%len]==='-'&&d<16)d++;const n=noteMidi(tok)+T._k,mi2=pass===1&&A.mel2?A.mel2:A.mel;SY.began=1;
      if(T.sty==='hymn'){const q=n>79?n-12:n;/* 0.48: гимны на тон ниже (k:-2) и не выше соль второй октавы — синтезатор из нарезок свистел на верхах */inst('trumpet',q,t,sub*d*0.95,0.36);inst('cornet',q,t,Math.min(sub*d,0.4),0.1);inst('trombone',q-12,t,sub*d*0.9,0.16);if(d*sub>1.7)inst('trumpet',q,t+1.5,sub*d-1.5,0.26);/* длинную ноту передувают — семпл короче */}
      else{inst(mi2,n,t,sub*d*0.95,quiet?0.26:0.4);if((d>=2||pass===1)&&!quiet)inst(T.sty==='march'?'trombone':'piano',n-12,t,sub*d*0.9,pass===1?0.2:0.12);}}
    if(AU.step>=len*T._passes-1)musEnd(SY,t+sub);}
  return sub;}
function auSched(){
  const c=AU.ctx;if(!c)return;
  while(AU.next<c.currentTime+0.15){
    {const mk=G?G.y*12+G.m:-1;if(mk!==AU.momMk){AU.momMk=mk;AU.mom=G?musMoment(G):'calm';}}
    if(AU.lastY!==(G&&G.y)||(G&&AU.on.mode!=='all'&&AU.ctx0&&AU.mom!==AU.ctx0)){AU.lastY=G&&G.y;if(AU.pl.length)musBuild(false);}
    // под кинохронику — свой танец ролика, тихо
    const RS=AU.reelSty&&typeof REEL!=='undefined'&&REEL?AU.reelSty:null;
    const SY=RS?null:AU.synth,play=RS?AU.on.music:SY&&AU.on.music&&!AU.paused&&(!R||AU.on.race||SY.cue);
    if(SY&&SY.tune&&TUNES[SY.tune]){const d=tuneStep(SY,AU.next,play);AU.next+=d;AU.step++;continue;}
    const st=RS||(SY&&STY[SY.st]?SY.st:styleFor()),A=ARR[st]||ARR.rag;
    const S=STY[st],vv=SY?SY.v||0:0,beat=60/(S.bpm*[1,0.93,1.07][vv]),sub=beat/S.div,stepsBar=S.div*(S.beats||(st==='rag'?2:4));
    const bar=Math.floor(AU.step/stepsBar),pos=AU.step%stepsBar,ch=S.prog[bar%S.prog.length],root=S.key+[0,-3,2][vv]+ch[0],tones=CH[ch[1]];
    let dur=sub;if(S.swing){dur=pos%2===0?beat*S.swing:beat*(1-S.swing);}
    const t=AU.next;
    if(play&&SY&&bar>=S.prog.length*4)musEnd(SY,t);
    if(play){
      const rnd=mulberry32(hashStr(st+vv+'-'+(bar%S.prog.length)+'-'+pos+'-'+Math.floor(bar/S.prog.length)%2)),pass=Math.floor(bar/S.prog.length)%2,mel=pass&&A.mel2?A.mel2:A.mel;
      if(st==='rag'){
        if(pos===0||pos===4)inst('piano',root-24+(pos===4?7:0),t,beat*0.9,0.45);
        if(pos===2||pos===6)tones.forEach(i=>inst('piano',root-12+i,t,beat*0.35,0.16));
        const pat=[1,0,1,1,0,1,0,1];if(pat[pos]&&rnd()<0.9){const deg=tones[Math.floor(rnd()*tones.length)]+(rnd()<0.3?2:0);inst(mel,mcap(root+12+deg),t,sub*1.3,0.34);}
      }else if(st==='march'){
        if(pos===0||pos===4)inst('tuba',root-24+(pos===4?7:0),t,beat,0.55);
        if(pos===2||pos===6)tones.forEach(i=>inst('trombone',root-12+i,t,beat*0.4,0.16));
        if(pos===0)drum('kick',t,0.5);if(pos===4)drum('kick',t,0.35);if(pos===6||pos===7)drum('snare',t,0.28);if(pos===0&&bar%4===0)drum('crash',t,0.1);
        if(pos%2===0||rnd()<0.3){const deg=tones[Math.floor(rnd()*tones.length)];inst(mel,mcap(root+12+deg),t,sub*(pos%2?1:1.8),0.36);}
      }else if(st==='waltz'){
        if(pos===0)inst('bass',root-24,t,beat*0.9,0.5);else tones.forEach(i=>inst('pizz',root-12+i,t,beat*0.35,0.16));
        if(pos===0){const n=melPick(root,tones,rnd,62,81),long=rnd()<0.55;AU.wl=long;inst('violin',n,t,beat*(long?2.7:0.95),0.36);if(pass)inst('strings',n-12,t,beat*(long?2.7:0.95),0.14);}
        else if(!AU.wl&&rnd()<0.8){const n=melPick(root,tones.concat([2,9]),rnd,62,81);inst('violin',n,t,beat*0.95,0.32);}
      }else if(st==='cake'){
        if(pos===0||pos===4)inst('tuba',root-24+(pos===4?7:0),t,beat*0.8,0.5);
        if(pos===2||pos===6)tones.forEach(i=>inst('banjo',root-12+i,t,beat*0.3,0.18));
        if(pos===2||pos===6)drum('rim',t,0.18);
        const pat=[1,2,0,1,2,0,2,0];if(pat[pos]&&rnd()<0.92){const n=melPick(root,tones,rnd,64,81);inst('piano',n,t,sub*pat[pos]*1.05,0.36);}
      }else if(st==='tango'){
        const hab=[1,0,0,1,1,0,1,0];if(hab[pos])inst('bass',root-24+(pos===3||pos===6?7:0),t,sub*(pos===0?2.6:1.6),0.5);
        if(pos===4||pos===6)tones.forEach(i=>inst('piano',root-12+i,t,sub*0.7,0.15));
        if(pos===0){const n=melPick(root,tones,rnd,60,79);inst(mel,n,t,sub*(rnd()<0.5?5.5:3),0.38);}
        else if((pos===6&&rnd()<0.6)||(pos===7&&rnd()<0.45)){const n=melPick(root,tones.concat([2,5]),rnd,60,79);inst(mel,n,t,sub*1.2,0.33);}
      }else if(st==='fox'){
        if(pos%2===0)inst('tuba',root-24+[0,7,0,7][pos/2],t,beat*0.9,0.5);
        if(pos===2||pos===6){tones.forEach(i=>inst('banjo',root-12+i,t,beat*0.45,0.15));drum('brush',t,0.25);}
        if(pos===0||pos===4)drum('hatp',t,0.2);
        if(pos===0||pos===4){const n=melPick(root,tones,rnd,62,81);inst(mel,n,t,beat*(rnd()<0.5?1.9:0.95),0.36);}
        else if(pos%2===0&&rnd()<0.55){const n=melPick(root,tones.concat([2]),rnd,62,81);inst(mel,n,t,beat*0.9,0.32);}
        else if(pos%2===1&&rnd()<0.18){const n=melPick(root,tones,rnd,62,81);inst(mel,n,t,dur*0.9,0.28);}
      }else if(st==='charl'){
        if(pos===0||pos===3){inst('tuba',root-24+(pos===3?7:0),t,beat*0.8,0.52);tones.forEach(i=>inst('banjo',root-12+i,t,beat*0.3,0.17));}
        if(pos===4||pos===6)drum('hat',t,0.22);if(pos===0)drum('kick',t,0.45);if(pos===3)drum('snare',t,0.22);
        const pat=[1,0,1,1,0,1,1,0];if(pat[pos]&&rnd()<0.8){const n=melPick(root,tones.concat(rnd()<0.3?[3,10]:[]),rnd,62,81);inst(mel,n,t,dur*1.2,0.34);}
      }else{
        if(pos%2===0){const walk=[0,tones[1],tones[2],tones[tones.length-1]][pos/2];inst('bass',root-24+walk,t,beat*0.9,0.55);}
        if(pos===2||pos===6)tones.slice(1).concat([14]).forEach(i=>inst('piano',root-12+i,t,beat*0.3,0.14));
        drum(pos%2?'hat':'ride',t,pos%2?0.14:0.22);if(pos===0)drum('kick',t,0.4);if(pos===2||pos===6)drum('snare',t,0.16);
        if(rnd()<(pos%2?0.45:0.6)){const bl=[0,3,5,6,7,10][Math.floor(rnd()*6)];inst(mel,mcap(root+12+bl),t,dur*1.5,0.32);}
      }
    }
    AU.next+=dur;AU.step++;
  }
}
function auSfx(type,v){
  if(!AU.ctx||!AU.on.sfx||(R&&(R.mode==='sim'||R.ff)))return;const t=AU.ctx.currentTime;
  if(type==='crash'){vNoise(t,0.35,0.5*v,'lowpass',700,AU.fx);const o=AU.ctx.createOscillator(),g=AU.ctx.createGain();o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(35,t+0.2);o.connect(g);g.connect(AU.fx);env(g,t,0.005,0.6*v,0.3);o.start(t);o.stop(t+0.4);}
  if(type==='bump')vNoise(t,0.15,0.3*v,'lowpass',500,AU.fx);
  // в гонке трибуны кричат с места (слышно, если гонщик рядом); вне гонки — синтез
  if(type==='cheer'&&typeof ambCheer==='function'&&R&&ambCheer(v))return;
  if(type==='tick'){vNoise(t,0.04,0.12*v,'bandpass',2200,AU.fx);return;}
  if(type==='grind'){const c=AU.ctx,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter(),lf=c.createOscillator(),lg=c.createGain();o.type='sawtooth';o.frequency.value=620;lf.frequency.value=47;lg.gain.value=0.5;lf.connect(lg);lg.connect(g.gain);f.type='bandpass';f.frequency.value=2300;f.Q.value=3;o.connect(f);f.connect(g);g.connect(AU.fx);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.09*v,t+0.02);g.gain.exponentialRampToValueAtTime(0.0001,t+0.28);o.start(t);lf.start(t);o.stop(t+0.3);lf.stop(t+0.3);vNoise(t,0.25,0.1*v,'bandpass',3200,AU.fx);return;}
  if(type==='shift'){vNoise(t,0.07,0.16*v,'bandpass',700,AU.fx);vNoise(t+0.03,0.05,0.08*v,'highpass',2500,AU.fx);return;}
  if(type==='cheer'){const s=AU.ctx.createBufferSource(),f=AU.ctx.createBiquadFilter(),g=AU.ctx.createGain();s.buffer=AU.noise;s.loop=true;f.type='bandpass';f.frequency.value=1100;f.Q.value=0.6;s.connect(f);f.connect(g);g.connect(AU.fx);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.35,t+0.8);g.gain.exponentialRampToValueAtTime(0.0001,t+3.5);s.start(t);s.stop(t+3.6);}
  if(type==='paper')vNoise(t,0.25,0.12,'highpass',3000,AU.fx);
  // лужа: всплеск и шелест брызг; грязь — вязкий шлепок; дерево — треск
  if(type==='splash'){vNoise(t,0.55,0.55*v,'bandpass',950,AU.fx);vNoise(t,0.3,0.35*v,'lowpass',320,AU.fx);vNoise(t+0.05,0.7,0.18*v,'highpass',3200,AU.fx);}
  if(type==='mud'){vNoise(t,0.35,0.6*v,'lowpass',260,AU.fx);vNoise(t+0.04,0.22,0.25*v,'bandpass',620,AU.fx);const o=AU.ctx.createOscillator(),g=AU.ctx.createGain();o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(55,t+0.25);o.connect(g);g.connect(AU.fx);env(g,t,0.01,0.3*v,0.25);o.start(t);o.stop(t+0.35);}
  if(type==='wood'){vNoise(t,0.09,0.5*v,'highpass',1800,AU.fx);vNoise(t+0.02,0.3,0.35*v,'bandpass',420,AU.fx);vNoise(t+0.12,0.5,0.12*v,'bandpass',2600,AU.fx);}
  // гудок паровоза (синтез, если нет записи): два тона с дрожанием, долгий и короткий; громкость — по расстоянию до паровоза
  if(type==='whistle'){[[0,1.4],[1.7,0.6]].forEach(([d,l])=>[[587,0.05],[740,0.04],[880,0.02]].forEach(([f,a])=>{const o=AU.ctx.createOscillator(),g=AU.ctx.createGain(),lf=AU.ctx.createOscillator(),lg=AU.ctx.createGain();
    o.type='triangle';o.frequency.value=f;lf.frequency.value=5.5;lg.gain.value=f*0.012;lf.connect(lg);lg.connect(o.frequency);o.connect(g);g.connect(AU.fx);g.gain.setValueAtTime(0.0001,t+d);g.gain.exponentialRampToValueAtTime(a*v,t+d+0.08);g.gain.setValueAtTime(a*v,t+d+l-0.15);g.gain.exponentialRampToValueAtTime(0.0001,t+d+l);
    o.start(t+d);lf.start(t+d);o.stop(t+d+l+0.05);lf.stop(t+d+l+0.05);}));vNoise(t,1.4,0.04*v,'bandpass',2400,AU.fx);}
}
function auRaceStart(rc){
  if(!AU.ctx)return;auApply();try{orchLoad();}catch(_){errQuiet(_);}
  if(!AU.on.sfx)return;const c=AU.ctx,t=c.currentTime;
  const o1=c.createOscillator(),o2=c.createOscillator(),lfo=c.createOscillator(),lg=c.createGain(),f=c.createBiquadFilter(),g=c.createGain(),am=c.createGain();
  o1.type='sawtooth';o2.type='square';lfo.type='square';f.type='lowpass';f.frequency.value=500;g.gain.value=0;am.gain.value=1;
  o1.connect(f);o2.connect(f);f.connect(am);am.connect(g);g.connect(AU.fx);lfo.connect(lg);lg.connect(am.gain);lg.gain.value=rc.y<1906?0.5:0.15;
  // визг шин: тон с дрожанием + шипящий шум; скрип тормозов: высокий тон; шорох и гул обочины
  const noise=(type,fr,q)=>{const s=c.createBufferSource(),fl=c.createBiquadFilter(),gg=c.createGain();s.buffer=AU.noise;s.loop=true;fl.type=type;fl.frequency.value=fr;fl.Q.value=q;gg.gain.value=0;s.connect(fl);fl.connect(gg);gg.connect(AU.fx);return {s,fl,g:gg};};
  const tone=(type,fr,bp,q,vib,vd)=>{const o=c.createOscillator(),fl=c.createBiquadFilter(),gg=c.createGain(),v=c.createOscillator(),vg=c.createGain();o.type=type;o.frequency.value=fr;fl.type='bandpass';fl.frequency.value=bp;fl.Q.value=q;gg.gain.value=0;v.frequency.value=vib;vg.gain.value=vd;v.connect(vg);vg.connect(o.frequency);o.connect(fl);fl.connect(gg);gg.connect(AU.fx);return {o,v,fl,g:gg};};
  const sq=tone('sawtooth',950,1100,5,9,45),sn=noise('bandpass',1700,1.4),br=tone('sawtooth',2600,2700,9,5,70),bn=noise('bandpass',900,2),rb=noise('lowpass',260,0.7),wd=noise('bandpass',520,0.45);
  // 0.18: дождь (шорох и гул), шипение мокрых шин, хруст щебня, плеск в луже
  const rn=noise('highpass',2800,0.3),rl=noise('lowpass',420,0.5),wh=noise('highpass',1700,0.5),gr=noise('bandpass',2300,0.9),sw=noise('bandpass',800,0.8);
  // эхо тоннеля: свёртка с гулким откликом + короткие повторы
  const ir=c.createBuffer(2,Math.round(c.sampleRate*1.7),c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<d.length;i++){const q=i/c.sampleRate;d[i]=(Math.random()*2-1)*Math.exp(-q*3.1)*(q<0.01?q/0.01:1)*(1+0.6*Math.exp(-Math.pow((q-0.09)/0.01,2)));}}
  const cv=c.createConvolver();cv.buffer=ir;const rv=c.createGain();rv.gain.value=0;const dl=c.createDelay(0.6);dl.delayTime.value=0.13;const fb=c.createGain();fb.gain.value=0.3;const dg=c.createGain();dg.gain.value=0;
  g.connect(rv);rv.connect(cv);cv.connect(AU.fx);g.connect(dg);dg.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(AU.fx);
  [o1,o2,lfo,sq.o,sq.v,sn.s,br.o,br.v,bn.s,rb.s,wd.s,rn.s,rl.s,wh.s,gr.s,sw.s].forEach(n=>n.start(t));AU.race={o1,o2,lfo,f,g,sq,sn,br,bn,rb,wd,rn,rl,wh,gr,sw,rv,dg,dl,fb,early:rc.y<1906,drum:rc.y>=1912};
  // 0.19: живые моторы и шины (AudioWorklet); старый синтезатор молчит
  const wk=enStart(g);if(wk){AU.race.wk=wk;f.disconnect();g.gain.value=1;}
  try{ambStart();}catch(e){console.warn('amb',e);}AU.race.lt=t;
}
function auRaceTick(){
  const a=AU.race;if(!a||!R||!(R.me||R.follow))return;const t=AU.ctx.currentTime,me=R.me||R.follow,vol=R.me?1:0.6,p=clamp(me.rpm||0,0,1.1),thr=me.thr||0,sp=Math.max(0,me.vx||0);
  {const dtA=clamp(t-(a.lt||t),0,0.1);a.lt=t;try{ambTick(dtA);}catch(e){console.warn('amb',e);}}
  // переключение передач: стук рычага; до синхронизаторов (1928) при сбросе иногда скрежет шестерён
  if(R.me&&me===R.me){if(a.gear!==undefined&&me.gear!==a.gear&&sp>2){auSfx('shift',0.6);if(me.gear<a.gear&&R.rc.y<1928&&Math.random()<0.3)auSfx('grind',0.5);}a.gear=me.gear;}
  if(a.wk){try{enTick(a,me,vol);}catch(e){console.warn(e);}}
  else if(me.potN!==a.potN){if(a.potN!==undefined&&me.potN>a.potN)auSfx('bump',0.9);a.potN=me.potN;}
  else{  const base=(a.early?30:42)+p*(a.early?80:150)+(me.overheat>0?-15:0);
  a.o1.frequency.setTargetAtTime(base,t,0.05);a.o2.frequency.setTargetAtTime(base*0.5,t,0.05);a.lfo.frequency.setTargetAtTime(base/(a.early?2:4),t,0.05);
  a.f.frequency.setTargetAtTime(350+p*1200+thr*500,t,0.08);a.g.gain.setTargetAtTime((R.t<0?0.05:(0.05+p*0.08+thr*0.07)*(me.overheat>0?0.4:1)*(me.dnf?0.2:1))*vol,t,0.08);
  }
  // занос: чем сильнее срыв, тем громче и выше визг; на грунте — больше шороха, на асфальте — чистый тон
  const tr=TERR[R.trk.terrAt(me.idx)]||TERR.dirt,soft=tr.dust||tr===TERR.mud||tr===TERR.snow||tr===TERR.sand||tr===TERR.beach?1:0;
  // шины начинают петь у предела сцепления (с 80% занятого), срываются — визжат во весь голос
  const skid=sp>3?clamp(Math.max((Math.max(me.slipR||0,(me.slipF||0)*0.8)-0.06)*5,((me.gu||0)-0.7)*3)+(me.spinw>0.3?0.25:0),0,1):0;/* 0.42: раньше и громче */
  if(!a.wk){a.sq.o.frequency.setTargetAtTime(760+skid*420+sp*5,t,0.06);a.sq.g.gain.setTargetAtTime(skid*(soft?0.08:0.2)*vol,t,skid>0?0.04:0.08);a.sn.g.gain.setTargetAtTime(skid*(soft?0.2:0.11)*vol,t,0.05);}
  // тормоза скрипят при сильном нажатии на ходу, громче — если машину при этом несёт
  const brk=(me.brk||0)>0.3&&sp>3&&R.t>0?clamp((me.brk-0.3)*1.4*(0.35+0.65*Math.min(1,sp/18))*(1+skid*0.8),0,1):0;
  a.br.o.frequency.setTargetAtTime((a.drum?2500:1900)+brk*500+Math.sin(t*3)*60,t,0.05);a.br.g.gain.setTargetAtTime(brk*(a.drum?0.07:0.035)*vol,t,brk>0?0.03:0.1);a.bn.g.gain.setTargetAtTime(brk*(a.drum?0.03:0.1)*vol,t,0.05);
  // гул и камни на обочине
  a.rb.g.gain.setTargetAtTime(a.wk?0:(me.off?Math.min(1,sp/12)*0.35:soft?Math.min(1,sp/25)*0.04:0)*vol,t,0.1);
  // ветер в открытой машине: на скорости свистит всё громче и выше
  const inT=me.tun?1:0,w=clamp((sp-7)/38,0,1);a.wd.fl.frequency.setTargetAtTime(380+sp*14,t,0.2);a.wd.g.gain.setTargetAtTime(Math.pow(w,1.4)*0.11*vol*(R.t>0?1:0)*(inT?0.35:1),t,0.25);
  // тоннель: гул и эхо мотора; улица между домами — короткое эхо от стен (в селе — слабее), в поле — нет
  if(a.rv){const E=typeof AMB!=='undefined'&&AMB.E,ix=me.idx|0,tw=!inT&&E&&E.townD?Math.max(E.townD[ix]||0,0.45*(E.villD[ix]||0)):0;
    a.rv.gain.setTargetAtTime(inT?0.6:tw*0.08,t,inT?0.12:0.3);a.dg.gain.setTargetAtTime(inT?0.4:tw*0.2,t,inT?0.12:0.3);
    if(a.dl)a.dl.delayTime.setTargetAtTime(inT?0.13:0.042,t,0.25);if(a.fb)a.fb.gain.setTargetAtTime(inT?0.3:0.16,t,0.25);}
  if(a.rn){const S=me.surf||'',rain=!!(R.wx&&R.wx.rain);
    // дождь: шорох капель и гул; под сводом почти не слышен
    const rk=(R.rainK!==undefined?R.rainK:rain?1:0)*(typeof AMB!=='undefined'&&AMB.buf.rain?0.35:1);a.rn.g.gain.setTargetAtTime(rk*(inT?0.008:0.075)*vol,t,0.5);a.rl.g.gain.setTargetAtTime(rk*(inT?0.004:0.05)*vol,t,0.5);
    // мокрая дорога: шины шипят и разбрызгивают воду
    a.wh.g.gain.setTargetAtTime(a.wk?0:(rain&&!inT&&!me.off&&S!=='puddle'?1:0)*Math.min(1,sp/25)*0.085*vol,t,0.1);
    // щебень, грунт, булыжник, камни — хруст и дробь (прерывисто)
    const cr=!a.wk&&(S==='macadam'||S==='dirt'||S==='mount'||S==='verge'||S==='rock'||S==='pave'||S==='field')?Math.min(1,sp/14):0;a.gr.g.gain.setTargetAtTime(cr*(S==='pave'?0.05:0.08)*vol*(0.55+0.45*Math.random()),t,0.04);
    // в луже и грязи — плеск
    a.sw.g.gain.setTargetAtTime((S==='puddle'||S==='mudhole'?Math.min(1,sp/9):0)*0.2*vol,t,0.05);}
}
function auScreech(v){}
function auRaceStop(){try{ambStop();}catch(_){errQuiet(_);}const a=AU.race;if(a&&a.wk){const w=a.wk;a.g.gain.setTargetAtTime(0,AU.ctx.currentTime,0.12);setTimeout(()=>{if(EN.node===w)enStop();else try{w.disconnect();}catch(_){errQuiet(_);}},600);}if(a){const t=AU.ctx.currentTime;a.g.gain.setTargetAtTime(0,t,0.1);[a.sq,a.sn,a.br,a.bn,a.rb,a.wd,a.rn,a.rl,a.wh,a.gr,a.sw].forEach(x=>x&&x.g.gain.setTargetAtTime(0,t,0.05));if(a.rv){a.rv.gain.setTargetAtTime(0,t,0.05);a.dg.gain.setTargetAtTime(0,t,0.05);}
  [a.o1,a.o2,a.lfo,a.sq.o,a.sq.v,a.sn.s,a.br.o,a.br.v,a.bn.s,a.rb.s,a.wd.s].concat(a.rn?[a.rn.s,a.rl.s,a.wh.s,a.gr.s,a.sw.s]:[]).forEach(n=>{try{n.stop(t+0.5);}catch(e){errQuiet(e);}});AU.race=null;}setTimeout(auApply,50);}

