/* ===== «Автоимперия» 0.88 · язык (88.9): английский показ — точки выхода в браузере =====
   Их немного: вся игра пишет через innerHTML, textContent, insertAdjacentHTML и подписи на холсте. */
if(typeof window!=='undefined'&&typeof Element!=='undefined')(function(){
  const X=I18N,wrapSet=(P,k,f)=>{const d=Object.getOwnPropertyDescriptor(P,k);if(!d||!d.set)return;Object.defineProperty(P,k,{...d,set(v){d.set.call(this,typeof v==='string'?f(v,this):v);}});};
  const skip=el=>el&&/^(STYLE|SCRIPT|TEXTAREA)$/.test(el.nodeName||'');
  wrapSet(Element.prototype,'innerHTML',(v,el)=>skip(el)?v:X.html(v));wrapSet(Element.prototype,'outerHTML',v=>X.html(v));
  wrapSet(Node.prototype,'textContent',(v,el)=>skip(el)?v:X.text(v));wrapSet(HTMLElement.prototype,'title',v=>X.text(v));
  if(window.HTMLInputElement)wrapSet(HTMLInputElement.prototype,'placeholder',v=>X.text(v));
  if(window.HTMLInputElement){const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');if(d&&d.set)Object.defineProperty(HTMLInputElement.prototype,'value',{...d,get(){const v=d.get.call(this);return X.back.has(v)?X.back.get(v):v;},set(v){d.set.call(this,typeof v==='string'&&/^(?:text|search|)$/.test(this.type)?X.field(v):v);}});}
  {const f=Element.prototype.insertAdjacentHTML;Element.prototype.insertAdjacentHTML=function(p,h){return f.call(this,p,X.html(h));};}
  {const f=Element.prototype.setAttribute;Element.prototype.setAttribute=function(k,v){return f.call(this,k,/^(title|aria-label|placeholder|alt)$/i.test(k)?X.text(v):v);};}
  {const f=Document.prototype.createTextNode;Document.prototype.createTextNode=function(t){return f.call(this,X.text(t));};}
  const dt=Object.getOwnPropertyDescriptor(Document.prototype,'title');if(dt&&dt.set)Object.defineProperty(document,'title',{configurable:true,get(){return dt.get.call(document);},set(v){dt.set.call(document,X.text(v));}});
  ['CanvasRenderingContext2D','OffscreenCanvasRenderingContext2D'].forEach(n=>{const P=window[n]&&window[n].prototype;if(!P)return;
    ['fillText','strokeText'].forEach(k=>{const f=P[k];P[k]=function(t){if(typeof t==='string')arguments[0]=X.text(t);return f.apply(this,arguments);};});
    {const f=P.measureText;P.measureText=function(t){return f.call(this,typeof t==='string'?X.text(t):t);};}});
  ['alert','confirm','prompt'].forEach(k=>{const f=window[k];if(f)window[k]=function(t){arguments[0]=X.text(t);return f.apply(window,arguments);};});
  if(window.SpeechSynthesisUtterance){const U=window.SpeechSynthesisUtterance;window.SpeechSynthesisUtterance=function(t){const u=new U(X.text(t||''));u.lang='en-US';return u;};}
  // то, что уже стоит в странице (body.html)
  const walk=n=>{if(n.nodeType===3){const t=n.nodeValue;if(/[А-Яа-яЁё]/.test(t)){const p=n.parentNode;if(!skip(p))n.nodeValue=X.text(t);}return;}if(n.nodeType!==1||skip(n)||n.tagName==='SCRIPT')return;
    ['title','aria-label','placeholder','alt'].forEach(a=>{const v=n.getAttribute(a);if(v&&/[А-Яа-яЁё]/.test(v))n.setAttribute(a,v);});for(let c=n.firstChild;c;c=c.nextSibling)walk(c);};
  X.page=()=>{walk(document.body);document.documentElement.lang='en';if(/[А-Яа-я]/.test(document.title))document.title=document.title;};
  X.page();
})();
