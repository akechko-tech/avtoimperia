/* ================= 0.83 · 83.51 (и 83.36 пп. 5–6): ЧЕМПИОНАТ МАРОК — ПО КОЛЬЦУ, А НЕ ПО СТАРОЙ ДОРОГЕ =================
   Снимок автора 26 декабря, «1000 км Спа», май 1967: прежняя незамкнутая дорога 8,1 км, «старт Ле-Мана» в 09:00, «остановок не будет» — и тут же план боксов.
   Причина: у этапов серий карта записана в самой строке этапа ("spa", "nurb") и важнее новых колец (63r-rings83.js) — 14 этапов в Спа и 29 на Нюрбургринге; ещё 19 этапов чемпионата ФРГ шли по кольцу 5,1 км вместо петли 22,8. */
{let n=0;for(const r of SER81_R){const v=r[5]||r[4]||'',y=r[1],L=r[14]||0,q=RING83.find(q=>q.re.test(v)&&y>=q.y0&&y<=q.y1&&(!q.lapMax||(L&&L<q.lapMax))&&(!q.lapMin||(L?L>=q.lapMin:/^(nurb|spa|sarthe)$/.test(r[15]||''))));const m0=typeof REAL_LAP81!=='undefined'&&REAL_LAP81[r[15]]||0,m=m0>100?m0/1000:m0;if(q&&r[15]!==q.id&&(!r[15]||/^(spa|nurb|sarthe|ards|pescara)$/.test(r[15])||(L&&m&&Math.abs(m/L-1)>0.05))){r[15]=q.id;r[16]=0;n++;}}
 if(typeof window!=='undefined')window.RINGSER83=n;}
/* Гонка на выносливость — не меньше двух кругов, чтобы была остановка; если два круга не укладываются в десять минут (Северная петля, Ле-Ман до войны) — один */
const ENDUT83=600;
function enduLaps83(rc,cfg,n){if(!rc||rc.t!=='endurance'||rc.laps||n>=2||!cfg.closed||cfg.oval||!(cfg.realLap>0))return n;return 2*cfg.realLap/(aiTopSpeed(rc.y)*0.72)<=ENDUT83?2:n;}
function lapsOf83(rc,cfg){if(!cfg||!cfg.closed)return 1;if(rc.laps||!cfg.realLap)return rc.laps||cfg.laps;const dur={circuit:215,endurance:245,oval:185}[rc.t]||205;return enduLaps83(rc,cfg,clamp(Math.round(dur*aiTopSpeed(rc.y)*(cfg.oval?0.84:0.62)/cfg.realLap),1,cfg.oval?12:3));}
/* «Старт Ле-Мана» — только там, где он известен по источникам: Ле-Ман до 1969 года, Себринг до 1969-го (Википедия), Нюрбургринг (паспорта 1953–1965, до 1969-го — по аналогии),
   «12 часов Реймса» (Motor Sport), «Турист Трофи» 1928–1929 (паспорт), «24 часа Спа» до 1953 года. Остальные — с места, а с 1971 года — с ходу; часа нет в источнике — его нет и на карточке. */
const LMST83=/Ле-Ман|Себринг|Нюрбургринг|Реймс|Турист Трофи|24 часа Спа/i;
// погода и час: «1000 км Спа» 1967 — racingsportscars.com (13:00, дождь, места 3-2-3) и Supercar Nostalgia (дождь стих к 20-му кругу из 71); 1970 — Википедия (дождь до старта, трасса сохнет); 1973 — Motor Sport (14:00)
const WXS83=[[/1000 км Спа/,1967,[[0,'overcast',0.65,0.1],[0.28,'overcast',0.3,0],[0.5,'cloudy',0,0]]],[/1000 км Спа/,1970,[[0,'overcast',0,0],[0.4,'cloudy',0,0]]]];
{const f0=scnFor;scnFor=function(rc){const o=f0.apply(this,arguments);try{if(!rc||!o||rc.scn||rc.match||rc.dx||rc.rec||rc.t!=='endurance')return o;const P=pass80(rc),nm=(rc.name||'')+' '+(rc.id||'');
      if(!(P&&P.st)&&o.st==='lemans'&&!(LMST83.test(nm)||/lemans|sebring|nurb1000|spa24|^tt$/.test(rc.id||'')))o.st='grid';
      if(rc.ser81&&o.st==='rolling'&&rc.y<1971&&/1000 км|500 км/.test(nm))o.st='grid';   // «1000 км Монцы» с ходу — с 1971 года (83.36)
      const w=WXS83.find(q=>q[0].test(nm)&&q[1]===rc.y);if(w){o.wx=w[2].map(x=>x.slice());o.named=true;}
      const Q=passOf83(rc);if(!(P&&P.t0)&&!(Q&&Q.t0)&&t0Of83(rc)===null&&!CLK83.some(x=>x[0].test(rc.name||'')&&(!x[3]||x[3]===rc.y))&&o.h0===9){o.h0=12;o.noh83=1;}
    }catch(e){errQuiet(e);}return o;};}
