# 0.88 (88.4, п. «способ наложить слои — пробой»): растр в текстуру против прямоугольников на кузовах 1906, 1955 и 1985 годов.
# python3 game/test/liv88probe.py <папка>  — снимки <год>-tex.png, <год>-rect.png и числа: грани, мс на модель, мс на кадр студии
import sys,base64,json;sys.path.insert(0,__file__.rsplit('/',1)[0])
from playwright.sync_api import sync_playwright
from _paths import DIST_URL
out=sys.argv[1]
JS=r"""()=>{const out=[];const L=[{t:'line',s:'S',y:.32,w:.12,c:'#f4f1e8'},{t:'line',s:'T',y:.36,w:.12,c:'#f4f1e8'},{t:'line',s:'T',y:.64,w:.12,c:'#f4f1e8'},{t:'band',s:'A',x:.93,w:.14,c:'#e0b020'},{t:'diag',s:'S',x:.16,w:.05,a:30,c:'#c8202a'},
   {t:'shp',s:'S',x:.72,y:.62,h:.3,v:'bolt',c:'#e0b020',k:'#15171c'},{t:'txt',s:'S',x:.42,y:.62,h:.3,v:'Комета',c:'#f4f1e8',k:'#15171c'},{t:'shp',s:'T',x:.78,y:.5,h:.4,v:'star',c:'#c8202a',k:'#f4f1e8'},{t:'txt',s:'T',x:.3,y:.5,h:.25,v:'MS',c:'#15171c'},{t:'chk',s:'S',x:.5,y:.12,w:.12,c:'#ffffff',k:'#15171c'}];
  // прямоугольники: тот же рисунок, мельче, 8 цветов, соседние клетки — вместе; каждый — грань на кузове
  const rects=(M,S)=>{const B=liv88Faces(M,S),W=384,H=W/4,cv=liv88Raster(L,B,W),D=cv.getContext('2d').getImageData(0,0,W,W).data,pal=[...new Set(L.flatMap(l=>[l.c,l.k]).filter(Boolean))],q=pal.map(hex2rgb),n0=M.F.length;
    const T={0:[],1:[],2:[]};M.F.filter(f=>f.lv).forEach(f=>{const r=f.n[1]>.62?2:f.n[0]>.3?0:f.n[0]<-.3?1:-1;if(r<0)return;for(let i=1;i<f.p.length-1;i++)T[r].push([f.p[0],f.p[i],f.p[i+1]]);});
    const hit=(TT,a,b,h,u,v,mx)=>{let best=null;for(const t of TT){const A=t[0],Bb=t[1],C=t[2],d=(Bb[b]-C[b])*(A[a]-C[a])+(C[a]-Bb[a])*(A[b]-C[b]);if(Math.abs(d)<1e-9)continue;const l1=((Bb[b]-C[b])*(u-C[a])+(C[a]-Bb[a])*(v-C[b]))/d,l2=((C[b]-A[b])*(u-C[a])+(A[a]-C[a])*(v-C[b]))/d,l3=1-l1-l2;if(l1<-1e-4||l2<-1e-4||l3<-1e-4)continue;const z=l1*A[h]+l2*Bb[h]+l3*C[h];if(best===null||(mx?z>best:z<best))best=z;}return best;};
    for(const r of [0,1,2])for(let y=0;y<H;y++){let x=0;while(x<W){const c=i=>{const o=((r*H+y)*W+i)*4;if(D[o+3]<128)return -1;let b=0,bd=1e9;q.forEach((p,k)=>{const d=Math.abs(p[0]-D[o])+Math.abs(p[1]-D[o+1])+Math.abs(p[2]-D[o+2]);if(d<bd){bd=d;b=k;}});return b;},c0=c(x);let e=x+1;while(e<W&&e-x<24&&c(e)===c0)e++;if(c0>=0){const P=[[x,y],[e,y],[e,y+1],[x,y+1]].map(([i,j])=>{const u=i/W,v=j/H;if(r===2){const z=B.z0+u*(B.z1-B.z0),xx=(v-.5)*2*B.x,h=hit(T[2],0,2,1,xx,z,true);return h==null?null:[xx,h+.006,z];}const z=r?B.z1-u*(B.z1-B.z0):B.z0+u*(B.z1-B.z0),yy=B.y1-v*(B.y1-B.y0),h=hit(T[r],1,2,0,yy,z,!r);return h==null?null:[h+(r?-.006:.006),yy,z];});if(P.every(Boolean))mFace(M,P,pal[c0],'paint',r===2?[0,0,0]:[0,P[0][1],P[0][2]]);}x=e;}}
    return M.F.length-n0;};
  for(const [y,mk,b,col] of [[1906,'Renault','','#1f4e9c'],[1955,'Jaguar','','#0d4a2c'],[1985,'Porsche','','#8a1c22']]){
    const rc=RACES.filter(r=>r.y===y&&!r.moto&&r.t!=='hill').sort((a,b)=>(b.major?1:0)-(a.major?1:0))[0]||RACES.find(r=>r.y===y);const md=aiCarMd(y,mk);md.paint=col;if(y===1985)md.b=lastOf(BODIES,1985,x=>!x.truck&&!x.moto).id;
    const base=modelSpec(md,y===1985?0:2,y,{num:7});const o={w:760,yaw:.95,pitch:.28};
    const T=f=>{const t0=performance.now();for(let i=0;i<4;i++)f();return +((performance.now()-t0)/4).toFixed(1);};
    const cm=carModel;let add=0,tR=0;const shot=(S)=>stuRender(S,o).toDataURL('image/png');stuRender(base,o);
    const t0=T(()=>stuRender(base,o));const S1=Object.assign({},base,{liv88:L,liv88b:1});const i1=shot(S1),t1=T(()=>stuRender(S1,o));const F=carModel(Object.assign({},base,{lod:'hi'})).F.length;
    const c0=carModel;carModel=function(S){const M=c0.apply(this,arguments);const q=performance.now();add=rects(M,S);tR=performance.now()-q;return M;};const i2=shot(base),t2=T(()=>stuRender(base,o));carModel=c0;
    const cv=(()=>{const q=performance.now(),B=liv88Faces(carModel(Object.assign({},base,{lod:'hi'})),base);const w=performance.now();liv88Raster(L,B,1024);return [+(w-q).toFixed(1),+(performance.now()-w).toFixed(1)];})();
    out.push({y,style:base.style,faces:F,rectFaces:add,rectMs:+tR.toFixed(0),flagMs:cv[0],rasterMs:cv[1],frame:[t0,t1,t2],i1,i2});}
  return out;}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':412,'height':900});er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));pg.on('console',lambda m:er.append(m.text[:300]) if m.type in('error','warning') else None)
    pg.goto(DIST_URL);pg.wait_for_timeout(1500)
    for r in pg.evaluate(JS):
        for k in('i1','i2'):open(f"{out}/{r['y']}-{'tex' if k=='i1' else 'rect'}.png",'wb').write(base64.b64decode(r.pop(k).split(',')[1]))
        print(json.dumps(r,ensure_ascii=False))
    print(er[:6]);b.close()
