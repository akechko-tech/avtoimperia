/* Сгенерировано tools/gen_media80.py из research/0.80/media/reels/*.json — не править руками (источники — research/0.80/media/sources.tsv) */
Object.assign(REELS,{});
if(typeof WORLD!=='undefined')[].forEach(id=>{const W=WORLD.find(w=>w.id===id);if(W&&REELS['w:'+id]&&!W.reel)W.reel='w:'+id;});
