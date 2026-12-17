// ===== GUIDES (v1.12) : les conseils de chaque système, avec la même bulle que le didacticiel du début =====
// Chaque guide s'ouvre tout seul UNE fois, la première fois que le système apparaît dans la partie (le temps s'arrête pendant la lecture).
// On les rejoue depuis le menu pause (« ❓ Aides »). Une étape peut entourer un élément de l'écran (c) ou un endroit du monde (w : la caméra s'y place).
const gRect=k=>{const h=S[0].bat[k];if(!h)return null;const w=BIMG_W(k),hh=(BIMG[k]||[0,200])[1];return[h.x-w/2-10,h.x+w/2+10,GY+PIED-hh-18,GY+PIED+12]};
const gFerme=()=>{const F=S[0].bat.ferme;return F?[F.x-FERME.W/2-30,F.x+FERME.W/2+30,GY+PIED-FERME.mur-FERME.toit-20,GY+PIED+12]:null};
const gChamp=k=>{if(!S[0].bat.ferme)return null;const c=cxs(0)[k];return[c-CHW/2-8,c+CHW/2+8,GY-34,GY+16]};
const gEol=()=>{const F=S[0].bat.ferme;if(!F)return null;const x=F.x+FERME.eol.x;return[x-60,x+90,GY+PIED-FERME.eol.tour-90,GY+PIED+12]};
const gMur=()=>S[0].mur&&S[0].mur.lv?[murx0(0)-murLargeur(0)/2-20,murx0(0)+murLargeur(0)/2+20,GY-240,GY+14]:null;
const gNuage=()=>typeof NUAGE!='undefined'?[NUAGE-260,NUAGE+140,GY-330,GY+14]:null;
const gTouche=typeof tuTouche!='undefined'?tuTouche:'Clique sur';

const GUIDES={
 ferme:{n:'🌾 La ferme',quand:()=>bati(0,'ferme'),E:()=>[
  {w:gFerme,t:'La ferme',x:'Les agriculteurs (onglet Villageois) cultivent les champs des DEUX côtés de la ferme. La nuit, ils dorment dans la grange : le chiffre au-dessus indique combien sont dedans. '+gTouche+' la grange pour voir l’intérieur.'},
  {w:()=>gChamp(0),t:'Les champs',x:'Chaque parcelle pousse en 5 étapes puis se récolte. Les cultures changent avec la saison (blé, carottes, patates, choux, citrouilles). En hiver, rien ne pousse : les fermiers restent à l’abri dans la grange.'},
  {w:gEol,t:'L’eau',x:'Une parcelle sèche pousse lentement. Le fermier va remplir son seau à l’abreuvoir de l’éolienne pour l’arroser. Quand il pleut, tout le champ est arrosé d’un coup.'},
  {w:gFerme,t:'Les récoltes',x:'Le blé (le foin) est rangé dans la grange. Les légumes vont au grenier. Sans grenier, ils restent dans la grange et pourrissent : construis vite un grenier.'},
  {w:()=>gChamp(1),o:2,t:'Les corbeaux',x:'Des corbeaux viennent picorer les cultures presque mûres et les font reculer. Un fermier qui passe à côté les chasse. Plante un 🎃 épouvantail de chaque côté (onglet Construire) : ils iront juste se poser sur le toit de la grange.',fin:1}]},
 forge:{n:'⚒️ La forge',quand:()=>bati(0,'forge'),E:()=>[
  {w:()=>gRect('forge'),t:'La forge',x:'Le forgeron (onglet Villageois, avec une forge) fabrique les armes et les outils avec le fer et l’argent de la mine. '+gTouche+' la forge pour entrer et lui passer commande.'},
  {c:()=>$('bar'),o:2,t:'Les améliorations',x:'« ⚒️ Ouvrir la forge » (onglet Construire) donne les améliorations : outils des villageois, armes, armures. Chaque niveau rend tes troupes plus fortes.',fin:1}]},
 armurerie:{n:'🛡️ L’armurerie',quand:()=>bati(0,'armurerie'),E:()=>[
  {w:()=>gRect('armurerie'),t:'L’armurerie',x:'Le forgeron y range les armes qu’il fabrique. '+gTouche+' l’armurerie pour voir le stock de chaque arme.'},
  {w:()=>gRect('armurerie'),t:'S’équiper',x:'Quand l’alerte sonne, tes soldats viennent prendre la meilleure arme disponible ici. Sans arme, ils frappent bien moins fort. Entre deux salves, ils la reposent avant de rentrer à la Tour de garde.',fin:1}]},
 caserne:{n:'⚔️ La Tour de garde',quand:()=>bati(0,'caserne'),E:()=>[
  {w:()=>gRect('caserne'),t:'La Tour de garde',x:'Elle débloque les soldats (onglet Armée). Quand tout est calme, ils y rentrent : les fantassins frappent les mannequins à l’étage, les archers tirent sur les cibles en bas.'},
  {w:()=>gRect('caserne'),t:'Se soigner',x:'Un soldat blessé se soigne à l’intérieur : sa barre de vie remonte. Dès qu’un ennemi approche, tout le monde ressort. '+gTouche+' la tour pour voir l’intérieur.',fin:1}]},
 barricade:{n:'🪵 La barricade',quand:()=>S[0].mur&&S[0].mur.lv>0,E:()=>[
  {w:gMur,t:'Ta ligne de défense',x:'Les ennemis doivent la casser avant d’atteindre la base. Tes archers montent dessus et tirent de plus loin, tes fantassins tiennent devant la porte.'},
  {c:()=>$('bar'),o:2,t:'Renforcer',x:'Améliore-la (onglet Construire) jusqu’au rempart de pierre avec ses tours. Devant, pose des pieux (ils blessent) et des fossés (ils ralentissent). Entre les salves, les bûcherons réparent les brèches.'},
  {c:()=>$('bar'),o:2,t:'Démolir ou déplacer',x:'« 🪓 Démolir » (onglet Construire, touche Suppr) rase un bâtiment, un feu ou la barricade : un chantier pas fini est rendu en entier, un bâtiment fini rend la moitié. Clic droit ou Échap annulent toujours une pose.',fin:1}]},
 salves:{n:'🌫 Les salves',quand:()=>SOLO&&un.some(u=>u.s==1&&u.hp>0),E:()=>[
  {w:gNuage,t:'Ils arrivent !',x:'Les ennemis sortent de la brume, à l’est. La cloche sonne à chaque salve. À la dernière vient le Colosse d’Osric : abats-le pour libérer la zone.'},
  {c:()=>$('bar'),o:1,t:'Donner des ordres',x:'Onglet Armée : 🚩 « Tenir au drapeau » garde tes soldats en position, ⏩ « Avancer » pousse le drapeau vers l’ennemi, ↩ « Repli » les ramène à la base. 🌫 « Salve » appelle la suivante plus tôt si tu te sens prêt.',fin:1}]},
 stockage:{n:'📦 Entrepôts et cabanes',quand:()=>typeof entrepots=='function'&&(entrepots(0).some(h=>h.done)||['bois','or'].some(r=>S[0][r]>=capRes(0,r)-1)),E:()=>[
  {c:()=>$('top'),t:'Le stockage',x:'Le bois, l’or, le fer et l’argent ont une limite (« 120/500 » en haut). La mairie garde un petit stock ; chaque entrepôt en ajoute. Quand c’est plein, tes ouvriers attendent devant avec leur charge.'},
  {c:()=>$('bar'),o:2,t:'Les entrepôts',x:'Pose un 📦 entrepôt près de là où l’on travaille : les ouvriers livrent toujours au dépôt le plus proche, ils marchent moins. ⬆ Agrandis-le en entrepôt moyen pour stocker beaucoup plus. Les petites jauges au-dessus montrent son remplissage.'},
  {c:()=>$('bar'),o:2,t:'Les cabanes',x:'🪓 Un camp de bûcherons près d’une forêt et ⛏ une cabane de mineur près de la mine : chaque nouvelle recrue sort de la cabane de son métier qui a de la place (5 par cabane), travaille autour et y dort la nuit.',fin:1}]},
 meteo:{n:'🌬️ Le vent et la météo',quand:()=>(typeof AIR!='undefined'&&AIR.f>.35)||(typeof pl_!='undefined'&&pl_>.15)||(typeof sn!='undefined'&&sn>.15),E:()=>[
  {t:'Le vent de la brume',x:'Le vent vient toujours de la brume ennemie et souffle vers ta base. Pendant une rafale, les flèches ennemies volent plus vite et frappent plus fort, et les tiennes sont freinées : elles ratent plus souvent.'},
  {c:()=>$('hr'),t:'Les saisons',x:'Printemps : quelques coups de vent puis le calme. Été : sec, presque sans vent. Automne : ciel couvert, pas de vent, des averses. Hiver : neige et vent presque tout le temps, rien ne pousse. L’hiver est la saison la plus dangereuse : prépare-toi avant.'},
  {t:'La pluie',x:'Une averse arrose tous les champs d’un coup. Après la pluie, l’eau goutte encore un moment du toit de la grange.'},
  {t:'Les orages',x:'L’automne est la saison des pluies : de temps en temps, une averse tourne à l’orage, petit, moyen ou gros. Plus il est fort, plus le ciel s’assombrit et plus les éclairs tombent près de ta base. Au printemps, une forte averse peut parfois gronder au loin. L’été, des orages de chaleur éclairent les montagnes sans une goutte de pluie. Plus le tonnerre arrive tard après l’éclair, plus l’orage est loin.',fin:1}]}};
const GORD=['salves','stockage','ferme','caserne','armurerie','forge','barricade','meteo'];
const gVu=k=>jget('aow_guide_'+k,0);
function guide(k){const G=GUIDES[k];if(!G||typeof tuto!='function')return;if(typeof finDem=='function'&&DEM.on)finDem();if(typeof annulePose=='function')annulePose();tuto(G.E(),'aow_guide_'+k)}
// ouverture automatique : une seule à la fois, jamais par-dessus une vue intérieure ou une pose en cours
const gLibre=()=>mode=='play'&&!fin&&!window.TUTO&&!(typeof TU!='undefined'&&TU)&&!document.getElementById('aideF')&&
 !(typeof GI!='undefined'&&GI.on)&&!(typeof CI!='undefined'&&CI.on)&&!(typeof FI!='undefined'&&FI.on)&&!(typeof AI!='undefined'&&AI.on)&&!(typeof INT!='undefined'&&INT.on)&&
 !(typeof PL!='undefined'&&PL.on)&&!(typeof PB!='undefined'&&PB.on)&&!(typeof DEM!='undefined'&&DEM.on)&&jget('aow_tuto',0);
setInterval(()=>{if(!gLibre())return;for(const k of GORD){if(gVu(k))continue;let ok=0;try{ok=GUIDES[k].quand()}catch(e){}if(ok){guide(k);return}}},1200);
// menu pause : « ❓ Aides » liste tous les guides pour les relire
SC.aides=()=>'<h2>Aides</h2><p class="m">Relis les conseils d’un système</p>'+GORD.map(k=>btn(GUIDES[k].n,`play();setTimeout(()=>guide('${k}'),200)`)).join('')+btn('◀ Retour',"go('pause')");
{const p=SC.pause;SC.pause=()=>p().replace(/(<button[^>]*>📖 Didacticiel<\/button>)/,`$1${btn('❓ Aides',"go('aides')")}`)}
