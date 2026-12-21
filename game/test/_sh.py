# Снимки 3D-гонки: машина игрока едет сама (ИИ), камера сзади; печатает ошибки и статистику кадра
from playwright.sync_api import sync_playwright
from _paths import ROOT, GAME_URL, DIST_URL, OUT
import sys, json
out='/tmp/w/shots/'
keys=sys.argv[1].split(',') if len(sys.argv)>1 else ['pbp-1895']
times=[float(x) for x in (sys.argv[2].split(',') if len(sys.argv)>2 else ['4','12'])]
view=int(sys.argv[3]) if len(sys.argv)>3 else 0
skip=0
vp=(sys.argv[4] if len(sys.argv)>4 else '400x820').split('x')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=b.new_page(viewport={'width':int(vp[0]),'height':int(vp[1])},device_scale_factor=1)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append('console: '+m.text) if m.type in('error','warning') else None)
    pg.goto('file:///home/claude/avtoimperia/docs/_t.html');pg.wait_for_timeout(400)
    pg.click('[data-act=newgame]');pg.click('[data-act=ngDir][data-v=car]');pg.click('[data-act=country][data-v=fr]');pg.click('[data-act=pion][data-v=renault]');pg.click('[data-act=startgame]');pg.wait_for_timeout(300)
    for key in keys:
        pg.evaluate("k=>{if(!RACES.find(r=>r.key===k)){const i=SER81_R.findIndex((r,i)=>ser81Play(r,i)&&ser81Key(r,i)===k);if(i>=0)RACES.push(ser81Race(SER81_R[i],i));}}",key)
        rid=pg.evaluate("k=>realIdOf(RACES.find(r=>r.key===k))",key);print('карта',rid)
        import os
        f=os.path.join(ROOT,'docs','terrain',str(rid)+'.js')
        if os.path.exists(f):pg.add_script_tag(path=f)
        pg.evaluate("""([k,view])=>{const rc=RACES.find(r=>r.key===k);G.pending=[];G.y=rc.y;G.m=rc.m;G.cash=1e6;G.rdept=2;const md=G.models[0];{const a=aiCarMd(rc.y);['e','g','c','k','w'].forEach(k=>md[k]=a[k]);}md.b=lastOf(BODIES,rc.y,x=>!x.truck&&!x.moto).id;
          const t0=performance.now();startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:2,tyre:'soft',gear:0},{drv:DRIVERS.find(d=>d.from<=rc.y&&d.to>=rc.y).id,md,prep:2,tyre:'hard',gear:0}]});window.__st=performance.now()-t0;R.me.player=false;document.getElementById('rTips').hidden=true;R.hold=false;if(R.gl)R3.view=view;}""",[key,view])
        pg.wait_for_timeout(2500);pg.evaluate("()=>{try{filmSkip()}catch(e){};for(const b of document.querySelectorAll('button'))if(/Поехали!/.test(b.textContent))b.click();const st=document.createElement('style');st.textContent='.race-ui *,#race button,.r-top,.r-hud,.r-btns,.rtop,.pedals{visibility:hidden!important}canvas{visibility:visible!important}';}")
        pg.evaluate("()=>{const hide=()=>{const cv=G3.cv;const walk=e=>{for(const c of e.children){if(c===cv||c.tagName==='SCRIPT')continue;if(c.contains(cv)){walk(c);continue;}c.style.setProperty('visibility','hidden','important');c.style.setProperty('opacity','0','important');}};walk(document.body);};hide();setInterval(hide,300);}")
        FR=pg.evaluate("()=>{const T=R.trk,n=T.n;const f=T.closed?T.finishIdx/n:(T.startIdx+3)/n;if(!T.dress82||!T.dress82.V)return [f-0.02,0.2,0.45,0.7];const A=ev82Turns(T).slice(0,6).map(a=>a.i/n);const b=x=>x-Math.min(0.03,55/T.step/n);return [f-Math.min(0.02,70/T.len),b(A[0]||0.2),b(A[1]||0.5),b(A[2]||0.7)];}")
        for q,pr in enumerate(FR[:2] if sys.argv[5]=="auto" else [float(x) for x in sys.argv[5].split("_")]):
            pg.evaluate("""s=>{if(!R)return;const T=R.trk,n=T.n,f=((s%1)+1)%1,riv=R.cars.filter(c=>c!==R.me&&!c.dnf&&c.fin===null);R.follow=riv[0]||R.me;try{filmSkip()}catch(e){};R.intro=0;R.t=Math.max(R.t,20);
              const put=(c,i,lat,v)=>{if(!c)return;i=((i%n)+n)%n;const p=T.pts[i],nn=T.N[i],t=T.T[i];c.idx=i;c.x=p[0]+nn[0]*lat;c.z=p[2]+nn[1]*lat;c.y=p[1];c.yaw=Math.atan2(t[0],t[1]);c.vx=v;c.vy=0;c.r=0;c.stuck=0;c.off=0;trackLocal(T,c);};
              const i=Math.round(f*n);put(R.follow,i,-1.2,26);put(riv[1],i+4,1.2,27);put(riv[2],i+8,-1,28);put(R.me,i-60,1,5);
              for(let k=0;k<14;k++){R.t+=1/30;R.time+=1/30;raceTick(1/30);}}""",pr)
            pg.wait_for_timeout(1500);pg.screenshot(path=out+f'{key}_{q}.png')
        print(key,pg.evaluate("R?{gl:R.gl,t:R.time,tri:G3.tri,dc:G3.dc,idx:R.follow.idx,off:R.follow.off,ppl:R3.people.length,pmax:R3.pI&&R3.pI.max,at:R3.atlasEra}:'нет гонки'"))
        pg.evaluate("if(R)finishRace(true);closeSheet();closePaper();G.pending=[];")
    print('\n'.join([e[:160] for e in errs if 'mp3' not in e and 'ERR_FAILED' not in e][:12]))
    b.close()
