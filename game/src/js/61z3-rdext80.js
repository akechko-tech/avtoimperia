/* 0.80, проба №2 (развилка 6): кнопки отделов бюро — см. 105t2-rdext80.js */
ACT.rdExt80=()=>{if(rdExtUp80(G)){save();rerender();}else toast('Не хватает денег');};
ACT.rdExtDown80=()=>{if(rdExtDown80(G)){save();rerender();}else toast('Сначала завершите проекты: у бюро станет меньше мест');};
{const f0=rdCardHTML;rdCardHTML=function(s){let h=f0.apply(this,arguments);try{const n=rdExt80(s),mx=rdExtMax80(s);if(!(n>0||mx>0)||s.rd.lvl<12)return h;
    const c=rdExtCost80(s),line=`<p class="small muted" style="margin-top:6px">Отделы бюро: ${n} из ${mx} по размеру оборота${n?` — ещё ${n} ${plural(n,'проект','проекта','проектов')} разом, содержание отделов ${money(rdExtUpk80(s))} в месяц`:''}. Каждый отдел — место для проекта и инженеры к нему; содержание — ${String(Math.round(RDX_K80*1000)/10).replace('.',',')} % оборота.</p>
    <div class="btns" style="margin-top:6px">${n<mx?`<button class="btn sm" data-act="rdExt80" ${noPay(s,c)?'disabled':''} ${crAttr(s,c)}>Новый отдел · ${money(c)}</button>`:''}${n>0?`<button class="btn sm" data-act="rdExtDown80">Закрыть отдел</button>`:''}</div>`;
    const k=h.indexOf('<div class="btns" style="margin-top:10px">');if(k>=0){const e=h.indexOf('</div>',k);h=h.slice(0,e+6)+line+h.slice(e+6);}else h+=line;}catch(e){errQuiet(e);}return h;};}
