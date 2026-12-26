# 0.83 (83.37, 83.2): кнопки управления и пальцы — кнопка нажата тогда и только тогда, когда на ней палец; отмена касания — не отпускание;
# палец, лежавший на «Газе» до старта, — газ; список пальцев от Android.   python3 game/test/ui_touch83.py
import random, sys
from playwright.sync_api import sync_playwright
from _paths import GAME_URL, save_code
INIT="localStorage.setItem('avt-audio',JSON.stringify({music:false,sfx:false,demo:false,gfx:'2d'}));localStorage.setItem('avt-film','9');localStorage.setItem('avt-tips3d','9')"
bad=0;ok=0
def CK(c,m):
    global bad,ok
    if c: ok+=1
    else: bad+=1; print('  FAIL',m)
KEYS="()=>['left','right','brake','gas'].filter(k=>rKeys[k]).join(',')"
START="""()=>{G.pending=[];const rc=RACES.find(r=>r.id==='itgp'&&r.y===1968),md=G.models.find(m=>m.status==='prod');startRace({rc,mode:'drive',entries:[{drv:'me',md,prep:1,tyre:'hard',gear:0}]});R.loading=false;R.hold=false;return !!R;}"""
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':412,'height':860},has_touch=True,is_mobile=True); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.add_init_script(INIT); pg.goto(GAME_URL); pg.wait_for_timeout(700)
    pg.evaluate("async c=>{await loadCode(c);closeSheet();hideMainMenu();G.pending=[];render();}",save_code('ford-1970-03'))
    cdp=ctx.new_cdp_session(pg)
    def touch(t,pts): cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':i} for i,x,y in pts]})
    CK(pg.evaluate(START),'заезд начат'); pg.wait_for_timeout(300)
    B=pg.evaluate("()=>Object.fromEntries([...document.querySelectorAll('#rCtrl button[data-k]')].map(b=>{const r=b.getBoundingClientRect();return [b.dataset.k,[r.left,r.top,r.width,r.height]];}))")
    CK(len(B)==4,'четыре кнопки: '+str(B))
    c=lambda k,dx=.5,dy=.5:(B[k][0]+B[k][2]*dx,B[k][1]+B[k][3]*dy)
    # палец до старта
    pg.evaluate("()=>{R.t=-2;}"); touch('touchStart',[(1,)+c('gas')]); pg.wait_for_timeout(60); pg.evaluate("()=>{R.t=0.01;}"); pg.wait_for_timeout(120)
    CK(pg.evaluate(KEYS)=='gas','палец на «Газе» до старта — газ: '+pg.evaluate(KEYS))
    # скользим с «Тормоза» на «Газ», промежуток — к ближайшей
    touch('touchEnd',[]); touch('touchStart',[(1,)+c('brake')]); touch('touchMove',[(1,)+c('gas',.2)]); pg.wait_for_timeout(60); CK(pg.evaluate(KEYS)=='gas','скольжение с «Тормоза» на «Газ»')
    gx=B['gas'][0]-3; touch('touchMove',[(1,gx,c('gas')[1])]); pg.wait_for_timeout(40); CK(pg.evaluate(KEYS) in('gas','brake'),'промежуток — к ближайшей кнопке'); touch('touchEnd',[]); pg.wait_for_timeout(60); CK(pg.evaluate(KEYS)=='','отпустил — ничего')
    # случайные нажатия двумя пальцами (события указателя; среди них — кадры по 100 мс)
    N=int(sys.argv[1]) if len(sys.argv)>1 else 1000
    r=pg.evaluate("""async ([N,B])=>{let sd=83;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},K=Object.keys(B),P={},ev=(t,i)=>{const k=P[i],r=B[k],x=r[0]+r[2]*(.1+.8*rnd()),y=r[1]+r[3]*(.1+.8*rnd());(document.elementFromPoint(x,y)||document.body).dispatchEvent(new PointerEvent(t,{pointerId:i+20,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true}));};let miss=0,ex='';
      for(let n=0;n<N;n++){const i=rnd()<.5?1:2;if(P[i]&&rnd()<.5){ev('pointerup',i);delete P[i];}else{const was=P[i];P[i]=K[Math.floor(rnd()*4)];ev(was?'pointermove':'pointerdown',i);}
        if(n%37===0){const t=performance.now();while(performance.now()-t<100);}if(n%5===0)await new Promise(q=>requestAnimationFrame(q));
        const w=['left','right','brake','gas'].filter(k=>Object.values(P).includes(k)).join(),g=['left','right','brake','gas'].filter(k=>rKeys[k]).join(),d=['left','right','brake','gas'].filter(k=>document.querySelector('#rCtrl [data-k='+k+']').classList.contains('down')).join();
        if(w!==g||d!==w){miss++;if(!ex)ex=n+': надо '+w+', есть '+g+', горит '+d;}}
      for(const i of Object.keys(P))ev('pointerup',+i);return [miss,ex];}""",[N,B])
    CK(r[0]==0,'расхождений кнопок и пальцев: %d из %d · %s'%(r[0],N,r[1]))
    # отмена касания: 0,3 с держится, потом отпускает; следующее касание работает сразу
    touch('touchStart',[(1,)+c('gas')]); pg.wait_for_timeout(50); touch('touchCancel',[]); pg.wait_for_timeout(200); k1=pg.evaluate(KEYS); pg.wait_for_timeout(500); k2=pg.evaluate(KEYS)
    CK(k1=='gas' and k2=='','отмена: через 0,2 с — «%s», через 0,7 с — «%s»'%(k1,k2)); CK(pg.evaluate("()=>TOUCH83.log.length")>0,'отмена записана в журнал')
    # список от Android: отмена внутри WebView не влияет
    x,y=c('gas'); x2,y2=c('left'); pg.evaluate(f"()=>{{__nt('0,{x},{y};1,{x2},{y2};',5);}}"); pg.wait_for_timeout(40); CK(pg.evaluate(KEYS)=='left,gas','от Android: два пальца'); pg.evaluate("()=>window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:7,pointerType:'touch'}))"); pg.evaluate(f"()=>__nt('0,{x},{y};',6)"); pg.wait_for_timeout(900); CK(pg.evaluate(KEYS)=='gas','один убрали — «Газ» держится: '+pg.evaluate(KEYS)); pg.evaluate("()=>__nt('',1)"); pg.wait_for_timeout(40); CK(pg.evaluate(KEYS)=='','сняли — отпустило')
    # «Выход» — вопрос, а не сход (83.44)
    pg.evaluate("()=>{TOUCH83.nat=false;}"); pg.evaluate("()=>document.getElementById('rQuit').click()"); pg.wait_for_timeout(80); CK(pg.evaluate("()=>!!R&&!document.getElementById('rAsk83').hidden&&R.hold===true"),'«Выход» спрашивает, заезд на паузе'); pg.evaluate("()=>document.querySelector('#rAsk83 [data-x=go]').click()"); CK(pg.evaluate("()=>!!R&&!R.hold"),'продолжить')
    CK(not errs,'ошибок страницы нет: '+str(errs[:3])); b.close()
print('ui_touch83: ok %d, провалов: %d'%(ok,bad)); sys.exit(1 if bad else 0)
