/* ================= 0.83 · 83.33: ОСНАЩЕНИЕ СВОЕГО ВРЕМЕНИ =================
   Было: у закрытого внедорожника 1969 года — «Комфорт: тент», а среди «новинок» — ветровое стекло, ацетиленовые фары и стартер.
   Стало: подпись отделки — по году и кузову; то, без чего машину давно не покупают, — строкой «В основе»; старое, но не обязательное — свёрнуто;
   заменённое — убрано. Цены, спрос и состав машины не меняются: это только показ. */
trimName=function(t,s,b){const y=s?s.y:1895,op=b&&typeof b==='object'?!b.closed:y<1930;
  if(t.id==='t2')return y<1912?'Люкс: кожа, латунь, отделка':y<1946?'Люкс: кожа, ковры, отделка салона':y<1975?'Люкс: кожа, дерево, ковры, хром':'Люкс: кожа, дерево, тишина в салоне';
  if(t.id==='t1'){if(y<1905)return 'Комфорт: фонари, тент';if(op)return y<1930?'Комфорт: тент, мягкие сиденья':'Комфорт: складной верх, мягкие сиденья';
    return y<1946?'Комфорт: ткань, мягкие сиденья':y<1975?'Комфорт: ткань и винил, хромовые молдинги':'Комфорт: велюр, полная обивка';}
  return t.name;}
const EQN83=15,EQOLD83=10;   // новинка — до 15 лет; заменённое прячем через 10 лет после замены
let EQM83=false;
function eqGone83(e,y){return EQUIP.some(x=>x.sup===e.id&&y>=x.hist[0]+EQOLD83);}
// требование закона: США, федеральные нормы безопасности — указатели поворота и обогрев стекла с 1968 модельного года (нормы 108 и 103), ремни (208), колонка (203) — с 1968-го, подголовники (202) — с 1969-го
const EQLAW83={us:{tr:1968,ht:1968,sb:1968,hr:1968}};
function eqLaw83(e,c,y){const L=EQLAW83[c];return !!L&&L[e.id]!==undefined&&y>=L[e.id];}
eqDesignHTML=function(d,s,kind){const g=kindIsTruck(kind)?'truck':kind;if(g==='truck'||isMotoSeg(g))return '';const y=yf(s),L=eqOf(d),c=s.country;
  const items=EQUIP.filter(e=>e.y<=s.y+3&&(eqAvail(s,e.id)||rdActive(s).some(p=>p.kind==='eq'&&p.id===e.id)));if(!items.length)return '';
  const chip=e=>{const on=L.includes(e.id),ok=eqAvail(s,e.id)&&(!e.req||eqAvail(s,e.req)),w=eqWait(e,g,y),u=e.u[g]||0;
    const tag=!ok?'в КБ':eqObs(e,g,y)?'устарело: есть замена':eqLaw83(e,c,s.y)?'требует закон':w>0.25?'ждут покупатели':u>=0.15?'покупатели доплатят':u>0?'приятная мелочь':'не нужно классу';
    return `<button class="chip ${on?'on':''}" data-act="eqToggle" data-v="${e.id}" ${ok?'':'disabled'}>${esc(e.name)}${eqDev(s,e.id)&&s.y<e.hist[0]+1?' 🔬':''}<small>${tag} · ${money(eqUnitC(e,s))}</small></button>`;};
  const gone=e=>eqGone83(e,s.y)&&!L.includes(e.id),old=e=>s.y>e.hist[0]+EQN83;
  const live=items.filter(e=>!gone(e)),fresh=live.filter(e=>!old(e)),base=live.filter(e=>old(e)&&L.includes(e.id)&&eqWait(e,g,y)>=1),rest=live.filter(e=>old(e)&&!base.includes(e));
  const miss=eqExpected(g,y).filter(e=>!L.includes(e.id)&&!L.some(id=>EQ_BY[id].sup===e.id)&&eqAvail(s,e.id)),missOld=rest.filter(e=>miss.includes(e)),hid=rest.filter(e=>!missOld.includes(e)).concat(base),onN=hid.filter(e=>L.includes(e.id)&&!base.includes(e)).length;
  const top=fresh.concat(missOld),note=(top.find(e=>L.includes(e.id)&&e.note)||top.find(e=>e.note)||{note:''}).note;
  return `<div class="label" style="margin-top:14px">${fresh.length||!hid.length?'Новинки оснащения':'Оснащение'}</div>${top.length?`<div class="chips">${top.map(chip).join('')}</div>`:''}${miss.length?`<p class="small warn" style="margin-top:6px">Покупатели класса уже ждут: ${miss.map(e=>e.name.toLowerCase()).join(', ')} — без этого машину берут хуже.</p>`:''}${note?`<p class="small muted" style="margin-top:4px">${esc(note)}</p>`:''}
    ${base.length?`<p class="small muted" style="margin-top:6px">В основе: ${base.map(e=>esc(e.name.toLowerCase())).join(', ')}.</p>`:''}
    ${hid.length?`<button class="btn sm" data-act="eqMore83" aria-expanded="${EQM83}" style="margin-top:8px">Обычное оснащение${onN?` · стоит ${onN}`:''} ${EQM83?'▴':'▾'}</button>${EQM83?`<div class="chips" style="margin-top:8px">${hid.map(chip).join('')}</div>`:''}`:''}`;}
ACT.eqMore83=()=>{EQM83=!EQM83;const top=sb.scrollTop;renderDesigner();sb.scrollTop=top;};
