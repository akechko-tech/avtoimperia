/* 0.85: поздние герои (01i5-heroes81.js) включены — отделения их марок за рубежом принадлежат им, а не сопернику.
   «Хонда (автомобили)» 1963 года — те же строки, что у Honda 1948-го. «Mazda и Subaru (США)»: доли по продажам 1980-х — оценка; Kia-Honda — пополам. */
if(typeof HERO81!=='undefined'&&HERO81){for(const T of [COMPS,MCOMPS])for(const c in T)for(const cp of T[c]){if(cp.pk==='honda'||Array.isArray(cp.pks)&&cp.pks.includes('honda'))if(!(cp.pks||[]).includes('honda63'))cp.pks=(cp.pks||[]).concat('honda63');if(cp.hs&&cp.hs.honda!=null)cp.hs.honda63=cp.hs.honda;
    if(cp.n==='Mazda и Subaru (США)'){cp.hs=cp.hs||{};cp.hs.mazda=.65;cp.hs.subaru=.35;}if(cp.n==='Kia-Honda'){cp.hs=cp.hs||{};cp.hs.kia=.5;}}}
