// ===== VUE INTÉRIEURE DES MAISONS (v1.01) — assets de Rayan (intérieur + 12 accessoires + PNJ mineur / bûcheron) =====
// Tout est en PIXELS DE L'IMAGE D'INTÉRIEUR (assets/maison/petite-interieur.webp, 1774 x 887) : pour déplacer un élément, change ses nombres ici.
// Chargement à l'ouverture, déchargement à la fermeture (les images sont retirées du cache : la mémoire est libérée).
// Pendant la vue : le plateau n'est plus dessiné ; ici ~25 dessins par image (décor, feu, marmite, PNJ, ombre).

const INTD='assets/maison/',IW=1774,IH=887,SOLI=712; // SOLI : plancher où marchent les PNJ (mesuré ; les 82,5 % de Gemini tombaient dans les planches, à 732)
const INT_IMG={1:'petite-interieur',2:'petite-interieur'}; // la grande maison n'a pas encore son intérieur : elle montre celui de la petite (provisoire)
const INT_FICH=['petite-interieur','maison_marmite','maison_feu_1','maison_feu_2','maison_feu_3','douche_seau','salon_bougie_1','salon_bougie_2','menage_seau_chiffon','menage_balai','pnj-mineur','pnj-bucheron','pnj-fermier'];
// ---- ancrages mesurés sur l'image d'intérieur ----
const ANC={porte:145, // les PNJ entrent et sortent par la porte (cuisine)
 atre:{x:290,y:708,l:100}, // pied du feu dans l'âtre, largeur des bûches
 crochet:{x:290,y:586,l:62}, // crochet de la marmite, largeur de la marmite
 bougie:{x:713,y:549}, // base de la flamme de la bougie du salon
 vitre:[655,390,95,85],fenetre:{x:702,y:433}, // vitre (x, y, largeur, hauteur) et centre de la fenêtre
 // douche : le seau du décor a été retiré (mur rebouché) ; c'est ta planche douche_seau.webp (12 images) qui est dessinée, REMONTÉE de 40 px (juste sous l'anneau)
 seau:{cx:1517,cy:433,l:92}, // centre du seau, largeur dessinée (corde comprise)
 douche:{x:1468,k:.85,pied:702}, // le PNJ est DANS le baquet (pieds au fond, y=702), là où retombe l'eau du seau ; taille 85 %
 baquet:{x0:1404,x1:1622,haut:627,bas:722}, // avant du baquet redessiné par-dessus le PNJ : on ne voit que son buste et sa tête
 lits:[{x0:935,x1:1125,y:622},{x0:1160,x1:1340,y:620},{x0:935,x1:1125,y:473}] // paillasses : lit superposé bas, lit simple, lit superposé haut
};
// places où un PNJ s'installe : [x, regard (-1 gauche / 1 droite)]
const PLACES={cuisine:[[372,-1]],table:[[432,-1]],salon:[[575,1],[840,-1]],douche:[[1468,1]],menage:[[690,-1],[470,1],[1250,1]]};
// seau de la douche (planche 4 x 3) : [x, y, largeur, hauteur, centre du seau x, y] — 0 vide, 1 un tiers, 2 deux tiers, 3 plein, 4-5 il se vide (gros débit), 6 filet, 7 dernières gouttes, 8 couché vide (9-11 : posé au sol, non utilisés)
const SEAU=[[79,47,280,230,138,108],[453,48,275,228,136,108],[823,47,278,229,137,112],[1194,46,281,230,138,116],[29,305,330,378,212,123],[405,306,323,383,209,121],[821,306,271,356,154,120],[1226,306,246,343,123,124],[85,707,249,237,123,115],[472,705,235,232,116,110],[812,705,294,248,148,105],[1184,705,300,249,151,103]],SEAU_EAU={4:[-152,208],5:[-150,215],6:[-119,178],7:[-28,191]}; // où retombe l'eau (par rapport au centre du seau, en px de la planche)
// accessoires (mesurés sur la planche découpée) : feux [centre des bûches, largeur, bas], bougies [x flamme, haut, bas], marmite, bois du baquet rempli
const OVM={feu:[[115,229,237],[118,228,281],[120,234,282]],bougie:[[119,69,143],[89,72,148]],marmite:{h:98,l:188},baquet:[5,275,274]};
// PNJ : planche 3 x 4 de 12 poses, chaque personnage détecté EN ENTIER (sur la 4e rangée la tête dépasse dans la rangée du dessus) ; [x, y, largeur, hauteur, x de la tête, x des pieds] et sens naturel (G/D)
const PNJS={mineur:{F:[[58,29,235,361,144.0,88.5],[388,29,234,362,139.5,87.5],[716,45,240,347,158.5,83.5],[62,431,205,331,141.5,96.5],[409,418,210,345,86.5,138.0],[741,415,219,348,90.0,151.5],[11,807,333,170,73.0,165.5],[356,858,323,118,82.4,188.9],[691,871,310,106,112.0,143.1],[75,1026,168,473,78.0,83.0],[410,1030,176,469,74.0,80.5],[684,1031,294,468,142.5,139.5]],S:'DDDDDDGGGDDD'}, // v1.12 : nouveau mineur chevelu (planche ChatGPT)

 bucheron:{F:[[74,40,215,351,101.5,75.9],[364,39,237,352,135.5,113.4],[725,45,240,346,143.5,81.3],[72,454,218,327,135.5,55.5],[408,434,215,349,77.5,153.0],[738,442,214,341,91.0,153.0],[17,838,327,155,75.5,167.0],[357,874,329,117,44.5,196.5],[709,881,302,108,95.0,152.0],[75,1043,159,472,69.5,77.0],[413,1048,184,466,86.5,83.5],[694,1043,305,472,145.0,163.0]],S:'DDDDDDGGGDDD'},
 fermier:{F:[[56,33,266,404,185.0,103.7],[439,34,268,402,182.5,98.6],[836,33,311,404,183.5,100.8],[61,531,259,358,170.5,126.5],[444,475,279,415,144.5,170.0],[835,482,289,408,161.0,169.7],[16,974,353,206,99.5,178.5],[390,999,377,177,71.0,215.5],[790,1037,398,145,78.5,200.5],[79,1292,217,468,104.0,107.3],[444,1288,233,472,125.5,115.5],[756,1290,407,470,189.5,214.5]],S:'DDDDDDGGGDDD'}};
const PLANCHE={or:'mineur',bois:'bucheron',nour:'fermier',peche:'bucheron'}; // v1.12 : l'agriculteur a sa propre planche
const HPNJ=258,KP=HPNJ/470; // hauteur d'un PNJ DEBOUT (pose torse nu, 470 px sur la planche) ; la porte fait 280 px. Toutes les poses ont la même échelle.
// poses (numéro dans la planche) : 0-2 marche/bras en avant, 3 accroupi, 4-5 assis, 6 couché sur le côté, 7 sur le dos, 8 sur le ventre, 9 bras croisés, 10 se lave la tête, 11 bras ouverts
const ROOMS=['chambre','cuisine','douche','salon','menage'];
const OMB={jour:.46,nuit:.62}; // ombre dans la maison (0 = aucune, 1 = noir)

const ii=n=>Spr.img(INTD+n+'.webp');
// ---- ouverture / fermeture ----
function ouvreInt(h){if(INT.on)return;INT.on=1;INT.h=h;INT.z0=M.z;INT.c0=M.cam;snd('ui');
 const P=Promise.all(INT_FICH.map(n=>{const i=ii(n);return i.decode?i.decode().catch(()=>0):0})); // chargement pendant le zoom
 const z1=Math.min(M.zmax,1.7),t0=performance.now(),za=M.z,ca=M.cam+M.vw/2,cy=h.x; // la caméra zoome sur la maison (0,35 s)
 const an=()=>{if(!INT.on)return;const k=Math.min(1,(performance.now()-t0)/350),e=k*k*(3-2*k);M.zoom(za+(z1-za)*e);M.vers(ca+(cy-ca)*e);if(k<1)requestAnimationFrame(an);else P.then(()=>{if(INT.on&&!INT.vue){try{montreInt()}catch(e){console.error('vue intérieure',e);fermeInt()}}})};an()} // si l'ouverture rate, on referme proprement (sinon les clics restent bloqués)

function montreInt(){const h=INT.h,r=M.cv.getBoundingClientRect(),bg=ii(INT_IMG[h.v||1]);
 const d=document.createElement('div');d.id='intv';d.style.cssText='position:fixed;inset:0;z-index:30;cursor:pointer;touch-action:none';
 // fond : UNE photo du plateau, réduite et floutée (aucun coût ensuite)
 const f=document.createElement('canvas');f.width=Math.max(1,Math.round(M.cv.width/3));f.height=Math.max(1,Math.round(M.cv.height/3));f.getContext('2d').drawImage(M.cv,0,0,f.width,f.height);
 f.style.cssText=`position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;filter:blur(5px) brightness(.72);transform:scale(1.03)`;d.appendChild(f);
 const cw=Math.min(r.width*.96,r.height*.84*IW/IH,1250),ch=cw*IH/IW,dpr=Math.min(devicePixelRatio||1,M.dprMax||2),L=r.left+(r.width-cw)/2,T=r.top+(r.height-ch)/2+10;
 const c=document.createElement('canvas');c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr);c.style.cssText=`position:absolute;left:${L}px;top:${T}px;width:${cw}px;height:${ch}px`;d.appendChild(c);
 const t=document.createElement('div');t.style.cssText=`position:absolute;left:${L}px;top:${T-26}px;width:${cw}px;display:flex;justify-content:space-between;color:#fff;font:600 15px system-ui,sans-serif;text-shadow:0 1px 3px #000;pointer-events:none`;d.appendChild(t);
 // carte de transparence (petite) : un clic sur le vide autour de la maison ferme aussi la vue
 // jeu lancé en double-cliquant sur index.html (file://) : Chrome interdit de lire les pixels -> on se sert de la forme de la maison (toit en triangle + murs)
 const am=document.createElement('canvas');am.width=Math.ceil(IW/8);am.height=Math.ceil(IH/8);let AM=null;try{const ax=am.getContext('2d',{willReadFrequently:true});ax.drawImage(bg,0,0,am.width,am.height);AM=ax.getImageData(0,0,am.width,am.height).data}catch(e){AM=null}
 const dansMaison=(u,v)=>AM?AM[(Math.floor(v*am.height)*am.width+Math.floor(u*am.width))*4+3]>20:(()=>{const x=u*IW,y=v*IH;return x>8&&x<IW-8&&y<IH*.87&&y>18+(330-18)*Math.abs(x-IW/2)/(IW/2)})();
 c.addEventListener('pointerdown',e=>{const q=c.getBoundingClientRect();if(dansMaison((e.clientX-q.left)/q.width,(e.clientY-q.top)/q.height))e.stopPropagation()});
 d.addEventListener('pointerdown',e=>{e.preventDefault();fermeInt()}); // clic à côté de la maison : on sort
 document.body.appendChild(d);
 const mk=document.createElement('canvas');mk.width=Math.ceil(c.width/4);mk.height=Math.ceil(c.height/4); // calque d'ombre (quart de résolution)
 Object.assign(INT,{vue:1,d,c,X:c.getContext('2d'),t,s:c.width/IW,bg,mk,mx:mk.getContext('2d'),act:new Map(),lt:performance.now(),tt:0,SH:{st:0,t:0,a:null},eau:[],goutte:0});
 INT.raf=requestAnimationFrame(boucleInt)}

function fermeInt(){if(!INT.on)return;cancelAnimationFrame(INT.raf);if(INT.d)INT.d.remove();
 Object.assign(INT,{on:0,vue:0,d:null,c:null,X:null,t:null,bg:null,mk:null,mx:null,act:null,SH:null,eau:null});
 for(const n of INT_FICH){const k=INTD+n+'.webp';delete Spr.c[k];if(Spr.mc)delete Spr.mc[k]} // images déchargées : la mémoire est libérée
 M.zoom(INT.z0);M.cam=INT.c0;M.clamp();M.pcam=M.cam;INT.h=null}

// ---- choix des pièces ----
const prise=(k,i,a)=>{for(const o of INT.act.values())if(o!==a&&o.room==k&&o.slot===i)return 1;return 0};
function placeLibre(k,a){if(k=='douche')return INT.SH.st==0&&!prise('douche',0,a)?0:-1;if(k=='chambre'){for(let i=0;i<ANC.lits.length;i++)if(!prise(k,i,a))return i;return -1}
 if(k=='cuisine'){if(!prise('cuisine',0,a))return 0;if(!prise('table',0,a)){return 10}return -1}
 const P=PLACES[k];for(let i=0;i<P.length;i++)if(!prise(k,i,a))return i;return -1}
function choisit(a){const C=ROOMS.filter(k=>k!==a.room&&placeLibre(k,a)>=0);let k=C[Math.floor(Math.random()*C.length)]||'salon',sl=placeLibre(k,a);
 if(k=='cuisine'&&sl==10){k='table';sl=0}if(sl<0){k='salon';sl=0}a.room=k;a.slot=sl;
 const p=k=='chambre'?[(ANC.lits[sl].x0+ANC.lits[sl].x1)/2,1]:PLACES[k][sl];a.tx=p[0];a.fc=p[1];a.etat='va';a.t=0;a.pose=0}

// ---- boucle de la vue ----
function boucleInt(n){if(!INT.vue)return;const dt=Math.max(0,Math.min(.1,(n-INT.lt)/1000))*(mode=='play'?1:0); /* jamais négatif : la 1re image peut dater d'avant l'ouverture */INT.lt=n;INT.tt+=dt;const h=INT.h,SH=INT.SH;
 const occ=un.filter(u=>u.dom===h&&u.st=='dedans'&&u.hp>0),plein=occ.length>0;
 for(const u of occ)if(!INT.act.has(u)){const a={u,x:ANC.porte,face:1,room:null,slot:-1,al:0,t:0,ph:Math.random()*6,dors:7+(Math.random()<.5)};INT.act.set(u,a);choisit(a)} // il entre par la porte
 for(const [u,a] of INT.act)if(!occ.includes(u)&&!a.sort){a.sort=1;a.etat='va';a.tx=ANC.porte;a.room='sortie';a.slot=-1}
 for(const [u,a] of INT.act){a.t+=dt;a.ph+=dt;
  if(a.sort){if(a.etat=='va'&&Math.abs(a.x-ANC.porte)<8)a.etat='fin';if(a.etat=='fin')a.al-=dt*3;else a.al=Math.min(1,a.al+dt*3);if(a.al<=0){INT.act.delete(u);continue}}
  else a.al=Math.min(1,a.al+dt*3);
  if(a.etat=='va'){const d=a.tx-a.x;if(Math.abs(d)<6){a.x=a.tx;if(a.sort)a.etat='fin';else{a.etat='fait';a.t=0;a.face=a.fc;a.dur=a.room=='chambre'?16+Math.random()*12:a.room=='douche'?8.9:7+Math.random()*6;if(a.room=='douche'){SH.st=1;SH.t=0;SH.a=a}}}else{a.face=Math.sign(d);a.x+=a.face*Math.min(Math.abs(d),150*dt)}}
  else if(a.etat=='fait'&&a.t>a.dur){if(a.room=='douche'&&SH.a===a){SH.st=6;SH.t=0;SH.a=null}choisit(a)}}
 // DOUCHE en 3 étapes : SEAU REMPLI (1 : il attend, bras croisés, 1,2 s) -> LE SEAU SE VIDE SUR LUI (2 bascule 0,6 s, 3 l'eau coule 3,4 s, 4 retour 0,7 s ; il se lave la tête)
 // -> SEAU VIDE (5 : le seau se balance, il ouvre les bras, 3 s). Après son départ (6), le seau se remplit en 4 s puis la douche est libre (0).
 if(SH.st){SH.t+=dt;const D={1:1.2,2:.6,3:3.4,4:.7,6:4}[SH.st];if(D&&SH.t>D){SH.st=SH.st==6?0:SH.st+1;SH.t=0}}
 eauMaj(dt);
 dessineInt(plein);
 if(INT.tt-(INT.tl||-1)>.4){INT.tl=INT.tt;INT.t.innerHTML=`<span>🏠 ${MAISON[h.v||1].n}${h.v==2?' (intérieur provisoire)':''} · 👤 ${occ.length}/${placesM(h)}</span><span>${nuit()?'🌙 Nuit':'☀️ Jour'} · touche à côté pour sortir</span>`}
 INT.raf=requestAnimationFrame(boucleInt)}

// ---- dessin d'une pose de PNJ : pied (ou tête) en x, bas de la pose en y ----
function poseI(X,a,i,x,y,face,ancre,k){const Q=PNJS[PLANCHE[a.u.job]||'bucheron'],F=Q.F[i],im=ii('pnj-'+(PLANCHE[a.u.job]||'bucheron'));if(!im.width)return;k=k||KP;
 const nat=Q.S[i]=='G'?-1:1,ax=ancre=='tete'?F[4]:ancre=='pied'?F[5]:typeof ancre=='number'?F[2]*ancre:F[2]/2;
 X.save();X.globalAlpha=a.al;X.translate(x,y);if(face!=nat)X.scale(-1,1);X.drawImage(im,F[0],F[1],F[2],F[3],-ax*k,-F[3]*k,F[2]*k,F[3]*k);X.restore()}

function dessineInt(plein){const X=INT.X,s=INT.s,t=INT.tt,ob=obsc(),SH=INT.SH,bg=INT.bg;
 X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,INT.c.width,INT.c.height);X.setTransform(s,0,0,s,0,0);X.drawImage(bg,0,0,IW,IH);
 const fl=.9+.06*Math.sin(t*9.1)+.04*Math.sin(t*15.7); // vacillement commun aux flammes
 // vitre la nuit : bleu sombre
 if(ob>0){X.fillStyle=`rgba(14,22,58,${.75*ob})`;X.fillRect(...ANC.vitre)}
 // bougie éteinte quand la maison est vide : on recouvre la flamme du décor par le mur voisin + mèche
 if(!plein){X.drawImage(bg,ANC.bougie.x-41,ANC.bougie.y-24,20,24,ANC.bougie.x-10,ANC.bougie.y-24,20,24);X.fillStyle='#2a1d12';X.fillRect(ANC.bougie.x-1,ANC.bougie.y-6,2,7)}
 // feu de l'âtre (seulement si quelqu'un est là) : 3 images en fondu à ~10 images/s + respiration douce
 if(plein){const ph=t*10.5,i0=Math.floor(ph)%3,i1=(i0+1)%3,u=ph%1,sy=1+.05*Math.sin(t*13.3)+.03*Math.sin(t*7.1),sx=1+.025*Math.sin(t*9.7);
  [[i0,1-u],[i1,u]].forEach(([i,al])=>{const im=ii('maison_feu_'+(i+1)),m=OVM.feu[i],k=ANC.atre.l/m[1];X.save();X.globalAlpha=al;X.translate(ANC.atre.x,ANC.atre.y);X.scale(sx*k,sy*k);X.drawImage(im,-m[0],-m[2]);X.restore()});
  X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.22*fl;const im=ii('maison_feu_'+(i0+1)),m=OVM.feu[i0],k=ANC.atre.l/m[1];X.translate(ANC.atre.x,ANC.atre.y);X.scale(k,k*sy);X.drawImage(im,-m[0],-m[2]);X.restore()}
 // marmite suspendue : léger balancement (± 0,015 rad), plus fort quand un PNJ touille
 {const cuis=[...INT.act.values()].some(a=>a.room=='cuisine'&&a.etat=='fait'&&a.pose==0),im=ii('maison_marmite'),k=ANC.crochet.l/OVM.marmite.l,ang=.015*Math.sin(t*1.7)+(cuis?.05*Math.sin(t*4.4):0);
  X.save();X.translate(ANC.crochet.x,ANC.crochet.y);X.rotate(ang);X.scale(k,k);X.drawImage(im,-OVM.marmite.h,0);X.restore()}

 // PNJ (les couchés d'abord, celui du baquet en dernier)
 const L=[...INT.act.values()].sort((a,b)=>(a.room=='douche'&&a.etat=='fait')-(b.room=='douche'&&b.etat=='fait')||(b.room=='chambre')-(a.room=='chambre')); // celui de la douche en dernier : premier plan
 for(const a of L){if(a.etat=='va'||a.etat=='fin'){const fr=[0,1,2][Math.floor(a.ph*5)%3];poseI(X,a,fr,a.x,SOLI+2-Math.abs(Math.sin(a.ph*10))*3,a.face,'tete');continue}
  const r=a.room;
  if(r=='chambre'){const l=ANC.lits[a.slot],i=a.t<2?6:a.dors,F=PNJS[PLANCHE[a.u.job]||'bucheron'].F[i],k=Math.min(KP,(l.x1-l.x0-8)/F[2]);poseI(X,a,i,(l.x0+l.x1)/2,l.y+14,-1,'centre',k);
   if(i!=6){X.save();X.globalAlpha=a.al*(1-(a.ph*.7)%1);X.fillStyle='#fff';X.font='bold 26px Georgia,serif';const z=(a.ph*.7)%1;X.fillText('z',l.x0+30+z*24,l.y-60-z*50);X.restore()}continue}
  if(r=='cuisine'){a.pose=(a.t%7)<4.5?0:3;poseI(X,a,a.pose,a.x,SOLI+2,-1,a.pose==3?'pied':'centre');continue}
  if(r=='table'){poseI(X,a,(a.t%2.4)<1.2?0:1,a.x,SOLI+2,-1,'centre');continue}
  if(r=='salon'){const i=(a.t%9)<6?4:5;poseI(X,a,i,a.x,SOLI+3,a.face,a.face>0?.27:.73);continue}
  if(r=='menage'){const sc=ii('menage_seau_chiffon'),ks=.42;X.save();X.globalAlpha=a.al;X.drawImage(sc,a.x-a.face*112-sc.width*ks/2,SOLI+4-sc.height*ks,sc.width*ks,sc.height*ks);X.restore();
   poseI(X,a,0,a.x,SOLI+2,a.face,'centre');const b=ii('menage_balai'),kb=.42,sw=Math.sin(a.ph*4.2);X.save();X.globalAlpha=a.al;X.translate(a.x+a.face*-48,SOLI-105);X.scale(a.face>0?-1:1,1);X.rotate(-.18+.16*sw);X.drawImage(b,-b.width*kb*.62,-b.height*kb*.3,b.width*kb,b.height*kb);X.restore();continue} // il balaie
  if(r=='douche'){const i=SH.a!==a||SH.st==1?9:SH.st<=4?10:11;poseI(X,a,i,a.x,ANC.douche.pied,1,'centre',KP*ANC.douche.k);const B=ANC.baquet;X.save();X.globalAlpha=a.al;X.drawImage(bg,B.x0,B.haut,B.x1-B.x0,B.bas-B.haut,B.x0,B.haut,B.x1-B.x0,B.bas-B.haut);X.restore()}}
 // seau de la douche, dessiné APRÈS les PNJ : l'eau qu'il verse tombe sur la tête du PNJ
 dessineSeau(X,t);
 // ---- ombre dans la maison, percée seulement autour des flammes (occupée) ou de la fenêtre (vide) ----
 const mx=INT.mx,mk=INT.mk,G=gloB(),ks=mk.width/IW;mx.setTransform(1,0,0,1,0,0);mx.globalCompositeOperation='source-over';mx.globalAlpha=1;mx.clearRect(0,0,mk.width,mk.height);mx.fillStyle=`rgba(8,6,18,${OMB.jour+(OMB.nuit-OMB.jour)*ob})`;mx.fillRect(0,0,mk.width,mk.height);
 mx.setTransform(ks,0,0,ks,0,0);mx.globalCompositeOperation='destination-out';const trou=(x,y,r,a)=>{mx.globalAlpha=Math.min(1,a);mx.drawImage(G,x-r,y-r,2*r,2*r)};
 if(plein){trou(ANC.atre.x+10,ANC.atre.y-55,310*fl,.95);trou(ANC.bougie.x,ANC.bougie.y-8,200*fl,.9)}
 else{const j=1-ob*.6;trou(ANC.fenetre.x,ANC.fenetre.y+20,190,.9*j);mx.globalAlpha=.55*j;mx.drawImage(rayon(),ANC.fenetre.x-60,ANC.fenetre.y,330,SOLI-ANC.fenetre.y)} // rayon de soleil (la nuit : lune, plus faible)
 X.save();X.globalCompositeOperation='source-atop';X.globalAlpha=1;X.drawImage(mk,0,0,IW,IH);
 const W=glo();if(plein){X.globalAlpha=.24*fl;X.drawImage(W,ANC.atre.x-230,ANC.atre.y-300,460,420);X.globalAlpha=.2*fl;X.drawImage(W,ANC.bougie.x-150,ANC.bougie.y-140,300,280)} // teinte chaude près des flammes
 else{X.globalAlpha=.16*(1-ob*.5);X.drawImage(rayonB(ob),ANC.fenetre.x-60,ANC.fenetre.y,330,SOLI-ANC.fenetre.y)}
 X.restore();
 // flamme de la bougie, lumineuse par-dessus l'ombre (2 images en alternance + pulsation)
 if(plein){const u=(t*5)%2,i=Math.floor(u),m=OVM.bougie[i],im=ii('salon_bougie_'+(i+1)),k=.27*(1+.05*Math.sin(t*11));X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.85*fl;X.translate(ANC.bougie.x,ANC.bougie.y);X.scale(k,k);X.drawImage(im,0,0,im.width,m[2]+4,-m[0],-m[2],im.width,m[2]+4);X.restore()}
 eauDessin(X,t)} // l'eau par-dessus l'ombre : bien visible même la nuit

// lueur blanche (trous dans l'ombre) et rayon de fenêtre : calculés une seule fois
let GLB=null;const gloB=()=>{if(GLB)return GLB;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return GLB=c};
let RAY=null;const rayon=()=>{if(RAY)return RAY;const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.filter='blur(6px)';x.beginPath();x.moveTo(20,6);x.lineTo(62,6);x.lineTo(122,250);x.lineTo(54,250);x.closePath();x.fill();return RAY=c};
const RAYB={};const rayonB=ob=>{const k=ob>.5?'n':'j';if(RAYB[k])return RAYB[k];const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.drawImage(rayon(),0,0);x.globalCompositeOperation='source-in';x.fillStyle=k=='n'?'#bcd0ff':'#fff6dc';x.fillRect(0,0,128,256);return RAYB[k]=c};

// ---- douche : image du seau selon l'étape, et eau 2D du moteur (gouttes, éclaboussures) ----
// renvoie [image, balancement] : PLEIN -> SE VIDE (gros débit en alternance, filet, gouttes) -> couché -> VIDE (se balance) -> se REMPLIT (1/3, 2/3, plein)
function seauImg(t){const SH=INT.SH;switch(SH.st){
 case 2:return[SH.t<.3?3:4,0];                                  // il bascule
 case 3:return[SH.t<2.4?(Math.floor(SH.t*8)%2?5:4):SH.t<3?6:7,.02*Math.sin(t*9)]; // il se vide sur le PNJ
 case 4:return[SH.t<.35?8:0,0];                                  // il revient
 case 5:return[0,.1*Math.exp(-SH.t*.7)*Math.sin(SH.t*5.5)];      // vide : il se balance
 case 6:return[Math.min(3,Math.floor(SH.t)),.03*Math.exp(-SH.t)*Math.sin(SH.t*5)]; // il se remplit
 default:return[3,.012*Math.sin(t*1.3)]}}                         // plein
const kSeau=()=>ANC.seau.l/(SEAU[3][2]*.93);
function dessineSeau(X,t){const [i,ang]=seauImg(t),f=SEAU[i],im=ii('douche_seau'),k=kSeau();if(!im.width)return;
 X.save();X.translate(ANC.seau.cx,ANC.seau.cy);X.rotate(ang);X.drawImage(im,f[0],f[1],f[2],f[3],-f[4]*k,-f[5]*k,f[2]*k,f[3]*k);X.restore()}
function eauMaj(dt){const SH=INT.SH,E=INT.eau,t=INT.tt,tete=ANC.douche.pied-PNJS.mineur.F[10][3]*KP*ANC.douche.k*.97,X0=ANC.douche.x,k=kSeau();
 const [i]=seauImg(t),P=SEAU_EAU[i];
 if(P){const px=ANC.seau.cx+P[0]*k,py=ANC.seau.cy+P[1]*k,n=i<6?5:i==6?2:(Math.random()<.15?1:0);
  for(let j=0;j<n&&E.length<160;j++)E.push({x:px+(Math.random()-.5)*14,y:py-4,vx:(Math.random()-.5)*40-10,vy:70+Math.random()*80,r:1.8+Math.random()*2,t:0,tete:0})}
 INT.goutte-=dt;const freq=SH.st==5?.25+SH.t*.3:0;
 if(freq&&INT.goutte<=0){INT.goutte=freq;E.push({x:ANC.seau.cx+(Math.random()-.5)*30,y:ANC.seau.cy+36,vx:0,vy:30,r:2.2,t:0,tete:1})} // le seau vide s'égoutte
 for(let i=E.length-1;i>=0;i--){const g=E[i];g.t+=dt;g.vy+=1500*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
  if(!g.tete&&SH.a&&g.y>tete&&Math.abs(g.x-X0)<34){g.tete=1;g.vy*=.25;g.vx=(g.x<X0?-1:1)*(50+Math.random()*80);if(E.length<160&&Math.random()<.5)E.push({x:g.x,y:g.y,vx:-g.vx*.6,vy:-110-Math.random()*70,r:1.5,t:0,tete:1})} // l'eau rebondit sur sa tête et coule sur lui
  if(g.y>SOLI+2){if(g.r>1.8&&E.length<160&&Math.random()<.6)for(let q=0;q<2;q++)E.push({x:g.x,y:SOLI,vx:(Math.random()-.5)*160,vy:-90-Math.random()*90,r:1.3,t:0,tete:1});E.splice(i,1)}}} // éclaboussures au sol
function eauDessin(X,t){const E=INT.eau;if(!E.length)return;X.save();X.fillStyle='rgba(196,232,255,.9)';X.beginPath();for(const g of E){X.moveTo(g.x+g.r,g.y);X.ellipse(g.x,g.y,g.r*.8,g.r*1.3,0,0,7)}X.fill();X.restore()}
