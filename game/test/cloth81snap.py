# Галерея одежды людей по эпохам (пункт 4.11): python3 cloth81snap.py <ROOT> [/tmp/cloth] [годы через запятую]
# Снимки: <год>_<кто>.png, кто: drv, race, moto, pit, crowd; list_code.json — что задано в коде (потом собирается list.tsv).
import sys,os,json,base64
from playwright.sync_api import sync_playwright
from PIL import Image
root=sys.argv[1];outd=sys.argv[2] if len(sys.argv)>2 else '/tmp/cloth';os.makedirs(outd,exist_ok=True)
only=sys.argv[3].split(',') if len(sys.argv)>3 else None
URL='file://'+os.path.join(root,'game','dist','avtoimperia.html')
# (год, страна, открытая серийная машина, гоночная, мото)
Y=[(1900,'fr',{'style':'carriage','b':'b1','wheel':'wood'},'gp1901'),
   (1912,'us',{'style':'tourer','b':'b3','wheel':'wood'},'gp1912'),
   (1925,'it',{'style':'tourer','b':'b3','wheel':'wood'},'gp1925'),
   (1937,'de',{'style':'sport','b':'b35','wheel':'disc'},'gp1925'),
   (1950,'uk',{'style':'sport','b':'b35','wheel':'disc'},'gp1925'),
   (1955,'us',{'style':'sport','b':'b35','wheel':'disc'},'gp1925'),
   (1962,'jp',{'style':'sport','b':'b35','wheel':'disc'},'gp1925'),
   (1968,'it',{'style':'sport','b':'b35','wheel':'disc'},'gp1925'),
   (1975,'us',{'style':'sport','b':'b35','wheel':'disc'},'gp1925'),
   (1988,'it',{'style':'sport','b':'b80','wheel':'disc'},'gp1925'),
   (1998,'de',{'style':'sport','b':'b80','wheel':'disc'},'gp1925')]
EXTRA=[(1937,'ru'),(1975,'ru'),(1975,'cn')]   # отдельная форма СССР/КНР: drv, race, crowd
PAGE_JS=r"""
(()=>{
 // студийная съёмка с произвольной камерой: правим текст stuRender (центр и радиус кадра задаём сами, без подгонки по габариту)
 let src=stuRender.toString();
 const rep=(a,b)=>{if(!src.includes(a))throw new Error('нет в stuRender: '+a.slice(0,50));src=src.replace(a,b);};
 rep("ctr=[(bb[0]+bb[3])/2,(bb[1]+bb[4])*0.42,(bb[2]+bb[5])/2],rad=Math.hypot(bb[3]-bb[0],bb[4]-bb[1],bb[5]-bb[2])/2;","ctr=o.ctr||[(bb[0]+bb[3])/2,(bb[1]+bb[4])*0.42,(bb[2]+bb[5])/2],rad=o.rad||Math.hypot(bb[3]-bb[0],bb[4]-bb[1],bb[5]-bb[2])/2;");
 rep("let H=Math.round(clamp(","let H=o.ctr?W:Math.round(clamp(");
 rep("else{const padX=0.035","else if(o.ctr){VPf.set(VP);}else{const padX=0.035");
 window.clRender=new Function('return '+src)();
 // составные модели: набор частей {M|mb, t:[x,y,z], yaw}
 const mb0=mbFromMesh;
 mbFromMesh=function(mb,M,o){if(M&&M.parts){for(const p of M.parts){const X=X3(p.yaw||0,p.s||1,p.t||[0,0,0]);
     if(p.mb){mb.add(p.mb,X);continue;}
     mb.X=X;if(o&&o.glass)o.glass.X=X;mb0(mb,p.M,o);mb.X=null;if(o&&o.glass)o.glass.X=null;}return;}
   return mb0.apply(this,arguments);};
 const c0=carModel;carModel=function(S){if(S&&S.__fn)return S.__fn();return c0.apply(this,arguments);};
})();
"""
RENDER_JS=r"""([spec,o])=>{const cv=clRender(spec,o);return cv?cv.toDataURL('image/png'):null;}"""
def bg(im):
    # светлый студийный фон: вертикальный градиент и мягкий «пол»
    W,H=im.size;B=Image.new('RGB',(W,H));px=B.load()
    for y in range(H):
        t=y/H;c=int(246-14*t) if t<0.82 else int(232-30*(t-0.82)/0.18)
        for x in range(W):px[x,y]=(c,c,min(255,c+3))
    B.paste(im,(0,0),im);return B
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':390,'height':844})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('C:'+m.text) if m.type=='error' else None)
    pg.add_init_script("localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,demoV:36}))");pg.goto(URL);pg.wait_for_timeout(800)
    print(pg.evaluate(PAGE_JS) or 'ok')
    meta=[]
    def snap(y,cc,who,spec,o,fn,desc):
        r=pg.evaluate(RENDER_JS,[spec,o])
        if not r:print('FAIL',y,cc,who);meta.append(dict(y=y,cc=cc,who=who,file=None,code=desc));return
        open(fn,'wb').write(base64.b64decode(r.split(',')[1]));im=Image.open(fn).convert('RGBA');bg(im).save(fn);meta.append(dict(y=y,cc=cc,who=who,file=fn,code=desc))
    def names(y,cc,who,suffix):return f"{outd}/{y}_{who}{suffix}.png"
    def job(y,cc,style_spec,gp,suffix,whos):
        base={'key':'cl'+str(y)+cc,'y':y,'cc':cc,'color':{'fr':'#1F4E9C','us':'#8e2a24','it':'#b02018','de':'#2a3b2c','uk':'#004225','jp':'#c8c2b0','ru':'#8e2a24','cn':'#8e2a24'}.get(cc,'#23427a'),'num':7,'mq':'Cl'+str(y)}
        # --- водитель серийной машины
        if 'drv' in whos:
            sp=dict(base,mech=0,**style_spec);sp.pop('mq',None)
            info=pg.evaluate("""(S)=>{const M=carModel(Object.assign({},S,{lod:'hi',crew:1,studio:1}));const k=crewKit51(S,false);return {eye:M.eye||null,len:M.len||null,kit:k,kind:(typeof body81Kind==='function'?body81Kind(S):'')};}""",sp)
            e=info['eye'] or [0.3,1.2,0.0]
            snap(y,cc,'drv',sp,{'w':600,'yaw':0.95,'pitch':0.12,'crew':1,'ctr':[e[0],e[1]-0.22,e[2]-0.05],'rad':0.75,'steer':0},names(y,cc,'drv',suffix),dict(style=sp['style'],b=sp['b'],kind=info['kind'],kit=info['kit']))
        # --- гонщик в гоночной машине
        if 'race' in whos:
            sp=dict(base,style=gp,b='b1',wheel='wood' if y<1925 else 'disc',mech=0,hp=3,strip=0)
            info=pg.evaluate("""(S)=>{const M=carModel(Object.assign({},S,{lod:'hi',crew:1,studio:1}));const k=crewKit51(S,false);return {eye:M.eye||null,kit:k,kind:(typeof workKind80==='function'?workKind80(S):'')};}""",sp)
            e=info['eye'] or [0,0.9,0]
            snap(y,cc,'race',sp,{'w':600,'yaw':0.9,'pitch':0.1,'crew':1,'ctr':[e[0],e[1]-0.2,e[2]-0.05],'rad':0.75,'steer':0},names(y,cc,'race',suffix),dict(style=gp,kind=info['kind'],kit=info['kit']))
        # --- мотоциклист
        if 'moto' in whos:
            sp=dict(base,style='moto',b='mb0',wheel='wire',mech=0)
            info=pg.evaluate("""(S)=>{const M=carModel(Object.assign({},S,{lod:'hi',crew:1,studio:1}));const k=crewKit51(S,false);return {eye:M.eye||null,len:M.len||null,kit:k};}""",sp)
            snap(y,cc,'moto',sp,{'w':600,'yaw':1.1,'pitch':0.08,'crew':1,'ctr':[0,0.85,0.0],'rad':1.05,'steer':0},names(y,cc,'moto',suffix),dict(style='moto',kit=info['kit'],len=info['len']))
        # --- механики в боксах (кит из 49i2-pitcrew81.js, kit81)
        if 'pit' in whos:
            col=pg.evaluate("(c)=>COUNTRIES[c]&&COUNTRIES[c].race||'#3a4a6a'",cc)
            info=pg.evaluate("""([y,col])=>{const K=kit81(y,col,'mech'),D=kit81(y,col,'drv');
              const grab=(n,fr)=>{const g0=g3Mesh;g3Mesh=mb=>mb;try{const key='pc81|'+K.top+K.leg+K.hat+'|'+n+'|'+(fr?1:0);delete G3.cache[key];return crew81Mesh(y,col,'mech',n,fr);}finally{g3Mesh=g0;}};
              const grabD=(n)=>{const g0=g3Mesh;g3Mesh=mb=>mb;try{delete G3.cache['pc81|'+D.top+D.leg+D.hat+'|'+n+'|0'];return crew81Mesh(y,col,'drv',n,0);}finally{g3Mesh=g0;}};
              const prop=k=>{const g0=g3Mesh;g3Mesh=mb=>mb;try{delete G3.cache['pp81|'+k];return prop81(k);}finally{g3Mesh=g0;}};
              window.__pit=[{mb:grab('kneel',0),t:[-0.9,0,0],yaw:0.5},{mb:grab('pour',0),t:[0.2,0,0.1],yaw:-0.3},{mb:grab('stand',0),t:[1.2,0,-0.1],yaw:-0.5},{mb:grabD('stand'),t:[2.2,0,0.2],yaw:-0.7},
                {mb:prop('wheel'),t:[-0.9,0.32,0.55],yaw:0.5,s:0.32}];
              // колесо: ось по x — стоит на земле
              delete G3.cache['pc81|'+K.top+K.leg+K.hat+'|walk|0'];
              return {K,D};}""",[y,col])
            spec={'key':'clpit'+str(y)+cc,'style':'cloth','y':y,'__fnparts':1}
            pg.evaluate("""()=>{window.__pitM={parts:window.__pit,F:[],lamps:[]};}""")
            spec['__fn']=None
            r=pg.evaluate("""([y,cc,o])=>{const cv=clRender({key:'clpit'+y+cc,style:'cloth',y,__fn:()=>window.__pitM},o);return cv?cv.toDataURL('image/png'):null;}""",[y,cc,{'w':600,'yaw':0.35,'pitch':0.1,'crew':1,'ctr':[0.65,0.85,0.0],'rad':1.85,'steer':0}])
            fn=names(y,cc,'pit',suffix)
            if r:
                open(fn,'wb').write(base64.b64decode(r.split(',')[1]));im=Image.open(fn).convert('RGBA');bg(im).save(fn);meta.append(dict(y=y,cc=cc,who='pit',file=fn,code=info))
            else:print('FAIL pit',y);meta.append(dict(y=y,cc=cc,who='pit',file=None,code=info))
        # --- зрители у трассы
        if 'crowd' in whos:
            info=pg.evaluate("""([y,cc])=>{const rnd=mulberry32(hashStr('cl'+y+cc)),L=[];const parts=[];
              const M0=new Mesh();[[-3.2,0,-1.4,3.2,0.34,-0.4],[-3.2,0.34,-2.4,3.2,0.68,-1.4]].forEach(b=>mBox(M0,b[0],b[1],b[2],b[3],b[4],b[5],'#8a7a62','wood'));
              mBox(M0,-3.2,0,0.7,3.2,0.45,0.74,'#d8d2c2','wood');
              parts.push({M:M0,t:[0,0,0]});
              const row=(n,z,y0,x0,dx)=>{for(let i=0;i<n;i++){const o=personLook3(rnd,y,'crowd',cc);o.wave=rnd()<0.3&&!o.stoop&&o.item!=='cane'&&o.item!=='binoc'&&o.item!=='basket';if(o.wave&&(o.hands==='cross'||o.hands==='shade'))o.hands='down';
                const M=new Mesh();mPerson3(M,o,o.wave?1:0);parts.push({M,t:[x0+i*dx+(rnd()-0.5)*0.15,y0,z],yaw:(rnd()-0.5)*0.5});
                L.push([o.type,o.top||(o.frock?'frock':''),o.coat,o.hat||'',o.hatc||'',o.legs||'',o.item||''].join('/'));}};
              row(5,-0.15,0,-1.4,0.7);row(5,-1.0,0.34,-1.5,0.72);
              window.__crowdM={parts,F:[],lamps:[]};return L;}""",[y,cc])
            r=pg.evaluate("""([y,cc,o])=>{const cv=clRender({key:'clcr'+y+cc,style:'cloth',y,__fn:()=>window.__crowdM},o);return cv?cv.toDataURL('image/png'):null;}""",[y,cc,{'w':600,'yaw':0.25,'pitch':0.1,'crew':1,'ctr':[0,0.95,-0.5],'rad':1.45,'steer':0}])
            fn=names(y,cc,'crowd',suffix)
            if r:
                open(fn,'wb').write(base64.b64decode(r.split(',')[1]));im=Image.open(fn).convert('RGBA');bg(im).save(fn);meta.append(dict(y=y,cc=cc,who='crowd',file=fn,code=info))
            else:print('FAIL crowd',y);meta.append(dict(y=y,cc=cc,who='crowd',file=None,code=info))
    ALL=['drv','race','moto','pit','crowd']
    for (y,cc,st,gp) in Y:
        if only and str(y) not in only:continue
        job(y,cc,st,gp,'',ALL)
    for (y,cc) in EXTRA:
        if only and str(y) not in only:continue
        job(y,cc,[s for s in Y if s[0]==y][0][2],[s for s in Y if s[0]==y][0][3],'_'+cc,['drv','race','crowd'])
    json.dump(meta,open(outd+'/list_code.json','w'),ensure_ascii=False,indent=1,default=str)
    print('errors',errs[:8]);b.close()
