/* ================= 0.82 (ТЗ 82.18): РАСКРЫЛИ, СЛОЖИЛИ, ПОВЕРНУЛИ =================
   Вёрстка и 3D-сцены берут размер сами (холст меряется каждый кадр). Здесь — то, что считалось один раз при отрисовке: витрина «Империя»
   сбоку на широком экране (wideLand), подсказка поверх листа, рисунки карточек. Размер сменился и устоялся — раздел строится заново
   на том же месте; меню пересчитывается целиком: на складном Chrome оставлял справа полосу от прежней ширины. */
const FOLD82={w:0,h:0,t:0,n:0};
function fold82Do(){const w=innerWidth,h=innerHeight;if(Math.abs(w-FOLD82.w)<40&&(w>h)===(FOLD82.w>FOLD82.h)){FOLD82.w=w;FOLD82.h=h;return;}
  FOLD82.w=w;FOLD82.h=h;FOLD82.n++;
  try{if(typeof MS!=='undefined'&&!MS.hidden){const d=MS.style.display;MS.style.display='none';void MS.offsetWidth;MS.style.display=d;return;}
    if(!G||(R&&!R.demo)||(typeof FL!=='undefined'&&FL.on)||!sheet.hidden||!PW.hidden||(typeof REEL!=='undefined'&&REEL)||G.pending.length)return;
    const max=Math.max(1,document.documentElement.scrollHeight-h),k=Math.min(1,window.scrollY/max);render();
    window.scrollTo(0,k*Math.max(0,document.documentElement.scrollHeight-h));}catch(e){errQuiet(e);}}
if(typeof window!=='undefined'&&!(typeof global!=='undefined'&&global.__SRC)){FOLD82.w=innerWidth;FOLD82.h=innerHeight;
  const go=()=>{clearTimeout(FOLD82.t);FOLD82.t=setTimeout(fold82Do,260);};window.addEventListener('resize',go);window.addEventListener('orientationchange',go);}
