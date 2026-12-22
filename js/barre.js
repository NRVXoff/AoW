// Barre du haut du site : elle se cache quand on descend dans la page et revient dès qu'on remonte.
// Sur téléphone (surtout à l'horizontale), on récupère ainsi toute la hauteur de l'écran pour lire.
(()=>{
const b=document.querySelector('.barre'),R=document.documentElement;if(!b)return;
let y0=scrollY,cumul=0;
const hauteur=()=>R.style.setProperty('--barre-h',(R.classList.contains('barre-cachee')?0:b.offsetHeight)+'px');
const cache=v=>{if(v==b.classList.contains('cachee'))return;b.classList.toggle('cachee',v);R.classList.toggle('barre-cachee',v);hauteur()};
addEventListener('scroll',()=>{
 const y=scrollY,d=y-y0;y0=y;
 b.classList.toggle('pleine',y>40);                   // fond plein dès qu'on a quitté le haut de la page
 if(y<40){cache(false);cumul=0;return}                 // tout en haut : toujours visible
 cumul=Math.sign(d)==Math.sign(cumul)?cumul+d:d;       // on attend un vrai mouvement, pas un tremblement
 if(cumul>30)cache(true);else if(cumul<-30)cache(false);
},{passive:true});
b.addEventListener('focusin',()=>cache(false));        // navigation au clavier : la barre réapparaît
addEventListener('resize',hauteur);hauteur();
})();
