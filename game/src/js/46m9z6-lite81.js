/* 0.81 · 3D: простой уровень (lod 'lo') девяти видов — не тяжелее, чем в 0.80. Подробный уровень (hi) не меняется.
   Приём: на время постройки простого уровня подменяем глобальные строители (колёса, экипаж, фары, рёбра, щитки) облегчёнными,
   а корпус и «теплицу» берём редкой сеткой. После постройки всё возвращается. */
var B81LO={N:12,ns:5,aK:4,wK:5,nu:5};
function lo9Clone(f,rep){try{let s=f.toString();for(const [a,b] of rep){if(s.indexOf(a)<0)return null;s=s.replace(a,b);}return (0,eval)('('+s+')');}catch(e){return null;}}
const lo9Shell=lo9Clone(b81Shell,[['hi?(B81.hd?64:(P.N||36)):12','hi?(B81.hd?64:(P.N||36)):B81LO.N'],['const K=hi?(B81.hd?18:10):4;','const K=hi?(B81.hd?18:10):B81LO.aK;'],['ns=hi?(B81.hd?20:12):5','ns=hi?(B81.hd?20:12):B81LO.ns'],['const K=hi?12:5;','const K=hi?12:B81LO.wK;']]);
const lo9House=lo9Clone(b81House,[['nu=hi?(B81.hd?24:14):5','nu=hi?(B81.hd?24:14):B81LO.nu']]);
// колесо образца: шина (3 пояса), обод одной поверхностью, ступица
function lo9Wheel(X,cx,cy,cz,r,tw,steer,style,o){o=o||{};const {M}=X,seg=B81LO.ws||8,side=cx>=0?1:-1,y=X.S.y||1950;
  M.wheels.push([cx,cy,cz,steer?-r:r]);MTAG.w=M.wheels.length;const C=[cx,cy,cz],ref=()=>C,A=a=>side*a;
  const rr=r*(o.rim||(y<1912?0.8:y<1922?0.75:y<1930?0.68:y<1940?0.6:y<1965?0.62:y<1985?0.66:0.72)),tc=o.tc||(X.K&&y<1925?X.K.tyre:'#141416');
  mLathe(M,C,'x',[[rr,A(-tw*0.42)],[r,A(0)],[rr,A(tw*0.42)]],seg,tc,'tyre',{ref});
  const rimC=o.rimC||(style==='alloy'?'#b9bec5':style==='wire'?(y<1925?'#2a2b2e':'#c9ccd1'):style==='disc'?(o.discC||(X.K&&X.K.discCol)||'#2a2b2e'):'#2a2b2e'),
    rimM=style==='alloy'||(style==='wire'&&y>=1925)?'chrome':'paint';
  mLathe(M,C,'x',[[rr,A(tw*0.42)],[rr*0.3,A(tw*0.4)]],seg,rimC,rimM,{ref:()=>[cx-side,cy,cz]});
  MTAG.w=0;}
// колесо старого строителя (mWheel2): шина тремя поясами и диск
function lo9Wheel2(M,cx,cy,cz,r,tw,type,K,solid){const side=cx>=0?1:-1,seg=B81LO.ws||8,tr=solid?Math.min(tw*0.45,r*0.1):Math.min(tw*0.55,r*0.2),R0=r-tr,rim=R0-tr*0.85;
  mLathe(M,[cx,cy,cz],'x',[[R0-tr*0.6,-tw*0.45],[R0+tr,0],[R0-tr*0.6,tw*0.45]],seg,K.tyre,'tyre',{ref:()=>[cx,cy,cz]});
  const dc=type==='wood'?K.felloe:type==='disc'||type==='alloy'?K.discCol:'#8d9096';
  mLathe(M,[cx,cy,cz],'x',[[rim,side*tw*0.2],[r*0.12,side*tw*0.3],[0,side*tw*0.4]],seg,dc,type==='wood'?'wood':type==='wire'?'chrome':'paint',{ref:()=>[cx-side,cy,cz]});}
// экипаж попроще: торс, голова, головной убор, две руки
function lo9Crew(M,x,seatY,z,kit,mech,S,hand){const L=crewLook(S,mech),top=kit.top||'coat',coat=mech&&!kit.own?shade(kit.coat,-0.12):kit.coat,mat=top==='leather'?'leather':'cloth',y0=seatY+0.02,cz=z-0.02,sg=B81LO.cs||5;
  mLathe(M,[x,y0,cz],'y',[[0.17,0],[0.2,0.3],[0.2,0.5],[0.09,0.62]],sg,top==='shirt'?(kit.shirt||'#d8d2c2'):coat,mat,{ref:()=>[x,y0+0.3,cz]});
  const hy=y0+0.64,hz=z-0.05;mLathe(M,[x,hy,hz],'y',[[0.045,0],[0.085,0.07],[0.08,0.15],[0.03,0.2]],sg,L.skin,'skin',{ref:()=>[x,hy+0.1,hz]});
  const cap=mech&&!kit.own?'cap':kit.cap||'helmet';mLathe(M,[x,hy+0.11,hz],'y',[[cap==='cap'?0.1:0.092,0],[0.088,0.06],[0.001,0.1]],sg,kit.hat||'#3a2a1e',cap==='helmet'||cap==='cloth'?'leather':'cloth',{ref:()=>[x,hy+0.1,hz]});
  const sy=y0+0.55;[-1,1].forEach(sd=>{const sx=x+sd*0.2,h=mech||!hand?[x+sd*0.28,seatY+0.35,z+0.15]:[x+sd*(hand[3]||0.14),hand[1],hand[2]];
    mTube(M,[[sx,sy,z-0.05],[(sx+h[0])/2+sd*0.05,(sy+h[1])/2-0.1,(z-0.05+h[2])/2],h],0.05,3,coat,mat);});}
const lo9Nop=()=>{};
const lo9TubeO=mTube;function lo9MTube(M,path,rad,seg,col,mat,o){if(B81LO.tt&&path.length>=B81LO.tt&&!Array.isArray(rad)){const q=path.filter((_,i)=>i%2===0||i===path.length-1);path=q;}return lo9TubeO(M,path,rad,Math.min(seg,3),col,mat,o);}
const lo9PatchO=b81Patch,lo9RevO=b81Rev;
function lo9Patch(M,f,u0,u1,v0,v1,nu,nv,lift,col,mat,o){return lo9PatchO(M,f,u0,u1,v0,v1,1,1,lift,col,mat,o);}
function lo9Rev(M,c,n,prof,seg,col,mat,o){return lo9RevO(M,c,n,prof,Math.min(seg,B81LO.rs||6),col,mat,o);}
function lo9Lamp(M,p,n,r,o){o=o||{};const L=o.l===undefined?2:o.l;MTAG.l=L;lo9RevO(M,p,n,[[r*1.1,0],[r*0.9,0.02],[0.001,0.034]],B81LO.ls||6,o.lens||o.rim||'#eef0ea','lens');MTAG.l=0;}
const LO9_FULL={b81Wheel:lo9Wheel,mWheel2:lo9Wheel2,mCrew3:lo9Crew};
const LO9_DET={b81Rib:lo9Nop,b81Gauge:lo9Nop,b81Needle:lo9Nop,b81Wipers:lo9Nop,b81Head50:lo9Nop,b81Lamp:lo9Lamp,b81Patch:lo9Patch,b81Rev:lo9Rev,b81Pleats:lo9Nop,b81Frames:lo9Nop,b81Inside:lo9Nop,b81ArchLip:lo9Nop};
function lo9Wrap(name,cfg){const f=B81_KINDS[name];if(!f)return;
  B81_KINDS[name]=function(X){if(X.hi||X.S.nolo9)return f(X);
    const sw=Object.assign({},LO9_FULL,cfg.det?LO9_DET:{},cfg.sw||{});
    (cfg.no||[]).forEach(k=>{delete sw[k];});
    if(cfg.shell&&lo9Shell&&lo9House){sw.b81Shell=lo9Shell;sw.b81House=lo9House;}
    const old={},oldL=Object.assign({},B81LO);Object.assign(B81LO,cfg.lo||{});
    for(const k in sw){old[k]=window[k];window[k]=sw[k];}
    try{return f(X);}finally{for(const k in old)window[k]=old[k];Object.assign(B81LO,oldL);}};}
const lo9RBoxO=mRBox,lo9PodO=b81Pod;
function lo9RBox(M,x0,y0,z0,x1,y1,z1,r,col,mat,n){if(Math.abs((x1-x0)*(y1-y0)*(z1-z0))<(B81LO.bv||0.0015))return [];return lo9RBoxO(M,x0,y0,z0,x1,y1,z1,r,col,mat,n);}
function lo9RevS(M,c,n,prof,seg,col,mat,o){let mr=0;prof.forEach(q=>{mr=Math.max(mr,q[0]);});if(mr<(B81LO.rv||0.035)&&mat!=='lens')return [];return lo9RevO(M,c,n,prof,Math.min(seg,B81LO.rs||6),col,mat,o);}
function lo9Pod(M,zs,sec,col,mat,o){o=Object.assign({},o||{});o.K=Math.min(o.K||8,B81LO.pk||6);return lo9PodO(M,zs,sec,col,mat,o);}
const lo9LatheO=mLathe;
function lo9Lathe(M,c,ax,prof,seg,col,mat,o){let mr=0;prof.forEach(q=>{mr=Math.max(mr,q[0]);});return lo9LatheO(M,c,ax,prof,mr>0.15?seg:Math.min(seg,B81LO.ls2||5),col,mat,o);}
const LO9_IN={b81Steer:lo9Nop,b81Legs:lo9Nop,b81Dash50:lo9Nop,b81Dash70:lo9Nop,b81Dash90:lo9Nop,b81Dash10:lo9Nop,b81Column:lo9Nop};
const LO9_CFG={wedge70:{shell:1,det:1,sw:LO9_IN,lo:{N:7,ns:3,aK:3,wK:4,nu:3}},pontoon50:{shell:1,det:1,sw:LO9_IN,lo:{N:7,ns:3,aK:3,wK:4,nu:3}},roadster30:{shell:1,det:1,sw:{b81Tube:lo9Nop,b81Legs:lo9Nop,mTube:lo9MTube},lo:{N:8,ns:3,aK:3,wK:4}},
  moto60:{det:1,sw:{mRBox:lo9RBox,b81Rev:lo9RevS,b81Pod:lo9Pod,mSphere:lo9Nop,mTube:lo9MTube,mLathe:lo9Lathe},lo:{tt:5,pk:4,rv:0.04,bv:0.005,ws:7,ls2:4}},fighter40:{det:1,no:['mCrew3']},work25:{shell:1,det:1,no:['mCrew3'],lo:{N:9,ns:4,aK:3,wK:4,nu:4}},gp25:{det:1,no:['mWheel2']},cars40:{shell:1,det:1,sw:LO9_IN,lo:{N:8,ns:3,aK:3,wK:4,nu:3}}};
Object.keys(LO9_CFG).forEach(k=>lo9Wrap(k,LO9_CFG[k]));
