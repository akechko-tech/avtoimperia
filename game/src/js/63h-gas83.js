/* ================= 0.83: ЛЁГКИЙ ПОМОЩНИК С ГАЗОМ (ТЗ 83.35) =================
   Слово автора 22 декабря: «Очень сильно проворачиваются шины из-за мощного двигателя и невозможности регулировать степень нажатия
   газа — добавь лёгкий АБС для очень мощных двигателей, чтобы машину не водило при нажатии газа».
   Было: у соперников, мотоциклов и формул помощник есть, у GT40 и «Мустанга» игрока — нет: пробуксовка 7 секунд из 8, коснулся руля —
   20° и 3,6 м вбок. К тому же буксующее колесо толкало сильнее целого (41-race.js) — исправлено.
   Теперь помощник держит колесо на грани: небольшая пробуксовка остаётся; руль повёрнут — тяги меньше, выпрямил — плавно возвращается;
   зад пошёл боком — газ убавляется раньше, чем машину развернуло. Молча: только значок у шкалы сцепления.
   Полная — «Юный магнат» и «Лёгкая», лёгкая — «Норма» и «Магнат», без помощи — «Историк»; выбор в «Настройках». */
const GAS83={full:{k:0.97,rise:3.4,yaw:1.3},light:{k:1.05,rise:4.2,yaw:0.95}};
function gasMode83(){const m=typeof AU!=='undefined'&&AU.on&&AU.on.gas83;if(m==='full'||m==='light'||m==='off')return m;const d=(G&&G.diff)||'normal';return d==='kids'||d==='easy'?'full':d==='hist'?'off':'light';}
function gasOn83(c){return !!(c&&c.player&&R&&R.mode==='drive'&&c.cls!=='moto'&&!c.recCar&&c.prep!==3&&gasMode83()!=='off');}
// степень газа по месту пальца: у нижнего края кнопки — 40 %, у верхнего — полный (настройка «Плавный»)
function gasLevel83(){if(!(AU.on.gasLin83)||!TOUCH83.down.gas)return 1;const r=touchRects83().find(q=>q.k==='gas');if(!r)return 1;for(const p of TOUCH83.P.values())if(!p.skip&&touchKey83(p.x,p.y)==='gas')return clamp(0.4+0.75*(r.y1-6-p.y)/Math.max(20,r.y1-r.y0-12),0.4,1);return 1;}
function gasHelp83(c,dt){const M=GAS83[gasMode83()];if(!M||c.rev||c.pitRail)return;const v=Math.max(0,c.vx),mu=c.muNow||c.grip,Fzr=c.m*GRAV*c.a/c.L,vg=c.gr[c.gear-1]||10,pw=Math.max(1,c.P*(1-c.dmg/250)),q=clamp(((carAttr81(c)||{}).tyr||70)/100,0.4,1);
  const u=Math.min(1,Math.abs(v*c.r)/(mu*GRAV+0.01)),st=Math.min(1,Math.abs(c.delta)*Math.max(4,v)*Math.max(4,v)/(c.L*mu*GRAV*1.4)),side=Math.sqrt(Math.max(0.06,1-Math.max(u,st*0.92)**2));
  let lim=clamp(M.k*(0.96+0.05*q)*0.98*mu*Fzr*(c.trK||1)*side*Math.max(v,2.2+0.22*vg)/pw,0.05,1);const sl=c.slipR||0,s0=0.08;if(v>2.5&&sl>s0)lim*=clamp(1-(sl-s0)/0.12,0.12,1);
  // предел падает сразу, а возвращается плавно: 0,3–0,5 с до полного газа
  const g=c.gas83===undefined?lim:c.gas83;c.gas83=lim<g?Math.max(lim,g-12*dt):Math.min(lim,g+M.rise*(0.75+0.35*q)*dt);
  if(c.thr>c.gas83){c.thr=c.gas83;if(rKeys.gas&&c.gas83<0.97)c.asTC=R.time+0.35;}
  // лишнее вращение сверх поворота по рулю гасится мягко: управляемый занос остаётся
  if(v>4&&sl>s0){const rk=v*Math.tan(c.delta)/Math.max(0.5,c.L),ex=c.r*(c.r-rk)>0?c.r-rk:0,k=M.yaw*Math.min(1,(sl-s0)*9);if(ex){c.r-=ex*Math.min(0.4,dt*9*k);c.vy*=1-Math.min(0.2,dt*4*k);}/* в ровной дуге, без лишнего вращения, помощник не вмешивается */}}
{const f0=playerControl;playerControl=function(c,dt){const r=f0.apply(this,arguments);try{if(c&&c.player&&R&&R.mode==='drive'&&!c.apit&&!c.wait){if(c.thr>0&&rKeys.gas){const k=gasLevel83();if(c.thr>k)c.thr=k;}if(gasOn83(c))gasHelp83(c,dt);}}catch(e){errQuiet(e);}return r;};}
function gasSetHTML83(){const m=AU.on.gas83||'',L=[['','По уровню'],['full','Полная'],['light','Лёгкая'],['off','Нет']];
  return `<div class="label" style="margin-top:14px">Помощь с газом</div><div class="btns" style="margin-top:6px">${L.map(([k,l])=>`<button class="btn ${m===k?'primary':''}" data-act="gas83" data-v="${k}">${l}</button>`).join('')}</div><p class="small muted" style="margin-top:4px">Мощную машину не срывает в пробуксовку и не водит от газа. По уровню: «Юный магнат» и «Лёгкая» — полная, «Норма» и «Магнат» — лёгкая, «Историк» — без помощи.</p>
    <div class="btns" style="margin-top:6px"><button class="btn ${AU.on.gasLin83?'':'primary'}" data-act="gasLin83" data-v="0">Газ: кнопка</button><button class="btn ${AU.on.gasLin83?'primary':''}" data-act="gasLin83" data-v="1">Газ: плавный — выше палец, сильнее газ</button></div>`;}
ACT.gas83=d=>{AU.on.gas83=d.v||'';auApply();openSettings();};ACT.gasLin83=d=>{AU.on.gasLin83=d.v==='1';auApply();openSettings();};
{const f0=raceAssistHUD;raceAssistHUD=function(){const r=f0.apply(this,arguments);try{const g=document.getElementById('rGrip'),on=!!(R&&R.me&&R.me.asTC>R.time);if(g&&g.classList)g.classList.toggle('tc83',on);
    if(AU.on.gasLin83){const b=document.querySelector('#rCtrl .gas');if(b){const p=rKeys.gas?Math.round(gasLevel83()*100):0;if(b.dataset.lv!==String(p)){b.dataset.lv=p;b.style.boxShadow=p?`inset 0 -${Math.round(p*0.9)}px 0 rgba(255,255,255,.18)`:'';}}}}catch(e){errQuiet(e);}return r;};}
