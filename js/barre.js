// La barre du haut : elle se cache quand on descend et revient dès qu'on remonte. Sur petit écran, « Menu » ouvre les pages en grand.
(()=>{const b=document.querySelector('.barre'),R=document.documentElement;if(!b)return;
let y0=scrollY,cumul=0;
const hauteur=()=>R.style.setProperty('--barre-h',(R.classList.contains('barre-cachee')?0:b.offsetHeight)+'px');
const cache=v=>{if(v==b.classList.contains('cachee'))return;b.classList.toggle('cachee',v);R.classList.toggle('barre-cachee',v);hauteur()};
const m=b.querySelector('.menu-b'),ouvre=v=>{R.classList.toggle('menu-ouvert',v);m.setAttribute('aria-expanded',v);m.textContent=v?'Fermer':'Menu';document.body.classList.toggle('bloque',v)};
if(m){m.onclick=()=>ouvre(!R.classList.contains('menu-ouvert'));addEventListener('keydown',e=>{if(e.key==='Escape'&&R.classList.contains('menu-ouvert')){ouvre(false);m.focus()}});addEventListener('pageshow',()=>ouvre(false));matchMedia('(min-width:1021px)').addEventListener('change',e=>e.matches&&ouvre(false))}
const pleine=()=>b.classList.toggle('pleine',scrollY>40);pleine();
addEventListener('scroll',()=>{if(R.classList.contains('menu-ouvert'))return;
 const y=scrollY,d=y-y0;y0=y;pleine();
 if(y<40){cache(false);cumul=0;return}
 cumul=Math.sign(d)==Math.sign(cumul)?cumul+d:d; // on attend un vrai mouvement, pas un tremblement
 if(cumul>30)cache(true);else if(cumul<-30)cache(false)},{passive:true});
b.addEventListener('focusin',()=>cache(false));addEventListener('resize',hauteur);hauteur()})();
