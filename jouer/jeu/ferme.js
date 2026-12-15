// ===== FERME (v1.12) : grande grange + éolienne de pompage, dessinées et animées par le moteur Haine-Gine =====
// Les éléments (assets/ferme/*.webp) viennent d'un atlas ChatGPT ; le moteur les assemble ici.
// Tout est en px du monde, origine = milieu du pied du bâtiment (y négatif = vers le haut). Change les nombres ici pour retoucher.
const FERME={
 W:206,          // largeur de la grange
 mur:100,        // hauteur des murs (jusqu'à la poutre)
 toit:78,        // hauteur du pignon au-dessus des murs
 debord:14,      // le toit dépasse des murs
 socle:16,       // soubassement en pierre
 porte:[84,84],  // grande porte double (largeur, hauteur)
 fenetre:[38,34],fenY:-70,fenX:68,
 fenil:[34,40],fenilY:-140,
 eol:{x:150,tour:150,larg:72,plat:86,tete:52,r:52,queue:66}, // éolienne : x du centre de la tour, hauteur de la tour, largeurs, rayon du rotor
 fumier:{x:-138,w:62,h:34},
 Wt:392,Ht:262   // encombrement total (placement, clic)
};
const FMI=n=>Spr.img('assets/ferme/'+n+'.webp'),FMOK=n=>{const i=FMI(n);return i.width?i:null};
const FPAT={};const fPat=(X,n,k)=>{const i=FMOK(n);if(!i)return null;const c=n+k;if(!FPAT[c]){const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(i.width*k));cv.height=Math.max(1,Math.round(i.height*k));cv.getContext('2d').drawImage(i,0,0,cv.width,cv.height);FPAT[c]=X.createPattern(cv,'repeat')}return FPAT[c]};
const fImg=(X,n,x,y,w,h)=>{const i=FMOK(n);if(!i)return;if(h==null)h=w*i.height/i.width;X.drawImage(i,x,y,w,h)};

// éolienne (atlas assets/eolienne/) : tour, plateforme, tête, rotor COMPLET qui tourne avec le vent (AIR.ang), queue, tige de pompage qui monte et descend
const EI=n=>Spr.img('assets/eolienne/'+n+'.webp'),EOK=n=>{const i=EI(n);return i.width?i:null};
const EPAT={},ePat=(X,n,k)=>{const i=EOK(n);if(!i)return null;const c=n+k;if(!EPAT[c]){const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(i.width*k));cv.height=Math.max(1,Math.round(i.height*k));cv.getContext('2d').drawImage(i,0,0,cv.width,cv.height);EPAT[c]=X.createPattern(cv,'repeat')}return EPAT[c]};
const eImg=(X,n,x,y,w,h)=>{const i=EOK(n);if(!i)return;if(h==null)h=w*i.height/i.width;X.drawImage(i,x,y,w,h)};
function eolienne(X,t){const E=FERME.eol,x=E.x,a=typeof AIR!='undefined'?AIR.ang:t*.4,f=typeof AIR!='undefined'?AIR.f:0,top=-E.tour,hub=top-E.tete*.55;
 eImg(X,'queue',x+8,hub-26,E.queue); // gouvernail derrière
 const tg=EOK('tige');if(tg){const dy=Math.sin(a*2)*5;X.drawImage(tg,x-4,hub+8+dy,8,Math.max(10,-94-(hub+8)))} // tige de pompage (va-et-vient)
 eImg(X,'tour',x-E.larg/2,top,E.larg,E.tour);
 eImg(X,'echelle',x-E.larg/2-6,top+10,18,E.tour-12);
 eImg(X,'plateforme',x-E.plat/2,top-E.plat*.24,E.plat);
 eImg(X,'tete',x-E.tete*.56,top-E.tete*.84,E.tete*1.12,E.tete*.84*1.0);
 const R=EOK('rotor');if(R){X.save();X.translate(x,hub);X.rotate(a);X.drawImage(R,-E.r,-E.r,E.r*2,E.r*2);X.restore()}
 if(f>.45){X.save();X.globalAlpha=(f-.45)*.4;X.strokeStyle='#d9b98a';X.lineWidth=E.r*.45;X.beginPath();X.arc(x,hub,E.r*.66,0,7);X.stroke();X.restore()} // flou de vitesse
 eImg(X,'moyeu',x-E.r*.2,hub-E.r*.2,E.r*.4,E.r*.4)}

// l'eau : le tuyau verse dans l'abreuvoir quand l'éolienne tourne
// RACCORD de l'éolienne (atlas ChatGPT, bois + ferraille) : la tige de pompage descend dans le corps de pompe posé entre les pieds de la tour,
// un tuyau en bois cerclé de fer part de la pompe, traverse le pied de la tour (collier riveté) et se termine par un coude en fer au-dessus de l'abreuvoir.
// Quand l'éolienne tourne, l'eau coule du coude dans l'abreuvoir.
const RAC={pompe:[35,48],tuyauY:-40,tuyauH:11,coude:[22,15],abreuvoir:{dx:8,w:62,h:28}}; // tailles en px du monde
const racc=()=>{const E=FERME.eol,ax=E.x+E.larg/2+RAC.abreuvoir.dx,fin=ax+14;return{E,ax,fin,bec:[fin+RAC.coude[0]*.74,RAC.tuyauY+RAC.coude[1]-RAC.tuyauH/2+1]}};
// RACCORD (disposition d'origine, gardée telle quelle) : corps de pompe accroché à la tour, tuyau horizontal jusqu'au tuyau coudé, qui verse dans l'abreuvoir.
// Seules les textures changent : pièces de l'atlas ChatGPT (bois cerclé de fer, ferraille rivetée).
function pompe(X,t){const E=FERME.eol,x=E.x+E.larg/2+6,f=typeof AIR!='undefined'?AIR.f:0,cx=E.x,py=-80,tx=x+3;
 // même disposition qu'avant ; le tuyau et le bloc ont maintenant EXACTEMENT la texture du tuyau qui verse l'eau (bois cerclé de fer, assets/eolienne/tuyau.webp)
 const td=EOK('tuyau_droit');if(td){const L=tx-cx+4,n=Math.max(1,Math.round(L/24));for(let k=0;k<n;k++)X.drawImage(td,cx-2+k*L/n,py-6,L/n+.5,12)}
 eImg(X,'bloc_pompe',cx-11,py-15,22,28);
 eImg(X,'abreuvoir',x+2,-26,62,28);eImg(X,'tuyau',x-6,-86,30);
 // l'eau : un filet qui sort du coude et tombe dans l'abreuvoir, plus fort quand le vent souffle
 if(f>.12){const k=Math.min(1,(f-.12)*1.8),sx=x+19,sy=-36,fond=-22;X.save();
  const g=X.createLinearGradient(0,sy,0,fond);g.addColorStop(0,'rgba(170,215,245,.95)');g.addColorStop(1,'rgba(200,235,255,.75)');X.fillStyle=g;
  const w=1.2+1.6*k;X.beginPath();X.moveTo(sx-w/2,sy);for(let yy=sy;yy<=fond;yy+=2){X.lineTo(sx-w/2+Math.sin(yy*.6+t*18)*.5,yy)}for(let yy=fond;yy>=sy;yy-=2){X.lineTo(sx+w/2+Math.sin(yy*.6+t*18+1)*.5,yy)}X.closePath();X.globalAlpha=.4+.6*k;X.fill();
  X.fillStyle='rgba(235,248,255,.9)';for(let q=0;q<4;q++){const p=(t*2.6+q/4)%1;X.fillRect(sx-.6,sy+p*(fond-sy),1.2,2)} // reflets qui descendent
  for(let q=0;q<5;q++){const p=(t*2.2+q/5)%1,a=q*1.26;X.globalAlpha=(1-p)*k;X.beginPath();X.arc(sx+Math.cos(a)*p*7,fond-Math.sin(p*Math.PI)*5,1.1,0,7);X.fill()} // éclaboussures
  X.globalAlpha=.5*k;X.strokeStyle='rgba(235,248,255,.8)';X.lineWidth=1;for(let q=0;q<2;q++){const p=(t*1.5+q/2)%1;X.beginPath();X.ellipse(sx,fond+1,3+p*9,1+p*2,0,0,7);X.stroke()} // ronds dans l'eau
  X.restore()}
 eImg(X,'seau',x+66,-24,22)}

// lanterne : allumée la nuit, avec un halo
function lanterne(X,x,y,t){eImg(X,'lanterne',x-7,y,14);const ob=typeof obsc=='function'?obsc():0;if(ob<.05)return;const f=.85+.15*Math.sin(t*9);
 X.save();X.globalCompositeOperation='lighter';const g=X.createRadialGradient(x,y+18,2,x,y+18,70);g.addColorStop(0,`rgba(255,190,90,${.45*ob*f})`);g.addColorStop(1,'rgba(255,150,60,0)');X.fillStyle=g;X.fillRect(x-70,y-52,140,140);X.restore()}

// mouches autour du tas de fumier
function mouches(X,x,y,t){X.save();for(let k=0;k<6;k++){const ph=k*1.7,mx=x+Math.sin(t*(2.1+k*.37)+ph)*20+Math.sin(t*5.3+ph)*4,my=y-16+Math.cos(t*(2.7+k*.29)+ph)*10+Math.sin(t*7+ph)*2;
 X.globalAlpha=.55;X.fillStyle='#e8eef5';X.beginPath();X.ellipse(mx-1,my-1.6,1.8,1,.5+Math.sin(t*60+k)*.4,0,7);X.ellipse(mx+1,my-1.6,1.8,1,-.5-Math.sin(t*60+k)*.4,0,7);X.fill(); // ailes qui battent
 X.globalAlpha=1;X.fillStyle='#1b1510';X.beginPath();X.arc(mx,my,1.4,0,7);X.fill()}X.restore()}

// herbe et buissons qui plient avec le vent
function plie(X,n,x,y,w,ph,t){const i=FMOK(n);if(!i)return;const h=w*i.height/i.width,f=typeof AIR!='undefined'?AIR.f*AIR.dir:0,s=(Math.sin(t*1.6+ph)*.03+f*.12);
 X.save();X.translate(x,y);X.transform(1,0,-s,1,0,0);X.drawImage(i,-w/2,-h,w,h);X.restore()}

// la grange complète (appelée par batiment() dans decor.js à la place de l'ancienne image)
function fermeDessin(X,t){const F=FERME,W=F.W,Hm=F.mur,y0=0;t=t??(M.t||0);
 // éolienne et pompe derrière la grange
 eolienne(X,t);
 // murs en bardage rouge
 const B=fPat(X,'bardage',.3);X.fillStyle=B||'#8a2a20';X.fillRect(-W/2,-Hm,W,Hm);
 // pignon (triangle de façade) et toit qui déborde
 fImg(X,'pignon',-W/2-F.debord,-Hm-F.toit+2,W+F.debord*2,F.toit);
 fImg(X,'poutre',-W/2-8,-Hm-6,W+16,14);
 // soubassement en pierre
 const P=fPat(X,'pierre_bat',.52); // même pierre et même échelle que la Tour de garde
X.fillStyle=P||'#9b8f78';X.fillRect(-W/2-2,-F.socle,W+4,F.socle);
 X.strokeStyle='#2a1a10';X.lineWidth=2;X.strokeRect(-W/2,-Hm,W,Hm);
 // fenêtres, trappe du fenil, grande porte au milieu
 for(const s of[-1,1])fImg(X,'fenetre',s*F.fenX-F.fenetre[0]/2,F.fenY-F.fenetre[1]/2,F.fenetre[0],F.fenetre[1]);
 fImg(X,'fenil',-F.fenil[0]/2,F.fenilY-F.fenil[1]/2,F.fenil[0],F.fenil[1]);
 fImg(X,'porte',-F.porte[0]/2,-F.porte[1],F.porte[0],F.porte[1]);
 // tas de fumier + mouches, pompe et abreuvoir, foin, sac
 const Fm=F.fumier;fImg(X,'fumier',Fm.x-Fm.w/2,-Fm.h+3,Fm.w,Fm.h);mouches(X,Fm.x,-Fm.h*.6,t);
 pompe(X,t);
 fImg(X,'foin',-W/2+6,-30,46);fImg(X,'sac',W/2-40,-28*189/178+3,28); // sac posé sur le sol
 eImg(X,'outils',F.porte[0]/2+8,-56,30);eImg(X,'cloture',-W/2-110,-30,46);eImg(X,'cloture',-W/2-150,-30,42);
 lanterne(X,-F.porte[0]/2-12,-F.mur+8,t);
 // verdure et pierres au pied, comme les autres bâtiments
 plie(X,'herbe',-W/2-14,4,40,1,t);plie(X,'buisson',-62,6,52,2,t);plie(X,'herbe',58,5,36,3,t);plie(X,'buisson',W/2+6,6,46,4,t);plie(X,'herbe',FERME.eol.x+64,4,34,5,t);
 fImg(X,'pierres',-W/2-62,-14,44);fImg(X,'rocher',FERME.eol.x-30,-20,34)}

// préchargement
setTimeout(()=>{try{['tour','plateforme','tete','rotor','moyeu','queue','tige','tuyau_droit','bloc_pompe','abreuvoir','echelle','cloture','outils','seau','lanterne'].forEach(EI);['bardage','toit','poutre','porte','pierre_bat','fenetre','pignon','fenil','pale','moyeu','treillis','queue','pompe','fumier','foin','sac','buisson','herbe','rocher','pierres'].forEach(FMI)}catch(e){}},0);

// ===== ARROSAGE : le fermier remplit un seau à l'abreuvoir (l'eau vient de l'éolienne) et arrose ses parcelles =====
// Une terre arrosée pousse plus vite et devient plus sombre ; elle sèche avec le temps.
const ARROSE={
 seche:75,     // secondes pour qu'une parcelle arrosée redevienne sèche
 sec:.45,      // vitesse de pousse d'une terre complètement sèche (45 %)
 seuil:.35,    // en dessous, le fermier va chercher de l'eau avant de travailler la parcelle
 remplit:2.2,  // secondes pour puiser l'eau dans l'abreuvoir
 duree:2.4,    // secondes pour arroser une parcelle
 pluie:20};    // sous une pluie forte, une parcelle sèche est trempée en 20 s
const FEAU=[]; // gouttes d'eau (même moteur que la douche des maisons : gouttes qui tombent, rebondissent et éclaboussent)
const sensF=s=>s?-1:1; // la ferme ennemie est dessinée en miroir
const abreuvoirX=s=>{const F=S[s].bat.ferme,{ax}=racc();return F.x+sensF(s)*(ax-8)}; // il se met juste devant l'abreuvoir, face à lui, et puise dedans
const becF=s=>{const F=S[s].bat.ferme,{ax}=racc();return[F.x+sensF(s)*(ax+RAC.abreuvoir.w*.5),GY+PIED-RAC.abreuvoir.h+6]}; // surface de l'eau dans l'abreuvoir
const mainF=u=>[(u.rx??u.x)+(u.face||1)*11,(u.ry??u.y)-22];
function eauFerme(dt){
 for(const u of un){if(u.job!='nour'||u.hp<=0)continue;
  // il s'avance jusqu'à l'abreuvoir (même profondeur que la ferme) pour puiser, puis revient sur le chemin
  {const cible=u.st=='remplit'?GY+PIED+3:GY;u.y+=(cible-u.y)*Math.min(1,dt*6)}
  if(u.st=='remplit'&&FEAU.length<220){const p=f2Prog(u,ARROSE.remplit);if(p>.38&&p<.62||p>.75&&Math.random()<.3){const fc=u.face||1,bx=u.x+fc*(16+Math.random()*14),by=GY+PIED-RAC.abreuvoir.h+8;for(let j=0;j<2;j++)FEAU.push({x:bx,y:by,vx:(Math.random()-.5)*60,vy:-60-Math.random()*60,r:.9+Math.random()*.7,t:0,sol:by+2})}} // le seau plonge : éclaboussures, puis il dégouline
  if(u.st=='arrose'&&FEAU.length<220){const p=f2Prog(u,ARROSE.duree);if(p>.2&&p<.88){const[hx,hy]=bordSeau(u),d=u.face||1;for(let j=0;j<3;j++)FEAU.push({x:hx,y:hy,vx:d*(25+Math.random()*35),vy:-5+Math.random()*25,r:1+Math.random()*1,t:0,sol:GY+2})}}}
 for(let i=FEAU.length-1;i>=0;i--){const g=FEAU[i];g.t+=dt;g.vy+=700*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;
  if(g.y>g.sol){if(g.r>1.3&&FEAU.length<220&&Math.random()<.5)FEAU.push({x:g.x,y:g.sol-1,vx:(Math.random()-.5)*70,vy:-50-Math.random()*40,r:.8,t:0,sol:g.sol+1});FEAU.splice(i,1)}else if(g.t>3)FEAU.splice(i,1)}}
function abreuvoirDevant(X){for(const u of un){if(u.job!='nour'||u.st!='remplit'||u.hp<=0)continue;const F=S[u.s].bat.ferme;if(!F)continue;const i=EOK('abreuvoir');if(!i)continue;const{ax}=racc(),A=RAC.abreuvoir;
 X.save();X.translate(F.x,GY+PIED);X.scale(sensF(u.s),1);X.beginPath();X.rect(ax+6,-A.h*.55,A.w,A.h);X.clip();X.drawImage(i,ax,-A.h+2,A.w,A.h);X.restore()}}
function eauFermeDessin(X){abreuvoirDevant(X);if(!FEAU.length)return;X.save();X.fillStyle='rgba(196,232,255,.9)';X.beginPath();for(const g of FEAU)if(!g.graine){X.moveTo(g.x+g.r,g.y);X.ellipse(g.x,g.y,g.r*.8,g.r*1.3,0,0,7)}X.fill();X.fillStyle='#c9a45a';X.beginPath();for(const g of FEAU)if(g.graine){X.moveTo(g.x+g.r,g.y);X.arc(g.x,g.y,g.r,0,7)}X.fill();X.restore()}
// le seau dans la main du fermier (plein : on voit l'eau ; en arrosant il le penche)
function seauFermier(X,u){return; // le seau fait partie des images du fermier (jeu/ferme.js, F2SM/F2P/F2V)
if(u.job!='nour'||u.hp<=0||u.dedans||u.st=='arrose'||!(u.seau||u.st=='remplit'||u.st=='seau'))return;const i=EOK('seau');if(!i)return;const w=13,h=w*i.height/i.width;
 if(u.st=='remplit'){const[bx]=becF(u.s),r=1-Math.max(0,u.tm)/ARROSE.remplit;X.drawImage(i,bx-w/2,GY-h+1,w,h);X.fillStyle='rgba(120,180,220,.9)';X.fillRect(bx-w*.33,GY-h*.62*r-2,w*.66,2);return} // seau posé sous le tuyau, il se remplit
 const[hx,hy]=mainF(u),pen=Math.sin((M.t||0)*6+u.i)*.08;
 X.save();X.translate(hx,hy);X.rotate(pen);X.drawImage(i,-w/2,0,w,h);if(u.seau){X.fillStyle='rgba(120,180,220,.9)';X.fillRect(-w*.33,h*.36,w*.66,2)}X.restore()}
// terre arrosée : plus sombre (dessiné dans le champ, jeu/decor.js)
function champHumide(X,s,cx,cote=0){const P=parcs(s);for(let i=cote*PSIDE;i<(cote+1)*PSIDE&&i<P.length;i++){const e=P[i].eau??.5;if(e<.05)continue;X.save();X.globalAlpha=.38*Math.min(1,e);X.fillStyle='#2b1a0e';X.beginPath();X.ellipse(cx+((i%PSIDE)-(PSIDE-1)/2)*PARCW/1.3,GY+3,PARCW*.42/1.3,4,0,0,7);X.fill();X.restore()}}
{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode=='play'&&!fin)eauFerme(dt)}}

// ===== NOUVEAU FERMIER (planche ChatGPT, assets/fermier2/) =====
// Toutes les images sont posées sur la même toile (440 x 340, pieds en (190, 336)) : elles s'enchaînent sans saut.
// Marche (16 images) et coup de houe (12 images) : poses ChatGPT + images intermédiaires du moteur (outils-animation/animer.py).
// Entre deux gestes différents, l'ancien s'efface en fondu (système Haine-Gine).
const F2={dir:'assets/fermier2/',ax:190,ay:336,k:65/298, // même échelle que le bûcheron et le mineur qui marchent (TRAV : 66 et 63 px de haut)
 pas:64, // pas : px parcourus pour un cycle de marche complet
 bord:[272,238]}; // bord du seau penché dans l'image : l'eau sort de là
const F2I=n=>Spr.img(F2.dir+'f_'+n+'.webp');
const F2N=(n,c)=>Array.from({length:c},(_,i)=>n+'_'+String(i+1).padStart(2,'0')),F2M=F2N('marche',16),F2F=F2N('frappe',12),
 F2SM=F2N('seaumarche',16),F2SAC=F2N('sacmarche',16),F2FOIN=F2N('foinmarche',16), // vrais cycles de marche (8 poses ChatGPT, jambe droite puis gauche) + images intermédiaires du moteur
 F2P=F2N('puise',9),F2V=F2N('verse',5); // seau : marche avec le seau plein, puiser dans l'abreuvoir, verser sur les plantes
const F2B=new WeakMap();
// coup de houe : levée lente (0 -> 4), coup rapide (4 -> 8), arrêt à l'impact, retour (8 -> 12)
const f2Frappe=c=>c<.5?Math.floor(c/.5*4):c<.6?4+Math.floor((c-.5)/.1*4):c<.75?8:8+Math.min(3,Math.floor((c-.75)/.25*4));
function f2But(u,B,dt){const mv=Math.abs((u.x)-(B.lx??u.x));B.lx=u.x;B.dist=(B.dist||0)+mv;
 if(u.etat=='mort')return'dort';
 if(u.etat=='dort'&&!(typeof auFeu=='function'&&auFeu(u)))return'dort';
 if(u.st=='remplit')return'P';if(u.st=='arrose')return'V';
 if(u.etat=='frappe'&&u.st=='recolte'){if(!u.soin)return'accroupi';const p=parcs(u.s)[u.pcn];if(p&&p.g<.2)return'seme';return'F'}
 const porteFoin=u.port=='nour'&&u.cult=='ble'; // botte de foin (blé) dans les bras, sac pour le reste
 if(mv>.05){B.repos=0;return u.port=='nour'?(porteFoin?'FOIN':'SAC'):u.seau?'SM':'M'}
 B.repos=(B.repos||0)+dt;return B.repos<.15&&(B.cur=='M'||B.cur=='SAC'||B.cur=='SM'||B.cur=='FOIN')?B.cur:u.port=='nour'?(porteFoin?'foin':'sac'):u.seau?'seau_repos':'idle'}
const f2Prog=(u,T)=>Math.max(0,Math.min(1,1-(u.tm??0)/T));
function f2Img(u,B,n){if(n=='M')return F2I(F2M[Math.floor(B.dist/F2.pas*16)%16]);if(n=='SM')return F2I(F2SM[Math.floor(B.dist/F2.pas*16)%16]);if(n=='SAC')return F2I(F2SAC[Math.floor(B.dist/F2.pas*16)%16]);if(n=='FOIN'){const i=F2I(F2FOIN[Math.floor(B.dist/F2.pas*16)%16]);return i.width?i:F2I('foin')}
 if(n=='P')return F2I(F2P[Math.min(8,Math.floor(f2Prog(u,ARROSE.remplit)*9))]);
 if(n=='V'){const p=f2Prog(u,ARROSE.duree);return F2I(F2V[p<.25?Math.floor(p/.25*4):p<.85?4:Math.max(0,4-Math.floor((p-.85)/.15*4))])}if(n=='F')return F2I(F2F[f2Frappe((u.at*(u.cad||.85))%1)]);return F2I(n)}
function dFermier2(X,u,cam,vw){if(u.dedans||u.dansA)return 1;const test=F2I('idle');if(!test.width){u.rx=u.x;u.ry=u.y;return 1} // images pas encore chargées : rien (l'ancien fermier n'existe plus)
 const dt=mode=='play'&&!fin?M.rdt:0;let B=F2B.get(u);if(!B)F2B.set(u,B={cur:'idle',prev:null,f:1,fs:u.face||1,ph:Math.random()*6});
 const but=f2But(u,B,dt);if(but!=B.cur){B.prev=B.cur;B.cur=but;B.f=0}B.f=Math.min(1,B.f+dt/.22);
 const x=u.x,y=u.y;u.rx=x;u.ry=y;if(x<cam-90||x>cam+vw+90)return 1;
 B.fs+=(u.face-B.fs)*Math.min(1,dt*10);const fc=Math.abs(B.fs)<.25?.25*(u.face||1):B.fs,ua=u.al??1,k=F2.k;
 const marche=B.cur=='M'||B.cur=='SAC'||B.cur=='SM'||B.cur=='FOIN',bob=0, // le haut-bas du corps est déjà dans le cycle de marche
 resp=B.cur=='idle'||B.cur=='dort'?1+.012*Math.sin((M.t||0)*1.8+B.ph):1;
 X.save();X.globalAlpha=ua*.9;X.fillStyle='rgba(0,0,0,.18)';X.beginPath();X.ellipse(x,y+1,(B.cur=='dort'?30:20)*VH/72,3.5*VH/72,0,0,7);X.fill();X.restore();
 const dessine=(n,a)=>{if(!n||a<=.01)return;const im=f2Img(u,B,n);if(!im.width)return;X.save();X.globalAlpha=a*ua;X.translate(x,y+1+(n==B.cur?bob:0));X.scale(fc,resp);X.drawImage(im,-F2.ax*k,-F2.ay*k,im.width*k,im.height*k);X.restore()};
 const e=B.f*B.f*(3-2*B.f);if(B.prev&&e<1)dessine(B.prev,1-e);dessine(B.cur,B.prev?Math.min(1,e*1.6):1);
 if(B.cur=='seme'&&mode=='play'&&Math.random()<dt*6)FEAU.push({x:x+fc*16,y:y-20,vx:fc*20,vy:-10,r:.9,t:0,sol:GY+2,graine:1}); // graines qui tombent
 return 1}
// position du bec de l'arrosoir dans le monde
const bordSeau=u=>{const fc=u.face||1;return[u.x+fc*(F2.bord[0]-F2.ax)*F2.k,u.y+1+(F2.bord[1]-F2.ay)*F2.k]};
setTimeout(()=>{try{['idle','seme','foin','sac','accroupi','assis','dort','seau_repos','pret',...F2M,...F2F,...F2SM,...F2SAC,...F2FOIN,...F2P,...F2V].forEach(F2I)}catch(e){}},0);

// ===== LÉGUMES DANS LA GRANGE : sans grenier, ils se rangent mal et pourrissent =====
// Le foin (blé) se garde bien dans la grange. Les autres récoltes, sans grenier, s'y entassent : place limitée, et elles pourrissent.
// Vite, construire un grenier.
const GRANGE={cap:60,     // légumes que la grange peut garder au maximum
 pourrit:1/140};          // part qui pourrit par seconde (environ la moitié en 100 s)
function grangeMaj(dt){for(const b of S){if(!b.gStock)continue;b.gStock=Math.min(b.gStock,b.nour); // ce qui a été dépensé ne pourrit plus
 const perte=b.gStock*GRANGE.pourrit*dt;b.gStock-=perte;b.nour=Math.max(0,b.nour-perte);if(bati(b.s,'grenier')&&b.gStock>0){} if(b.gStock<.05)b.gStock=0}}
{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode=='play'&&!fin)grangeMaj(dt)}}
