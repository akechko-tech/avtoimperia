#!/usr/bin/env node
/* 0.88 (88.9): строки английского диктора. node tools/i18n/voice_lines_en.js [--pseudo]
   tools/media/voice_lines.json (tools/export_voice.js) → tools/media/voice_lines_en.json [{h, s, v, t}]:
   h — ключ русской строки (по нему игра ищет запись), s — английский текст, v — голос, t — отпечаток английского текста (сменился — перезаписать).
   Строка, у которой нет полного перевода, в список не попадает; сколько таких и какие — в выводе. */
const {fs,path,ROOT,I18}=require('./lib.js'),B=require('./build.js'),X=require('./extract.js');const ps=process.argv.includes('--pseudo'),D=B.dict(ps?'pseudo':'en');
globalThis.I18N_DICT={d:D.d,b:D.b,u:D.miss.map(m=>m[1])};(0,eval)(fs.readFileSync(path.join(I18,'rt/core.js'),'utf8')+'\n'+fs.readFileSync(path.join(I18,'rt/engine.js'),'utf8')+'\nglobalThis.I18N=I18N;');
const L=JSON.parse(fs.readFileSync(path.join(ROOT,'tools/media/voice_lines.json'),'utf8')),out=[],bad=[];
for(const o of L){const s=I18N.text(o.s);if(/[А-Яа-яЁё]/.test(s))bad.push([o.v,o.s,s]);else out.push({h:o.h,s,v:o.v,t:X.id(s)});}
if(!ps)fs.writeFileSync(path.join(ROOT,'tools/media/voice_lines_en.json'),JSON.stringify(out));
// --need (вместе с --pseudo): фразы, которые диктор читает не так, как они стоят в исходнике («у «{co}»» → «у фирмы»), — отдельными единицами
if(ps&&process.argv.includes('--need')){const p=path.join(I18,'extra_voice.json'),old=fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):[];const all=new Set(L.map(o=>o.s));fs.writeFileSync(p,JSON.stringify([...new Set(old.filter(x=>all.has(x)).concat(bad.map(x=>x[1])))],null,0).replace(/","/g,'",\n"')+'\n');}
console.log('строк диктора',L.length,'· готовы',out.length,'· без полного перевода',bad.length);if(process.argv.includes('-v'))bad.slice(0,60).forEach(x=>console.log(x[0],'|',x[1].slice(0,160),'→',x[2].slice(0,160)));
