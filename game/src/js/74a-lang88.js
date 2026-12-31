/* ================= 0.88 (88.9): выбор языка — русский или английский =================
   Две сборки лежат рядом: index.html (русская) и en.html (английская, tools/i18n). Партия у них одна: внутри игра по-русски в обеих,
   поэтому сохранение подходит обеим и переход ничего не теряет. window.LANG88 ставит сборщик (game/build.py) и только тогда,
   когда выбор языка включён (game/i18n/config.json); пока перевод не полный, метки нет — и ни экрана, ни пункта меню нет. */
const LANG88={k:'avt-lang88',go:'avt-lang88-go',file:{ru:'index.html',en:'en.html'}};
function lang88Cur(){try{return window.LANG88==='en'?'en':'ru';}catch(e){return 'ru';}}
function lang88On(){try{return window.LANG88==='en'||window.LANG88==='ru';}catch(e){return false;}}
function lang88Saved(){try{const v=localStorage.getItem(LANG88.k);return v==='ru'||v==='en'?v:'';}catch(e){return '';}}
// язык устройства: русский и языки, где игроки обычно читают по-русски, — русский, остальные — английский
function lang88Guess(L){try{L=L||navigator.languages||[navigator.language];}catch(e){L=[];}const f=String((L&&L[0])||'ru').toLowerCase();return /^(ru|be|kk|ky|tg)\b/.test(f)||(/^(uk|hy|az|uz|ka|mo|ro-md)\b/.test(f)&&[...L].some(x=>/^ru\b/i.test(x)))?'ru':'en';}
function lang88Pick(l){try{localStorage.setItem(LANG88.k,l);}catch(e){errQuiet(e);}}
// переход: партия записана → другая страница открывает её на той же вкладке. false — остаёмся (и сказано почему)
function lang88Go(l){if(!LANG88.file[l])return false;
  if(l===lang88Cur()){lang88Pick(l);return false;}
  const play=!!G&&MS.hidden;
  if(play&&R&&!R.demo){toast('Сначала закончите гонку — язык меняется между ходами');return false;}
  if(play&&!saveTo('auto')){toast('Партия не записалась — язык не сменён. Освободите место в памяти браузера.');return false;}
  lang88Pick(l);try{sessionStorage.setItem(LANG88.go,JSON.stringify(play?{tab,y:Math.round(window.scrollY||0)}:{menu:1}));}catch(e){errQuiet(e);}
  try{location.replace(LANG88.file[l]+(l==='ru'&&!lang88Saved()?'?ru':''));}catch(e){errNote(e,'смена языка');return false;}
  return true;}
// после перехода: та же вкладка той же партии
function lang88Back(){let o=null;try{o=JSON.parse(sessionStorage.getItem(LANG88.go)||'null');sessionStorage.removeItem(LANG88.go);}catch(e){errQuiet(e);}
  if(!o||o.menu||!MS.hidden&&G)return false;if(!loadSlot('auto'))return false;
  hideMainMenu();tab=TAB_TITLE[o.tab]?o.tab:'plant';shownCash=null;lastDate='';render();if(o.y)setTimeout(()=>{try{window.scrollTo(0,o.y);}catch(e){errQuiet(e);}},60);
  if(G.over&&G.final&&typeof openFinal==='function')openFinal();return true;}
// первый запуск: язык ещё не выбран и партий нет
function lang88First(){if(!lang88On()||lang88Saved())return false;if(lang88Cur()==='en'){lang88Pick('en');return false;}
  let any=hasOldSave();try{any=any||SLOTS.some(k=>!!slotInfo(k));}catch(e){errQuiet(e);}if(any){lang88Pick('ru');return false;}
  lang88Screen();return true;}
/* Надписи этого экрана — на своём языке обе: игрок ещё не выбрал. */
function lang88Screen(){let el=document.getElementById('lang88');if(!el){el=document.createElement('div');el.id='lang88';document.body.appendChild(el);}
  const g=lang88Guess(),b=(l,n,s)=>`<button class="btn ${g===l?'primary':''} block" data-act="lang88" data-k="${l}"><b>${n}</b><small>${s}</small></button>`,L=[b('ru','Русский','Язык игры — русский'),b('en','English','Play in English')];
  el.setAttribute('role','dialog');el.setAttribute('aria-label','Язык · Language');el.innerHTML=`<div class="in"><h2>Язык · Language</h2><div class="stack">${(g==='en'?L.reverse():L).join('')}</div><p class="small muted">Сменить язык можно в меню. · You can change it in the menu.</p></div>`;}
function lang88Close(){const el=document.getElementById('lang88');if(el)el.remove();}
function lang88Btn(){return `<button class="btn block" data-act="lang88" data-k="${lang88Cur()==='en'?'ru':'en'}">🌐 ${lang88Cur()==='en'?'Русский язык':'English'}</button>`;}
ACT.lang88=d=>{lang88Close();lang88Go(d&&d.k);};
{const f0=showMainMenu;showMainMenu=function(){const r=f0.apply(this,arguments);try{if(lang88On()){const m=MS.querySelector&&MS.querySelector('.menu-sec');if(m)m.insertAdjacentHTML('beforeend',lang88Btn());lang88First();}}catch(e){errNote(e,'выбор языка');}return r;};}
{const f0=openMenuSheet;openMenuSheet=function(){const r=f0.apply(this,arguments);try{if(lang88On()){const m=sb.querySelector&&sb.querySelector('.stack');if(m)m.insertAdjacentHTML('beforeend',lang88Btn());}}catch(e){errNote(e,'выбор языка');}return r;};}
if(typeof sess82Boot==='function'){const f0=sess82Boot;sess82Boot=function(){const r=f0.apply(this,arguments);try{if(!r&&lang88On()&&lang88Back())return true;if(r)sessionStorage.removeItem(LANG88.go);}catch(e){errNote(e,'возврат после смены языка');}return r;};}
