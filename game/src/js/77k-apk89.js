/* ================= 0.89 (89.20, слово автора 2 января: «В онлайн-версии должна быть опция загрузить APK для Android») =================
   В меню веб-версии — строка со ссылкой на последнюю сборку. На телефоне с Android она заметная, на компьютере — обычная,
   на iPhone — мелкой ссылкой (переслать другу). В самом приложении её нет: там своя строка «Вышла новая сборка» (upd88). */
const APK89={url:'https://github.com/akechko-tech/avtoimperia/releases/download/proba/avtoimperia-proba.apk',k:'avt-apk89'};
function apk89Web(){try{return tele88Plat()!=='apk'&&(/^https?:$/.test(location.protocol)||!!window.APK89_FORCE);}catch(e){return false;}}
function apk89Os(){const u=String((typeof navigator!=='undefined'&&navigator.userAgent)||'');return /Android/i.test(u)?'android':/iPhone|iPad|iPod/i.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1?'ios':'pc';}
function apk89Read(){try{const c=JSON.parse(localStorage.getItem(APK89.k)||'null');return c&&/^https:\/\/github\.com\/akechko-tech\//.test(c.url)?c:null;}catch(e){return null;}}
// имя файла последней сборки и размер — раз в сутки; не ответили — постоянная ссылка без размера
function apk89Check(){const c=apk89Read();if(c&&Date.now()-c.at<864e5||typeof fetch!=='function')return Promise.resolve(c);
  return fetch(UPD88.api,{credentials:'omit'}).then(r=>r.ok?r.json():null).then(j=>{const A=(j&&j.assets)||[],a=A.find(x=>/^Motor-Century-\d+\.apk$/.test(x.name||''));if(!a)return c;
    const o={at:Date.now(),url:String(a.browser_download_url||''),mb:Math.round((a.size||0)/1048576)};try{localStorage.setItem(APK89.k,JSON.stringify(o));}catch(e){errQuiet(e);}return o;}).catch(()=>c);}
function apk89HTML(){const c=apk89Read(),os=apk89Os(),href=esc(c?c.url:APK89.url),mb=c&&c.mb?` · ${c.mb} МБ`:'';
  if(os==='ios')return `<a class="apk89 mini" href="${href}" target="_blank" rel="noopener">Есть приложение для Android${mb}</a>`;
  return `<a class="btn block apk89${os==='android'?' gold':''}" href="${href}" rel="noopener"><b>Скачать для Android${mb}</b><small>Когда файл загрузится, откройте его и разрешите установку. Партию переносит код сохранения.</small></a>`;}
function apk89Menu(){try{if(!apk89Web()||typeof MS==='undefined'||MS.hidden)return;const box=MS.querySelector('.menu-btns');if(!box)return;const old=MS.querySelector('.apk89');if(old)old.remove();box.insertAdjacentHTML('beforeend',apk89HTML());}catch(e){errQuiet(e);}}
{const f0=showMainMenu;showMainMenu=function(){const r=f0.apply(this,arguments);try{if(apk89Web()){apk89Menu();apk89Check().then(apk89Menu);}}catch(e){errQuiet(e);}return r;};}
if(typeof document!=='undefined'&&document.head&&document.createElement){const st=document.createElement('style');st.textContent='.menu-btns a.apk89{box-sizing:border-box;width:100%;display:block;text-align:center;text-decoration:none;padding:8px 10px}.menu-btns a.apk89 small{display:block;white-space:normal;color:var(--muted);font-weight:400;line-height:1.35;margin-top:2px}.menu-btns a.apk89.gold{border-color:var(--brass);color:var(--brass)}.menu-btns a.apk89.mini{color:var(--muted);font-size:13px;text-decoration:underline;min-height:44px;line-height:28px}';document.head.appendChild(st);}
