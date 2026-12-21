// 0.82 · экономика, 82.12: кнопка «Рестайлинг» (правила — 17i-age82.js); долг в шапке — 62y-debt82.js
ACT.restyle82=function(d){const s=G,md=(s.models||[]).find(m=>m.id===+d.id);if(!md)return;const why=restyleWhy82(s,md);if(why){toast(capFirst80(why));return;}if(restyle82(s,md)){save();rerender();flushToasts();}else toast('Не хватает денег в кассе');};
// 82.6: формульная машина — мотор под формулу, новая машина поколения (правила — 43n7-form82.js)
ACT.formFit82=function(){const s=G,P=formFitPreview82(s);if(!P||P.why||!rdBegin(s,P.pj))toast('Проект начать нельзя');else save();rerender();flushToasts();};
ACT.formRe82=function(){const s=G,P=formRePreview82(s);if(!P||P.why||!rdBegin(s,P.pj))toast('Проект начать нельзя');else save();rerender();flushToasts();};
