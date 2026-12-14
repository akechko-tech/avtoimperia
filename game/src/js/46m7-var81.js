// 0.81 · 3D (81.6): своя модель у каждой легенды. Черты из паспорта (legendTraits) + разброс по ключу легенды.
// Ключ — статья Википедии, если есть (одна машина под двумя id получает одну модель), иначе id легенды.
// Для обычных машин (не легенда) b81Var возвращает null — строители видов оставляют свой облик по умолчанию.
function b81VarKey(S){if(!S||!S.lg)return '';const L=typeof LEGEND_BY!=='undefined'?LEGEND_BY[S.lg]:null;return (L&&L.wiki)||S.lg;}
function b81Var(S){const k=b81VarKey(S);if(!k)return null;let h=2166136261;for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619);}
  const r=i=>{let x=(h^Math.imul(i+1,0x9E3779B1))>>>0;x^=x>>>15;x=Math.imul(x,0x85EBCA6B)>>>0;x^=x>>>13;x=Math.imul(x,0xC2B2AE35)>>>0;x^=x>>>16;return (x>>>0)/4294967296;};
  return {key:k,r,T:legendTraits(S.lg)||{},pick:(i,a)=>a[Math.floor(r(i)*a.length)%a.length],span:(i,a,b)=>a+(b-a)*r(i)};}
