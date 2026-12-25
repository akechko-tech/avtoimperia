// 0.83 (83.42 п. 1): лучшее десятилетие настоящих марок — доля мира за десять лет по пяти категориям и стоимость фирмы.
//   node game/test/gen_peak83.js   — пишет game/src/js/16a2-peak83-data.js. Источник — те же таблицы, что у рекорда эпохи (histMonthAdd).
const fs=require('fs'),path=require('path');global.OUT83=null;
require('./harness.js')(`{console.warn=()=>{};
const H={v:1,at:-1,co:{},cu:{},hp:0,rev:0,sport:0,firsts:0},ss={country:'us'},S={},val={};const cl=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
for(let y=1895;y<=2000;y++){for(let m=0;m<12;m++)histMonthAdd(ss,H,y,m);const o={t:[H.hp,H.rev,H.sport,H.firsts,cl(H.cu)],c:{}};for(const n in H.co){const q=H.co[n];o.c[n]=[q.hp,q.rev,q.sport,q.firsts,cl(q.cu)];}
 let tv=0,b=null;for(const n in H.co){const v=H.co[n].r12;tv+=v;if(!b||v>b[1])b=[n,v];}val[y]=[b[0],b[1]/tv];S[y]=o;}
const K=['scale','market','sport','innov','brand'],R={};K.forEach(k=>R[k]=[]);R.capital=[];
for(let y=1905;y<=2000;y++){K.forEach((k,i)=>{const a=S[y],b=S[y-10]||{t:[0,0,0,0,0],c:{}},w=a.t[i]-b.t[i];let B=null;for(const n in a.c){const v=a.c[n][i]-((b.c[n]||[])[i]||0);if(!B||v>B[1])B=[n,v];}R[k].push([y,B[0],Math.round(B[1]/w*1000)/1000,w]);});R.capital.push([y,val[y][0],Math.round(val[y][1]*1000)/1000,1]);}
globalThis.OUT83=R;for(const k in R)console.log(k,JSON.stringify(R[k].slice().sort((a,b)=>b[2]-a[2]).slice(0,4)),'|',R[k].filter(x=>x[0]%10===5).map(x=>x[0]+' '+x[1]+' '+x[2]).join('; '));
}`);
