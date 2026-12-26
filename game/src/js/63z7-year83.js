/* ===== 0.83 (ТЗ 83.5): СХЕМА СВОЕГО ГОДА У ЭТАПОВ СЕРИЙ И ГРАН-ПРИ =====
   Было: 539 этапов серий шли по схеме другого года (круг расходится с источником больше чем на 5 %). Стало: Сильверстоун — четыре схемы и малый круг,
   Хоккенхайм с лесными прямыми 1970–1999, Лагуна-Сека до 1988 года, короткий круг Риверсайда, «бетонное кольцо» Нюрбургринга — tools/gen_year83.js.
   Брэндс-Хэтч, Мид-Огайо, Золдер, Маллори-Парк: дорога та же, а длину в те годы мерили иначе (по внешней кромке, до перемера) — SAME83, это не ошибка.
   Остальное (Себринг до 1983 года, Дейтона до 1985-го, Снеттертон до 1974-го и другие) — схем с надёжным источником нет: карточка честно говорит «схема другого года». */
const YEAR83=[
  {re:/Silverstone/i,y0:1949,y1:1974,lap:[4.5,4.9],id:'m83y_silver49',def:1,n:'Сильверстоун'},{re:/Silverstone/i,y0:1975,y1:1986,lap:[4.5,4.9],id:'m83y_silver75',def:1},
  {re:/Silverstone/i,y0:1987,y1:1990,lap:[4.6,4.9],id:'m83y_silver87',def:1},{re:/Silverstone/i,y0:1991,y1:1993,lap:[5.1,5.3],id:'m83y_silver91',def:1},
  {re:/Silverstone/i,y0:1949,y1:1999,lap:[2.4,2.8],id:'m83y_silverC'},
  {re:/Hockenheim/i,y0:1970,y1:1981,lap:[6.6,6.9],id:'m83y_hocken70',def:1},{re:/Hockenheim/i,y0:1982,y1:1999,lap:[6.6,6.95],id:'m83y_hocken82',def:1},
  {re:/Laguna/i,y0:1957,y1:1987,lap:[3,3.1],id:'m83y_laguna57',def:1},{re:/Riverside/i,y0:1960,y1:1988,lap:[3.9,4.4],id:'m83y_river'},
  {re:/N[üu]rburgring/i,y0:1927,y1:1982,lap:[2.2,2.4],id:'m83y_beton'},{re:/Brands Hatch/i,y0:1960,y1:1999,lap:[1.85,2.05],id:'m83y_brandsI'},{re:/Aintree/i,y0:1954,y1:1964,lap:[4.7,5],id:'m81v_aintree'}];
// та же дорога, другая мерка длины: сколько процентов разницы — не ошибка
const SAME83={m81c_brands:.11,m81s_mid_ohio:.08,m81s_bergischer_lowe_circuit_zolder:.08,m81c_zolder:.08,m81s_mallory_park:.06};
function year83(v,y,L){return YEAR83.find(q=>y>=q.y0&&y<=q.y1&&q.re.test(v)&&(L?L>=q.lap[0]&&L<=q.lap[1]:q.def))||null;}
// этапы серий: карта записана в строке этапа
let YEARN83=0;for(const r of SER81_R){const v=r[5]||r[4]||'',q=year83(v,r[1],r[14]||0);if(!q||r[8]==='oval')continue;if(r[15]!==q.id){r[15]=q.id;r[16]=0;YEARN83++;}}
// календарь: Гран-при и гонки со своим паспортом
{const f0=realIdOf;realIdOf=function(rc){const id=f0.apply(this,arguments);try{if(!id||!/^m81c_(silverstone|hockenheim)$/.test(id))return id;const P=pass80(rc),q=year83((P&&P.v)||(id==='m81c_silverstone'?'Silverstone':'Hockenheim'),rc.y,P&&P.lap||0);return q?q.id:id;}catch(e){errQuiet(e);return id;}};}
Object.assign(PITLOC81,{m83y_silver49:{sd:-1,s0:-420,s1:300},m83y_silver75:{sd:-1,s0:-360,s1:300},m83y_silver87:{sd:-1,s0:-420,s1:300},m83y_silver91:{sd:-1,s0:-420,s1:300},m83y_silverC:{sd:-1,s0:-300,s1:300},
  m83y_hocken70:{sd:-1,s0:-440,s1:400},m83y_hocken82:{sd:-1,s0:-440,s1:400},m83y_beton:{sd:-1,s0:-300,s1:300},m83y_laguna57:{sd:1,s0:220,s1:700},m83y_brandsI:{sd:-1,s0:-260,s1:200}});
{const S=[[52.0788,-1.0118,'Копс'],[52.0742,-1.0101,'Мэгготс'],[52.0707,-1.0088,'Бекетс'],[52.07,-1.011,'Чэпл'],[52.0637,-1.0175,'Стоу'],[52.0682,-1.024,'Клаб'],[52.0714,-1.0198,'Эбби'],[52.0775,-1.0217,'Вудкот']];
 Object.assign(TURN83,{m83y_silver49:S,m83y_silver75:S,m83y_silver87:S,m83y_silver91:S});}
// облик: выделенные гоночные трассы — без осевой, деревень и столбов; Хоккенхайм — в лесу
{const f0=trackCfg;trackCfg=function(rc){const c=f0.apply(this,arguments);try{const id=realIdOf(rc)||'';if(/^m83y_/.test(id)){c.town=false;c.noln83=1;if(/hocken|beton/.test(id))c.forest83=1;}}catch(e){errQuiet(e);}return c;};}
// круг карты расходится с источником — одной строкой под схемой
{const f0=smapSVG;smapSVG=function(T,rc){const o=f0.apply(this,arguments);try{if(!o||!o.html||!T||!T.closed||!T.real||!rc||!rc.ser81||rc.t==='oval')return o;const L=lap83(rc);if(!L)return o;const d=T.len/1000/L-1,id=realIdOf(rc);if(Math.abs(d)<=.05||Math.abs(d)<=(SAME83[id]||0)||/другого года/.test(o.html))return o;
  const k=v=>v.toFixed(2).replace('.',',');o.html+=`<p class="small muted" style="margin-top:4px">Схема другого года: здесь круг ${k(T.len/1000)} км, в ${rc.y} году — ${k(L)} км.</p>`;}catch(e){errQuiet(e);}return o;};}
let LAPS83=null;function lap83(rc){if(!LAPS83){LAPS83=new Map();SER81_R.forEach((r,i)=>{if(!(r[14]>0))return;try{const q=ser81Race(r,i);if(q)LAPS83.set(q.key,r[14]);}catch(e){errQuiet(e);}});}return LAPS83.get(rc.key)||0;}
