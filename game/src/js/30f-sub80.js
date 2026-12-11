/* ================= 0.80, блок 6 (ТЗ 8.1): «МОДЕЛИ» — ЧЕТЫРЕ КНОПКИ НАВЕРХУ =================
   Слово автора: «Смущает авиация, то, что она находится очень глубоко внизу… Сделаем тогда сверху три кнопки: отдельно КБ,
   отдельно мото и отдельно авиа». Наверху «Моделей» — «Автомобили» (открыты сразу), «Мотоциклы», «Авиация», «КБ». Патенты —
   внутри «КБ». Бюро одно на всё. Кнопки «Мотоциклы» и «Авиация» — когда у фирмы есть такое дело. Это заменяет для «Моделей»
   правку 23 ноября («снова одна страница»): у «Завода» и «Гонок» — по-прежнему одна страница. */
SUB51.models={def:'car',old:{rd:'kb',pat:'kb',models:'car',list:'car'},bar:[['car','🚗 Автомобили'],['moto','🏍 Мотоциклы'],['air','✈ Авиация'],['kb','🛠 КБ']],
  of:{'fc-rdcard':'kb','fc-pat':'kb','sec-airm':'air'}};
function subBar80(s){return SUB51.models.bar.filter(x=>x[0]==='car'?lineOn(s,'car')||!motoVis(s):x[0]==='moto'?motoVis(s):x[0]==='air'?(typeof airOn==='function'&&airOn(s)):true);}
{const f0=subSel;subSel=function(s,t){if(t!=='models')return f0.apply(this,arguments);const B=subBar80(s),D=SUB51.models;let v=s.ui&&s.ui.sub&&s.ui.sub.models;if(D.old&&D.old[v])v=D.old[v];return B.some(x=>x[0]===v)?v:(B[0]?B[0][0]:'car');};}
{const f0=subBarHTML;subBarHTML=function(s,t){if(t!=='models')return f0.apply(this,arguments);const sel=subSel(s,t);
    return `<div class="subbar" id="subbar"><div class="chips sub-tabs">${subBar80(s).map(x=>`<button class="chip ${x[0]===sel?'on':''}" data-act="sub" data-t="models" data-k="${x[0]}">${x[1]}</button>`).join('')}</div></div>`;};}
{const f0=subKeyOf;subKeyOf=function(s,t,el){if(t!=='models')return f0.apply(this,arguments);if(el.id==='subbar'||el.classList.contains('line-switch'))return null;
    const m=/^mdc(\d+)$/.exec(el.id||'');if(m){const md=(s.models||[]).find(x=>String(x.id)===m[1]);return md&&isMoto(md)?'moto':'car';}
    if(el.classList.contains('advisor'))return null;   // дела раздела — над любой кнопкой
    if(el.dataset&&el.dataset.act==='design'){const sel=subSel(s,t);return sel==='car'||sel==='moto'?null:'car';}   // «+ Новая модель» — у машин и мотоциклов
    return SUB51.models.of[el.id]||'car';};}
