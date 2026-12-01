// ===== Écran du téléphone : le jeu suit la zone vraiment visible (barres de Safari, encoche, rotation) =====
// Sur iPhone, Safari n'autorise pas le vrai plein écran pour une page web. Deux solutions :
//  1. Glisser vers le haut : Safari replie ses barres, à condition que la page puisse défiler un peu.
//     On ajoute donc un « fond » invisible qui rend la page défilable, et le jeu reste fixé à l'écran.
//  2. Ajouter le jeu à l'écran d'accueil : plein écran total, sans aucune barre (guide intégré).
(()=>{
const R=document.documentElement,VV=window.visualViewport,UA=navigator.userAgent;
const IPHONE=/iPhone|iPod/.test(UA);
const WEB=location.protocol.startsWith('http');
const installe=()=>navigator.standalone||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
const paysage=()=>innerWidth>innerHeight;
const pret=()=>{try{return mode!='intro'}catch(e){return true}}; // pas pendant l'intro (elle a sa propre invite)
const IOS_WEB=IPHONE&&WEB&&!installe(); // iPhone, dans Safari (ou Chrome iPhone), pas installé
if(IOS_WEB)R.classList.add('ios-web');   // la page devient défilable (voir le CSS) pour que Safari puisse replier ses barres
let ignore=+sessionStorage.aow_plein||0,lw=0,lh=0,rq=0;

// vrai si Safari affiche encore ses barres en paysage (la zone visible est nettement plus basse que l'écran)
function barres(){
 if(!IOS_WEB||!paysage())return false;
 return innerHeight<Math.min(screen.width,screen.height)*.88;
}
function maj(){
 const w=VV?VV.width:innerWidth,h=VV?VV.height:innerHeight;
 R.style.setProperty('--vh',h/100+'px');R.style.setProperty('--vw',w/100+'px');
 if((Math.abs(w-lw)>1||Math.abs(h-lh)>1)&&typeof M!='undefined'){lw=w;lh=h;M.resize()} // seulement si la taille change vraiment
 const b=barres();
 R.classList.toggle('ios-barres',b);     // barres visibles : on autorise le glissement vertical
 const p=$('plein');if(p)p.hidden=!(b&&!ignore&&pret());
}
const plan=()=>{if(!rq)rq=requestAnimationFrame(()=>{rq=0;maj()})};
addEventListener('resize',plan);addEventListener('scroll',plan,{passive:true});
VV?.addEventListener('resize',plan);VV?.addEventListener('scroll',plan);
addEventListener('orientationchange',()=>[80,350,800].forEach(t=>setTimeout(plan,t))); // iOS donne la nouvelle taille en retard
setInterval(()=>{if(IOS_WEB)plan()},1500); // filet de sécurité : Safari ne prévient pas toujours quand ses barres bougent

// iOS ignore « user-scalable=no » : on bloque le zoom à deux doigts (le double-tap est déjà bloqué par touch-action)
document.addEventListener('gesturestart',e=>e.preventDefault());

// boutons de l'aide
const guide=()=>{$('guide').hidden=false};
$('pl-non').onclick=()=>{ignore=1;sessionStorage.aow_plein=1;maj()};
$('pl-inst').onclick=guide;
$('gd-ok').onclick=()=>{$('guide').hidden=true};
window.guideIOS=guide;  // utilisé par le petit bandeau du menu
window.ecranMaj=maj;
maj();
})();
