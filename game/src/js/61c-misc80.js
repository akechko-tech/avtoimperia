/* 0.80, блок 4: мелкие действия, которым нужна готовая таблица действий (60-actions.js). */
ACT.voiceRetry=()=>{try{voiceRetry80();}catch(e){errQuiet(e);}};   // ТЗ 8.41, п. 4: «Голос не загрузился» → «Повторить»

// 0.80 (ТЗ 8.32, п. 1): страна в карточке скрытых условий модели (105q-tax80.js)
ACT.hidC=d=>{HIDC80[d.id]=d.c;render();};
// 0.80 (8.33, п. 5): нехватка машин — кому в первую очередь
ACT.shortPri=d=>{if(!SHORT_PRI80[d.v])return;G.shortPri=d.v;save();render();};
// 0.80 (8.2): очередь доводки в КБ и отмена разработки
ACT.fixQ80=d=>{const id=+d.id;G.fixQ80=(G.fixQ80||[]).filter(x=>x!==id);if(d.v==='1')G.fixQ80.push(id);save();render();};
ACT.devCancel80=d=>{if(typeof confirm==='function'&&!confirm('Отменить разработку? Уплаченное не вернуть.'))return;if(devCancel80(G,d.id)){save();render();}};
