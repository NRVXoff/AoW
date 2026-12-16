// ===== OISEAUX (v1.12, moteur Haine-Gine) : épouvantails, corbeaux, oiseaux au loin =====
// - ÉPOUVANTAIL : le joueur le construit (onglet Construire), un de chaque côté de la ferme, au milieu de chaque champ.
//   Le moteur l'anime : il se balance avec le vent, ses manches et ses lambeaux flottent, son chapeau tremble.
// - CORBEAUX : de temps en temps une bande arrive sur un champ mûr et picore les récoltes (la parcelle recule).
//   Un fermier qui passe à côté les fait fuir. Si le champ a son épouvantail, ils n'osent pas : quelques-uns se posent sur le toit de la grange.
// - AU LOIN : des petits oiseaux traversent le ciel de temps en temps, et parfois un aigle plane.
// Images (planches ChatGPT) : assets/oiseaux/ ; tant qu'une image manque, le moteur dessine une version simple.

const EPOU={bois:40,h:72,pose:1.4};   // coût, hauteur dessinée (px du monde), durée de la pose (s)
const CORB={
 attente:[25,45],      // secondes entre deux arrivées de corbeaux
 bande:[2,4],          // nombre de corbeaux qui viennent picorer un champ
 toit:[1,3],           // nombre de corbeaux qui se posent sur le toit quand le champ est protégé
 picore:[8,14],        // secondes passées sur le champ
 surToit:[6,12],       // secondes passées sur le toit
  mange:.03,           // ce qu'un corbeau qui picore retire à la parcelle, par seconde (pousse de 0 à 1)
 peur:46,              // un fermier à moins de 46 px les fait fuir
 vit:170,              // vitesse de vol (px/s)
 taille:17};           // longueur d'un corbeau (px du monde)
const LOIN={vols:[18,50],aigle:[60,130]}; // secondes entre deux vols d'oiseaux au loin, entre deux passages de l'aigle

const ORnd=(a,b)=>a+Math.random()*(b-a),OI=n=>Spr.img('assets/oiseaux/'+n+'.webp'),OOK=n=>{const i=OI(n);return i.width?i:null};
const CO=[],LO=[];let corbT=20,loinT=8,aigleT=40;

// ---------- épouvantails ----------
const fermeOK=s=>{const F=S[s].bat.ferme;return F&&F.done?F:null};
const epous=s=>{const F=fermeOK(s);if(!F)return[];F.epou=F.epou||[null,null];return F.epou};
const nbEpou=s=>epous(s).filter(Boolean).length;
const protege=(s,k)=>{const e=epous(s)[k];return!!(e&&e.p>=1)};
function bEpou(){const s=S[0],E=epous(0);if(!E.length||s.bois<EPOU.bois)return;const k=E.findIndex(e=>!e);if(k<0)return;s.bois-=EPOU.bois;E[k]={p:0};snd('ui');
 tx.push({x:cxs(0)[k],y:GY-90,t:'Épouvantail planté',l:1.6})}
const peutEpou=()=>!!fermeOK(0)&&nbEpou(0)<2&&S[0].bois>=EPOU.bois;
const labelEpou=()=>!fermeOK(0)?L('🔒 Épouvantail (Ferme)','🔒🎃'):nbEpou(0)>=2?L('✔ Épouvantails (2/2)','✔🎃'):L(`🎃 Épouvantail ${nbEpou(0)}/2 · ${EPOU.bois} 🪵`,`🎃 ${EPOU.bois}🪵`);

// épouvantail : les 8 poses dessinées (ligne 1 vent vers la gauche, ligne 2 vent vers la droite), passées dans outils-animation/animer.py
// -> 16 images fluides par sens (epou_g01..16 / epou_d01..16, image 1 = au repos), toutes calées sur le pied du poteau (toile 200x250, pied en 100,246).
// Le moteur joue le cycle quand le vent souffle (plus vite en rafale), fond chaque image dans la suivante,
// termine toujours son cycle jusqu'à la pose de repos avant de s'arrêter ou de changer de sens.
const EPV={h:86,n:16,ax:100,ay:246,haut:240,vmin:.5,vmax:1.1,seuil:.18};
const EPS=[];
function epouvantail(X,x,y,p,t,ph){const k=ph<1?0:1,e=EPS[k]=EPS[k]||{ph:0,sens:'d',f:0},dt=mode=='play'?(M.rdt||.016):.016;
 const vf=typeof AIR!='undefined'?AIR.f:0,vd=typeof AIR!='undefined'?AIR.dir:1;e.f+=(vf-e.f)*Math.min(1,dt*1.5);
 const souffle=e.f>EPV.seuil;
 if(e.ph==0&&souffle)e.sens=vd<0?'g':'d';                      // on ne change de sens qu'en position de repos
 if(souffle||e.ph>0){const v=EPV.vmin+(EPV.vmax-EPV.vmin)*Math.min(1,e.f);e.ph+=dt*v;
  if(e.ph>=1)e.ph=souffle&&(vd<0?'g':'d')==e.sens?e.ph-1:0}     // fin de cycle : on repart, ou on s'arrête au repos
 const n=EPV.n,q=e.ph*n,i0=Math.floor(q)%n,i1=(i0+1)%n,fr=q-Math.floor(q);
 const A=OOK('epou_'+e.sens+String(i0+1).padStart(2,'0')),B=OOK('epou_'+e.sens+String(i1+1).padStart(2,'0'));
 if(!A)return epouSimple(X,x,y,p,t,ph);
 const sc=EPV.h/EPV.haut;X.save();X.translate(x,y);const al=Math.min(1,p*2);
 const pk=Math.min(1,p/EPOU.pose*1.2),mont=1-(1-pk)*(1-pk);X.translate(0,(1-mont)*EPV.h*.6); // il sort de terre quand on le plante
 const dw=(im,a)=>{X.globalAlpha=al*a;X.drawImage(im,-EPV.ax*sc,-EPV.ay*sc,im.width*sc,im.height*sc)};
 dw(A,1);if(B&&fr>.02&&e.ph>0)dw(B,fr);                          // fondu vers l'image suivante
 X.restore()}
function epouSimple(X,x,y,p,t,ph){const f=typeof AIR!='undefined'?AIR.f*AIR.dir:0,H=EPOU.h,by=-H*.7;X.save();X.translate(x,y);X.globalAlpha=Math.min(1,p*2);X.rotate(Math.sin(t*1.1+ph)*.02+f*.07);
 X.fillStyle='#6b4423';X.strokeStyle='#2a1a10';X.lineWidth=1.5;X.fillRect(-3,-H,6,H+4);X.fillRect(-25,by-3,50,6);X.fillStyle='#7d5a3a';X.fillRect(-12,by-6,24,30);X.fillStyle='#c9a76a';X.beginPath();X.arc(0,by-14,8,0,7);X.fill();X.restore()}
function epouvantails(X){const t=M.t||0;(SOLO?[0]:[0,1]).forEach(s=>{const E=epous(s);E.forEach((e,k)=>{if(!e)return;e.p=Math.min(EPOU.pose,e.p+(mode=='play'?M.rdt:0));epouvantail(X,cxs(s)[k],GY+2-CHFOND,e.p/EPOU.pose*EPOU.pose,t,k*2.1)})})}

// ---------- corbeaux ----------
// points d'appui sur le toit de la grange (px du monde)
// dessus du chaume de la grange, mesuré sur l'image (x depuis le centre, hauteur au-dessus du sol) : les corbeaux se posent SUR le toit, pas dans le vide
const TOIT_G=[[8,162.5],[16,159.8],[24,156.2],[32,152.1],[40,150.3],[48,146.5],[56,141.8],[64,136.8],[72,131.6],[80,124.2]];
function toitHaut(ax){for(let i=1;i<TOIT_G.length;i++){const[a,ha]=TOIT_G[i-1],[b,hb]=TOIT_G[i];if(ax<=b)return ha+(hb-ha)*Math.max(0,(ax-a)/(b-a))}return TOIT_G[TOIT_G.length-1][1]}
function toitPoint(s){const F=S[s].bat.ferme,lx=(Math.random()<.5?-1:1)*ORnd(14,74),ly=-toitHaut(Math.abs(lx))+2.5;return[F.x+(s?-1:1)*lx,GY+PIED+ly]}
function corbeauxMaj(dt){
 if(mode!='play'||fin)return;const s=0,F=fermeOK(s);
 corbT-=dt;if(F&&corbT<=0){corbT=ORnd(...CORB.attente);
  const P=parcs(s),cote=[0,1].filter(k=>P.some((p,i)=>(i<PSIDE?0:1)==k&&p.g>=.4));
  if(cote.length&&saison().pousse){const k=cote[Math.floor(Math.random()*cote.length)],cam=M.cam||0,vw=M.vw||1600,dep=Math.random()<.5?-1:1;
   if(!protege(s,k)){const n=Math.round(ORnd(...CORB.bande)),cibles=P.map((p,i)=>i).filter(i=>(i<PSIDE?0:1)==k&&P[i].g>=.4);
    for(let q=0;q<n;q++){const i=cibles[q%cibles.length];CO.push({x:dep<0?cam-60-q*30:cam+vw+60+q*30,y:GY-260-Math.random()*80,tx:parcX(s,i)+ORnd(-10,10),ty:GY+1,parc:i,s,e:'vol',t:0,ph:Math.random()*6,dur:ORnd(...CORB.picore)})}}
   else{const n=Math.round(ORnd(...CORB.toit));for(let q=0;q<n;q++){const[tx_,ty_]=toitPoint(s);CO.push({x:dep<0?cam-60-q*30:cam+vw+60+q*30,y:GY-280-Math.random()*60,tx:tx_,ty:ty_,toit:1,s,e:'vol',t:0,ph:Math.random()*6,dur:ORnd(...CORB.surToit)})}}}}
 for(const c of CO){c.t+=dt;
  if(c.e=='vol'){const dx=c.tx-c.x,dy=c.ty-c.y,d=Math.hypot(dx,dy);c.face=Math.sign(dx)||c.face||1;if(d<4){c.e='pose';c.t=0;c.x=c.tx;c.y=c.ty}else{const v=Math.min(d,CORB.vit*dt);c.x+=dx/d*v;c.y+=dy/d*v+Math.sin(c.t*4+c.ph)*.3}}
  else if(c.e=='pose'){ // posé : sur le champ il picore et la récolte recule ; un fermier proche ou un épouvantail planté le font fuir
   if(!c.toit){const p=parcs(c.s)[c.parc];if(c.pic=(Math.sin(c.t*2.6+c.ph)>-.2)){if(p&&p.g>=.25)p.g=Math.max(.25,p.g-CORB.mange*dt)
     const k=Math.floor(c.t*5+c.ph);if(k!==c.pk){c.pk=k;if(k%2==1&&!c.s&&mode=='play'){const f=c.face||1,cul=p&&p.g>.4; // chaque coup de bec : un peu de terre et des brins de la récolte volent
      for(let q=0;q<3;q++)fx.push({x:c.x+f*8,y:GY,r:1.3+Math.random()*1.4,l:.35+Math.random()*.25,a:.95,c:q==0&&cul?(p.c=='ble'?'#e2bf55':'#6f9a3a'):'#6b4a2b',vx:f*(10+Math.random()*30)+(Math.random()-.5)*20,vy:-40-Math.random()*45,g:260})}}}
    if(un.some(u=>u.s==c.s&&u.job=='nour'&&u.hp>0&&!u.dedans&&Math.abs(u.x-c.x)<CORB.peur)||protege(c.s,c.parc<PSIDE?0:1))c.dur=0;
    if(Math.random()<dt*.4){c.x+=ORnd(-6,6);c.saut=.25}}
   if(c.saut)c.saut=Math.max(0,c.saut-dt);
   if(c.t>c.dur){c.e='fuite';c.t=0;const cam=M.cam||0,vw=M.vw||1600;c.tx=Math.random()<.5?cam-120:cam+vw+120;c.ty=GY-300-Math.random()*80}}
  else if(c.e=='fuite'){const dx=c.tx-c.x,dy=c.ty-c.y,d=Math.hypot(dx,dy);c.face=Math.sign(dx)||1;const v=Math.min(d,CORB.vit*1.3*dt);c.x+=dx/d*v;c.y+=dy/d*v;if(d<6)c.fini=1}}
 for(let i=CO.length-1;i>=0;i--)if(CO[i].fini)CO.splice(i,1);
 // au loin
 loinT-=dt;if(loinT<=0){loinT=ORnd(...LOIN.vols);const n=Math.round(ORnd(3,7)),dir=Math.random()<.5?-1:1,yy=ORnd(.1,.32);for(let q=0;q<n;q++)LO.push({k:'oiseau',sx:dir>0?-30-q*14-Math.random()*20:1630+q*14+Math.random()*20,sy:yy+(Math.abs(q-(n-1)/2))*.012+Math.random()*.01,v:ORnd(45,70)*dir,ph:Math.random()*6,t:0,a:ORnd(.55,.85)})}
 aigleT-=dt;if(aigleT<=0){aigleT=ORnd(...LOIN.aigle);const dir=Math.random()<.5?-1:1;LO.push({k:'aigle',sx:dir>0?-60:1660,sy:ORnd(.12,.24),v:ORnd(22,32)*dir,ph:Math.random()*6,t:0,a:.85})}
 for(const o of LO){o.t+=dt;o.sx+=o.v*dt}for(let i=LO.length-1;i>=0;i--)if(LO[i].sx<-200||LO[i].sx>1800)LO.splice(i,1)}

// un corbeau : images de la planche si elle est là (vol, plané, posé, croasse, picore, saut, envol), sinon dessin simple
const CIMG={vol:['corbeau_vol1','corbeau_vol2','corbeau_vol3','corbeau_vol4'],plane:'corbeau_plane',atterrit:'corbeau_atterrit',debout:'corbeau_debout',croasse:'corbeau_croasse',picore:['corbeau_picore1','corbeau_picore2'],saut:'corbeau_saut',envol:'corbeau_envol'};
function corbeauImg(c){if(c.e=='vol'||c.e=='fuite'){const d=Math.hypot(c.tx-c.x,c.ty-c.y);if(c.e=='vol'&&d<40)return CIMG.atterrit;if(c.e=='fuite'&&c.t<.25)return CIMG.envol;return Math.sin(c.t*2+c.ph)>.85?CIMG.plane:CIMG.vol[Math.floor(c.t*12+c.ph)%4]}
 if(c.saut)return CIMG.saut;if(c.toit)return Math.sin(c.t*.9+c.ph)>.93?CIMG.croasse:CIMG.debout;return c.pic?CIMG.picore[Math.floor(c.t*5+c.ph)%2]:CIMG.debout}
function corbeau(X,c){const n=corbeauImg(c),im=OOK(n),L=CORB.taille,f=c.face||1;X.save();X.translate(c.x,c.y);X.scale(f,1);
 if(im){const sc=L/265,w=im.width*sc,h=im.height*sc;X.drawImage(im,-w*.465,-301*sc,w,h)} // planche ChatGPT : toutes les images sur la même toile (371 x 333), pattes du corbeau posé à 301 px
 else{const vol=c.e!='pose',a=vol?Math.sin(c.t*24+c.ph):0;X.fillStyle='#16131a';X.strokeStyle='#000';X.lineWidth=1;
  X.beginPath();X.ellipse(0,-5,L*.42,L*.2,vol?0:-.2,0,7);X.fill();X.beginPath();X.arc(L*.38,vol?-6:-8-(c.pic?-4:0),L*.16,0,7);X.fill();
  X.fillStyle='#3a3530';X.beginPath();X.moveTo(L*.5,vol?-6:-8+(c.pic?4:0));X.lineTo(L*.72,vol?-5:-6+(c.pic?5:0));X.lineTo(L*.5,vol?-4:-6+(c.pic?4:0));X.fill();
  if(vol){X.fillStyle='#16131a';X.beginPath();X.moveTo(-2,-6);X.lineTo(-L*.2,-6-a*L*.55);X.lineTo(L*.2,-6);X.fill()}else{X.strokeStyle='#2a2420';X.beginPath();X.moveTo(-1,-1);X.lineTo(-1,0);X.moveTo(2,-1);X.lineTo(2,0);X.stroke()}}
 X.restore()}
function corbeaux(X,cam,vw){for(const c of CO)if(c.x>cam-80&&c.x<cam+vw+80)corbeau(X,c)}

// ---------- au loin : petits oiseaux et aigle, dans le ciel derrière tout ----------
function oiseauxFond(X,cam,vw,y0){if(!LO.length)return;const H=M.H||900,ob=typeof obsc=='function'?obsc():0;X.save();
 for(const o of LO){const x=cam+o.sx*vw/1600,y=(y0||0)+o.sy*(GY-(y0||0)),a=o.a*(1-ob*.6);X.globalAlpha=a;
  if(o.k=='aigle'){const fr=Math.floor(o.t*.7+o.ph)%4,im=OOK('aigle_'+(fr+1));const w=36,bank=Math.sin(o.t*.5+o.ph)*.12;X.save();X.translate(x,y+Math.sin(o.t*.4+o.ph)*6);X.rotate(bank);X.scale(Math.sign(o.v),1);
   if(im)X.drawImage(im,-w/2,-w*im.height/im.width/2,w,w*im.height/im.width);else{X.strokeStyle='#2b2420';X.lineWidth=2;X.beginPath();X.moveTo(-17,-1);X.quadraticCurveTo(-8,-5,0,0);X.quadraticCurveTo(8,-5,17,-1);X.stroke();X.fillStyle='#2b2420';X.beginPath();X.ellipse(0,0,4,1.6,0,0,7);X.fill()}X.restore();continue}
  const fr=Math.floor(o.t*9+o.ph)%4,im=OOK('loin_'+(fr+1));const w=11;X.save();X.translate(x,y);X.scale(Math.sign(o.v),1);
  if(im)X.drawImage(im,-w/2,-w*im.height/im.width/2,w,w*im.height/im.width);else{const a2=Math.sin(o.t*9+o.ph)*3;X.strokeStyle='#2b2420';X.lineWidth=1.2;X.beginPath();X.moveTo(-4,-a2);X.lineTo(0,0);X.lineTo(4,-a2);X.stroke()}X.restore()}
 X.restore()}

{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);corbeauxMaj(dt)}}
