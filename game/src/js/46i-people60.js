/* ================= 0.60, этап 12: мода 1930–1960 годов — горожане, гонщики, лётчики =================
   Люди 0.51 одеты по трём эпохам: до 1906 года, 1906–1918 и с 1919-го (46f-people51.js). После 1929 года мода снова меняется:
   - тридцатые: юбки опускаются до середины икры, шляпка-колокол уходит, приходят фетровые шляпы с полями; у мужчин — федора;
     котелок остаётся у британцев, канотье — летом; сюртук и цилиндр уходят из улицы; бороды почти исчезают;
   - война (1940–1946): юбки до колена — ткани по карточкам; платок-тюрбан; в цехах — женщины;
   - «новый облик» Диора (1947): юбки снова длинные и широкие; пятидесятые — светлые ткани, всё больше людей без шляп;
   - мальчики в матросках — только до середины тридцатых.
   Гонщики: в тридцатые — кожаный или тканевый шлем и комбинезон; с 1952 года (правило FIA) — жёсткий шлем-«горшок» и рубашка.
   Лётчики реактивных самолётов — белый жёсткий шлем и комбинезон.
   Всё — данными: новые фасоны собираются из деталей, которые уже рисуют 2D и 3D (шляпы, юбки, комбинезоны, шлемы). */
function ppl60Era(y){return y<1930?0:y<1940?1:y<1947?2:y<1955?3:4;}
function ppl60(o,rnd,y,c){if(y<1930||!o||o.kimono||o.top==='robe')return o;const e=ppl60Era(y),pick=a=>a[Math.floor(rnd()*a.length)],ch=p=>rnd()<p;
  if(o.type==='woman'){
    if(o.hem!==undefined&&o.hem>=0.15){const H=[0,[0.18,0.08],[0.27,0.07],[0.17,0.08],[0.22,0.08]][e];o.hem=H[0]+rnd()*H[1];}   // крестьянкам юбку не укорачиваем
    if(o.hat==='cloche')o.hat=ch(0.75)?'fhat':'wstraw';
    if(e===2&&o.hat!=='kerchief'&&ch(0.3)){o.hat='kerchief';o.hatc=pick(['#8e2a24','#2e4a78','#e8c040','#3a5a3a','#e6c9c9']);}
    if(e>=3&&o.hat&&o.hat!=='kerchief'&&ch(e===4?0.45:0.25))o.hat='';
    if(e>=3&&o.skirt&&ch(0.5))o.skirt=pick(['#c9d6e0','#e6c9c9','#e8e0b0','#b9c4a8','#2b2f3a','#8a4a3a','#d8d0e8']);
    if(e===4&&o.coat&&ch(0.35))o.coat=pick(['#f1ece0','#e6c9c9','#c9d6e0','#e8e0b0']);
    if(o.item==='umb'&&ch(0.6))o.item='hanky';   // зонтик от солнца выходит из моды
    return o;}
  if(o.type==='child'){if(o.top==='sailor'&&(e>=2||ch(0.5))){o.top=ch(0.5)?'sweater':'jacket';o.trim=o.trim||'#3a3a42';if(o.hat==='beret')o.hat='cap';}return o;}
  if(o.type!=='man'||o.hat==='peak'&&o.brass)return o;   // мундиры и форма — по своим правилам (soldierLook, policeLook)
  if(o.top==='frock')o.top=o.coat&&ch(0.5)?'vest':'jacket';
  if(o.hat==='top')o.hat=ch(0.85)?'fedora':'bowler';
  if(o.hat==='bowler'&&ch(c==='uk'||c==='ie'?(e>=3?0.5:0.25):0.8))o.hat='fedora';
  if(o.hat==='boater'&&ch(e===1?0.5:0.85))o.hat=ch(0.6)?'fedora':'cap';
  if(o.hat==='fedora'&&!/^#[45]/.test(o.hatc||''))o.hatc=pick(['#4a4a44','#5a5048','#3a3a42','#6a5e4e','#7a7062']);
  if(o.hat==='bowler')o.hatc='#1e1a18';if(o.hat==='cap'&&!o.hatc)o.hatc=pick(['#3a3026','#4a4a44','#5a4a3a']);
  if(e>=3&&o.hat&&o.hat!=='cap'&&o.hat!=='straw'&&o.hat!=='tyrol'&&ch(e===4?0.35:0.18)){o.hat='';if(o.item==='hat')o.item='';}
  if(o.beard&&ch(0.85))o.beard=0;if(o.stache&&ch(e>=3?0.6:0.4))o.stache=0;
  if(o.legs==='breeches'&&e>=3&&ch(0.7))o.legs='plain';
  if(e>=3&&o.coat&&ch(0.3))o.coat=pick(['#5a5e66','#6a6458','#3a4a5a','#7a7062','#4a4a52']);
  return o;}
{const f0=personLook51;personLook51=function(rnd,y,kind,c){return ppl60(f0(rnd,y,kind,c),rnd,y,c||'fr');};}
// гонщик и механик: тридцатые — шлем из кожи или ткани; пятидесятые — жёсткий шлем, рубашка с коротким рукавом, у механиков — комбинезон цвета команды
{const f0=crewKit51;crewKit51=function(S,mech){const K=f0(S,mech),y=S.y;if(y<1930||!K||K.role!=='race')return K;const r=crewRnd(S,mech,'60'),pick=a=>a[Math.floor(r()*a.length)];
  if(mech){if(y>=1950&&r()<0.6){K.top='overall';K.coat=pick(['#e8e4d8','#2e4a78','#8e2a24','#3a3a42','#c8c2b0']);}return K;}
  // жёсткий шлем обязателен с 1952 года (FIA, после гибели Фаджоли в Монако); раньше его носили по своей воле — в 1946–1951 годах половина и четверть
  if(y>=1952||y>=1946&&r()<(y>=1950?0.5:0.25)){K.cap='helmet';K.hat=pick(['#e8e6de','#e8e6de','#c8102e','#2e4a78','#c9a24a','#3a3a42']);K.top=r()<0.6?'jersey':'overall';if(K.top==='jersey')K.coat=pick(['#e8e4d8','#d8e0e6','#2e4a78','#e6dcc8']);K.scarf=0;}
  else if(K.cap==='cap')K.cap=r()<0.6?'helmet':'cloth';
  return K;};}
// лётчик: в тридцатые — комбинезон и кожаный шлем; с 1944 года на реактивных и с 1950-го у всех — белый жёсткий шлем и комбинезон
{const f0=airKit51;airKit51=function(S,mil){const K=f0(S,mil),y=S.y;if(y<1930||!K)return K;const r=crewRnd(S,false,'air60'),pick=a=>a[Math.floor(r()*a.length)];
  if(y>=1950||y>=1944&&mil&&r()<0.3){Object.assign(K,{top:'overall',coat:pick(['#5a6040','#6a6c5a','#7a8088','#4a5a6a']),cap:'helmet',hat:'#e8e6de',scarf:0});delete K.collar;}
  else if(r()<0.5){K.top='overall';K.coat=pick(['#5a5a48','#6a5e44','#4a4f5a']);}
  return K;};}
