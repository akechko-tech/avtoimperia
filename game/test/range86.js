// 84.5: лётчику хватает бензина — перелёты карьеры на автопилоте до самого финиша
require('./_sv83.js');
require('./harness.js')(`{${PRE83}
fwMaps=function(){};const TO=[];flToast=(t)=>{TO.push(String(t));};document.getElementById=()=>({classList:{remove(){},add(){},toggle(){}},textContent:'',hidden:false,style:{}});
DISC85='air';racerNew('custom','fr',1911,'Тест','normal');G.pending=[];airInit(G);
const fly=(e,q)=>{const s=G;s.y=e.y;s.m=e.m;s.racer.team={n:'Тест',c:s.racer.nat,q,sh:.3,sal:1,yTo:e.y};const t=tNow(s),md=md85(s,e);FW=null;const M=flMission({kind:e.kind,md,pil:pil85(s),ev:e});FL.wx=null;fwBuild(M.place,{y:t,m:6,A:M.A,B:M.B,sea:false,objs:M.objs,seed:e.y});
 const H0=FW.H,mem=new Map();FW.H=(x,z)=>{const k=Math.round(x/40)*1e5+Math.round(z/40);let h=mem.get(k);if(h===undefined){h=H0(x,z);mem.set(k,h);}return h;};FW.surf=()=>'grass';FW.obst=()=>null;FL.wind=[0,0,0];
 FL.mi=M;FL.k=M.kind==='cross'?M.kd:1;FL.t=0;const ac=FL.me=flCraft(md,t,{rnd:()=>.5});ac.haz=0;flPlace(ac,M.start.x,M.start.z,M.start.hdg,{h:300,v:M.st.vc/3.6,thr:.8});M.flew=1;if(M.init)M.init();FLY.landing=null;FLY.auto=true;let mn=1,T=0;M.fin=(a,b,res)=>{M.over=true;M.res=res;M.txt=b;};
 const dt=1/30;while(T<(e.kind==='dist'?30000:9000)&&!M.over&&!ac.crash){const p0=[...ac.p];if(FLY.landing){M.near=1;break;}M.auto(dt);flStep(ac,dt);FL.t+=dt;T+=dt;M.step(dt,p0);mn=Math.min(mn,ac.fuel/ac.fuelMax);if(!ac.eng.run)break;}
 return {M,ac,mn,T,d:(M.lap||0)*(M.lapKm||0)};};
const L=AIR_EV.filter(e=>e.y>=1909&&e.y<=1939&&e.kind==='cross');let okn=0,out=[],lo=1;
for(const e of L)for(const q of (/^(channel|lonman|parmad|med|atlantic|orteig|macrob|bendix-1938)/.test(e.key)?[.2,.95]:[.6])){const r=fly(e,q),ok=r.M.near===1;if(ok)okn++;else out.push(e.key+' q'+q+': '+(r.ac.crash||r.ac.eng.fail||'T='+Math.round(r.T))+' x='+Math.round(r.ac.p[0])+' '+(r.M.legs86||1));lo=Math.min(lo,r.mn);CK(ok&&r.mn>.1,e.key+' (фирма '+q+'): долетел, этапов '+(r.M.legs86||1)+', наименьший остаток '+Math.round(r.mn*100)+' %');}
CK(!out.length,'не долетели: '+out.join('; '));
{const e=AIR_EV.find(e=>e.key==='reims-gp-1909'),W=(airEvField(G,e)[0]||{}).d,a=fly(e,.2),b=fly(e,.95);CK(a.d<W&&b.d>=W*.95&&b.d<W*1.4,'дальность, Реймс 1909: слабая фирма '+Math.round(a.d)+' км, сильная '+Math.round(b.d)+' км, победитель '+Math.round(W));}
CK(/Дозаправка/.test(TO.join())&&L.filter(e=>/^bendix|^macrob|^kingscup81|^schles|^challenge81/.test(e.key)).every(e=>!LEG86.test(e.place)),'этапы с дозаправкой; гонки над сушей — не над океаном');
CK(crossDest86(AIR_EV.find(e=>e.key==='orteig-1927'))==='Париж'&&crossDest86(AIR_EV.find(e=>e.key==='bendix-1933'))==='Лос-Анджелес'&&crossDest86(AIR_EV.find(e=>e.key==='bendix-1931'))==='Кливленд','цели названы верно');
DISC85='car';
END('range86');}`);
