// ===== VILLAGE (v1.12) : armurerie et forgeron, soldats qui s'équipent à l'alarme, défenses de la base (archers ou canon),
// caserne (entraînement le jour, dortoir la nuit), grenier (réserve de nourriture), mare et pêcheur =====
// Tous les réglages sont ici, en haut du fichier.
// RECETTES DU FORGERON : prix d'UNE pièce (pris dans tes réserves quand il la commence) et t = secondes de travail à l'enclume.
// L'or ne sert jamais ici : il reste pour les dépenses. Le fer et l'argent viennent du fond de la mine (améliore la pioche à la forge).
const ARMES={
 maillet:{n:'Masse d\'armes à pointes',bois:5,fer:0,argent:0,t:8},            // Mennadir, niveau 0
 epee:   {n:'Épée en acier',bois:1,fer:4,argent:0,t:12},              // Mennadir, niveau 1
 hache:  {n:'Hache à deux mains',bois:3,fer:6,argent:1,t:16},// Mennadir, niveau 2
 fronde: {n:'Fronde',bois:2,fer:0,argent:0,t:5},             // Hadlathen, niveau 0
 lance:  {n:'Lance',bois:4,fer:2,argent:0,t:9},              // Hadlathen, niveau 1
 arc:    {n:'Arc en bois',bois:6,fer:1,argent:0,t:10},
 casque: {n:'Casque médiéval en acier',bois:0,fer:5,argent:0,t:11},       // sur commande seulement (jeu/forgeint.js)
 bouclier:{n:'Bouclier rond cerclé de fer',bois:4,fer:2,argent:0,t:9}};              // Hadlathen niveau 2, et les archers des tours
const ARMU={max:8, // pièces maximum rangées par sorte d'arme
 depart:{maillet:4,fronde:2,arc:2}, // pièces déjà rangées quand l'armurerie est finie
 reserve:1, // le forgeron garde d'avance 1 arme de plus que le nombre de soldats
 faible:.45}; // un soldat sans arme frappe à 45 %
const DEF={arc:{n:'Archers',e:'🏹',bois:30,or:20,arcs:1,d:'Tirent vite. Il faut un arc à l’armurerie.'},
 canon:{n:'Canon',e:'💣',bois:60,or:140,deg:95,rayon:70,cad:4.2,portee:540,d:'Lent mais touche tout un groupe.'}};
const GRENIER={sans:150,avec:600}; // nourriture maximum sans / avec grenier
const PECHE={attente:[5,9],prise:[2,4],charge:6}; // secondes d'attente avant une touche, nourriture par poisson, poissons avant d'aller les ranger
// soldats : images par pose (assets/soldats/), point de la main [x, y] et angle de l'arme (degrés, 0 = pointe en haut) dans l'image
const SOLD={
 guer:{h:80,pas:2.6,poses:{repos:{main:[0,0],a:20},m1:{main:[0,0],a:25},m2:{main:[0,0],a:15},att:{main:[0,0],a:-30}},armes:['maillet','epee','hache'],up:'arme_guer'},
 fron:{h:78,pas:2.8,poses:{repos:{main:[72,127],a:10},m1:{main:[100,120],a:15},m2:{main:[101,120],a:5},att:{main:[152,52],a:80}},armes:['fronde','lance','arc'],up:'arme_fron'}};
const SPRITE_DE={guer:'fron'}; // EN ATTENDANT les images du Mennadir (assets/soldats/guer-*.webp) : il emprunte le corps du Hadlathen. Supprime cette ligne quand elles existent.
const ARME_IMG={epee:{w:39,h:160,gy:144},hache:{w:72,h:160,gy:120},maillet:{w:72,h:160,gy:120},lance:{w:14,h:160,gy:104},arc:{w:28,h:160,gy:80},sceptre:{w:31,h:160,gy:112},bouclier:{w:89,h:90,gy:45},casque:{w:90,h:90,gy:45}};
const ARME_L={guer:34,fron:30}; // longueur de l'arme à l'écran (px)

// ---------- état ----------
const V=b=>{const v=b.v||(b.v={stock:{},def:[],armu:0});for(const k in ARMES)v.stock[k]=v.stock[k]||0;if(v.stock.arme){v.stock.maillet+=v.stock.arme;delete v.stock.arme}return v};
const voulue=(s,ty)=>SOLD[ty].armes[Math.min(2,lv(s,SOLD[ty].up))]; // l'arme du niveau actuel (améliorations de la forge)

const armu=s=>{const B=S[s].bat.armurerie;return B&&B.done?B:null};
const depot=s=>armu(s)||(bati(s,'forge')?S[s].bat.forge:null); // où sont rangées les armes : l'armurerie, sinon un râtelier devant la forge
const ratX=B=>B.x; // la porte du bâtiment : les armes sont rangées DEDANS (plus rien dehors)
const sansArme=u=>!u.s&&(u.ty=='guer'||u.ty=='fron')&&!u.arme;
const forceArme=u=>sansArme(u)?ARMU.faible:1;
const enDanger=()=>SOLO?(SV.enc||SV.file.length>0||un.some(o=>o.s==1&&o.hp>0)):un.some(o=>o.s==1&&o.hp>0&&o.ty!='vill');
const capNour=s=>bati(s,'grenier')?GRENIER.avec:GRENIER.sans;

// ---------- soldats : s'équiper à l'alarme, ranger les armes après, caserne en temps de paix ----------
function soldatVillage(u,dt,N){if(u.ty!='guer'&&u.ty!='fron')return 0;const b=S[0],v=V(b),A=depot(0),dg=enDanger(),C=b.bat.caserne;
 if(u.dedans=='caserne'&&(dg||u.ordre||!C||!C.done))casSort(u,C); // alerte ou ordre d'attaque : il ressort tout de suite de la Tour de garde (jeu/casernint.js)
 const garde=dg||u.ordre||!C||!C.done; // il part tenir le drapeau / la barricade : il passe D'ABORD s'équiper (si des armes sont rangées)
 if(dg)u.paix=0;
 if(garde){
  if(!u.arme&&A){const L=SOLD[u.ty].armes,top=L.indexOf(voulue(0,u.ty));let k=null;for(let i=top;i>=0;i--)if(v.stock[L[i]]>0){k=L[i];break} // la meilleure arme rangée, sinon une plus simple
   if(k||u.st=='equipe'){u.st='equipe';
    if(va(u,ratX(A)+(u.i%5-2)*9,dt)){if(k&&v.stock[k]>0){v.stock[k]--;u.arme=k;u.etat='idle';tx.push({x:u.x,y:u.y-SOLD[u.ty].h-12,t:'🛡️ '+ARMES[k].n,l:1});snd('ui')}u.st=null}return 1}}
  return 0}
 // plus d'ennemi : on range l'arme à l'armurerie, puis entraînement (jour) ou dortoir (nuit) à la caserne
 u.paix=(u.paix||0)+dt;if(u.paix<6||u.ordre)return 0;
 if(u.arme&&A){if(va(u,ratX(A)+(u.i%5-2)*9,dt)){if(ARMES[u.arme])v.stock[u.arme]++;u.arme=0}return 1} // il rentre à la Tour de garde : il range son arme avant
 if(u.dedans=='caserne'){casVie(u,dt,N);return 1} // dans la Tour de garde : étage (mannequins) ou rez-de-chaussée (cibles), jeu/casernint.js
 if(va(u,C.x,dt))casEntre(u);return 1}

// ---------- forgeron et pêcheur (appelés par vill() dans gameplay.js) ----------
function metier(u,dt,N){const b=S[u.s],v=V(b);if(u.sp!=null&&u.sp<SPK.d)u.sp+=dt;
 if(N||u.rep){if(u.dansA&&u.port!='arme'){u.dansA=0;const A=depot(u.s);if(A)u.x=A.x}if(u.dansA)return 1;if(u.dedans){const F=bati(u.s,'forge')?b.bat.forge:null;u.dedans=0;u.ph='trav';u.lc=null;u.sur=0;if(F)u.x=porteX(F)}u.st=u.st=='peche'||u.st=='forge'||u.st=='in'?'aller':u.st;return 0}
 if(u.job=='forge'){const F=bati(u.s,'forge')?b.bat.forge:null,A=depot(u.s);if(!F){u.dedans=0;u.etat='idle';return 1}
  // 1) dehors : il porte la pièce finie jusqu'au râtelier (celui de l'armurerie, ou celui de la forge tant qu'il n'y a pas d'armurerie) et la range
  // 1b) dans l'armurerie (jeu/armuint.js) : il marche jusqu'à l'emplacement de la pièce, la range, revient à la porte et ressort
  if(u.dansA){const IV=AIA.vit*fat(u),vA=x=>{const d=x-u.ax;if(Math.abs(d)<6)return 1;u.face=Math.sign(d);u.ax+=u.face*Math.min(Math.abs(d),IV*dt);u.etat=u.port?'porte':'marche';return 0};
   if(u.port=='arme'){if(vA(armuCase(u.pk)[0]-60)){u.face=1;u.etat='porte';u.dp=(u.dp||0)+dt;if(u.dp>.8){v.stock[u.pk]=Math.min(ARMU.max,v.stock[u.pk]+1);if(!u.s)tx.push({x:A.x,y:GY-VH-40,t:'+1 '+ARMES[u.pk].n,l:1.4});u.port=null;u.dp=0}}return 1}
   if(vA(AIA.porte)){u.dansA=0;u.pk=null;u.x=A.x;u.st='aller';pousForge(u)}return 1}
  if(!u.dedans&&u.port=='arme'){if(va(u,ratX(A),dt)){if(A.k=='armurerie'){u.dansA=1;u.ax=AIA.porte;u.dp=0;pousForge(u)}else{v.stock[u.pk]++;if(!u.s)tx.push({x:u.x,y:u.y-VH-16,t:'+1 '+ARMES[u.pk].n,l:1.4});u.port=null;u.pk=null;u.st='aller'}}return 1}
  // 2) rien à forger (ou pas assez de matériaux) : il sort et s'assoit sur son tabouret devant la forge, et attend
  const occupe=u.fab||u.port||(u.dedans&&u.ph&&u.ph!='trav')||aForger(u.s);
  if(!occupe){if(u.dedans){const IV=FIA.vit*fat(u),d=FIA.porte-u.ix;if(Math.abs(d)>6){u.face=Math.sign(d);const st=Math.min(Math.abs(d),IV*dt);u.ix+=u.face*st;u.pas=(u.pas||0)+st;u.etat='marche';return 1}u.dedans=0;u.x=porteX(F);u.face=1;pousForge(u)}
   if(va(u,tabX(F),dt)){u.face=TAB.face;u.etat='tabouret';const k=besoin(u.s);if(k&&!u.s&&(u.mq=(u.mq||0)-dt)<=0){u.mq=8;const R=ARMES[k],m=['bois','fer','argent'].filter(r=>b[r]<R[r]).map(r=>MIN_ICO[r]).join(' ');tx.push({x:u.x,y:u.y-VH-16,t:'⏳ '+R.n+' : il manque '+m,l:2})}}return 1}
  // 3) dehors, les mains vides et du travail : il retourne à la porte de la forge et y entre (jeu/forgeint.js dessine l'intérieur en grand)
  if(!u.dedans){u.st='aller';if(va(u,porteX(F),dt)){u.dedans=1;u.ix=FIA.porte;u.st='in';u.ph='trav';u.face=1;u.etat='idle';for(let i=0;i<5;i++)fx.push({x:u.x+(Math.random()-.5)*14,y:GY-2,r:1.6+Math.random()*1.4,l:.4,a:.6,c:'#c9a46a',vx:(Math.random()-.5)*30,vy:-(10+Math.random()*20),g:60})}return 1}
  // 3) dedans (coordonnées en pixels de l'image d'intérieur, réglages dans FIA de jeu/forgeint.js)
  // cycle : foyer (il prend le métal chaud à la pince) -> enclume (il le pose et le frappe) -> seau (il le trempe) -> porte -> armurerie
  const go=p=>{u.ph=p;u.pt=0},vi=x=>{const d=x-u.ix;if(Math.abs(d)<5){u.ix=x;return 1}u.face=Math.sign(d);const st=Math.min(Math.abs(d),FIA.vit*fat(u)*dt);u.ix+=u.face*st;u.pas=(u.pas||0)+st;u.etat='marche';return 0};
  u.pt=(u.pt||0)+dt;u.etat='idle';
  switch(u.ph){
   case 'sort':u.lc=null;if(vi(FIA.porte)){u.dedans=0;u.fini=null;u.x=porteX(F);u.face=-1;u.st='aller';u.port='arme';pousForge(u)}return 1;
   case 'trempe':u.face=1;if(u.pt>3.2/FIA.fps.trempe)u.lc='froid';
    if(u.pt>=FA.trempe[0]/FIA.fps.trempe+.3){u.pk=u.fab||'maillet';u.fini=u.pk;u.fab=null;go('sort')}return 1;
   case 'seau':if(vi(FIA.trempe)){u.face=1;go('trempe');if(!u.s&&FI.vue)snd('ui')}return 1;
   case 'reprend':u.face=1;if(u.pt>.5)go('seau');return 1;
   case 'frappe':{u.face=1;const fi=Math.floor(u.pt*FIA.fps.frappe*fat(u))%14;
    if(fi==9&&u.fl!=9){u.sp=0;u.nb=(u.nb||0)+1;if(!u.s)sfxPos('enclume',FI.vue?null:F.x)}
    if(fi==0&&u.fl==13&&u.nb>=u.nc){u.sur=0;go('reprend')}u.fl=fi;return 1}
   case 'depot':u.face=1;if(u.pt>.45){u.sur=1;u.nb=0;u.fl=-1;go('frappe')}return 1;
   case 'chaud':if(vi(FIA.frappe)){u.face=1;go('depot')}return 1;
   case 'prise':u.face=1;if(u.pt>3.5/FIA.fps.prise)u.lc='chaud';if(u.pt>=FA.prise[0]/FIA.fps.prise+.2)go('chaud');return 1;
   case 'foyer':if(vi(FIA.foyer)){u.face=1;go('prise')}return 1;
   default:{ // il choisit la pièce à forger et paie les matériaux, puis va au foyer
    if(!u.fab){const k=besoin(u.s);if(!k){u.etat='idle';return 1}const R=ARMES[k];if(b.bois>=R.bois&&b.fer>=R.fer&&b.argent>=R.argent){b.bois-=R.bois;b.fer-=R.fer;b.argent-=R.argent;u.fab=k;if(v.cmd&&v.cmd[0]==k)v.cmd.shift()}else return 1}
    u.nc=Math.max(3,Math.round(ARMES[u.fab].t/FIA.coups));u.lc=null;u.sur=0;go('foyer');return 1}}}
 if(u.job=='peche'){const P=b.bat.mare;if(!P||!P.done){u.etat='idle';return 1}
  if(gel()){const Fm=b.bat.ferme&&b.bat.ferme.done?b.bat.ferme:null;return abri(u,Fm?Fm.x:dropx(u.s),dt)} // lac gelé : le pêcheur se replie
  if(u.st=='abri')return sortAbri(u,dt);
  if(u.port){const F=bati(u.s,'grenier')?b.bat.grenier:b.bat.ferme&&b.bat.ferme.done?b.bat.ferme:null,dx=F?F.x-b.dir*30:dropx(u.s);
   if(va(u,dx,dt)){b.nour+=u.cg;tx.push({x:u.x,y:u.y-VH-16,t:'+'+u.cg+'🐟',l:1.3});u.port=null;u.cg=0;u.nb=0;u.st='aller'}return 1}
  const px=P.x+BIMG_W('mare')*(MARE.surf[0]-.5)-MARE.berge*(u.i%2?-1:1); // debout sur le chemin DEVANT la mare (la mare est au fond), il lance sa ligne dans la nappe derrière lui
  if(u.st!='peche'){if(va(u,px,dt)){u.st='peche';u.face=Math.sign(P.x-u.x)||1;u.pt=rnd2(...PECHE.attente);u.ta=0}return 1}
  u.face=Math.sign(P.x-u.x)||1;u.pt-=dt*fat(u);if(u.ta>0){u.ta-=dt;u.etat='frappe';u.cad=1.2}else u.etat='idle';
  if(u.pt<=0){const n=Math.round(rnd2(...PECHE.prise));u.cg=(u.cg||0)+n;u.nb=(u.nb||0)+1;u.ta=.8;sautPoisson(P,u.face);u.pt=rnd2(...PECHE.attente);
   if(u.nb>=Math.ceil(PECHE.charge/1)&&u.cg>=PECHE.charge){u.port='nour';u.st='aller'}}
  return 1}
 return 0}
const rnd2=(a,b)=>a+Math.random()*(b-a);
const SPK={d:.55,w:40,dx:38,dy:-10},ENC={w:24,dx:30}; // ENC : l'enclume posée au sol devant le forgeron (assets/metiers/enclume_sol.webp)
 // étincelles : durée (s), largeur (px), décalage devant le forgeron (là où tombe la tête du marteau)
function dSeau(X,x){const y=GY+4,w=13,h=12;X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(x,y,w*.8,2.6,0,0,7);X.fill();X.fillStyle='#2b1a0e';X.beginPath();X.moveTo(x-w/2,y-h);X.lineTo(x+w/2,y-h);X.lineTo(x+w/2-2,y);X.lineTo(x-w/2+2,y);X.fill();X.fillStyle='#8a5a32';X.beginPath();X.moveTo(x-w/2+1,y-h+1);X.lineTo(x+w/2-1,y-h+1);X.lineTo(x+w/2-3,y-1);X.lineTo(x-w/2+3,y-1);X.fill();X.fillStyle='#4a90c8';X.fillRect(x-w/2+1.5,y-h+1,w-3,3);X.fillStyle='#b6d8f0';X.fillRect(x-w/2+2.5,y-h+1,w-6,1);X.strokeStyle='#3a3a3a';X.lineWidth=1.2;X.beginPath();X.moveTo(x-w/2+1.5,y-h*.55);X.lineTo(x+w/2-1.5,y-h*.55);X.moveTo(x-w/2+2.5,y-h*.2);X.lineTo(x+w/2-2.5,y-h*.2);X.stroke()}
// que doit-il forger ? d'abord les arcs des tours qui attendent, puis l'arme du niveau actuel de chaque troupe, puis 2 arcs d'avance
function besoin(s){const v=V(S[s]),plein=k=>v.stock[k]>=ARMU.max;
 while(v.cmd&&v.cmd.length&&plein(v.cmd[0]))v.cmd.shift(); // les commandes passées depuis l'intérieur de la forge passent en premier
 if(v.cmd&&v.cmd.length)return v.cmd[0];
 if(v.def.some(d=>d=='arc_vide')&&!plein('arc'))return'arc';
 for(const ty of['guer','fron']){const k=voulue(s,ty),n=un.filter(o=>o.s==s&&o.hp>0&&o.ty==ty).length,a=un.filter(o=>o.s==s&&o.hp>0&&o.arme==k).length;
  if(!plein(k)&&v.stock[k]+a<n+ARMU.reserve)return k}
 if(v.stock.arc<2)return'arc';return null}
// emplacements : l'enclume peinte devant le foyer de la forge (14 % à gauche du centre de l'image), râteliers à gauche de l'armurerie
const porteX=F=>F.x+BIMG_W('forge')*.25,tabX=F=>F.x+BIMG_W('forge')*TAB.x; // la porte est à droite de la forge
// TABOURET : quand il n'a rien à forger, il s'assoit devant sa forge (x = fraction de la largeur de l'image de la forge, à droite du centre ; face 1 = regarde à droite)
const TAB={x:.1,face:1};
const aForger=s=>{const k=besoin(s);if(!k)return 0;const R=ARMES[k],b=S[s];return b.bois>=R.bois&&b.fer>=R.fer&&b.argent>=R.argent};
const pousForge=u=>{for(let i=0;i<5;i++)fx.push({x:u.x+(Math.random()-.5)*14,y:GY-2,r:1.6+Math.random()*1.4,l:.4,a:.6,c:'#c9a46a',vx:(Math.random()-.5)*30,vy:-(10+Math.random()*20),g:60})}; // la porte de la forge : il y entre et en sort (l'intérieur est dans jeu/forgeint.js)


// ---------- mare : eau animée, poissons qui sautent ----------
const POIS=[];
// MARE (assets/bat/mare.webp, vue en coupe) : toutes les zones en FRACTIONS de l'image, pour la redessiner facilement si l'image change.
// surf = la nappe vue de dessus (ellipse), fond = l'eau vue en coupe sous la ligne d'eau (rectangle), ligne = hauteur de la ligne d'eau, berge = où se tient le pêcheur (px à gauche du centre de la nappe ; un 2e pêcheur se met à droite)
const MARE={surf:[.46,.52,.25,.11],fond:[.27,.665,.67,.89],ligne:.665,berge:62,poissons:3,libellules:1};
const sautPoisson=(P,f)=>{const w=BIMG_W('mare');POIS.push({x:P.x+w*(MARE.surf[0]-.5)+(Math.random()-.5)*w*MARE.surf[2]*1.2,t:0,d:.9,f:f||1})};
const NAGE=new WeakMap();
function dMare(X,P){if(!P.done)return;const im=Spr.img('assets/bat/mare.webp');if(!im.width)return;const h=BIMG.mare[1],w=im.width*h/im.height,x0=P.x-w/2,y0=GY+PIED_MARE-h,t=M.t,nuitA=typeof obsc=='function'?obsc():0;
 const [sx,sy,srx,sry]=MARE.surf,cx=x0+w*sx,cy=y0+h*sy,[fx0,fy0,fx1,fy1]=MARE.fond,F={x:x0+w*fx0,y:y0+h*fy0,w:w*(fx1-fx0),h:h*(fy1-fy0)},pi=Spr.img('assets/metiers/poisson.webp');if(gel()){gelMare(X,x0,y0,w,h,F,cx,cy,srx,sry);return} // hiver : lac gelé, dur et inutilisable
 // 1) sous l'eau (coupe) : rayons de lumière qui glissent, poissons qui nagent, bulles
 X.save();X.beginPath();X.rect(F.x,F.y,F.w,F.h);X.clip();
 for(let i=0;i<4;i++){const xx=F.x+((t*14+i*F.w/4)%(F.w+40))-20;const g=X.createLinearGradient(xx,F.y,xx-18,F.y+F.h);g.addColorStop(0,'rgba(220,245,255,'+(.16*(1-nuitA))+')');g.addColorStop(1,'rgba(220,245,255,0)');X.fillStyle=g;X.beginPath();X.moveTo(xx-6,F.y);X.lineTo(xx+6,F.y);X.lineTo(xx-12,F.y+F.h);X.lineTo(xx-26,F.y+F.h);X.fill()}
 let N=NAGE.get(P);if(!N){N=[];for(let i=0;i<MARE.poissons;i++)N.push({p:Math.random(),v:.05+Math.random()*.05,y:.25+i*.22,d:Math.random()<.5?1:-1});NAGE.set(P,N)}
 if(pi.width)for(const q of N){q.p+=q.v*q.d*(M.rdt||0);if(q.p>1){q.p=1;q.d=-1}if(q.p<0){q.p=0;q.d=1}const ph=9,pw=pi.width*ph/pi.height,qx=F.x+10+q.p*(F.w-20),qy=F.y+F.h*q.y+Math.sin(t*2+q.y*9)*1.5;
  X.save();X.globalAlpha=.55;X.filter='brightness(.55) saturate(.6)';X.translate(qx,qy);X.scale(q.d,1);X.rotate(Math.sin(t*6+q.y*5)*.06);X.drawImage(pi,-pw/2,-ph/2,pw,ph);X.restore()}
 for(let i=0;i<3;i++){const k=((t*.35+i*.37)%1),bx=F.x+F.w*(.2+.3*i)+Math.sin(t*3+i)*2,by=F.y+F.h*(1-k);X.fillStyle='rgba(235,250,255,'+(.5*(1-k))+')';X.beginPath();X.arc(bx,by,1.1+i*.3,0,7);X.fill()}
 X.restore();
 // 2) ligne d'eau qui ondule (la surface vue en coupe)
 X.strokeStyle='rgba(235,250,255,.55)';X.lineWidth=1.2;X.beginPath();for(let k=0;k<=20;k++){const xx=F.x+F.w*k/20;X.lineTo(xx,y0+h*MARE.ligne+Math.sin(t*2.2+k*.8)*.9)}X.stroke();
 // 3) nappe vue de dessus : reflets qui ondulent, reflet de la lune la nuit
 X.save();X.beginPath();X.ellipse(cx,cy,w*srx,h*sry,0,0,7);X.clip();X.strokeStyle='rgba(225,245,255,.5)';X.lineWidth=1.2;
 for(let i=0;i<4;i++){const yy=cy-h*sry*.6+i*h*sry*.4,ph=t*1.5+i*1.3;X.beginPath();for(let k=0;k<=14;k++){const xx=cx-w*srx+k*w*srx/7;X.lineTo(xx,yy+Math.sin(ph+k*.9)*1)}X.stroke()}
 if(nuitA>.2){X.fillStyle='rgba(230,240,255,'+(.35*nuitA)+')';for(let i=0;i<5;i++){X.beginPath();X.ellipse(cx+w*.06+Math.sin(t*1.3+i)*2,cy-h*sry*.4+i*3,10-i*1.5,1.1,0,0,7);X.fill()}}
 X.restore();
 // 4) poissons qui sautent hors de la nappe, avec les ronds dans l'eau
 if(Math.random()<.002*(M.rdt*60||1))sautPoisson(P,Math.random()<.5?1:-1);
 for(const q of POIS){if(Math.abs(q.x-P.x)>w)continue;const k=q.t/q.d;if(!pi.width)continue;
  const ph=13,pw=pi.width*ph/pi.height,yy=cy-Math.sin(k*Math.PI)*26;X.save();X.translate(q.x+q.f*(k-.5)*28,yy);X.scale(q.f,1);X.rotate((k-.5)*2.2);X.drawImage(pi,-pw/2,-ph/2,pw,ph);X.restore();
  if(k<.15||k>.85){X.strokeStyle='rgba(235,248,255,.75)';X.lineWidth=1;X.beginPath();X.ellipse(q.x+q.f*(k<.5?-14:14),cy+2,5+10*Math.abs(k-.5),1.8,0,0,7);X.stroke()}}
 // 5) une libellule qui zigzague au-dessus de l'eau (le jour)
 if(nuitA<.5)for(let i=0;i<MARE.libellules;i++){const a=t*.7+i*2,lx=cx+Math.sin(a)*w*srx*.8+Math.sin(a*3.1)*6,ly=cy-h*.28+Math.sin(a*2.3)*6;X.save();X.translate(lx,ly);X.scale(Math.cos(a)>0?1:-1,1);
  X.strokeStyle='#1f5f7a';X.lineWidth=1.6;X.beginPath();X.moveTo(-5,0);X.lineTo(4,0);X.stroke();const ai=Math.abs(Math.sin(t*40+i))*.9+.1;X.fillStyle='rgba(220,240,255,.65)';X.beginPath();X.ellipse(0,-2,4,1.2*ai+.3,-.3,0,7);X.ellipse(0,-2,4,1.2*ai+.3,.3,0,7);X.fill();X.restore()}}

// ---------- défenses des tours : archers ou canon ----------
const defs=s=>{const v=V(S[s]),n=(TOUR.pos[S[s].t]||[]).length;v.def.length=Math.max(v.def.length,n);return v.def};
const archerOK=(s,k)=>s?1:defs(0)[k]=='arc'; // seule une tour avec des archers armés tire des flèches
function poseDef(k,ty){const b=S[0],v=V(b),D=DEF[ty],d=defs(0);if(!ok()||!D||b.bois<D.bois||b.or<D.or)return;
 if(ty=='arc'&&v.stock.arc<D.arcs){tx.push({x:b.bx,y:GY-200,t:'🏹 Il faut un arc à l’armurerie',l:2});return}
 b.bois-=D.bois;b.or-=D.or;if(ty=='arc')v.stock.arc-=D.arcs;d[k]=ty;if(ty=='canon')(v.cn||(v.cn=[]))[k]={tc:1};snd('buy');menuDef()}
const CANON=[];
function majDefenses(dt){const b=S[0],v=V(b),P=tours(0),d=defs(0);v.cn=v.cn||[];
 P.forEach(([x0,y0],k)=>{if(d[k]!='canon')return;const c=v.cn[k]||(v.cn[k]={tc:1});c.tc-=dt;c.rc=Math.max(0,(c.rc||0)-dt);
  if(c.tc<=0){let tg=null,bd=DEF.canon.portee;for(const o of un)if(o.s==1&&o.hp>0){const q=Math.abs(o.x-x0);if(q<bd&&o.x>x0-60){bd=q;tg=o}}
   if(tg){c.tc=DEF.canon.cad;c.rc=.35;const T=.9+bd/900;CANON.push({x:x0+14,y:y0-8,x1:tg.x+(tg.ox!=null?(tg.x-tg.ox)*60*T:0),y1:GY-6,t:0,T});snd('boom');fx.push({x:x0+22,y:y0-10,r:16,l:.25,a:.8,c:'#ffd27a'})}}});
 for(const q of CANON){q.t+=dt;if(q.t>=q.T&&!q.fin){q.fin=1;fx.push({x:q.x1,y:GY-12,r:DEF.canon.rayon,l:.45,a:.8,c:'#ff9a3c'});
   for(const o of un)if(o.s==1&&o.hp>0&&Math.abs(o.x-q.x1)<DEF.canon.rayon)degat({o},DEF.canon.deg*(1-.5*Math.abs(o.x-q.x1)/DEF.canon.rayon)*(1+.1*b.t))}}
 for(let i=CANON.length;i--;)if(CANON[i].fin)CANON.splice(i,1)}
function dTour(X,s,k,x,y){if(s)return 0;const d=defs(0)[k],b=S[0];
 if(d=='arc'){const w=(ARCH[0]||[])[k]||{},tire=w.ch>0||w.rel>0,im=Spr.img('assets/defense/'+(tire?'archer_tire':'archer_repos')+'.webp');if(!im.width)return 1;
  const h=tire?42:37,ww=im.width*h/im.height;X.save();X.translate(x,y-2);X.scale(b.dir,1);X.drawImage(im,-ww*.45,-h,ww,h);X.restore();return 1}
 if(d=='canon'){const im=Spr.img('assets/defense/canon.webp'),c=(V(b).cn||[])[k]||{};if(!im.width)return 1;const h=30,ww=im.width*h/im.height,rec=(c.rc||0)*14;
  X.save();X.translate(x-rec*b.dir,y-3);X.scale(b.dir,1);X.drawImage(im,-ww/2,-h,ww,h);X.restore();return 1}
 // emplacement vide : petit drapeau pour montrer qu'on peut y poser quelque chose
 X.save();X.globalAlpha=.75+.25*Math.sin(M.t*3);X.font='bold 15px Fredoka,sans-serif';X.textAlign='center';X.fillText('➕',x,y-4);X.restore();return 1}
function dBoulets(X){const im=Spr.img('assets/defense/boulet.webp');for(const q of CANON){const k=Math.min(1,q.t/q.T),x=q.x+(q.x1-q.x)*k,y=q.y+(q.y1-q.y)*k-Math.sin(k*Math.PI)*90;
 if(im.width)X.drawImage(im,x-5,y-5,10,10);else{X.fillStyle='#111';X.beginPath();X.arc(x,y,5,0,7);X.fill()}}}

// ---------- menu des défenses (clic sur la base, ou bouton « Défenses ») ----------
function menuDef(){const m=document.getElementById('defmenu')||(()=>{const e=document.createElement('div');e.id='defmenu';document.body.appendChild(e);return e})();
 const b=S[0],v=V(b),d=defs(0),n=(TOUR.pos[b.t]||[]).length;
 const lig=(k)=>{const c=d[k];if(c)return`<div class="dl"><b>Tour ${k+1}</b><span>${DEF[c].e} ${DEF[c].n}</span></div>`;
  return`<div class="dl"><b>Tour ${k+1}</b>${['arc','canon'].map(t=>{const D=DEF[t],no=b.bois<D.bois||b.or<D.or||(t=='arc'&&v.stock.arc<1);return`<button ${no?'disabled':''} onclick="poseDef(${k},'${t}')">${D.e} ${D.n} · ${D.or}💰 ${D.bois}🪵${t=='arc'?' + 1 arc':''}</button>`}).join('')}</div>`};
 m.innerHTML=`<div class="dbox"><h3>🏰 ${NOMS[b.t]} : défenses</h3>`+(n?[...Array(n).keys()].map(lig).join(''):`<p>Pas encore de tour. Améliore la base en « ${NOMS[2]} » pour poser des archers ou un canon.</p>`)+
  `<p class="dst">Armurerie : ${Object.keys(ARMES).filter(k=>v.stock[k]).map(k=>ARMES[k].n+' '+v.stock[k]).join(' · ')||'vide'}${armu(0)?'':' (pas encore construite)'}</p><p class="dst">🏹 ${DEF.arc.d} 💣 ${DEF.canon.d}</p><button onclick="document.getElementById('defmenu').hidden=true">Fermer</button></div>`;m.hidden=false}
{const oc=M.onClic;M.onClic=(wx,wy)=>{if(mode=='play'&&!(typeof PL!='undefined'&&PL.on)&&!(typeof INT!='undefined'&&INT.on)){const b=S[0],I=BASE_IMG[b.t];if(Math.abs(wx-b.bx)<I.w*KB*.45&&wy>GY+8-I.h*KB&&wy<GY+14)return menuDef()}oc(wx,wy)}}

// ---------- dessin : soldats (images par pose + arme dans la main) ----------
const SAC=new WeakMap();
function dSoldat(X,u,cam,vw){const jeu=mode=='play'&&!fin,al=jeu?M.al:1,dt=jeu?M.rdt:0;
 const x=u.rx=u.ox==null?u.x:u.ox+(u.x-u.ox)*al,y=u.ry=u.oy==null?u.y:u.oy+(u.y-u.oy)*al;if(x<cam-90||x>cam+vw+90)return;
 const C=SOLD[u.ty],mort=u.etat=='mort',at=u.at;let st=SAC.get(u);if(!st)SAC.set(u,st={fs:u.face||1,m:0});
 st.fs+=((u.face||1)-st.fs)*Math.min(1,dt*20);const fc=Math.abs(st.fs)<.3?.3*(u.face||1):st.fs;
 let p='repos',dx=0,rot=0,al2=u.al??1;
 if(mort){st.m=Math.min(1,st.m+dt*2.5);rot=st.m*1.45;al2*=Math.max(0,1-Math.max(0,at-.95)/.45)}
 else if(u.etat=='dort'){rot=1.5;al2*=.95}
 else if(u.etat=='marche'||u.etat=='porte')p=Math.floor(at*C.pas)%2?'m1':'m2';
 else if(u.etat=='frappe'){const k=(at*(u.cad||TY[u.ty].cad))%1;if(k<.55)p='att';else if(k<.8){p='repos';dx=6}}
 const fi=SPRITE_DE[u.ty]||u.ty,im=Spr.img('assets/soldats/'+fi+'-'+p+'.webp');if(!im.width)return;
 const sc=C.h*(u.boss?1.5:1)/im.height,w=im.width*sc,h=im.height*sc;
 X.save();X.globalAlpha=al2;X.fillStyle='rgba(0,0,0,.18)';X.beginPath();X.ellipse(x,y+1,13,3.5,0,0,7);X.fill();
 X.translate(x+dx*fc,y);X.scale(fc,1);if(rot){X.translate(-w*.1,0);X.rotate(rot)}
 if(u.s)X.filter='saturate(.75) brightness(.9) sepia(.25)'; // l'ennemi : couleurs plus ternes
 // arme derrière ou devant la main
 const P=SOLD[fi].poses[p],arme=u.s?C.armes[Math.min(2,lv(1,C.up))]:u.arme?(ARMES[u.arme]?u.arme:C.armes[Math.min(2,lv(0,C.up))]):null;
 X.drawImage(im,-w/2,-h,w,h);
 if(arme&&!(u.etat=='dort')){const hx=-w/2+P.main[0]*sc,hy=-h+P.main[1]*sc,a=(arme=='arc'?(p=='att'?0:P.a*.5):P.a)*Math.PI/180;
  if(arme=='fronde'){X.save();X.translate(hx,hy);X.rotate(a);X.strokeStyle='#3b2616';X.lineWidth=3;X.beginPath();X.moveTo(0,4);X.lineTo(0,-8);X.lineTo(-5,-15);X.moveTo(0,-8);X.lineTo(5,-15);X.stroke();X.strokeStyle='#7a5230';X.lineWidth=1.6;X.stroke();X.restore()}
  else{const A=ARME_IMG[arme],ai=Spr.img('assets/armes/'+arme+'.webp');if(ai.width){const L=ARME_L[u.ty]*(arme=='arc'?1.1:1),k=L/A.h;X.save();X.translate(hx,hy);X.rotate(a);X.drawImage(ai,-A.w*k/2,-A.gy*k,A.w*k,A.h*k);X.restore()}}}
 X.restore()}

// ---------- dessin : canne à pêche, enclume devant le forgeron, sacs du grenier ----------
function dDevant(X,cam,vw){const b=S[0];dBoulets(X);
 for(const u of un){if(u.s||u.hp<=0||u.ty!='vill')continue;const x=u.rx??u.x,y=u.ry??u.y;if(x<cam-120||x>cam+vw+120)continue;
  if(u.job=='peche'&&u.st=='peche'){const f=u.face||1,hx=x+f*9,hy=y-VH*.52,lv_=u.ta>0?-.4:0,bob=GY+PIED_MARE-BIMG.mare[1]*(1.07-MARE.surf[1])+Math.sin(M.t*3+u.i)*1.5+(u.pt<.6?3:0),tx_=x+f*48,ty_=bob-16+lv_*-14; // le bout de la canne tombe juste au-dessus de l'eau, la ligne est courte
   X.strokeStyle='#2a1a0e';X.lineWidth=3.5;X.beginPath();X.moveTo(hx,hy);X.lineTo(tx_,ty_);X.stroke();X.strokeStyle='#8a5a2b';X.lineWidth=2;X.stroke();
   X.strokeStyle='rgba(240,240,230,.8)';X.lineWidth=1;X.beginPath();X.moveTo(tx_,ty_);X.quadraticCurveTo(tx_+f*4,(ty_+bob)/2,tx_+f*5,bob);X.stroke();
   X.fillStyle='#e8453c';X.beginPath();X.arc(tx_+f*5,bob,2.4,0,7);X.fill()}}
 // (v1.12) les armes ne sont plus montrées dehors : elles sont dans l'armurerie (jeu/armuint.js)
 const G=b.bat.grenier;if(G&&G.done&&G.x>cam-200&&G.x<cam+vw+200){const r=Math.min(1,b.nour/capNour(0)),y=GY+PIED-BIMG.grenier[1]-10;X.fillStyle='#0009';X.fillRect(G.x-30,y,60,6);X.fillStyle='#e8c35a';X.fillRect(G.x-30,y,60*r,6)}}

// ---------- râteliers de l'armurerie : chaque pièce rangée y apparaît ----------
function dPiece(X,k,x,y,h,rot){if(k=='fronde'){X.save();X.translate(x,y);X.rotate(rot);X.strokeStyle='#3b2616';X.lineWidth=3;X.beginPath();X.moveTo(0,h*.45);X.lineTo(0,-h*.05);X.lineTo(-h*.2,-h*.4);X.moveTo(0,-h*.05);X.lineTo(h*.2,-h*.4);X.stroke();X.strokeStyle='#7a5230';X.lineWidth=1.6;X.stroke();X.restore();return}
 const A=ARME_IMG[k],im=Spr.img('assets/armes/'+k+'.webp');if(!A||!im.width)return;const s=h/A.h;X.save();X.translate(x,y);X.rotate(rot);X.drawImage(im,-A.w*s/2,-A.h*s/2,A.w*s,A.h*s);X.restore()}
const RAT_H=48,RAT_PAS=11; // hauteur du râtelier et écart entre deux pièces (px)
function dRateliers(X,x,st){const ks=Object.keys(ARMES).filter(k=>st[k]>0),W=Math.max(90,ks.reduce((a,k)=>a+Math.min(st[k],ARMU.max)*RAT_PAS+14,6)),x0=x-W/2,y=GY+6;
 X.fillStyle='rgba(0,0,0,.22)';X.beginPath();X.ellipse(x,y,W/2+8,5,0,0,7);X.fill();
 const bois=(a,b,c,d)=>{X.fillStyle='#2b1a0e';X.fillRect(a-1.5,b-1.5,c+3,d+3);X.fillStyle='#8a5a32';X.fillRect(a,b,c,d);X.fillStyle='#a8743f';X.fillRect(a,b,c,Math.min(2,d))};
 bois(x0,y-RAT_H,6,RAT_H);bois(x0+W-6,y-RAT_H,6,RAT_H);bois(x0-3,y-RAT_H+4,W+6,5); // deux montants et la barre du haut (les armes y sont accrochées)
 let cx=x0+14;for(const k of ks){const n=Math.min(st[k],ARMU.max);for(let i=0;i<n;i++)dPiece(X,k,cx+i*RAT_PAS,y-RAT_H*.47,RAT_H*(k=='arc'||k=='lance'?.95:.85),.06);cx+=n*RAT_PAS+14}
 bois(x0-3,y-12,W+6,4)} // barre du bas, devant les manches

// ---------- branchements ----------
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{od(X,cam,vw);if(mode!='play'&&mode!='pause')return;if(typeof INT!='undefined'&&INT.vue)return;dDevant(X,cam,vw)}}
{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode!='play'||fin)return;const b=S[0];if(b.t>=BASE_IMG.length)b.t=BASE_IMG.length-1;
 const v=V(b),A=armu(0);if(A&&!v.armu){v.armu=1;for(const k in ARMU.depart)v.stock[k]+=ARMU.depart[k]}
 b.nour=Math.min(b.nour,capNour(0));for(const q of POIS)q.t+=dt;for(let i=POIS.length;i--;)if(POIS[i].t>=POIS[i].d)POIS.splice(i,1);

 for(const u of un)if(!u.s&&!u.v12&&(u.ty=='guer'||u.ty=='fron')){u.v12=1;if(!A)u.arme=voulue(0,u.ty)} // sans armurerie, les recrues viennent avec leur propre arme
 const d=defs(0);d.forEach((x,k)=>{if(x=='arc_vide'&&v.stock.arc>0){v.stock.arc--;d[k]='arc'}});majDefenses(dt)}}
// bouton « Défenses » (onglet Construire) et métiers (onglet Villageois)
{const s=S[0];bouton(2,menuDef,()=>L('🏰 Défenses de la base','🏰 Défenses'),()=>0);
 bouton(0,()=>buy('vill','forge'),()=>!bati(0,'forge')?L('🔒 Forgeron (Forge)','🔒🔨'):un.some(u=>u.s==0&&u.job=='forge'&&u.hp>0)?L('✔ Forgeron','✔🔨'):L('🔨 Forgeron · 25 💰','🔨 25💰'),()=>!peut(0,'vill','forge'));
 bouton(0,()=>buy('vill','peche'),()=>!bati(0,'mare')?L('🔒 Pêcheur (Mare)','🔒🎣'):L('🎣 Pêcheur · 25 💰','🎣 25💰'),()=>!peut(0,'vill','peche'))}
// la réserve de nourriture affiche sa limite
{const oh=hud;hud=function(){oh();const e=$('n');if(e)e.textContent=Math.floor(S[0].nour)+'/'+capNour(0)}}

// ---------- VEILLE (v1.12) : ce qui arrive (prochaine salve) et qui est prêt (bandeau), sous la barre du haut ----------
// prêt = soldat qui a son arme (ou qui en trouvera une à l'armurerie à l'alarme) ; les chamans et cavaliers sont toujours prêts
const NOM_SALVE={guer:'fantassin',fron:'tireur',sham:'chaman',dino:'cavalier'};
function etatPrets(){const b=S[0],sol=un.filter(u=>u.s==0&&u.hp>0&&u.ty!='vill'),arm=sol.filter(u=>u.ty=='guer'||u.ty=='fron'),A=depot(0);
 const r={n:sol.length,pr:sol.length-arm.length,eq:0,sans:0,cause:'',act:null};
 if(!A){r.pr=sol.length;return r} // pas d'armurerie ni de forge : les recrues viennent avec leur propre arme
 const v=V(b),st={...v.stock};
 for(const u of arm){if(u.st=='equipe'){r.eq++;continue}if(u.arme){r.pr++;continue}
  const L=SOLD[u.ty].armes,top=L.indexOf(voulue(0,u.ty));let k=null;for(let i=top;i>=0;i--)if(st[L[i]]>0){k=L[i];break}
  if(k){st[k]--;r.pr++}else r.sans++}
 if(r.sans){const k=besoin(0),R=k&&ARMES[k];
  if(!bati(0,'forge')){r.cause='construis une forge';r.act=()=>{onglet=2;hud()}}
  else if(!un.some(u=>u.s==0&&u.job=='forge'&&u.hp>0)){r.cause='pas de forgeron';r.act=()=>{onglet=0;hud()}}
  else if(R){const m=[];for(const[c,ic]of[['bois','🪵'],['fer','fer'],['argent','argent']])if(b[c]<R[c])m.push(Math.ceil(R[c]-b[c])+' '+ic);
   r.cause=m.length?'manque '+m.join(', '):'en forge';r.act=()=>(typeof ouvreForgeInt=='function'?ouvreForgeInt():ouvreForge())}
  else{r.cause='en forge';r.act=()=>(typeof ouvreForgeInt=='function'?ouvreForgeInt():ouvreForge())}}
 if(r.eq&&!r.act)r.act=()=>{if(armu(0)&&typeof ouvreArmuInt=='function')ouvreArmuInt()};
 return r}
const VEIL={act:null,tS:'',tP:''};
{const oh=hud;hud=function(){oh();const vS=$('vS'),vP=$('vP');if(!vS)return;
 // 1) prochaine salve : composition + compte à rebours (clignote dans les 15 dernières secondes)
 let tS='',al=0;
 if(SOLO&&SV.n<SV.liste.length&&!SV.file.length&&!SV.enc){const c=SV.liste[SV.n],der=SV.n+1==SV.liste.length,mm=Math.max(0,Math.ceil(SV.t));
  tS=`🌫 Salve ${SV.n+1}/${SV.liste.length} dans <b>${Math.floor(mm/60)}:${String(mm%60).padStart(2,'0')}</b> : `+c.map(([ty,n])=>`${n} ${EMO[ty]||''} ${NOM_SALVE[ty]||ty}${n>1?'s':''}`).join(' · ')+(der?' · 👑 le chef':'');al=mm<=15}
 else if(SOLO&&(SV.file.length||SV.enc))tS=`⚔ Salve ${SV.n}/${SV.liste.length} en cours`;
 if(tS!==VEIL.tS){VEIL.tS=tS;vS.innerHTML=tS}vS.classList.toggle('alerte',!!al);
 // 2) soldats prêts
 const r=etatPrets();let tP='';
 if(r.n){tP=`🛡️ <b class="${r.pr>=r.n?'ok':''}">${r.pr}/${r.n}</b> prêt${r.pr>1?'s':''}`+(SOLO?` · ${GARN.o=='repli'?'↩ repli':'🚩 tenir'}`:'')+(r.eq?` · ${r.eq} à l’armurerie`:'')+(r.sans?` · <span class="ko">${r.sans} sans arme : ${r.cause}</span>`:'')}
 if(tP!==VEIL.tP){VEIL.tP=tP;vP.innerHTML=tP}VEIL.act=r.act;vP.style.cursor=r.act?'pointer':'default'}}
{const vP=$('vP');if(vP)vP.onclick=()=>{if(VEIL.act){snd('ui');VEIL.act()}};const vS=$('vS');if(vS)vS.onclick=()=>{onglet=1;hud()}}
