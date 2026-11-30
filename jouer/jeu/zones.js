// ===== ZONES DE LA CARTE : données et logique de progression (aucun dessin ici, voir jeu/carte.js) =====
// x,y = position sur l'image de la carte (assets/carte/carte.webp, 2463×879). via = points de passage du chemin qui ARRIVE à la zone.
const ZONES=[
 {n:'Plaine herbeuse',t:'nature',x:232,y:585,d:'Ton point de départ. De l’herbe, quelques arbres… et les premiers éclaireurs sortis du nuage.',boss:'guer'},
 {n:'Forêt',t:'nature',x:690,y:540,via:[[380,560],[520,535]],d:'Les sous-bois sont denses : l’ennemi s’y cache en nombre.',boss:'guer'},
 {n:'Région rocheuse',t:'nature',x:875,y:445,via:[[800,520]],d:'Rochers et reliefs. Les frondeurs ennemis y ont trouvé de bons postes de tir.',boss:'fron'},
 {n:'Vallée',t:'nature',x:1135,y:556,via:[[980,520]],d:'La rivière et son petit pont : le passage que tout le monde veut tenir.',boss:'guer'},
 {n:'Collines',t:'nature',x:1600,y:430,via:[[1300,560],[1440,500]],d:'Des reliefs marqués aux portes des camps ennemis.',boss:'dino'},
 {n:'Petit camp ennemi',t:'camp',x:1560,y:585,via:[[1690,500]],d:'Leur première installation militaire. Quelques palissades, beaucoup de colère.',boss:'guer'},
 {n:'Camp fortifié',t:'camp',x:1770,y:270,via:[[1700,420],[1640,340]],d:'Plus de palissades, plus de défenseurs. Les salves s’enchaînent vite.',boss:'dino'},
 {n:'Camp militaire',t:'camp',x:300,y:360,via:[[1480,320],[1250,330],[880,315],[580,272],[440,310]],d:'Une vraie garnison, avec chamans et cavaliers.',boss:'dino'},
 {n:'Grand camp ennemi',t:'camp',x:450,y:170,via:[[400,270]],d:'Fortement fortifié. Il annonce le combat final.',boss:'dino'},
 {n:'Grand château',t:'chateau',x:992,y:190,via:[[560,250],[760,285],[930,300],[990,260]],d:'La forteresse ennemie. Ton but ultime.',boss:'dino'}];
// salves d'une zone : de plus en plus nombreuses et dures ; la dernière contient le boss
const vaguesZone=z=>{const N=[5,6,6,7,7,8,8,9,9,10][z],mx=4+Math.floor(z*5/9),liste=[];for(let i=0;i<N;i++)liste.push(SALVES[Math.round(i*mx/(N-1))]);return{liste,k:1+.12*z,boss:ZONES[z].boss}};
// ---- progression, enregistrée dans le profil (emplacement de sauvegarde) ----
let ZC=0; // zone en cours
const prog=()=>{const p=cur>=0&&SL()[cur];return p&&p.prog||{fait:[]}};
const zoneFaite=i=>!!prog().fait[i],zoneDispo=i=>i==0||zoneFaite(i-1);
const valideZone=i=>{const a=SL(),p=a[cur];if(!p)return;p.prog=p.prog||{fait:[]};p.prog.fait[i]=true;p.prog.der=i;jset('aow2_slots',a)}; // appelée seulement après la victoire contre le boss
