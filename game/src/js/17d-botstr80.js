/* 0.80, блок 7 (8.8): у каждого живого соперника — две сильные стороны и слабая, по истории марки, в категориях «Империи»
   (масштаб, рынок, спорт, инновации, капитал, бренд). Бот делает упор на сильные стороны: цель выбирает с поправкой на них
   (сильная — ×1,4 к доле, слабая — ×0,7), а в ходе первым ставит действие своей силы. Основания — строкой у марки; на проверку
   автору (ведомость, п. 115): какие стороны у марки сильные — по её истории, как её описывают статьи о марке. */
const BOT_STR80={
  'Ford':{s:['scale','market'],w:'brand',t:'массовая дешёвая машина и конвейер; люкс — только через покупку Lincoln (1922)'},
  'Chevrolet':{s:['market','scale'],w:'sport',t:'дешёвая машина против Форда, с 1927 года — первая в Америке'},
  'Buick':{s:['brand','market'],w:'sport',t:'надёжный средний класс, основа General Motors'},
  'Willys-Overland':{s:['scale','market'],w:'innov',t:'второй по выпуску в Америке 1912–1918 годов'},
  'Peugeot':{s:['sport','scale'],w:'capital',t:'гонки Гран-при 1912–1913 годов и большой выпуск во Франции'},
  'De Dion-Bouton':{s:['innov','sport'],w:'scale',t:'моторы для всего мира и победы первых гонок'},
  'Renault':{s:['innov','market'],w:'sport',t:'прямая передача (патент 1899), такси Парижа'},
  'Panhard et Levassor':{s:['innov','sport'],w:'scale',t:'схема «мотор спереди, привод назад», первые гонки'},
  'Daimler':{s:['sport','innov'],w:'market',t:'Mercedes 1901 года и победы в гонках'},
  'Benz & Cie.':{s:['innov','scale'],w:'sport',t:'первый автомобиль и крупнейший завод 1890-х'},
  'Opel':{s:['scale','market'],w:'sport',t:'конвейер с 1924 года, первый по выпуску в Германии'},
  'Adler':{s:['market','innov'],w:'sport',t:'народные машины и пишущие машинки, передний привод 1932 года'},
  'Humber':{s:['brand','market'],w:'sport',t:'качественный средний класс Британии'},
  'Wolseley':{s:['scale','brand'],w:'innov',t:'крупнейший автозавод Британии 1910-х'},
  'Austin':{s:['market','scale'],w:'sport',t:'Austin Seven — народная машина Британии'},
  'Morris':{s:['scale','market'],w:'sport',t:'первый по выпуску в Британии 1920-х, дешёвые машины'},
  'FIAT':{s:['scale','sport'],w:'brand',t:'крупнейший завод Италии и победы в Гран-при 1907 года'},
  'Itala':{s:['sport','innov'],w:'scale',t:'победа в перегоне Пекин — Париж 1907 года'},
  'Lancia':{s:['innov','sport'],w:'scale',t:'несущий кузов и независимая подвеска Lambda 1922 года'},
  'Alfa Romeo':{s:['sport','brand'],w:'scale',t:'чемпион мира 1925 года, победы в гонках 1920–1930-х'},
  'Руссо-Балт':{s:['sport','brand'],w:'scale',t:'ралли Монте-Карло и пробег Петербург — Монте-Карло 1912 года'},
  'Лесснер':{s:['innov','sport'],w:'scale',t:'моторы и первые русские гонки'},
  'АМО':{s:['scale','capital'],w:'innov',t:'грузовики по лицензии Fiat, государственный заказ'},
  'НАМИ':{s:['innov','market'],w:'scale',t:'первый советский легковой НАМИ-1 (1927)'},
  'Toyota':{s:['scale','innov'],w:'sport',t:'производство «точно вовремя» и выпуск без запасов'},
  'Nissan':{s:['market','scale'],w:'brand',t:'Datsun — дешёвая машина на вывоз'},
  'Volvo':{s:['brand','market'],w:'sport',t:'прочность для северных дорог, потом безопасность'},
  'Scania-Vabis':{s:['scale','capital'],w:'sport',t:'грузовики и автобусы Швеции'},
  'Škoda':{s:['market','scale'],w:'sport',t:'крупнейший машиностроительный завод Чехословакии'},
  'Tatra':{s:['innov','sport'],w:'scale',t:'хребтовая рама и обтекаемые машины Ледвинки'}};
const BOT_STR_ACT80={scale:'line',market:'model',sport:'race',innov:'rd',capital:'export',brand:'export'};
const BOT_STR_N80={scale:'масштаб',market:'рынок',sport:'спорт',innov:'инновации',capital:'капитал',brand:'бренд'};
function botStr80(B){return B&&BOT_STR80[B.n]||null;}
{const f0=botGoal;botGoal=function(s,B){const S=botStr80(B);if(!S)return f0.apply(this,arguments);
  try{const L=worldCo(s),W=s.world,me=worldMine(s),o=L.find(x=>x.n===B.n);if(!o||!me)return f0.apply(this,arguments);
    const tot={scale:W.hp,market:W.rev,sport:W.sport,innov:W.firsts+me.firsts,capital:L.reduce((a,x)=>a+x.val,0)+me.val,brand:worldClients(W)},f={scale:'hp',market:'rev',sport:'sport',innov:'firsts',capital:'val',brand:'cl'};
    let best=S.s[0],bs=-1;for(const k in f){const sh=(tot[k]>0?o[f[k]]/tot[k]:0)*(S.s.includes(k)?1.4:k===S.w?0.7:1);if(sh>bs){bs=sh;best=k;}}return best;}catch(_){return f0.apply(this,arguments);}};}
{const f0=botPlan;botPlan=function(s,B){const S=botStr80(B),g=B&&B.goal;if(!S||!g||!BOT_ORDER[g])return f0.apply(this,arguments);const keep=BOT_ORDER[g];
  try{const first=S.s.map(k=>BOT_STR_ACT80[k]);BOT_ORDER[g]=first.concat(keep.filter(a=>!first.includes(a))).filter((a,i,A)=>A.indexOf(a)===i);return f0.apply(this,arguments);}finally{BOT_ORDER[g]=keep;}};}
function botStrLine80(B){const S=botStr80(B);if(!S)return '';return `Сильные стороны: ${S.s.map(k=>BOT_STR_N80[k]).join(' и ')}; слабая — ${BOT_STR_N80[S.w]}. ${S.t}.`;}
// в карточке фирмы-соперника («Рынок» → соперники) — сильные стороны живого соперника
{const f0=firmCardHTML;firmCardHTML=function(s,c,i,open,mo){const h=f0.apply(this,arguments);try{if(mo||!h||!s.bots)return h;const cp=(COMPS[c]||[])[i];const B=cp&&s.bots[coKey(cp.n)];const t=B&&botStrLine80(B);
    if(!t)return h;return h.replace(/<\/div>\s*$/,`<p class="small muted" style="margin-top:4px">${esc(t)}</p></div>`);}catch(e){errQuiet(e);return h;}};}
