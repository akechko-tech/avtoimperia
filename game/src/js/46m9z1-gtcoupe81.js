/* ===== 0.81 · 3D (81.6): легенда-купе на кузове «Спорт» (b35) 1960–1979 — закрытое купе, а не родстер =====
   Экономика даёт таким легендам кузов b35 («Спорт»), а его облик с 1960 года — открытый родстер us60r. У легенд, чей паспорт
   облика (legendTraits) говорит «купе» (Lamborghini 350 GT, 400 GT и т. п.), берём закрытый двухдверный фастбэк us60p
   с чертами легенды. Остальные b35 — прежний родстер. Замечание BrowserStack 15.12: «350 GT» в газете первого дня — родстер. */
(function(){const k0=body81Kind;body81Kind=function(S){const k=k0(S);
  if(k==='us60r'&&S&&S.lg&&typeof legendTraits==='function'){const T=legendTraits(S.lg);if(T&&T.b==='coupe')return 'us60p';}
  return k;};})();
