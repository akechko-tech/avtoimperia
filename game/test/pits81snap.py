# Снимки зданий боксов по эпохам: python3 pits81snap.py <ROOT> <папка>
import sys,os,base64
from playwright.sync_api import sync_playwright
from PIL import Image
root,outd=sys.argv[1:3];os.makedirs(outd,exist_ok=True)
URL='file://'+os.path.join(root,'game','dist','avtoimperia.html')
V=[('f',0.72,0.2),('s',1.5708,0.1),('r',2.45,0.22),('t',0.9,0.62)]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':390,'height':844})
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,demoV:36}))");pg.goto(URL);pg.wait_for_timeout(800)
  print(pg.evaluate("[0,1,2,3,4].map(e=>{const M=BLD.pits(mulberry32(1),100*(e+1));return [e,M.F.length,JSON.stringify(M.foot)]})"))
  rows=[]
  for e in range(5):
    row=[]
    for k,yw,pt in V:
      r=pg.evaluate("([e,yw,pt])=>{const M=BLD.pits(mulberry32(hashStr('pits1')),100*(e+1));const cv=renderModel(M,yw,pt,30,{outline:1,blur:0.6,shadow:0.32,lv:[0.35,0.75,-0.55]});return cv?cv.img.toDataURL('image/png'):null}",[e,yw,pt])
      if not r:print('FAIL',e,k);continue
      fn=f"{outd}/pits_e{e}_{k}.png";open(fn,'wb').write(base64.b64decode(r.split(',')[1]));im=Image.open(fn).convert('RGBA');row.append(im.resize((380,int(im.height*380/im.width))))
    rows.append(row)
  H=sum(max(i.height for i in r) for r in rows);S=Image.new('RGB',(380*4,max(H,10)),'#2a3440');y=0
  for r in rows:
    for j,im in enumerate(r):S.paste(im,(j*380,y),im)
    y+=max(i.height for i in r)
  S.save(f'{outd}/sheet_pits81.png');print('sheet',S.size,'errors',errs[:5]);b.close()
