// 0.88, праздник: даты, год, выключатель; партия не зависит от праздника. node test/ng88.js
require('./_sv83.js');require('./_race83.js');require('./harness.js')(`{${PRE83}
const D=(y,m,d)=>new Date(y,m-1,d,12);
CK(!ngDate88(D(2026,12,19))&&ngDate88(D(2026,12,20))&&ngDate88(D(2026,12,31))&&ngDate88(D(2027,1,1))&&ngDate88(D(2027,1,14))&&!ngDate88(D(2027,1,15))&&!ngDate88(D(2027,7,1)),'праздник — с 20 декабря по 14 января');
CK(ngYear88(D(2026,12,25))===2027&&ngYear88(D(2027,1,5))===2027&&ngYear88(D(2027,12,31))===2028,'год в поздравлении');
globalThis.NG88_FORCE=undefined;CK(!ngOn88(D(2026,12,31)),'в проверках без браузера праздника нет');globalThis.NG88_FORCE=1;CK(ngOn88(D(2026,7,1)),'включён для проверки');AU.on.ng88=false;CK(!ngOn88(),'выключатель сильнее');delete AU.on.ng88;
// три месяца партии с праздником и без — одно и то же сохранение
const go=(f)=>{globalThis.NG88_FORCE=f;LOAD('duryea-1908-10');SEED(88);for(let i=0;i<3&&!G.over;i++){step();let g=0;while(G.pending.length&&g++<30){const e=G.pending[0],c=(e.choices||[]).find(x=>/Skip|no$/i.test(x[1]))||e.choices[0];resolve(c[1]);if(G.pending[0]===e)G.pending.shift();}}return JSON.stringify(G);};
go(0);const a=go(0),c=go(0),b=go(1);CK(a===c&&a===b,'ход партии с праздником и без — буква в букву ('+a.length+')');
END('ng88');}`);
