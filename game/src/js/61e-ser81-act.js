/* 0.81 · трассы, 81.Т20: кнопка «Записаться» в чемпионат (44ze-series81.js) */
ACT.ser81=function(d){const msg=ser81Do(G,d.k,+d.y);if(msg)try{toast(msg);}catch(_){errQuiet(_);}save();render();};
