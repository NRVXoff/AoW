// ===== ZONES DE LA CARTE : données et logique de progression (aucun dessin ici, voir jeu/carte.js) =====
// x,y = centre de l'îlot sur le fond de carte (assets/carte/fond.webp, 2463×879). w = largeur de l'îlot (même unité). img = assets/carte/iles/<n°>.webp
// Les îlots sortent de la brume au fur et à mesure : verrouillé = sous la brume, prochain = révélé, conquis = bannière de la tribu.
const ZONES=[
 {n:'Val-de-Brume',t:'nature',x:205,y:640,w:300,d:'Ton village, au bord de la grande brume. Les premiers éclaireurs ennemis en sortent déjà.',boss:'guer',skin:'col',troupes:{guer:'leg',fron:'arch'},sans:['sham','dino']},
 {n:'Gué des Saules',t:'nature',x:440,y:345,w:250,d:'Le seul passage à gué de la rivière. Qui tient les saules tient la route du nord.',boss:'guer',skin:'azg'}, // skin : le boss a son propre dessin (jeu/decor.js, BOSS_SKIN)
 {n:'Mine du Mont-Creux',t:'nature',x:665,y:610,w:265,d:'Les galeries sont pleines de frondeurs embusqués. Le fer de la mine forgera tes armes.',boss:'fron'},
 {n:'Stèle des Telemghir',t:'nature',x:900,y:300,w:195,d:'Une pierre gravée dans une langue oubliée. Les braises à son pied ne s’éteignent jamais.',boss:'guer'},
 {n:'Pont des Crocs',t:'nature',x:1125,y:625,w:255,d:'Les orcs ont planté leurs tours sur le vieux pont de pierre. Il faut passer coûte que coûte.',boss:'dino'},
 {n:'Plaines de Mirodir',t:'nature',x:1350,y:360,w:258,d:'Du blé à perte de vue et une ferme qui résiste encore. L’ennemi veut brûler les récoltes.',boss:'guer'},
 {n:'Cercle des Crocs',t:'camp',x:1585,y:650,w:260,d:'Le village des orcs : huttes de rondins, crânes et pieux. Toute la tribu t’attend.',boss:'dino'},
 {n:'Forêt des Murmures',t:'nature',x:1810,y:320,w:245,d:'Les arbres morts chuchotent et la brume devient violette. Ne t’y perds pas.',boss:'dino'},
 {n:'Clairière des Figés',t:'camp',x:2035,y:615,w:252,d:'L’armée d’Osric campe parmi des guerriers changés en pierre, figés en plein combat.',boss:'dino'},
 {n:'Fort d’Osric',t:'chateau',x:2270,y:335,w:280,d:'La forteresse noire d’Osric, au cœur de la brume violette. Ton but ultime.',boss:'dino'}];
// salves d'une zone : de plus en plus nombreuses et dures ; la dernière contient le boss
const vaguesZone=z=>{const N=[5,6,6,7,7,8,8,9,9,10][z],mx=4+Math.floor(z*5/9),liste=[];const sans=ZONES[z].sans||[];for(let i=0;i<N;i++)liste.push(SALVES[Math.round(i*mx/(N-1))].filter(([ty])=>!sans.includes(ty)));return{liste,k:1+.12*z,boss:ZONES[z].boss}};
// ---- progression, enregistrée dans le profil (emplacement de sauvegarde) ----
let ZC=0; // zone en cours
const prog=()=>{const p=cur>=0&&SL()[cur];return p&&p.prog||{fait:[]}};
const zoneFaite=i=>!!prog().fait[i],zoneDispo=i=>i==0||zoneFaite(i-1);
const valideZone=i=>{const a=SL(),p=a[cur];if(!p)return;p.prog=p.prog||{fait:[]};p.prog.fait[i]=true;p.prog.der=i;jset('aow2_slots',a)}; // appelée seulement après la victoire contre le boss
