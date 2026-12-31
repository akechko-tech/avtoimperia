// 0.81 (8.49 п. 5): главы марок после 1929 года — кто бросает вызов (RIVAL_HEADS81, tools/gen_heads81.py)
//   node game/test/heads81.js
const S=require('./saves.js'),path=require('path');
global.__S=S;global.__SRC=path.join(__dirname,'../src/js');global.__HP85=require('fs').readFileSync(path.join(global.__SRC,'68e-headcar85.js'),'utf8'); // 0.88: headPhoto обёрнут своим фото — смотрим исходник
require('./harness.js')(`{
  let ok=0,bad=0;const CK=(c,n)=>{if(c)ok++;else{bad++;console.log('ПРОВАЛ: '+n);}};
  console.warn=function(){};ERRLOG.mute=1;
  const E=(m,y,re)=>{const h=rivalHead(m,y);CK(h&&re.test(h.n),m+' '+y+': '+(h?h.n:'—'));};
  E('Ferrari',1962,/Энцо/);E('Lotus',1970,/Чепмен/);E('McLaren',1990,/Деннис/);E('Volkswagen',1960,/Нордхоф/);
  E('Toyota',1966,/Накагава/);E('ГАЗ',1960,/Киселёв/);E('Mercedes-Benz',1955,/Кёнекке/);E('Ford',1950,/Форд/);
  E('Первый автозавод (FAW)',1956,/Жао Бинь/);E('Mercedes',1905,/Майбах/);E('Ford (Кёльн)',1960,/Форд/);
  CK(Object.keys(RIVAL_HEADS81).length>=120,'марок с главами после 1929 года: '+Object.keys(RIVAL_HEADS81).length);
  // никого «из будущего» и никого через много лет после ухода: глава года y вёл марку в y или ушёл не больше 2 лет назад
  let an=0,ex='';for(const k in RIVAL_HEADS81){const L=Array.isArray(RIVAL_HEADS[k])?RIVAL_HEADS[k]:RIVAL_HEADS[RIVAL_HEADS[k]];
    for(let y=1930;y<=2000;y++){const h=rivalHead(k,y);if(!h)continue;const rows=L.filter(x=>x[2]===h.n);
      if(!rows.some(x=>x[0]<=y+1&&y<=x[1]+2)){an++;if(!ex)ex=k+' '+y+' '+h.n;}}}
  CK(an===0,'глава вёл марку в этот год (±2): исключений '+an+(ex?' — '+ex:''));
  let lap=0;for(const k in RIVAL_HEADS){const L=RIVAL_HEADS[k];if(!Array.isArray(L))continue;for(let i=1;i<L.length;i++)if(L[i][0]<=L[i-1][1])lap++;}
  CK(lap===0,'периоды глав не перекрываются: '+lap);
  CK(Object.values(RIVAL_HEADS81).flat().filter(r=>r[3]).length>250&&/car85/.test(__HP85)&&mqCar85('Toyota',1970)!==undefined,'портреты после 1929 года — свободное фото, иначе машина марки (решение автора 14 декабря)');
  START1895=false;newGame('ford','us','','normal','Т');G.y=1962;
  const C={mq:'Ferrari',y:1962};let html='';try{html=chalHeadRow(C,G);}catch(e){html='ERR '+e.message;}
  CK(/Энцо Феррари/.test(html),'строка вызова 1962 года: '+html.replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ').slice(0,90));
  console.log(bad?'ПРОВАЛ: '+bad+' из '+(ok+bad):'ok '+ok);
}`);
