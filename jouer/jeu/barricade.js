// ===== BARRICADE (v1.12, nouveau système) =====
// 1) Une LIGNE DE DÉFENSE que le joueur pose où il veut entre BARR.min et BARR.max devant sa base. 3 niveaux : palissade en bois, palissade renforcée, rempart de pierre.
// 2) Les Hadlathen (ordre « Tenir ») montent sur le rempart : ils tirent plus loin et prennent moitié moins de dégâts. Au niveau 3, des gardes montent aussi dans la TOUR au pied de la porte.
// 3) La PORTE s'ouvre pour tes troupes et reste fermée devant l'ennemi, qui doit la défoncer.
// 4) Brèche : le rempart tombé garde son niveau ; les bûcherons le réparent entre les salves (bois ; bois + or pour la pierre). Au niveau 3, une BARRICADE DE SECOND PLAN tient encore derrière.
// 5) OBSTACLES devant le rempart : pieux (blessent) et fossé (ralentit, presque bloquant pour les cavaliers).
// Dessin : tout est dessiné et animé par le moteur (torches, bannières, porte, herse, fumée, vue en coupe de la tour). L'ancienne image de barricade n'est plus utilisée.
const OBS_D={pieux:'pieux',fosse:'fossé'};
// ---------- archers sur le rempart et gardes dans la tour ----------
// géométrie du rempart (px du monde) : W largeur, H hauteur, plat = hauteur de la plateforme / du chemin de ronde
const GEO={1:{W:340,H:205,plat:128},2:{W:350,H:220,plat:134},3:{W:320,H:200,plat:196},tour:{W:96,H:300,top:293,porte:44}};
const murLargeur=s=>{const m=S[s].mur;return(GEO[Math.max(1,Math.min(3,m.lv||1))]).W};
// places en hauteur : ax = où il monte (échelle de la plateforme, ou porte de la tour). Il grimpe, puis marche jusqu'à sa place.
const postesMur=s=>{const m=S[s].mur,R=MUR[m.lv];if(!R||m.ch&&!m.lv||m.hp<=0)return[];const x=murx0(s),d=S[s].dir,G=GEO[m.lv],W=G.W,P=[],ech=x-d*(W/2+16),tx=x-d*(W/2+GEO.tour.W/2+6);
 for(let k=0;k<R.arch;k++)P.push({x:x-d*W*.32+d*k*(W*.62/Math.max(1,R.arch-1)),y:GY-G.plat,ax:m.lv>=3?tx:ech,tour:m.lv>=3?1:0}); // plateforme (1-2) ou chemin de ronde (3), on y accède par l'échelle ou par la tour
 for(let k=0;k<(R.tour||0);k++)P.push({x:tx+(k?14:-14),y:GY-GEO.tour.top,ax:tx,tour:1}); // sommet de la tour
 return P};
let PMC={t:-1,L:null};
const posteMur=u=>{if(u.ty!='fron'||u.s||!u.arme||GARN.o!='tenir'||u.ordre||!murOK(0)||S[0].mur.hp<=0)return null;
 if(PMC.t!==T){PMC.t=T;const P=postesMur(0),L=un.filter(o=>!o.s&&o.ty=='fron'&&o.hp>0&&!o.dedans&&!o.ordre).sort((a,b)=>a.i-b.i);const pris=new Set(),M_=new Map();
  for(const o of L)if(o.pk!=null&&o.pk<P.length&&!pris.has(o.pk)&&(o.surMur||o.grimpe)){pris.add(o.pk);M_.set(o,P[o.pk])} // déjà en haut ou en train de monter : il garde sa place
  for(const o of L){if(M_.has(o))continue;let k=0;while(k<P.length&&pris.has(k))k++;if(k>=P.length){o.pk=null;continue}pris.add(k);o.pk=k;M_.set(o,P[k])}
  PMC.L=M_}
 const p=PMC.L.get(u)||null;if(p&&!(u.surMur||u.grimpe)&&!veutPoste(u))return null; // il ne monte que s'il va vraiment rester en haut
 return p};
// un archer reste (ou monte) sur le rempart seulement s'il y a du danger (ou pas de Tour de garde où rentrer) et qu'aucune arme ne l'attend à l'armurerie.
// Même règle pour monter et pour redescendre : avant, il montait (poste libre) puis redescendait aussitôt (pas de danger), à l'infini.
function veutPoste(u){const C=S[u.s].bat.caserne,garde=enDanger()||!C||!C.done;
 const veutArme=!u.arme&&typeof depot=='function'&&depot(u.s)&&SOLD[u.ty]&&SOLD[u.ty].armes.slice(0,SOLD[u.ty].armes.indexOf(voulue(0,u.ty))+1).some(k=>(V(S[u.s]).stock[k]||0)>0);
 return garde&&!veutArme}
// ---------- obstacles ----------
const obsDe=s=>S[s].obs||(S[s].obs=[]);
const lentObs=u=>{const L=S[1-u.s]&&S[1-u.s].obs;if(!L||!L.length||u.ty=='vill')return 1;let k=1;for(const o of L)if(o.k=='fosse'&&Math.abs(u.x-o.x)<BARR.obst.fosse.larg/2)k=Math.min(k,u.ty=='dino'?BARR.obst.fosse.lentDino:BARR.obst.fosse.lent);return k};
function majObs(i,dt){const L=S[i].obs;if(!L||!L.length)return;const O=BARR.obst.pieux;
 for(const o of L){if(o.k!='pieux')continue;if(!(o.vu instanceof WeakSet))o.vu=new WeakSet();
  for(const u of un)if(u.s!=i&&u.hp>0&&u.ty!='vill'&&Math.abs(u.x-o.x)<O.larg/2&&!o.vu.has(u)){o.vu.add(u);u.hp-=O.dg;o.us=(o.us??O.usure)-1;fx.push({x:u.x,y:GY-20,r:10,l:.25,a:.8,c:'#b23a2a'})}}
 for(let k=L.length-1;k>=0;k--)if(L[k].k=='pieux'&&L[k].us<=0){fx.push({x:L[k].x,y:GY-10,r:30,l:.4,a:.6,c:'#8a6a3a'});if(!i)tx.push({x:L[k].x,y:GY-70,t:'🔺 Pieux brisés',l:1.4});L.splice(k,1)}}
// ---------- pose : la ligne du rempart, puis les obstacles ----------
const PB={on:0,k:null};
const zonePose=k=>{const b=S[0],d=b.dir;if(k=='mur')return[b.bx+d*(hw(0)+BARR.min),b.bx+d*(hw(0)+BARR.max)];const x=murx0(0);return[x+d*(murLargeur(0)/2+40),x+d*(murLargeur(0)/2+BARR.zoneObst)]};
const xPose=(k,wx)=>{const[a,z]=zonePose(k);return Math.max(Math.min(a,z),Math.min(Math.max(a,z),wx))};
const poseOK=(k,x)=>k=='mur'?1:!obsDe(0).some(o=>Math.abs(o.x-x)<(BARR.obst[o.k].larg+BARR.obst[k].larg)/2+6);
function lancePoseB(k){if(!ok()||fin)return;const b=S[0];if(k!='mur'){const O=BARR.obst[k];if(!b.mur.lv||obsDe(0).filter(o=>o.k==k).length>=O.max||b.bois<O.bois||b.or<O.or)return}
 if(typeof annulePose=='function')annulePose();PB.on=1;PB.k=k;const a=$('aide');a.hidden=false;a.textContent=k=='mur'?'Choisis où poser ta ligne de défense (zone verte), puis clique. Échap pour annuler':'Clique devant le rempart pour poser : '+BARR.obst[k].n+' (Échap pour annuler)';
 const[x0,x1]=zonePose(k);M.vers((x0+x1)/2)}
const finPoseB=()=>{PB.on=0;$('aide').hidden=true};
addEventListener('keydown',e=>{if(PB.on&&e.key=='Escape'){e.preventDefault();e.stopImmediatePropagation();finPoseB()}},true); // avant le raccourci Échap = pause
{const oc=M.onClic;M.onClic=(wx,wy)=>{if(!PB.on||mode!='play')return oc(wx,wy);const k=PB.k,x=xPose(k,wx),b=S[0];
 if(!poseOK(k,x)){snd('ui');$('aide').textContent='Trop près d’un autre obstacle';return}
 if(k=='mur'){const R=MUR[1];if(b.bois<R.bois||b.or<R.or){snd('ui');$('aide').textContent='Pas assez de ressources';return}b.mur.x=x;if(rempart(0)){rase(x,murLargeur(0)/2+ARB_DECOR.marge);snd('buy');finPoseB()}return}
 const O=BARR.obst[k];if(b.bois<O.bois||b.or<O.or){snd('ui');$('aide').textContent='Pas assez de ressources';return}
 b.bois-=O.bois;b.or-=O.or;obsDe(0).push({k,x,us:k=='pieux'?O.usure:null});rase(x,O.larg/2+10);snd('buy');tx.push({x,y:GY-60,t:O.e+' '+O.n,l:1.4});finPoseB()}}
// ---------- dessin : tout est dessiné et animé par le moteur (l'ancienne image de barricade n'est plus utilisée) ----------
const COL={bois:'#8a5a2b',boisC:'#a8743d',boisF:'#5e3b1b',trait:'#2a1a0c',fer:'#4a4d52',ferC:'#7b8088',pierre:'#8d867a',pierreF:'#6b655b',joint:'#3d3830',ban:'#a5202a'};
const bRnd=n=>((Math.sin(n*12.9898)*43758.5453)%1+1)%1;
// une flamme de torche qui vacille (+ halo la nuit)
function torcheP(X,x,y,t,k=1){const f=.8+.2*Math.sin(t*13+x)+.1*Math.sin(t*29+y),ob=typeof obsc=='function'?obsc():0;
 X.fillStyle='#3a2512';X.fillRect(x-3*k,y,6*k,16*k);X.fillStyle=COL.fer;X.fillRect(x-6*k,y-3*k,12*k,5*k);
 X.save();X.translate(x,y-3*k);X.scale(k,k*f);const g=X.createRadialGradient(0,-6,1,0,-6,11);g.addColorStop(0,'#fff3b0');g.addColorStop(.45,'#ffb03a');g.addColorStop(1,'rgba(255,90,20,0)');X.fillStyle=g;
 X.beginPath();X.moveTo(-7,0);X.quadraticCurveTo(-8,-10,Math.sin(t*9+x)*2,-22);X.quadraticCurveTo(8,-10,7,0);X.closePath();X.fill();X.restore();
 if(ob>.05){X.save();X.globalCompositeOperation='lighter';const h=X.createRadialGradient(x,y-10,4,x,y-10,90);h.addColorStop(0,`rgba(255,160,60,${.35*ob*f})`);h.addColorStop(1,'rgba(255,120,40,0)');X.fillStyle=h;X.fillRect(x-90,y-100,180,180);X.restore()}}
// une bannière qui flotte au vent
function banniereP(X,x,y,t,h=46,w=20){X.save();X.strokeStyle=COL.trait;X.lineWidth=1.5;X.fillStyle=COL.ban;const o=Math.sin(t*2.4+x*.05)*4;
 X.beginPath();X.moveTo(x-w/2,y);X.lineTo(x+w/2,y);X.quadraticCurveTo(x+w/2+o*.6,y+h*.5,x+w/2+o,y+h);X.lineTo(x+o*.5,y+h-8);X.lineTo(x-w/2+o,y+h);X.quadraticCurveTo(x-w/2+o*.6,y+h*.5,x-w/2,y);X.closePath();X.fill();X.stroke();
 X.strokeStyle='#e9c46a';X.lineWidth=2;X.beginPath();X.moveTo(x+o*.4,y+10);X.lineTo(x+o*.5,y+h-18);X.moveTo(x-6+o*.45,y+h*.4);X.lineTo(x+6+o*.45,y+h*.4);X.stroke();X.fillStyle=COL.fer;X.fillRect(x-w/2-3,y-3,w+6,4);X.restore()}
// un pieu de palissade : rondin taillé en pointe
function rondinP(X,x,y,h,w,ton){X.fillStyle=ton;X.strokeStyle=COL.trait;X.lineWidth=1.6;X.beginPath();X.moveTo(x-w/2,y);X.lineTo(x-w/2,y-h+w*.9);X.lineTo(x,y-h);X.lineTo(x+w/2,y-h+w*.9);X.lineTo(x+w/2,y);X.closePath();X.fill();X.stroke();
 X.strokeStyle='rgba(40,22,8,.45)';X.lineWidth=1;X.beginPath();X.moveTo(x-w*.15,y-4);X.lineTo(x-w*.1,y-h+w*1.4);X.stroke();X.fillStyle=COL.boisC;X.globalAlpha=.35;X.fillRect(x+w*.12,y-h+w*1.2,w*.18,h-w*1.4);X.globalAlpha=1}
const pierreP=(X,x,y,w,h,t)=>{X.fillStyle=t;X.fillRect(x,y,w,h);X.strokeStyle=COL.joint;X.lineWidth=1.3;for(let yy=y+14;yy<y+h;yy+=14){X.beginPath();X.moveTo(x,yy);X.lineTo(x+w,yy);X.stroke();for(let xx=x+((yy/14)%2?9:20);xx<x+w;xx+=24){X.beginPath();X.moveTo(xx,yy-14);X.lineTo(xx,yy);X.stroke()}}
 X.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<w*h/900;i++)X.fillRect(x+bRnd(i+x)*w,y+bRnd(i*3+y)*h,8,3);X.strokeRect(x,y,w,h)};
const creneauxP=(X,x,y,w,t)=>{X.fillStyle=t;X.strokeStyle=COL.joint;for(let xx=x;xx<x+w-6;xx+=20){X.fillRect(xx,y-14,12,14);X.strokeRect(xx,y-14,12,14)}};
// porte à deux battants (bois) ; o = ouverture 0..1
function battantsP(X,x,y0,w,h,o,fer){X.save();X.beginPath();X.moveTo(x-w/2,y0);X.lineTo(x-w/2,y0-h+w/2);X.arc(x,y0-h+w/2,w/2,Math.PI,0);X.lineTo(x+w/2,y0);X.closePath();X.fillStyle='#120b06';X.fill();X.clip();
 const v=w/2*(1-o*.86);for(const[a,sg]of[[x-w/2,1],[x+w/2,-1]]){const x0=sg>0?a:a-v;X.fillStyle=COL.bois;X.strokeStyle=COL.trait;X.lineWidth=1.4;X.fillRect(x0,y0-h,v,h);X.strokeRect(x0,y0-h,v,h);
  for(let k=1;k<4;k++){X.beginPath();X.moveTo(x0+v*k/4,y0-h);X.lineTo(x0+v*k/4,y0);X.stroke()}X.fillStyle=fer?COL.ferC:COL.fer;if(v>5){X.fillRect(x0,y0-h*.72,v,5);X.fillRect(x0,y0-h*.3,v,5)}}
 X.restore();X.strokeStyle=COL.trait;X.lineWidth=2;X.beginPath();X.moveTo(x-w/2,y0);X.lineTo(x-w/2,y0-h+w/2);X.arc(x,y0-h+w/2,w/2,Math.PI,0);X.lineTo(x+w/2,y0);X.stroke()}
// herse du rempart de pierre : elle remonte avec ses chaînes
function herseP(X,x,y0,w,h,o,t){X.save();X.beginPath();X.moveTo(x-w/2,y0);X.lineTo(x-w/2,y0-h+w/2);X.arc(x,y0-h+w/2,w/2,Math.PI,0);X.lineTo(x+w/2,y0);X.closePath();X.fillStyle='#0f0905';X.fill();X.clip();
 const dy=-h*.92*o;X.strokeStyle='#2b2d30';X.lineWidth=5;for(let px=x-w/2+7;px<x+w/2;px+=12){X.beginPath();X.moveTo(px,y0-h+dy);X.lineTo(px,y0+dy);X.stroke()}for(let py=y0-h+12;py<y0;py+=16){X.beginPath();X.moveTo(x-w/2,py+dy);X.lineTo(x+w/2,py+dy);X.stroke()}
 X.fillStyle='#5b5f66';for(let px=x-w/2+7;px<x+w/2;px+=12){X.beginPath();X.moveTo(px-3,y0+dy);X.lineTo(px,y0+dy+7);X.lineTo(px+3,y0+dy);X.fill()}X.restore();
 X.strokeStyle=COL.joint;X.lineWidth=2.5;X.beginPath();X.moveTo(x-w/2,y0);X.lineTo(x-w/2,y0-h+w/2);X.arc(x,y0-h+w/2,w/2,Math.PI,0);X.lineTo(x+w/2,y0);X.stroke()}

// ===== v1.12 : éléments dessinés par ChatGPT (assets/barricade/*.webp), assemblés et animés par le moteur =====
// Si une image n'est pas encore chargée, le moteur garde le dessin de secours ci-dessus.
const BI=n=>Spr.img('assets/barricade/'+n+'.webp'),BOK=n=>{const i=BI(n);return i.width?i:null};
const BPAT={};const patron=(X,n,k)=>{const i=BOK(n);if(!i)return null;const c=n+k;if(!BPAT[c]){const cv=document.createElement('canvas');cv.width=Math.round(i.width*k);cv.height=Math.round(i.height*k);cv.getContext('2d').drawImage(i,0,0,cv.width,cv.height);BPAT[c]=X.createPattern(cv,'repeat')}return BPAT[c]};
function pierre(X,x,y,w,h,t){const P=patron(X,'pierre',.32);if(!P)return pierreP(X,x,y,w,h,t);X.save();X.translate(x,y);X.fillStyle=P;X.fillRect(0,0,w,h);if(t==COL.pierreF){X.fillStyle='rgba(0,0,0,.18)';X.fillRect(0,0,w,h)}X.strokeStyle=COL.trait;X.lineWidth=2;X.strokeRect(0,0,w,h);X.restore()}
function creneaux(X,x,y,w,t){const i=BOK('creneau');if(!i)return creneauxP(X,x,y,w,t);const mw=24,mh=mw*i.height/i.width;for(let xx=x+2;xx<x+w-mw+3;xx+=mw+9)X.drawImage(i,xx,y-mh+6,mw,mh)}
function rondin(X,x,y,h,w,ton){const i=BOK('rondin');if(!i){X.save();rondinP(X,x,y,h,w,ton);X.restore();return}X.drawImage(i,x-w/2,y-h,w,h)}
function torche(X,x,y,t,k=1){const i=BOK('torche'),f=.8+.2*Math.sin(t*13+x)+.1*Math.sin(t*29+y),ob=typeof obsc=='function'?obsc():0;
 if(i){const w=18*k,h=w*i.height/i.width;X.drawImage(i,x-w/2,y-6*k,w,h)}else{X.fillStyle='#3a2512';X.fillRect(x-3*k,y,6*k,16*k)}
 X.save();X.translate(x,y-4*k);X.scale(k,k*f);const g=X.createRadialGradient(0,-6,1,0,-6,11);g.addColorStop(0,'#fff3b0');g.addColorStop(.45,'#ffb03a');g.addColorStop(1,'rgba(255,90,20,0)');X.fillStyle=g;
 X.beginPath();X.moveTo(-7,0);X.quadraticCurveTo(-8,-10,Math.sin(t*9+x)*2,-22);X.quadraticCurveTo(8,-10,7,0);X.closePath();X.fill();X.restore();
 if(ob>.05){X.save();X.globalCompositeOperation='lighter';const hh=X.createRadialGradient(x,y-12,4,x,y-12,90);hh.addColorStop(0,`rgba(255,160,60,${.35*ob*f})`);hh.addColorStop(1,'rgba(255,120,40,0)');X.fillStyle=hh;X.fillRect(x-90,y-100,180,180);X.restore()}}
// bannière : l'image est découpée en bandes verticales qui ondulent au vent
function banniere(X,x,y,t,h=46,w=20){const i=BOK('banniere');if(!i)return banniereP(X,x,y,t,h,w);const W=w*1.5,H=W*i.height/i.width,n=10;
 for(let k=0;k<n;k++){const sx=i.width*k/n,sw=i.width/n,dx=x-W/2+W*k/n,o=Math.sin(t*2.4+x*.05+k*.5)*2.2*(k/n);X.drawImage(i,sx,0,sw+1,i.height,dx+o*.3,y+o,W/n+1,H)}}
function battants(X,x,y0,w,h,o,fer){const i=BOK('porte');if(!i)return battantsP(X,x,y0,w,h,o,fer);
 X.save();X.beginPath();X.moveTo(x-w/2,y0);X.lineTo(x-w/2,y0-h+w/2);X.arc(x,y0-h+w/2,w/2,Math.PI,0);X.lineTo(x+w/2,y0);X.closePath();X.fillStyle='#120b06';X.fill();X.restore();
 const v=w/2*(1-o*.86),iw=i.width/2;X.drawImage(i,0,0,iw,i.height,x-w/2,y0-h,v,h);X.drawImage(i,iw,0,iw,i.height,x+w/2-v,y0-h,v,h)}
function herse(X,x,y0,w,h,o,t){const i=BOK('herse');if(!i)return herseP(X,x,y0,w,h,o,t);X.save();X.beginPath();X.moveTo(x-w/2,y0);X.lineTo(x-w/2,y0-h+w/2);X.arc(x,y0-h+w/2,w/2,Math.PI,0);X.lineTo(x+w/2,y0);X.closePath();X.fillStyle='#0f0905';X.fill();X.clip();
 X.drawImage(i,x-w/2-4,y0-h-h*.92*o,w+8,h+8);X.restore();X.strokeStyle=COL.joint;X.lineWidth=2.5;X.beginPath();X.moveTo(x-w/2,y0);X.lineTo(x-w/2,y0-h+w/2);X.arc(x,y0-h+w/2,w/2,Math.PI,0);X.lineTo(x+w/2,y0);X.stroke()}
const fissures=(X,x,y0,W,H,k)=>{if(k<=0)return;X.save();X.strokeStyle=`rgba(20,12,6,${.5+.4*k})`;X.lineWidth=2;for(let i=0;i<Math.round(3+7*k);i++){let px=x-W/2+bRnd(i+1)*W,py=y0-bRnd(i+7)*H*.9;X.beginPath();X.moveTo(px,py);for(let j=0;j<4;j++){px+=(bRnd(i*5+j)-.5)*22;py+=8+bRnd(i*3+j)*12;X.lineTo(px,py)}X.stroke()}X.restore()};
const gravats=(X,x,W,ton)=>{X.save();X.fillStyle=ton;X.strokeStyle=COL.trait;for(let i=0;i<16;i++){const px=x-W/2+bRnd(i*3.1)*W,r=6+bRnd(i*7.7)*10;X.beginPath();X.ellipse(px,GY+3-r*.4,r,r*.6,bRnd(i)*3,0,7);X.fill();X.stroke()}X.restore()};
// fumée qui monte d'un rempart très abîmé
const fumee=(X,x,W,H,k,t)=>{if(k<=0)return;X.save();for(let i=0;i<5;i++){const ph=(t*.25+bRnd(i*9))%1,px=x-W*.3+bRnd(i*4)*W*.6+Math.sin(t+i)*8,py=GY-H*.6-ph*120;X.globalAlpha=.28*k*(1-ph);X.fillStyle='#3c3c3c';X.beginPath();X.arc(px,py,10+ph*26,0,7);X.fill()}X.restore()};
// ---- palissade (niveaux 1 et 2), plateforme, échelle ----
function palissade(X,x,d,G,lv,pr,m,t){const W=G.W,H=G.H*pr,y=GY+3,n=Math.round(W/27),gw=74,gh=128;
 // plateforme derrière (côté base) : poteaux, plancher, garde-corps
 const py=GY-G.plat,pa=x-W/2+8,pb=x+W/2-8;X.strokeStyle=COL.trait;X.lineWidth=1.5;
 for(let px=pa;px<=pb;px+=56){X.fillStyle=COL.boisF;X.fillRect(px-4,py,8,y-py);X.strokeRect(px-4,py,8,y-py)}
 // les pieux de la palissade, devant ; la porte au milieu
 for(let i=0;i<n;i++){const px=x-W/2+11+i*(W-22)/(n-1);if(Math.abs(px-x)<gw/2+4)continue;const hh=H*(.86+.14*bRnd(i*2.3+lv));rondin(X,px,y,hh,30,i%3?COL.bois:'#7d5126')}
 // traverses
 {const ti=BOK('traverse');X.fillStyle=COL.boisF;X.strokeStyle=COL.trait;for(const f of[.3,.62]){if(ti)X.drawImage(ti,x-W/2-6,y-H*f-6,W+12,20);else{X.fillRect(x-W/2,y-H*f,W,9);X.strokeRect(x-W/2,y-H*f,W,9)}}}
 if(lv>=2&&BOK('fer')){for(const f of[.3,.62])X.drawImage(BOK('fer'),x-W/2,y-H*f-2,W,12);pierre(X,x-W/2-4,y-26,W+8,26,COL.pierreF)}else if(lv>=2){X.fillStyle=COL.fer;for(const f of[.3,.62]){X.fillRect(x-W/2,y-H*f+2,W,4)}X.fillStyle=COL.ferC;for(let px=x-W/2+12;px<x+W/2;px+=26){X.beginPath();X.arc(px,y-H*.3+4,2.4,0,7);X.arc(px,y-H*.62+4,2.4,0,7);X.fill()} // bandes et clous de fer
  pierre(X,x-W/2-4,y-26,W+8,26,COL.pierreF)} // socle de pierre
 // porche de la porte : deux gros poteaux, linteau, torches
 X.fillStyle=COL.boisF;X.fillRect(x-gw/2-14,y-gh-30,14,gh+30);X.fillRect(x+gw/2,y-gh-30,14,gh+30);X.strokeRect(x-gw/2-14,y-gh-30,14,gh+30);X.strokeRect(x+gw/2,y-gh-30,14,gh+30);
 X.fillStyle=COL.bois;X.fillRect(x-gw/2-20,y-gh-38,gw+40,12);X.strokeRect(x-gw/2-20,y-gh-38,gw+40,12);
 if(pr>=1){battants(X,x,y,gw,gh,m.ouv||0,lv>=2);torche(X,x-gw/2-7,y-gh-56,t);torche(X,x+gw/2+7,y-gh-56,t);banniere(X,x-W*.3,y-H*.92,t);banniere(X,x+W*.3,y-H*.92,t+1.3)}
 // plancher + garde-corps de la plateforme (par-dessus la palissade : les archers marchent dessus)
 if(BOK('plancher'))X.drawImage(BOK('plancher'),pa-14,py-4,pb-pa+28,26);else{X.fillStyle=COL.bois;X.fillRect(pa-10,py,pb-pa+20,9);X.strokeRect(pa-10,py,pb-pa+20,9);for(let px=pa;px<pb;px+=17){X.beginPath();X.moveTo(px,py);X.lineTo(px,py+9);X.stroke()}}
 // échelle (côté base)
 const ex=x-d*(W/2+16);if(BOK('echelle')){X.drawImage(BOK('echelle'),ex-15,py-16,30,y-py+16);return}X.strokeStyle='#4a2f15';X.lineWidth=4;X.beginPath();X.moveTo(ex-8,y);X.lineTo(ex-8,py-14);X.moveTo(ex+8,y);X.lineTo(ex+8,py-14);X.stroke();X.lineWidth=3;for(let yy=y-12;yy>py-8;yy-=15){X.beginPath();X.moveTo(ex-8,yy);X.lineTo(ex+8,yy);X.stroke()}}
// ---- rempart de pierre (niveau 3), avec sa tour et sa coupe intérieure ----
function tourPierre(X,tx,y,pr,t,coupe){const T=GEO.tour,W=T.W,H=T.H*pr,x0=tx-W/2;
 const tI=BOK('tour'),tH=BOK('tour-haut');if(tI&&tH){const sh=W*tI.height/tI.width,hh=(W+26)*tH.height/tH.width;X.save();X.beginPath();X.rect(x0-2,y-H,W+4,H);X.clip();for(let yy=y-sh;yy>y-H-sh;yy-=sh-2)X.drawImage(tI,x0,yy,W,sh);X.restore();if(pr>=1)X.drawImage(tH,tx-(W+26)/2,y-H-hh*.55,W+26,hh)}
 else{pierre(X,x0,y-H,W,H,COL.pierre);creneaux(X,x0-4,y-H,W+8,COL.pierre);X.fillStyle=COL.pierreF;X.fillRect(x0-6,y-H,W+12,8);X.strokeRect(x0-6,y-H,W+12,8)}
 if(pr<1)return;X.fillStyle='#120b06';X.beginPath();X.moveTo(tx-T.porte/2,y);X.lineTo(tx-T.porte/2,y-62);X.arc(tx,y-62,T.porte/2,Math.PI,0);X.lineTo(tx+T.porte/2,y);X.fill(); // porte de la tour
 for(const fy of[y-130,y-215]){X.fillStyle='#120b06';X.fillRect(tx-5,fy,10,28)} // meurtrières
 torche(X,tx+W/2+8,y-120,t,.9);
 if(coupe>.01){X.save();X.globalAlpha=coupe;X.beginPath();X.rect(x0+7,y-H+10,W-14,H-12);X.clip(); // vue en coupe : l'intérieur et son escalier
  {const ti=BOK('tour-int');if(ti){X.fillStyle='#2b2620';X.fillRect(x0,y-H,W,H);const ih=(W-14)*ti.height/ti.width;for(let yy=y-ih;yy>y-H-ih;yy-=ih)X.drawImage(ti,x0+7,yy,W-14,ih);X.restore();X.save();X.globalAlpha=coupe;X.strokeStyle=COL.joint;X.lineWidth=2;X.strokeRect(x0+7,y-H+10,W-14,H-12);torche(X,tx,y-H*.55,t,.8);X.restore();return}}
  X.fillStyle='#2b2620';X.fillRect(x0,y-H,W,H);X.strokeStyle='rgba(0,0,0,.35)';X.lineWidth=1;for(let yy=y-H+16;yy<y;yy+=16){X.beginPath();X.moveTo(x0,yy);X.lineTo(x0+W,yy);X.stroke()}
  const marches=12,hm=(H-20)/marches;for(let k=0;k<marches;k++){const sx=k%2?x0+12:x0+W-46,sy=y-k*hm;X.fillStyle='#6f685d';X.strokeStyle=COL.joint;X.fillRect(sx,sy-8,34,8);X.strokeRect(sx,sy-8,34,8)} // paliers en zigzag
  X.globalAlpha=coupe*.8;X.strokeStyle='#4a3a28';X.lineWidth=3;for(let k=0;k<marches;k++){const a=k%2?x0+W-30:x0+28,b=k%2?x0+28:x0+W-30;X.beginPath();X.moveTo(a,y-k*hm-8);X.lineTo(b,y-(k+1)*hm-8);X.stroke()}
  torche(X,tx,y-H*.55,t,.8);X.restore();X.save();X.globalAlpha=coupe;X.strokeStyle=COL.joint;X.lineWidth=2;X.strokeRect(x0+7,y-H+10,W-14,H-12);X.restore()}}
function rempartPierre(X,x,d,G,pr,m,t,s){const W=G.W,H=G.H*pr,y=GY+4,tx=x-d*(W/2+GEO.tour.W/2+6);
 // la barricade de second plan, derrière (côté base)
 // (barricade de second plan supprimée)
 const coupe=m.coupe||0;tourPierre(X,tx,y,pr,t,coupe);
 if(m.lv&&m.hp<=0&&pr>=1){pierre(X,x-W/2,y-H*.3,W,H*.3,COL.pierre);gravats(X,x,W,COL.pierre);return}
 pierre(X,x-W/2,y-H,W,H,COL.pierre);X.fillStyle=COL.pierreF;X.fillRect(x-W/2-6,y-H,W+12,9);X.strokeStyle=COL.joint;X.strokeRect(x-W/2-6,y-H,W+12,9);creneaux(X,x-W/2,y-H,W,COL.pierre);
 if(pr<1)return;herse(X,x,y,78,128,m.ouv||0,t);X.fillStyle=COL.pierreF;X.fillRect(x-52,y-150,104,14);X.strokeRect(x-52,y-150,104,14);
 torche(X,x-58,y-160,t);torche(X,x+58,y-160,t);banniere(X,x-W*.33,y-H+6,t,54,24);banniere(X,x+W*.33,y-H+6,t+1.1,54,24);
 // chaînes de la herse
 X.strokeStyle='#33363a';X.lineWidth=2;X.setLineDash([4,3]);X.beginPath();X.moveTo(x-30,y-136);X.lineTo(x-30,y-136+(1-(m.ouv||0))*10);X.moveTo(x+30,y-136);X.lineTo(x+30,y-136+(1-(m.ouv||0))*10);X.stroke();X.setLineDash([])}
// barricade de second plan : chevaux de frise en bois
function barricadeSecond(X,x,t){const fi=BOK('frise');if(fi){const w=96,h=w*fi.height/fi.width;for(const k of[-1,0,1])X.drawImage(fi,x+k*(w-8)-w/2,GY+4-h,w,h);return}X.save();X.strokeStyle=COL.trait;X.lineWidth=1.5;for(let i=-3;i<=3;i++){const px=x+i*26;X.save();X.translate(px,GY+2);X.rotate(.45);X.fillStyle=COL.bois;X.fillRect(-4,-62,8,62);X.strokeRect(-4,-62,8,62);X.restore();X.save();X.translate(px,GY+2);X.rotate(-.45);X.fillStyle='#7d5126';X.fillRect(-4,-62,8,62);X.strokeRect(-4,-62,8,62);X.restore()}
 X.fillStyle=COL.boisF;X.fillRect(x-96,GY-34,192,8);X.strokeRect(x-96,GY-34,192,8);X.restore()}
function murDessin(X,s){const b=S[s],m=b.mur,c=m.ch,x=murx0(s),d=b.dir,t=M.t;if(!m.lv&&!c)return;
 const lvD=c&&!m.lv?c.lv:(c?c.lv:m.lv),pr=c&&!m.lv?c.p:1,G=GEO[lvD];
 // vue en coupe de la tour : s'ouvre dès qu'un soldat y grimpe
 const monte=un.some(u=>u.s==s&&u.hp>0&&u.grimpe&&u.grimpe.tour);m.coupe=(m.coupe||0)+((monte?1:0)-(m.coupe||0))*Math.min(1,(M.rdt||.016)*5);
 X.save();if(c&&m.lv&&c.lv>m.lv){} // amélioration en cours : on garde le niveau actuel dessiné, la nouvelle partie monte en transparence
 const dl=c&&m.lv?m.lv:lvD,Gd=GEO[dl];
 // amélioration en cours : l'ancienne barricade s'efface pendant que la nouvelle monte (on ne voit plus les deux l'une sur l'autre)
 if(c&&m.lv){const vieux=Math.max(0,1-c.p*2.2);if(vieux>0){X.globalAlpha=vieux;if(dl>=3)rempartPierre(X,x,d,Gd,1,m,t,s);else palissade(X,x,d,Gd,dl,1,m,t);X.globalAlpha=1}
  if(c.lv>=3)rempartPierre(X,x,d,GEO[3],Math.max(.02,c.p),m,t,s);else palissade(X,x,d,GEO[c.lv],c.lv,Math.max(.02,c.p),m,t)}
 else if(dl>=3)rempartPierre(X,x,d,Gd,c&&!m.lv?pr:1,m,t,s);
 else if(m.lv&&m.hp<=0&&!(c&&!m.lv)){X.save();X.beginPath();X.rect(x-Gd.W,GY-Gd.H*.35,Gd.W*2,Gd.H);X.clip();palissade(X,x,d,Gd,dl,1,m,t);X.restore();gravats(X,x,Gd.W*.8,COL.bois)}
 else palissade(X,x,d,Gd,dl,c&&!m.lv?pr:1,m,t);
 X.restore();
 if(m.lv&&m.hp>0){const k=m.hp<m.mx*.5?1-m.hp/(m.mx*.5):0;fissures(X,x,GY,Gd.W*.9,Gd.H*.85,k);fumee(X,x,Gd.W,Gd.H,m.hp<m.mx*.3?1-m.hp/(m.mx*.3):0,t)}
 if(m.lv&&!c&&(m.hp<m.mx||m.breche)){X.fillStyle='#0009';X.fillRect(x-30,GY-Gd.H-26,60,6);X.fillStyle=s?'#ff5d5d':'#4fd18b';X.fillRect(x-30,GY-Gd.H-26,60*Math.max(0,m.hp/m.mx),6);
  if(0){X.fillStyle='#0009';X.fillRect(x-d*BARR.recul-20,GY-80,40,4);X.fillStyle='#e8c46a';X.fillRect(x-d*BARR.recul-20,GY-80,40*Math.max(0,(m.s2||0)/m.s2mx),4)}}}
function obsDessin(X,s){const L=S[s].obs;if(!L)return;for(const o of L){const O=BARR.obst[o.k];X.save();
 if(o.k=='fosse'){X.fillStyle='#2a1a0e';X.beginPath();X.ellipse(o.x,GY+6,O.larg/2,9,0,0,7);X.fill();X.fillStyle='#4a3220';X.beginPath();X.ellipse(o.x,GY+4,O.larg/2-4,5,0,0,Math.PI,true);X.fill();X.strokeStyle='#5f4429';X.lineWidth=2;X.beginPath();X.ellipse(o.x,GY+6,O.larg/2,9,0,0,7);X.stroke()}
 else if(BOK('pieux')){const i=BOK('pieux'),us=(o.us??O.usure)/O.usure,h=(46)*(.6+.4*us),w=O.larg+14;X.translate(o.x,GY+4);if(S[s].dir<0)X.scale(-1,1);X.drawImage(i,-w/2,-h,w,h)}
 else{const n=5,us=(o.us??O.usure)/O.usure;for(let i=0;i<n;i++){const px=o.x-O.larg/2+i*O.larg/(n-1),h=(26+(i%2)*8)*(.55+.45*us),a=S[s].dir*.5;X.save();X.translate(px,GY+3);X.rotate(a);X.fillStyle='#8a5a2b';X.strokeStyle='#2a1a0c';X.lineWidth=1.4;X.beginPath();X.moveTo(-3,0);X.lineTo(-3,-h+6);X.lineTo(0,-h);X.lineTo(3,-h+6);X.lineTo(3,0);X.closePath();X.fill();X.stroke();X.restore()}
  X.fillStyle='#5f4429';X.fillRect(o.x-O.larg/2-4,GY-4,O.larg+8,5)}
 X.restore()}}
// fantôme pendant la pose : zone autorisée en vert + aperçu
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{od(X,cam,vw);if(mode!='play'&&mode!='pause')return;obsDessin(X,0);if(!SOLO)obsDessin(X,1);
 if(!PB.on)return;const[a,z]=zonePose(PB.k),x0=Math.min(a,z),x1=Math.max(a,z);X.save();X.fillStyle='rgba(79,209,139,.16)';X.fillRect(x0,GY-260,x1-x0,268);X.strokeStyle='rgba(79,209,139,.7)';X.setLineDash([8,6]);X.lineWidth=2;X.strokeRect(x0,GY-260,x1-x0,268);X.restore();
 if(!M.souris)return;const x=xPose(PB.k,M.souris[0]),okP=poseOK(PB.k,x);X.save();X.globalAlpha=.55;
 if(PB.k=='mur')palissade(X,x,S[0].dir,GEO[1],1,1,{ouv:0},M.t);else{const O=BARR.obst[PB.k];X.fillStyle=okP?'#4fd18b':'#ff4d4d';X.fillRect(x-O.larg/2,GY-30,O.larg,30)}X.restore()}}
// ---------- boutons (onglet Construire) ----------
const bPieux=()=>lancePoseB('pieux'),bFosse=()=>lancePoseB('fosse');
for(const k of['pieux','fosse']){const O=BARR.obst[k];bouton(2,k=='pieux'?bPieux:bFosse,()=>{const n=obsDe(0).filter(o=>o.k==k).length;return!S[0].mur.lv?L(`🔒 ${O.n} (rempart)`,'🔒'+O.e):L(`${O.e} ${O.n} ${n}/${O.max} · ${cout(O.or,0,O.bois)}`,`${O.e} ${n}/${O.max}`)},()=>{const n=obsDe(0).filter(o=>o.k==k).length,b=S[0];return!b.mur.lv||n>=O.max||b.bois<O.bois||b.or<O.or})}

// ===== premier plan du rempart : redessiné APRÈS les unités, pour que les archers soient derrière les pieux / le parapet =====
function murAvant(X,s){const b=S[s];if(!b)return;const m=b.mur;if(!m||!m.lv||m.hp<=0)return;
 if(m.ch&&m.ch.lv){const vieux=Math.max(0,1-m.ch.p*2.2);if(vieux<=0)return;X.save();X.globalAlpha=vieux;murAvant0(X,s);X.restore();return} // amélioration en cours : l'avant de l'ancienne barricade s'efface avec elle
 murAvant0(X,s)}
function murAvant0(X,s){const b=S[s],m=b.mur,x=murx0(s),t=M.t,dl=m.lv,G=GEO[dl],y=GY+3;
 if(dl>=3){const W=G.W,H=G.H,yy=GY+4-H;{const T=GEO.tour,tH=BOK('tour-haut'),tx=x-b.dir*(W/2+T.W/2+6);if(tH){const hh=(T.W+26)*tH.height/tH.width;X.drawImage(tH,tx-(T.W+26)/2,GY+4-T.H-hh*.55,T.W+26,hh)}}pierre(X,x-W/2-6,yy-22,W+12,26,COL.pierre);X.fillStyle=COL.pierreF;X.fillRect(x-W/2-8,yy-24,W+16,7);X.strokeStyle=COL.joint;X.lineWidth=1.5;X.strokeRect(x-W/2-8,yy-24,W+16,7);creneaux(X,x-W/2,yy-24,W,COL.pierre);
  banniere(X,x-W*.33,yy+6,t,54,24);banniere(X,x+W*.33,yy+6,t+1.1,54,24);return}
 const W=G.W,H=G.H,n=Math.round(W/27),gw=74,py=GY-G.plat;X.save();X.beginPath();X.rect(x-W/2-30,py-260,W+60,262);X.clip();
 for(let i=0;i<n;i++){const px=x-W/2+11+i*(W-22)/(n-1);if(Math.abs(px-x)<gw/2+4)continue;const hh=H*(.86+.14*bRnd(i*2.3+dl));rondin(X,px,y,hh,30,i%3?COL.bois:'#7d5126')}
 const ti=BOK('traverse');if(ti)X.drawImage(ti,x-W/2-6,py-26,W+12,20);else{X.fillStyle=COL.boisF;X.fillRect(x-W/2,py-22,W,9)}
 if(dl>=2&&BOK('fer'))X.drawImage(BOK('fer'),x-W/2,py-22,W,12);
 X.restore();banniere(X,x-W*.3,y-H*.92,t);banniere(X,x+W*.3,y-H*.92,t+1.3)}

// ===== soldats au sol qui traversent la barricade : ils passent DERRIÈRE (on ne les voit plus) et réapparaissent dans l'ouverture de la porte =====
// renvoie [x gauche, haut, x droite] de la porte (zone où on les voit) si l'unité est derrière le rempart, sinon null
function derriereMur(u){if(u.ty=='vill'||u.surMur||u.grimpe||u.boss)return null;const b=S[u.s];if(!b)return null;const m=b.mur;if(!m||!m.lv||m.hp<=0)return null;
 const x=murx0(u.s),G=GEO[m.lv],d=b.dir,rx=u.rx??u.x,o=d*(rx-x),gw=m.lv>=3?78:74,g=gw/2, // o : distance à la porte, comptée vers l'extérieur
  debut=m.lv>=3?G.W/2+GEO.tour.W+6:G.W/2+16; // il disparaît en arrivant à l'échelle (ou à la tour)
 if(o<-debut||o>g)return null; // avant l'échelle, ou sorti par la porte : visible, devant la barricade
 if(o<-g)return[x,0,x]; // dans la barricade : caché
 return[x-g,GY-128-4,x+g]} // dans la porte : on le voit sortir par l'ouverture

// ===== descente du rempart : un soldat en hauteur ne peut pas marcher dans le vide (mur invisible) =====
// s'il n'a plus de poste (fin d'alerte, ordre changé, il va s'équiper ou rentrer à la Tour de garde), il marche sur la plateforme
// jusqu'à l'échelle (ou la porte de la tour), redescend, et seulement ensuite il repart. Renvoie 1 tant qu'il est occupé à descendre.
function descMur(u,dt){if(!(u.surMur||(u.grimpe&&u.grimpe.bas)))return 0;const m=S[u.s].mur;
 if(!m||!m.lv||m.hp<=0){u.y=u.y0??GY;u.surMur=0;u.grimpe=null;return 0} // rempart détruit : il tombe avec
 const PM=typeof posteMur=='function'?posteMur(u):null,reste=PM&&veutPoste(u);
 u.libreT=reste?0:(u.libreT||0)+dt; // il attend 3 s sans danger avant de redescendre : pas de va-et-vient si l'alerte clignote
 if(PM&&!u.grimpe&&(reste||u.libreT<3))return 0; // il garde son poste (sans poste du tout, ordre donné : il descend tout de suite)
 const ax=u.murAx??(PM?PM.ax:u.x);
 if(!u.grimpe){u.y=u.murY??u.y;if(!va(u,ax,dt))return 1;u.grimpe={t:0,bas:1,tour:u.murTour,y0:u.y,yb:u.y0??GY}}
 const G=u.grimpe,k0=Math.min(1,G.t);G.t+=dt/(G.tour?3.2:1.5);const k=Math.min(1,G.t);u.y=G.y0+(G.yb-G.y0)*k;u.etat='marche';
 if(G.tour){const z=Math.sin(k*Math.PI*6)*22;u.face=Math.sign(z-Math.sin(k0*Math.PI*6)*22)||u.face;u.x=ax+z}else u.x=ax;
 if(k>=1){u.surMur=0;u.grimpe=null;u.y=G.yb;u.x=ax}return 1}

// ===== archer qui monte / descend l'ÉCHELLE (pas l'escalier de la tour) : planche ChatGPT, vu de dos, 4 poses en fondu =====
// aligné pile au milieu de l'échelle (u.x = x de l'échelle) ; à la descente, la même animation joue à l'envers
const ECH={n:4,k:62/273,pied:280,cycles:2.5};
function dGrimpe(X,u){const G=u.grimpe;if(!G||G.tour||u.s)return 0;const im=[1,2,3,4].map(i=>Spr.img('assets/armee/archer_echelle_'+i+'.webp'));if(im.some(i=>!i.width))return 0;
 const k=Math.min(1,G.t),p=(G.bas?1-k:k)*ECH.cycles*ECH.n,i0=Math.floor(p)%ECH.n,f=p-Math.floor(p),i1=(i0+1)%ECH.n,x=u.x,y=u.y,ua=u.al??1;u.rx=x;u.ry=y;
 for(const[i,a]of[[i0,1],[i1,f]]){const I=im[i],w=I.width*ECH.k,h=I.height*ECH.k;X.globalAlpha=ua*a;X.drawImage(I,x-w/2,y-ECH.pied*ECH.k,w,h)}X.globalAlpha=1;return 1}
// préchargement : les images de la barricade et de l'échelle sont prêtes avant qu'on en ait besoin (pas de dessin de secours au premier affichage)
setTimeout(()=>{try{['rondin','traverse','fer','porte','pierre','creneau','herse','plancher','echelle','tour','tour-haut','tour-int','pieux','frise','torche','banniere'].forEach(n=>BI(n));[1,2,3,4].forEach(i=>Spr.img('assets/armee/archer_echelle_'+i+'.webp'))}catch(e){}},0);
