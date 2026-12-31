// 0.88 (88.9): прогон английской сборки в node. Как harness.js, но код — из tools/i18n/build.js, а всё, что игра пишет в страницу,
// проходит через I18N.html / I18N.text, как в браузере. global.__LEFT(строка, что вышло) — кто слушает показ.
const fs=require('fs'),path=require('path');
const show=(k,v)=>{if(typeof v!=='string'||typeof I18N==='undefined'&&!global.__I18N)return v;const X=global.__I18N;const r=k==='textContent'||k==='title'||k==='placeholder'?X.text(v):X.html(v);if(global.__LEFT)global.__LEFT(k,v,r);return r;};
const el=()=>new Proxy({style:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},dataset:{},firstChild:{},addEventListener(){},removeEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getContext:()=>null,hidden:true,appendChild(){},setAttribute(k,v){if(k==='title'||k==='aria-label')show('title',v);},getAttribute(){return null},insertAdjacentHTML(p,h){show('innerHTML',h);}},{get:(t,k)=>k in t?t[k]:undefined,set:(t,k,v)=>{t[k]=v;if(k==='innerHTML'||k==='textContent'||k==='title'||k==='placeholder')show(k,v);return true}});
module.exports=function(mode,extra){
  require('./harness.js')('0;');   // заглушки браузера
  global.document={getElementById:()=>el(),addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,createElement:()=>el(),body:el(),documentElement:el(),head:el()};
  const B=require('../../tools/i18n/build.js').script(mode,true);
  const norm82=process.env.NORM82?"\nObject.assign(DIFFS.normal,{bot:{iq:0.7,bonus:1},comp:0.9,bad:1,debt:20000,share:0.2,rvRate:1,rvMax:1,pwMin:0.7,rshare:0.25,resp:1,cut:1,rgap:12,rate:0,build:1,quit:1,scandal:1,recall:1,bshare:0.12,rboost:0.6,org:0.85,copyMax:1,copyRate:0.2,cutMax:0.3,maK:1});\n":'';
  return (0,eval)('(function(require){'+B.s+'\nglobalThis.__I18N=I18N;START1895=!!global.START1895_TEST;\n'+norm82+extra+'\n})')(require);};
