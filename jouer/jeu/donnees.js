// ===== DONNÉES DU JEU : modifie ici pour équilibrer ou ajouter des unités =====
const MOB=matchMedia('(pointer:coarse)').matches;if(MOB)document.documentElement.classList.add('mob');const L=(a,b)=>MOB?b:a;
const EDIT={nom:'HAINERVEX',alias:'NRVX',slogan:'Jeu. Fun. Partage.',plateformes:'TikTok et Twitch',version:'1.12'};
const W=14192,H=540,GY=340,YT=478; // largeur du monde, hauteur de vue, ligne du sol, plancher de la mine
// PLANS DU PLATEAU (du fond vers l'avant) : 1 bâtiments et arbres plantés au fond, 2 herbe du milieu qui cache leur pied,
// 3 chemin où marchent les PNJ (leurs pieds sur GY), 4 terre et mine. PIED = où est posé le bas de l'image, en px par rapport à GY (négatif = plus loin).
const PIED_K={grenier:-4,caserne:-2}; // pied propre à un bâtiment (px sous la ligne du sol, valeur négative = plus haut) quand le défaut PIED ne le pose pas bien
const PIED=-24,PIED_RANG=-30,PIED_BASE=-18,PIED_MARE=44; // bâtiments, maisons du 2e rang, base, mare (au fond comme les bâtiments : sa ligne d'eau est cachée par l'herbe, les PNJ passent devant)
const NOMS=['Mairie','Bâtisse','Bâtisse à tour','Bâtisse à deux tours','Grande forteresse'],COUT_UP=[70,170,300,560],COUT_UP_OR=[10,50,120,240]; // 5 étapes de base (v1.12) : bois + or pour passer à l'étape suivante
const KB=1.15,BASE_IMG=[{"f":"assets/base/etape1.webp","w":240,"h":217},{"f":"assets/base/etape2.webp","w":270,"h":235},{"f":"assets/base/etape3.webp","w":310,"h":270},{"f":"assets/base/etape4.webp","w":339,"h":270},{"f":"assets/base/etape5.webp","w":340,"h":322}]; // images des 5 étapes (w,h = taille d'origine), KB = échelle à l'écran
// ===== TOURS DE GARDE (tir à l'arc) : tout se règle ici =====
// pos : pour chaque étape de la base (l'index = niveau b.t, de 0 à 5), l'emplacement de CHAQUE archer = [x, y, portée] en pixels de l'IMAGE de la base (x depuis le bord gauche, y depuis le haut ; portée en px, facultative = TOUR.portee). La tour de GAUCHE est au fond de la base, à ~330 px du front : elle a une portée plus grande (540) pour atteindre les ennemis qui attaquent.
//   Étape 1 : pas de tour. Étapes 2 et 3 : une seule tour (à droite). Étapes 4, 5 et 6 : les deux tours dessinées sur l'image tirent. Pour qu'une seule tour tire à une étape, ne garde qu'un couple [x,y] ; pour une 3e, ajoute-en un.
// deg : dégâts d'UNE flèche selon l'étape de la base (monte à chaque amélioration de la base), ensuite multipliés par l'amélioration « Flèches » (×1 / ×1,5 / ×2,1)
// charge : secondes entre le début du bruit de l'arc (corde qui se tend) et le lâcher de la flèche. Le claquement de la corde tombe à 0,69 s dans assets/son/tir-tour.mp3 : change ce chiffre si tu remplaces le son.
// cad : durée totale d'un tir (charge comprise) selon l'amélioration « Flèches » (0, 1, 2) ; portee : distance max de la cible (px)
const TOUR={pos:[null,null,[[226,18]],[[64,19,540],[262,19]],[[62,64,540],[165,15,450],[287,64]]], // emplacements des tours (étapes 3, 4, 5) : on y pose des archers ou un canon (clic sur la base)
 deg:[0,0,30,40,55],charge:.69,cad:[1.3,1.3,1],portee:360}; // portee : portée par défaut (px)
// ===== MAISONS (v1.00) : 1 = petite maison (torchis, un étage), 2 = grande maison (à étage). places = PNJ qui peuvent y dormir = places de population qu'elle donne =====
const MAISON={1:{n:'Petite maison',bois:40,or:0,places:3},2:{n:'Grande maison',bois:75,or:20,places:5}};
const COUT_MAISON=MAISON[1].bois,MAISONS_MAX=8,POP_BASE=6; // COUT_MAISON : prix de la moins chère (bouton) ; limite de population : base + places des maisons finies
// le royaume, de l'arrière vers l'avant (côté joueur ; l'ennemi est en miroir). Les emplacements de la forge, de l'écurie, de la hutte, de la tour de garde, de la ferme et des maisons ne sont plus imposés
// (tu les poses où tu veux) : ils ne servent que de position par défaut (ennemi du mode 1 contre 1, triche « Tous les bâtiments »).
// Fixes : la mine, les deux forêts (arbres, arbres2), la base et la barricade devant elle.
// v1.12 : la base est au milieu, dans la clairière entre les deux forêts ; entre la base et la barricade on construit ce qu'on veut (maisons, tour de garde...).
// front = ancienne place de la base : le nuage ennemi reste à la même distance. mur = distance par défaut de la barricade devant la base.
const POSITIONS={forge:288,ecurie:581,hutte:862,caserne:1204,ferme:1580,champ:1900,maisons:[2130,2370,2610,2850,3090,3330],mine:3594,armurerie:5420,grenier:3440,mare:5600,arbres:[3799,3904,4009,4114,4219,4324],arbres2:[4900,5015,5130,5245],arbres0:[900,1010,1120,1230,1500,1610,1720,1830,2150,2260,2370,2480,2800,2910,3020,3130,3240], // arbres0 : la grande forêt de gauche (v1.12), présente dès le début
base:4620,front:5576,mur:1246};
// bâtiments : coût, t = nombre de coups de marteau pour le construire, étape de base requise (req), ce qu'ils débloquent
const BAT={ferme:{n:'Ferme',e:'🌾',bois:50,or:0,t:9,req:0,d:'Débloque les agriculteurs et la nourriture.'},caserne:{n:'Tour de garde',e:'⚔️',bois:70,or:0,t:10,req:0,d:'Débloque les Mennadir et les Hadlathen.'},
 hutte:{n:'Hutte du chaman',e:'🔮',bois:90,or:40,t:10,req:1,d:'Débloque les Musnion.'},ecurie:{n:'Écurie',e:'🦖',bois:130,or:70,t:12,req:2,d:'Débloque le cavalier : les Rochamnay.'},
 forge:{n:'Forge',e:'⚒️',bois:110,or:60,t:11,req:1,d:'Ouvre la forge : améliore outils, armes, armures et flèches.'},
 armurerie:{n:'Armurerie',e:'🛡️',bois:80,or:30,t:10,req:0,d:'Stock des armes : le forgeron y range ce qu’il forge. À l’alarme, les soldats viennent s’y équiper.'},
 grenier:{n:'Grenier',e:'🧺',bois:60,or:0,t:9,req:0,d:'Stocke la nourriture : réserve max 150 → 600.'},
 mare:{n:'Mare',e:'🎣',bois:40,or:0,t:7,req:0,d:'Un point d’eau poissonneux : débloque le pêcheur.'}};
// BARRICADE (v1.12, nouveau système) : 3 niveaux. arch = places d'archers sur le rempart ; tour = places de gardes dans la tour au pied de la porte ; second = PV de la barricade de second plan
const MUR=[null,{n:'Palissade en bois',bois:70,or:0,hp:700,t:9,arch:2},{n:'Palissade renforcée',bois:160,or:80,hp:1600,t:12,arch:3},{n:'Rempart de pierre',bois:240,or:260,hp:3000,t:16,arch:4,tour:2}]; // plus de barricade de second plan (chevaux de frise) : supprimée à la demande
// min / max : où on peut poser la ligne (px devant la base) ; recul : la barricade de second plan est posée derrière le rempart ;
// portee : bonus de portée des archers en hauteur ; protege : part des dégâts reçus par un archer sur le rempart ; breche : PV (part du max) à réparer pour refermer une brèche
const BARR={min:200,max:1850,recul:340,devant:70,portee:60,protege:.5,breche:.3,
 obst:{pieux:{n:'Pieux',e:'🔺',bois:30,or:0,max:3,dg:14,usure:10,larg:44,d:'Blessent chaque ennemi qui les traverse.'},
       fosse:{n:'Fossé',e:'🕳️',bois:20,or:25,max:2,lent:.45,lentDino:.2,larg:80,d:'Ralentit les ennemis, presque bloquant pour les cavaliers.'}},
 zoneObst:350}; // obstacles : entre le rempart et zoneObst px devant lui
const JOUR=150,NUIT=85,VUE=380; // durée du jour et de la nuit (secondes), distance de vue des unités (brouillard de guerre)
const TY={ // c=or, nr=nourriture, hp, v=vitesse, dg=dégâts, cad=coups/s, rg=portée, pop=places de population, bat=bâtiment requis
 vill:{c:25,nr:0,hp:40,v:95,pop:1},
 guer:{n:'Mennadir',r:'Combattant',c:30,nr:15,hp:100,v:58,dg:10,cad:1.2,rg:34,pop:1,img:'assets/pnj/bucheron-idle.webp',h:80,bat:'caserne'},
 fron:{n:'Hadlathen',r:'Frondeur',c:40,nr:20,hp:55,v:50,dg:12,cad:1.6,rg:130,pop:1,img:'assets/pnj/bucheron-idle.webp',h:78,bat:'caserne'},
 dino:{n:'Rochamnay',r:'Cavalier de dino',c:120,nr:80,hp:360,v:34,dg:38,cad:.5,rg:36,pop:3,img:'assets/rex.png',h:104,bat:'ecurie'},
 sham:{n:'Musnion',r:'Chaman soigneur',c:60,nr:30,hp:45,v:45,dg:12,cad:.5,rg:0,pop:2,img:'assets/gorun.png',h:88,bat:'hutte'}}; // sham : dg = soin
const EMO={guer:'🪓',fron:'🏹',dino:'🦖',sham:'🧙'};
const HDIST=1e6; // la nuit (ou quand il est épuisé) : un villageois à moins de HDIST px d'une maison qui a une place libre (MAISON[v].places) y entre dormir ; maison pleine : il va au feu de camp le plus proche, sinon il dort par terre
// ===== FATIGUE : la barre de sommeil au-dessus de chaque personnage va de 1 (reposé) à 0 (épuisé) =====
// Chaque valeur = nombre de secondes pour VIDER (ou REMPLIR) une barre pleine. Plus le chiffre est petit, plus ça va vite.
const FAT={
 travail:{or:75,bois:105,nour:125}, // il travaille (mineur qui creuse, bûcheron qui coupe ou construit, agriculteur qui récolte) : le mineur s'épuise le plus vite
 soldat:100,  // soldat au combat
 marche:230,  // il se déplace (va au travail, porte sa charge) : se fatigue 2 fois moins vite qu'en travaillant
 repos:700,   // debout sans rien faire : se fatigue très peu
 maison:20,   // il dort dans une maison : récupère TRÈS vite
 sol:110,     // il dort dehors, par terre : récupère lentement
 lent:.4,     // sous 40 % de barre : il bouge, travaille et frappe moins vite (jusqu'à 55 % de sa vitesse)
 pause:.12,   // sous 12 % de barre (de jour) : il lâche son travail et va se reposer
 reprise:.85, // dormi dans une maison : il reprend le travail à 85 %
 repriseSol:.6 // dormi par terre : il reprend le travail à 60 %
};
// ===== TAILLE DES VILLAGEOIS : hauteur (px du monde) d'un villageois debout au repos : bûcheron, mineur, fermier. Un arbre fait ~190-300 px, une porte de maison ~80 px. =====
const VH=50;
// ===== BÛCHERON : sprites image par image (assets/bucheron/), UNE SEULE échelle pour les 17 images =====
const BU={k:VH/227, // échelle unique : pixels d'écran par pixel d'image (l'image idle fait 227 px de haut : debout il fait VH px)
 stand:26, // distance entre ses pieds et le centre du tronc quand il frappe (le fer de la hache touche le tronc) ; 2 bûcherons maximum par arbre, un de chaque côté
 pas:10, pasCourse:20, // px parcourus par image de marche / de course (les pieds ne glissent pas)
 vCourse:165, // vitesse (px/s) à partir de laquelle il court
 chute:.4, releve:.3, fondu:.28}; // fondu : durée (s) du fondu enchaîné entre deux poses // durée (s) de chaque transition debout -> accroupi -> assis / allongé, et du retour
// ===== FEU DE CAMP : se pose n'importe où (même devant la base). Il s'allume le soir. =====
// Les soldats sans ennemi en vue s'y rassemblent et y récupèrent leur vie ; un villageois sans maison libre vient s'y reposer.
const FEU={bois:25,max:4,rayon:150,soin:.025,repos:45}; // coût en bois, nombre maximum, rayon d'effet (px), vie rendue par seconde (part de la vie max), secondes pour remplir la barre de sommeil près du feu
// ===== OR DE LA MINE : le minerai remonté s'entasse dans une caisse à l'entrée ; quand elle contient CAISSE minerais, un mineur sort et la tire en charrette jusqu'à la base =====
const CAISSE=60,TIRE=.6,TIRE_R=.85,CARX=125,CARDC=70; // TIRE : vitesse du mineur qui tire le chariot plein (1 = marche normale) ; TIRE_R : vitesse au retour, chariot vide ; CARX : place du chariot garé devant la grotte (px depuis l'entrée) ; CARDC : distance entre le mineur et le centre de la caisse quand il tire
// ===== ARRIVÉE D'UNE SALVE =====
const VAGUE_CAM={zoom:1.15,tient:2.4,pan:1.2}; // la caméra file vers le nuage : zoom d'arrivée, durée du plan sur les ennemis (s), durée maximale du déplacement (s)
const VAGUE_SON={cloche:8,hurle:1,portee:600}; // la musique de combat démarre 8 s après la cloche ; hurlement (1 = actif) ; portee : plus elle est grande, plus on entend le hurlement de loin (px)
// ===== FORGE : améliorations par personnage. c[niveau] = coût pour passer au niveau suivant (or, bois, fer, argent) =====
// Le fer et l'argent viennent de la mine : il faut améliorer la pioche pour creuser plus profond (ZONE = profondeur max de la galerie par niveau de pioche).
const ZONE=[250,550,900],MIN_ICO={or:'💰',bois:'🪵',nour:'🌾',fer:'🔩',argent:'🥈'};
const UPG={
 bucheron:{n:'Bûcheron',img:'assets/bucheron/idle.webp',l:[
  {k:'bvit',n:'Bottes de cuir',d:'+20 % de vitesse de marche par niveau.',max:3,c:[{or:40,bois:30},{or:80,bois:60},{or:120,bois:80,fer:15}]},
  {k:'bhache',n:'Hache affûtée',d:'+4 bois par voyage et coupe 15 % plus vite, par niveau.',max:3,c:[{or:50,bois:40},{or:100,fer:15},{or:150,fer:25,argent:5}]}]},
 mineur:{n:'Mineur',img:'assets/mineur/idle.webp',l:[
  {k:'pioche',n:'Pioche',niv:['Pioche de pierre','Pioche de fer','Pioche d’acier'],d:'Creuse plus profond. Niveau 1 : la galerie atteint les filons de fer. Niveau 2 : les filons d’argent.',max:2,c:[{or:120,bois:80},{or:220,bois:120,fer:40}]},
  {k:'lampe',n:'Lanterne',d:'+20 % de vitesse de minage par niveau.',max:3,c:[{or:60,bois:30},{or:110,fer:15},{or:160,fer:25}]}]},
 fermier:{n:'Agriculteur',img:'assets/fermier2/f_idle.webp',l:[
  {k:'houe',n:'Houe',niv:['Houe en bois','Houe en fer','Houe d’argent'],d:'Plus d’engrais : +2 nourriture par récolte, par niveau.',max:3,c:[{or:50,bois:40},{or:90,fer:15},{or:140,fer:25,argent:5}]}]},
 guer:{n:'Mennadir',img:'assets/pnj/bucheron-idle.webp',l:[
  {k:'arme_guer',n:'Arme',niv:['Maillet','Épée','Hache à deux mains'],d:'Dégâts ×1 → ×1,4 → ×1,9.',max:2,c:[{or:80,fer:30},{or:160,fer:50,argent:15}]},
  {k:'arm_guer',n:'Armure',niv:['Peaux','Cuir clouté','Cotte de fer'],d:'+25 % de points de vie par niveau.',max:2,c:[{or:70,fer:25},{or:140,fer:45,argent:10}]}]},
 fron:{n:'Hadlathen',img:'assets/pnj/bucheron-idle.webp',l:[
  {k:'arme_fron',n:'Arme',niv:['Lance-pierre','Lance','Arc'],d:'Dégâts ×1 → ×1,35 → ×1,75. L’arc tire 60 px plus loin.',max:2,c:[{or:90,bois:40,fer:20},{or:170,fer:40,argent:15}]}]},
 sham:{n:'Musnion',img:'assets/gorun.png',l:[
  {k:'totem',n:'Bâton sacré',d:'+30 % de soin par niveau.',max:2,c:[{or:80,argent:10},{or:160,argent:25}]}]},
 dino:{n:'Rochamnay',img:'assets/rex.png',l:[
  {k:'harnais',n:'Harnais de fer',d:'+30 % de points de vie et +15 % de dégâts par niveau.',max:2,c:[{or:150,fer:50},{or:260,fer:80,argent:25}]}]},
 tour:{n:'Tour',ico:'🏹',l:[
  {k:'fleches',n:'Flèches',niv:['Pointes en bois','Pointes de fer','Pointes d’argent'],d:'Dégâts ×1 → ×1,5 → ×2,1. Au niveau 2, la tour tire plus vite.',max:2,c:[{or:80,bois:40,fer:25},{or:160,fer:40,argent:20}]}]},
 // fin de partie (v1.12) : grosses dépenses en or, bois et nourriture, prix qui doublent à chaque niveau
 caserne:{n:'Entraînement',ico:'⚔️',l:[
  {k:'entrain',n:'Entraînement de l’armée',d:'+8 % de dégâts et de points de vie pour tous tes soldats, par niveau.',max:5,c:[{or:150,nour:50},{or:300,nour:100},{or:600,nour:200},{or:1000,nour:350},{or:1600,nour:550}]}]},
 base:{n:'Fortifications',ico:'🏰',l:[
  {k:'rempart',n:'Fortifications',d:'+20 % de points de vie pour la base et la barricade, par niveau.',max:4,c:[{or:120,bois:150},{or:250,bois:300},{or:450,bois:600},{or:700,bois:1000}]}]}};
const UPK={};for(const c in UPG)for(const u of UPG[c].l)UPK[u.k]=u; // accès direct par clé
// ===== MODE DE JEU =====
// 'salves' : mode solo. Pas de base ennemie : les ennemis sortent d'un nuage, par salves, à intervalles réguliers. Tenir toutes les salves = victoire.
// 'versus' : l'ancien mode contre une base ennemie qui développe son économie (gardé pour le futur 1 contre 1 en réseau).
const MODE_JEU='salves',SOLO=MODE_JEU=='salves';
const CHAMP=3000; // distance entre l'avant de ta base et le nuage
// ARBRES DE DÉCOR : répartis sur toute la carte (hors mine, forêts et base). Ils ne se coupent pas. Quand tu poses une maison, un bâtiment, un champ, un feu ou un rempart dessus, l'arbre tombe.
// pas : une case de `pas` px porte un arbre avec la chance `chance` (plus pas est petit, plus c'est dense) ; echelle : taille au hasard entre ces deux valeurs (1 = taille des arbres de forêt) ; marge : distance de chute au-delà du bâtiment (px)
const ARB_DECOR={pas:190,chance:.74,echelle:[.86,1.14],marge:26};
// salves du niveau 1 : [type, nombre]. guer = Mennadir, fron = Hadlathen, sham = Musnion, dino = Rochamnay (cavalier)
const SALVES=[[['guer',3]],[['guer',5]],[['guer',3],['fron',1]],[['guer',5],['fron',2]],[['guer',6],['fron',2],['sham',1]],[['guer',6],['fron',3],['dino',1]],[['guer',8],['fron',3],['sham',2]],[['guer',8],['fron',4],['dino',2]],[['guer',10],['fron',4],['sham',2],['dino',2]],[['guer',12],['fron',5],['sham',3],['dino',4]]];
// RÉPARATION AUTO de la base (v1.12) : entre les vagues, un bûcheron libre répare. Chaque coup de marteau rend pv PV contre bois bois ; jamais sous la réserve de bois.
// BOULE DE FEU : retirée du jeu, seulement dans le panneau de triche (/admin) : recharge en s, dégâts de chaque météore (+ par étape de base), part des dégâts subie par le boss
// DÉPART d'une partie (v1.12) : ressources et villageois de départ (début moins lent : 2 mineurs, assez de bois pour la Tour de garde)
// nourriture rapportée par récolte (avant saison, culture et houe). v1.12 : 4 -> 10, la nourriture bloquait le recrutement
const RECOLTE_BASE=10;
const DEPART={or:150,bois:120,nour:60,vill:['bois','bois','or','or']}; // v1.12 rééquilibré : assez pour la Tour de garde + 3 ou 4 soldats avant la 1re salve
const SORT={recharge:120,dg:45,parAge:.15,boss:.3};
const REPAR={pv:20,bois:2,reserve:20,zone:1200}; // zone : un ennemi à moins de zone px de la base = alerte, la réparation s'arrête
// RENFORTS AUTO (v1.12) : un soldat du joueur meurt -> sa place est remplacée une fois l'alerte passée, si l'or reste au-dessus de la réserve
const RENF={reserveOr:40,file:[],tc:0};
// ORDRES DE GARNISON (v1.12, mode salves) : tenir au drapeau, avancer le drapeau, repli à la base. pas = de combien avance le drapeau ; portee = distance du drapeau où ils vont chercher l'ennemi
const GARN={o:'tenir',x:null,pas:300,portee:300};
const T_PREMIERE=300,T_ENTRE={facile:300,normal:240,difficile:180},GROUPE=3,ECART=4,PRIME=.35; // 1re salve après T_PREMIERE/difficulté s ; puis T_ENTRE = temps de préparation (en secondes) entre la FIN d'une salve (dernier ennemi mort) et la suivante, selon la difficulté : 5 min, 4 min, 3 min ; les ennemis sortent par groupes de GROUPE toutes les ECART s ; PRIME = part du coût d'un ennemi rendue en or quand il meurt

// ---- saisons : SAIS_JOURS jours de jeu par saison (à régler). Ordre : printemps, été, automne, hiver ----
// rend = [min,max] du multiplicateur de rendement ; pousse = multiplicateur du temps de pousse ; recolte = multiplicateur de la durée de la récolte ; neige/pluie : intensité et probabilité des fenêtres de pluie ; filtre : teinte des arbres (CSS)
// jour = secondes de lumière sur un cycle de JOUR+NUIT secondes (235) : les nuits s'allongent l'hiver (lore d'Ondrhal : l'hiver du Roi sans âge)
// veg = teinte de la végétation basse (buissons, fleurs, mousse, herbe) : [teinte cible en degrés ou -1 pour garder, multiplicateur de saturation, ajout de luminosité]
const SAIS_JOURS=3,SAIS=[
 {n:'Printemps',e:'🌸',cultures:['ble','carotte'],jour:150,veg:[-1,.78,0],rend:[.5,1.7],pousse:1,recolte:1,pluie:.35,neige:0,filtre:'saturate(1.2) brightness(1.04)'},
 {n:'Été',e:'☀️',cultures:['patate','ble'],jour:160,veg:[46,.62,.07],rend:[.6,.6],pousse:2.2,recolte:2.5,pluie:0,neige:0,sansFeuilles:1,chaleur:1,filtre:''},
 {n:'Automne',e:'🍂',cultures:['chou','citrouille'],jour:140,veg:[24,.9,.02],rend:[.9,1.15],pousse:1,recolte:1,pluie:.3,neige:0,filtre:'sepia(.85) saturate(2.1) hue-rotate(-28deg) brightness(1.02)'},
 {n:'Hiver',e:'❄️',cultures:[],jour:95,veg:[-1,.22,.1],rend:[0,0],pousse:0,recolte:1,pluie:0,neige:1,gel:1,filtre:'saturate(.22) brightness(1.16) hue-rotate(185deg)'}];
// cultures du champ : 5 étapes de pousse (assets/champ/<img>_1..5.webp). pousse = secondes pour mûrir ; val = valeur nourricière de la récolte. La culture plantée dépend de la saison (SAIS.cultures).
const NPARC=8,PSIDE=4,PARCW=31, // 8 parcelles : 4 de CHAQUE côté, les fermiers cultivent toute la zone de la ferme
 CULT={ble:{n:'Blé',img:'ble',pousse:70,val:1},patate:{n:'Pomme de terre',img:'patate',pousse:90,val:1.2},carotte:{n:'Carotte',img:'carotte',pousse:80,val:.9},chou:{n:'Salade (chou)',img:'chou',pousse:100,val:1},citrouille:{n:'Courge',img:'citrouille',pousse:120,val:1.4}};
