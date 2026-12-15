/* ===== 0.81 · 3D (замечание автора 15.12): «Пилоты сплюснуты в ряде гоночных авто» — посадка кузовных гоночных машин =====
   Образцы автора: гоночная машина с кузовом — сиденье низкое, спина откинута на ~25° назад, ноги вперёд, руки согнуты к рулю.
   Тело не сжимается (раньше b81Recline сплющивал его на 6–12 % по высоте): оно строится прямым и жёстко поворачивается вокруг таза.
   Здесь — общая точка: в кузовных гоночных «спортивных» (strip / mq, стиль sport) водитель откидывается, если вид не сделал этого сам (b81Sit). */
const POSE81={back:0.42};   // наклон спины у кузовной гоночной, рад (~24°)
function pose81Race(S){try{return !!S&&S.style==='sport'&&typeof fs81Racing==='function'&&fs81Racing(S);}catch(e){errQuiet(e);return false;}}
(function(){Object.keys(B81_KINDS).forEach(k=>{const f=B81_KINDS[k];if(typeof f!=='function'||/^(gp|formula|f3car|proto|moto|fighter|tri)/.test(k))return;
  B81_KINDS[k]=function(X){if(!X||!X.S||!X.crew||!pose81Race(X.S))return f.apply(this,arguments);
    const d0=X.drvF,Y=Object.assign({},X,{drvF:function(x,seatY,z,hz,hy){if(B81SIT)return d0.apply(this,arguments);
      const M=X.M,a=POSE81.back,c=Math.cos(a),s=Math.sin(a),py=seatY+0.02,h=(hy===undefined?seatY+0.5:hy)-py,d=(hz===undefined?z+0.4:hz)-z,i0=M.F.length;
      d0.call(this,x,seatY,z,z+d*c+h*s,py+h*c-d*s);b81Tilt(M,i0,py,z,a);
      if(M.eye){const q=M.eye,hh=q[1]-py,dd=q[2]-z;M.eye=[q[0],py+hh*c+dd*s,z+dd*c-hh*s];}}});
    return f.call(this,Y);};});})();
