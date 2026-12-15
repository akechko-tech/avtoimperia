# Снимки самолётов новой геометрии (46m9-air81.js): python3 air81snap.py <ROOT> <specs.json> <папка> <метка> [id,id]
# specs.json: [{"id":"camel","md":{...схема как в AIR_RIVAL...},"y":1917.5,"c":"uk"}]. Виды: спереди, сбоку, сзади, сверху, снизу-спереди. Лист — <папка>/sheet_<метка>.png
import sys,json,base64,os
from playwright.sync_api import sync_playwright
from PIL import Image
root,specf,outd,tag=sys.argv[1:5];os.makedirs(outd,exist_ok=True)
SP=json.load(open(specf))
if len(sys.argv)>5:SP=[x for x in SP if x['id'] in sys.argv[5].split(',')]
URL='file://'+os.path.join(root,'game','dist','avtoimperia.html')
V=[('f',0.7,0.18),('s',1.5708,0.06),('r',2.5,0.2),('t',0.3,1.35),('u',0.8,-0.25)]
VS=os.environ.get('A81V')
if VS:V=[v for v in V if v[0] in VS.split(',')]
CELL=int(os.environ.get('A81CELL','300'))
JS="""([S,o])=>{if(!window.__a81){window.__a81=1;stuGL();
  window.__cm=carModel;window.__mf=mbFromMesh;
  carModel=function(spec){if(spec.__air)return {F:[],wheels:[],lamps:[],eye:null,__air:1};return window.__cm.apply(this,arguments);};
  mbFromMesh=function(mb,M,op){if(!M||!M.__air)return window.__mf.apply(this,arguments);const A=window.__A81C;
    const put=(dst,src)=>{dst.grow(src.n);new Uint8Array(dst.ab).set(new Uint8Array(src.ab,0,src.n*src.st),0);dst.n=src.n;dst.ix=src.ix.slice();dst.bb=src.bb.slice();};put(mb,A.c);if(op&&op.glass&&A.g.n)put(op.glass,A.g);};}
  const copy=(dst,gl,src,t,mx,s)=>{if(!src)return;s=s||1;const f=new Float32Array(src.ab),b=new Int8Array(src.ab),u=new Uint8Array(src.ab);const mp=new Map();
    for(let k=0;k<src.ix.length;k+=3){const ids=[src.ix[k],src.ix[k+1],src.ix[k+2]];if(mx)ids.reverse();const m0=u[ids[0]*src.st+19],tg=m0===MID.glass?gl:dst;
      for(const i of ids){const o=i*src.st,fo=o>>2;const px=(mx?-1:1)*f[fo]*s+t[0],py=f[fo+1]*s+t[1],pz=f[fo+2]*s+t[2];tg.e=[u[o+20],u[o+21],u[o+22],u[o+23]];
        tg.v(px,py,pz,(mx?-1:1)*b[o+12],b[o+13],b[o+14],[u[o+16],u[o+17],u[o+18]],u[o+19]);const n=tg.n-1;tg.ix.push(n);}}};
  window.AIR81_PARTS={};air3dFreeAll();const m=air3dMesh(S.md,S.y,S.c||'');const P=window.AIR81_PARTS,C=new MB(),Gm=new MB();
  copy(C,Gm,P.op,[0,0,0]);copy(C,Gm,P.pil,[0,0,0]);
  if(P.ail&&m.ailH)for(const mx of [false,true])copy(C,Gm,P.ail,[0,m.ailH[1],m.ailH[2]],mx);
  if(P.elev&&m.elevH)copy(C,Gm,P.elev,m.elevH);if(P.rud&&m.rudH)copy(C,Gm,P.rud,m.rudH);
  if(P.whl&&m.wheels)m.wheels.forEach(w=>copy(C,Gm,P.whl,[w.x,w.y,w.z],false,w.s));
  if(P.pr&&m.props)m.props.forEach(p=>copy(C,Gm,P.pr,[p.x,p.y,p.z]));
  window.__A81C={c:C,g:Gm};window.__A81I={tri:[m.tri81,C.ix.length/3,Gm.ix.length/3],parts:Object.fromEntries(Object.entries(P).map(([k,v])=>[k,[v.ix.length/3].concat(v.bb.map(x=>Math.round(x*100)/100))])),h:[m.ailH,m.elevH,m.rudH],err:window.AIR81_ERR||[]};
  const cv=stuRender({key:'a'+Math.random(),style:'air81x',b:'b1',y:1944,__air:1},o);return cv?cv.toDataURL('image/png'):null}"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':390,'height':844})
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,demoV:36}));window.AIR81_ERR=[]");pg.goto(URL);pg.wait_for_timeout(800)
  rows=[]
  for s in SP:
    row=[]
    for k,yw,pt in V:
      r=pg.evaluate(JS,[s,{'w':int(os.environ.get('A81W','420')),'yaw':yw,'pitch':pt,'crew':1}])
      if not r: print('FAIL',s['id'],k);continue
      fn=f"{outd}/{s['id']}_{k}_{tag}.png";open(fn,'wb').write(base64.b64decode(r.split(',')[1]));im=Image.open(fn).convert('RGBA');row.append(im.resize((CELL,int(im.height*CELL/im.width))))
    print(s['id'],pg.evaluate("window.__A81I"))
    if row: rows.append(row)
  H=sum(max(i.height for i in r) for r in rows);S=Image.new('RGB',(CELL*len(V),max(H,10)),'#2a3440');y=0
  for r in rows:
    for j,im in enumerate(r):S.paste(im,(j*CELL,y),im)
    y+=max(i.height for i in r)
  S.save(f'{outd}/sheet_{tag}.png');print('sheet',f'{outd}/sheet_{tag}.png','errors',errs[:5]);b.close()
