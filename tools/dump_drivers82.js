// Список пилотов игры для tools/gen_series82.py: node tools/dump_drivers82.js > research/0.82/series/drivers-game.json (без добавленных 0.82 — d82_)
const w=process.stdout.write.bind(process.stdout);console.log=()=>{};
require('../game/test/harness.js')(`require('fs').writeSync(1,JSON.stringify(DRIVERS.filter(d=>!/^d82_/.test(d.id)).map(d=>{let L='';try{L=lic81Lat(d);}catch(e){}return {id:d.id,n:d.n,nat:d.nat,from:d.from,to:d.to,sk:d.sk,lat:L};})));`);
