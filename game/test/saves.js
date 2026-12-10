// Сохранения автора и прогонов — game/test/saves/<имя>.txt, код AVTZ: (gzip + base64) или AVT1: (base64), как в игре (14-storage.js).
// read(имя) → объект партии до migrate(); code(имя) → строка кода; list() → имена.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),DIR=path.join(__dirname,'saves');
function code(name){return fs.readFileSync(path.join(DIR,name.endsWith('.txt')?name:name+'.txt'),'utf8').trim();}
function decode(c){const m=/^(AVT1|AVTZ):([A-Za-z0-9+/=\s]+)$/.exec(String(c).trim());if(!m)throw new Error('не код сохранения');
  const raw=Buffer.from(m[2].replace(/\s+/g,''),'base64');return JSON.parse((m[1]==='AVTZ'?zlib.gunzipSync(raw):raw).toString('utf8'));}
function encode(obj){return 'AVTZ:'+zlib.gzipSync(Buffer.from(JSON.stringify(obj),'utf8')).toString('base64');}
module.exports={DIR,code,decode,encode,read:n=>decode(code(n)),list:()=>fs.readdirSync(DIR).filter(f=>f.endsWith('.txt')).map(f=>f.slice(0,-4)).sort()};
