// ===== Age of War : téléchargement selon l'appareil (Windows, Mac/Linux, Android, iPhone/iPad) =====
// Chaque bouton .telecharger s'adapte à l'appareil du visiteur ; un clic ouvre le guide d'installation de sa plateforme.
(()=>{
const ua=navigator.userAgent,
 IOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1),
 AND=/Android/i.test(ua),WIN=/Windows/i.test(ua),
 PLAT=IOS?'ios':AND?'android':WIN?'windows':'ordi',
 SAFARI_IOS=IOS&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua),
 ZIP='https://github.com/NRVXoff/AoW/releases/latest/download/AgeOfWar-Demo.zip',JEU='jouer/index.html';
let installe=null; // l'invite d'installation native d'Android (Chrome), quand elle est disponible
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installe=e;majAndroid()});

const ICO={
 windows:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8.5 20.5h7M12 16.5v4"/></svg>',
 ordi:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="5" width="15" height="10.5" rx="1.5"/><path d="M2 18.5h20"/></svg>',
 android:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2"/><path d="M10.5 18.5h3"/></svg>',
 ios:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="M10.5 4.6h3"/></svg>'};
const NOM={windows:'Windows',ordi:'Mac / Linux',android:'Android',ios:'iPhone / iPad'};
const LIB={windows:['Télécharger la démo','Télécharger'],ordi:['Jouer maintenant','Jouer'],android:['Installer sur Android','Installer'],ios:['Installer sur iPhone','Installer']};

const PARTAGE='<svg class="pict" viewBox="0 0 24 24" aria-label="Partager"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
const GUIDE={
 windows:()=>`<p class="inst-intro">Le téléchargement de <b>AgeOfWar-Demo.zip</b> a commencé (283 Mo). Ensuite :</p>
  <ol class="etapes">
   <li><h3>Décompresse le jeu</h3><p>Dans tes téléchargements, clic droit sur <b>AgeOfWar-Demo.zip</b> puis <b>Extraire tout</b>.</p></li>
   <li><h3>Lance le jeu</h3><p>Ouvre le dossier <b>Age of War - Démo</b> et double-clique sur <b>Age of War Demo.exe</b>. Le jeu s'ouvre dans sa propre fenêtre.</p></li>
   <li><h3>Si Windows te prévient</h3><p>« Windows a protégé votre ordinateur » : clique sur <b>Informations complémentaires</b>, puis <b>Exécuter quand même</b>. C'est normal pour un jeu indépendant.</p></li>
  </ol>
  <p class="inst-bas">Rien ne se passe ? <a href="${ZIP}" download>Relancer le téléchargement</a> · ou <a href="${JEU}">jouer directement dans le navigateur</a>.</p>`,
 ordi:()=>`<p class="inst-intro">Sur Mac et Linux, Age of War se joue dans ton navigateur, sans rien installer.</p>
  <p class="inst-action"><a class="btn" href="${JEU}">Lancer le jeu<small>Chrome, Edge, Firefox ou Safari</small></a></p>
  <ol class="etapes">
   <li><h3>Pour l'avoir comme une appli</h3><p><b>Chrome / Edge</b> : clique sur l'icône d'installation à droite de la barre d'adresse. <b>Safari</b> (macOS 14+) : menu <b>Fichier → Ajouter au Dock</b>.</p></li>
   <li><h3>Ensuite</h3><p>Age of War a son icône et sa fenêtre à lui, et il marche même sans Internet après le premier lancement.</p></li>
  </ol>
  <p class="inst-bas">Sur Windows ? <a href="${ZIP}" download>Télécharger la démo Windows</a>.</p>`,
 android:()=>`<p class="inst-intro">Pas besoin du Play Store : le jeu s'installe directement depuis le site, avec son icône sur ton écran d'accueil.</p>
  <p class="inst-action"><button class="btn" id="btn-android" type="button">Installer l'application<small id="btn-android-s">Gratuit</small></button></p>
  <ol class="etapes">
   <li><h3>Ouvre ce site dans Chrome</h3><p>Le navigateur Chrome d'Android (celui installé de base fonctionne aussi s'il propose « Installer »).</p></li>
   <li><h3>Installe</h3><p>Touche <b>Installer l'application</b> ci-dessus. Si rien ne s'ouvre : menu <b>⋮</b> en haut à droite, puis <b>Installer l'application</b> (ou <b>Ajouter à l'écran d'accueil</b>).</p></li>
   <li><h3>Joue</h3><p>Lance <b>Age of War</b> depuis son icône et tourne ton téléphone à l'horizontale. Après le premier lancement, il marche même sans Internet.</p></li>
  </ol>
  <p class="inst-bas">Conseil : fais le premier lancement en Wi-Fi, le jeu télécharge ses fichiers une seule fois.</p>`,
 ios:()=>`<p class="inst-intro">Pas besoin de l'App Store : le jeu s'ajoute à ton écran d'accueil depuis Safari, et s'ouvre en plein écran comme une vraie appli.</p>
  ${SAFARI_IOS?'':'<p class="inst-alerte">Ouvre ce site dans <b>Safari</b> pour l\'installer : copie le lien et colle-le dans Safari.</p>'}
  <p class="inst-action"><a class="btn" href="${JEU}">Ouvrir le jeu<small>Puis suis les étapes ci-dessous</small></a></p>
  <ol class="etapes">
   <li><h3>Ouvre le jeu dans Safari</h3><p>Touche <b>Ouvrir le jeu</b> ci-dessus.</p></li>
   <li><h3>Touche Partager ${PARTAGE}</h3><p>En bas de l'écran sur iPhone, en haut sur iPad.</p></li>
   <li><h3>« Sur l'écran d'accueil »</h3><p>Fais défiler la liste, touche <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.</p></li>
   <li><h3>Joue</h3><p>Lance <b>Age of War</b> depuis son icône, téléphone à l'horizontale. Pense à couper le mode silencieux pour avoir le son.</p></li>
  </ol>`};

function guide(el,p,ong){el.innerHTML=(ong?`<div class="inst-onglets" role="tablist">${Object.keys(NOM).map(k=>`<button type="button" role="tab" data-p="${k}" aria-selected="${k==p}">${ICO[k]}${NOM[k]}</button>`).join('')}</div>`:'')+`<div class="inst-corps">${GUIDE[p]()}</div>`;
 if(ong)el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>guide(el,b.dataset.p,1));majAndroid()}
function majAndroid(){const b=document.getElementById('btn-android');if(!b)return;
 b.onclick=async()=>{if(installe){installe.prompt();const r=await installe.userChoice;installe=null;if(r.outcome=='accepted'){b.firstChild.textContent='Installé !';document.getElementById('btn-android-s').textContent='Retrouve Age of War sur ton écran d\'accueil'}}else location.href=JEU}}

// fenêtre d'installation
const M=document.createElement('div');M.className='inst';M.hidden=true;
M.innerHTML='<div class="inst-boite" role="dialog" aria-modal="true" aria-labelledby="inst-t"><button class="inst-x" type="button" aria-label="Fermer">×</button><h2 id="inst-t">Installer Age of War</h2><div class="inst-g"></div></div>';
document.body.appendChild(M);
const ferme=()=>{M.hidden=true;document.body.classList.remove('bloque')};
M.querySelector('.inst-x').onclick=ferme;M.onclick=e=>{if(e.target==M)ferme()};addEventListener('keydown',e=>{if(e.key=='Escape')ferme()});
const ouvre=p=>{guide(M.querySelector('.inst-g'),p,1);M.hidden=false;document.body.classList.add('bloque')};

// boutons Télécharger : libellé et action selon l'appareil
document.querySelectorAll('.telecharger').forEach(a=>{
 const court=a.classList.contains('btn2'),t=a.firstChild;
 if(t&&t.nodeType==3){const l=document.createElement('span');l.className='lib';l.innerHTML=(court?'':`<span class="plat-ico">${ICO[PLAT]}</span>`)+LIB[PLAT][court?1:0];t.replaceWith(l)}
 if(PLAT=='windows'){a.href='telecharger.html?dl=1';a.removeAttribute('download')}
 else{a.removeAttribute('download');a.href=PLAT=='ordi'?JEU:'#';a.addEventListener('click',e=>{if(PLAT=='ordi')return;e.preventDefault();ouvre(PLAT)})}
});
// « Autres plateformes » sous les gros boutons
document.querySelectorAll('.plateformes').forEach(d=>{d.innerHTML='<span>Aussi sur</span>'+Object.keys(NOM).filter(k=>k!=PLAT).map(k=>`<button type="button" data-p="${k}">${ICO[k]}${NOM[k]}</button>`).join('');
 d.querySelectorAll('button').forEach(b=>b.onclick=()=>ouvre(b.dataset.p))});
// guide intégré à une page (page bande-annonce)
document.querySelectorAll('.guide-inst').forEach(g=>guide(g,PLAT,1));
const INFO={windows:'Windows 10 / 11 · 251 Mo · sans installation',ordi:'Mac et Linux · dans ton navigateur · rien à installer',android:'Android · sans Play Store · marche hors connexion',ios:'iPhone et iPad · sans App Store · marche hors connexion'};
document.querySelectorAll('.infos-dl').forEach(d=>{const v=d.querySelector('.version-jeu');d.textContent=INFO[PLAT]+(v?' · ':'');if(v)d.appendChild(v)});
// arrivée depuis un bouton Télécharger (Windows) : la page bande-annonce lance le téléchargement du zip
if(PLAT=='windows'&&/[?&]dl=1/.test(location.search)&&document.querySelector('.guide-inst')){history.replaceState(null,'',location.pathname+location.hash);setTimeout(()=>location.href=ZIP,600)}
window.AOW_PLAT=PLAT;
})();
