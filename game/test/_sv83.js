// 0.83: сохранения автора для наборов …83.js — global.SV83 = {имя: JSON}
const fs=require('fs'),z=require('zlib'),path=require('path');const D=path.join(__dirname,'saves');global.SV83={};
for(const f of fs.readdirSync(D)){const t=fs.readFileSync(path.join(D,f),'utf8').trim();if(/^AVTZ:/.test(t))SV83[f.replace('.txt','')]=z.gunzipSync(Buffer.from(t.split(':')[1],'base64')).toString();}
// общие проверялки: CK(условие, что проверяем), END(имя), зерно случайности
global.PRE83=`console.warn=()=>{};console.error=()=>{};ERRLOG.mute=1;CT_LAZY=true;let ok=0,bad=0;const CK=(c,n)=>{if(c){ok++;if(process.env.V)console.log('  ✓ '+n);}else{bad++;console.log('ПРОВАЛ: '+n);}};
const END=n=>{console.log(bad?n+': ПРОВАЛОВ: '+bad+', ok '+ok:n+': ok '+ok);if(bad)process.exitCode=1;};let sd83=9;const SEED=x=>{sd83=x;Math.random=()=>{sd83=(sd83*16807)%2147483647;return sd83/2147483647;};};SEED(9);
const LOAD=n=>{G=migrate(JSON.parse(SV83[n]));G.pending=[];return G;};`;
