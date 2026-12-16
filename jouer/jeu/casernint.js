// ===== INTÉRIEUR DE LA TOUR DE GARDE (v1.12) : bâtiment sur DEUX ÉTAGES =====
// Décor : assets/caserne/interieur.webp (1774 x 1215). Clic sur la Tour de garde = fenêtre, comme la forge et l'armurerie.
// En temps de paix, les Mennadir et les Hadlathen rentrent dans la Tour de garde (ils ne sont plus sur le terrain) et s'y soignent :
//  - ÉTAGE : les Mennadir montent l'escalier, passent par la trappe et frappent les 3 mannequins de paille ;
//  - REZ-DE-CHAUSSÉE : les Hadlathen tirent sur les 3 cibles ;
//  - la nuit, tout le monde se repose à son étage.
// Dès qu'un ennemi approche (ou sur l'ordre « Vague »), ils ressortent tout de suite et vont s'équiper / tenir le drapeau.
// Tout est en PIXELS DE L'IMAGE (1774 x 1215). Pour déplacer un élément, change ses nombres ici.
const CIA={W:1774,H:1215,
 porte:245,          // x de la porte (rez-de-chaussée)
 bas:1062,haut:548,  // lignes des pieds : rez-de-chaussée, étage
 escBas:705,escHaut:[395,728], // bas de l'escalier (x, sur le sol du bas) et palier en haut de l'escalier (x, y)
 trappe:575,         // x de la trappe ouverte dans le plancher de l'étage
 h:215,              // taille d'un soldat dessiné (px)
 vit:150,            // vitesse de marche (px/s)
 mannequins:[735,885,1040], // l'étage : un Mennadir se place à droite de chaque mannequin et frappe vers la gauche
 cibles:[[1214,934],[1374,960],[1521,1000]], // rez-de-chaussée : centre de chaque cible
 tirX:[760,880,1000], // où se place chaque Hadlathen pour tirer sur sa cible
 attHaut:[1300,1390,1480,1570,1650], // Mennadir en trop : ils attendent leur tour près du râtelier
 attBas:[470,545,620,400], // Hadlathen en trop : ils attendent près de l'escalier
 nuitHaut:[1240,1330,1420,1510,1600,1680,1150,1060], nuitBas:[420,500,580,660,860,940],
 torches:[[607,307],[1561,327],[160,814],[774,767],[1601,807]],
 soin:.08};          // part de la vie rendue par seconde dans la Tour de garde
const CI={on:0,vue:0},ciImg=()=>Spr.img('assets/caserne/interieur.webp');
const dansCaserne=()=>un.filter(u=>!u.s&&u.hp>0&&u.dedans=='caserne');
// ---- la place que chaque soldat doit rejoindre à l'intérieur ----
function casPlace(u,N){const L=dansCaserne(),haut=u.ty=='guer',mm=L.filter(o=>(o.ty=='guer')==haut).sort((a,b)=>a.i-b.i),k=mm.indexOf(u);
 if(N){const T=haut?CIA.nuitHaut:CIA.nuitBas;return{fl:haut?1:0,x:T[k%T.length]+Math.floor(k/T.length)*25,face:haut?-1:1,act:'repos'}}
 if(haut)return k<3?{fl:1,x:CIA.mannequins[k]+105,face:-1,act:'frappe'}:{fl:1,x:CIA.attHaut[(k-3)%CIA.attHaut.length],face:-1,act:'attend'};
 return k<3?{fl:0,x:CIA.tirX[k],face:1,act:'tir',c:k}:{fl:0,x:CIA.attBas[(k-3)%CIA.attBas.length],face:1,act:'attend'}}
// ---- entrée / sortie (appelées par soldatVillage dans jeu/village.js) ----
const casEntre=u=>{const n=un.filter(o=>!o.s&&o.dedans=='caserne'&&o.cz&&o.cz.w>0).length;u.dedans='caserne';u.al=0;u.cz={fl:0,x:CIA.porte,y:CIA.bas,ph:'sol',a:0,face:1,at:0,w:.2+n*.8}}; // w : ceux qui arrivent ensemble passent la porte l'un après l'autre
const casSort=(u,C)=>{if(u.dedans!='caserne')return;u.dedans=0;u.cz=null;u.al=1;if(C)u.x=C.x;u.etat='idle'};
// ---- vie à l'intérieur : marche, escalier, trappe, entraînement ----
function casVie(u,dt,N){const z=u.cz||(u.cz={fl:0,x:CIA.porte,y:CIA.bas,ph:'sol',a:1,face:1,at:0}),P=casPlace(u,N),V=CIA.vit*(typeof fat=='function'?fat(u):1);
 u.hp=Math.min(u.mx,u.hp+u.mx*CIA.soin*dt);z.at+=dt;
 if(z.w>0){z.w-=dt;z.a=0;z.etat='idle';return}if(z.ph=='sol'&&z.a<1)z.a=Math.min(1,z.a+dt*3); // il franchit la porte
 const marche=x=>{const d=x-z.x;if(Math.abs(d)<5){z.x=x;return 1}z.face=Math.sign(d);z.x+=z.face*Math.min(Math.abs(d),V*dt);z.etat='marche';return 0};
 if(z.ph=='sol'){ // au rez-de-chaussée
  if(P.fl==0){if(marche(P.x)){z.face=P.face;z.etat=P.act=='tir'||P.act=='frappe'?'frappe':'idle'}return}
  if(marche(CIA.escBas))z.ph='monte';return}
 if(z.ph=='monte'||z.ph=='descend'){ // dans l'escalier (le long de la diagonale)
  const[hx,hy]=CIA.escHaut,L=Math.hypot(CIA.escBas-hx,CIA.bas-hy);z.s=(z.s??(z.ph=='monte'?0:1))+(z.ph=='monte'?1:-1)*V*.8*dt/L;
  z.x=CIA.escBas+(hx-CIA.escBas)*Math.min(1,Math.max(0,z.s));z.y=CIA.bas+(hy-CIA.bas)*Math.min(1,Math.max(0,z.s));z.face=z.ph=='monte'?-1:1;z.etat='marche';
  if(z.ph=='monte'&&z.s>=1){z.ph='trappe';z.t=0;z.s=null}else if(z.ph=='descend'&&z.s<=0){z.ph='sol';z.y=CIA.bas;z.s=null}return}
 if(z.ph=='trappe'||z.ph=='trappeD'){ // il passe par la trappe : disparaît au palier, réapparaît sur le plancher de l'étage (ou l'inverse)
  z.t+=dt;const T=.45,mo=z.ph=='trappe';z.etat='marche';
  if(z.t<T){z.a=1-z.t/T;if(!mo){z.x=CIA.trappe;z.y=CIA.haut+40*z.t/T}}
  else if(z.t<2*T){const k=(z.t-T)/T;z.a=k;if(mo){z.x=CIA.trappe;z.y=CIA.haut+40*(1-k)}else{z.x=CIA.escHaut[0];z.y=CIA.escHaut[1]}}
  else{z.a=1;if(mo){z.ph='etage';z.y=CIA.haut}else{z.ph='descend';z.s=1}}return}
 if(z.ph=='etage'){ // à l'étage
  if(P.fl==1){if(marche(P.x)){z.face=P.face;z.etat=P.act=='frappe'?'frappe':'idle'}return}
  if(marche(CIA.trappe)){z.ph='trappeD';z.t=0}}}
// ---- ouverture / fermeture ----
function ouvreCasInt(){if(CI.on||mode!='play'&&mode!='pause')return;if(!bati(0,'caserne'))return;CI.on=1;snd('ui');PL.on=0;$('choix').hidden=true;
 const i=ciImg();Promise.resolve(i.decode?i.decode().catch(()=>0):0).then(()=>{if(CI.on&&!CI.vue){try{montreCI()}catch(e){console.error('caserne',e);fermeCasInt()}}})}
function montreCI(){const r=M.cv.getBoundingClientRect(),d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:30;touch-action:none';
 const f=document.createElement('canvas');f.width=Math.max(1,Math.round(M.cv.width/3));f.height=Math.max(1,Math.round(M.cv.height/3));f.getContext('2d').drawImage(M.cv,0,0,f.width,f.height);
 f.style.cssText=`position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;filter:blur(5px) brightness(.6);transform:scale(1.03)`;d.appendChild(f);
 const cpt=r.height<600,hT=cpt?20:32,hB=cpt?44:60;
 const cw=Math.min(r.width*.96,(r.height-hT-hB-6)*CIA.W/CIA.H,1250),ch=cw*CIA.H/CIA.W,dpr=Math.min(devicePixelRatio||1,M.dprMax||2),L=r.left+(r.width-cw)/2,T=r.top+hT+Math.max(0,(r.height-hT-hB-ch)/2);
 const c=document.createElement('canvas');c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr);c.style.cssText=`position:absolute;left:${L}px;top:${T}px;width:${cw}px;height:${ch}px;border:3px solid #1d130b;border-radius:6px;box-shadow:0 8px 30px #000c`;d.appendChild(c);
 const t=document.createElement('div');t.style.cssText=`position:absolute;left:${L}px;top:${T-(cpt?17:27)}px;width:${cw}px;display:flex;justify-content:space-between;color:#fff;white-space:nowrap;overflow:hidden;font:600 ${cpt?11:15}px system-ui,sans-serif;text-shadow:0 1px 3px #000`;d.appendChild(t);
 const bar=document.createElement('div');bar.style.cssText=`position:absolute;left:${L}px;top:${T+ch+(cpt?5:8)}px;width:${cw}px;display:flex;gap:${cpt?5:10}px;justify-content:center;font:700 ${cpt?12:14}px system-ui,sans-serif;color:#ffe7a6;pointer-events:none;flex-wrap:wrap`;d.appendChild(bar);
 c.addEventListener('pointerdown',e=>e.stopPropagation());d.addEventListener('pointerdown',e=>{e.preventDefault();fermeCasInt()});document.body.appendChild(d);
 Object.assign(CI,{vue:1,d,c,X:c.getContext('2d'),s:c.width/CIA.W,t,bar,lt:performance.now(),tt:0,fl:[],sig:''});CI.raf=requestAnimationFrame(boucleCI)}
function fermeCasInt(){if(!CI.on)return;cancelAnimationFrame(CI.raf);if(CI.d)CI.d.remove();Object.assign(CI,{on:0,vue:0,d:null,c:null,X:null,t:null,bar:null})}
addEventListener('keydown',e=>{if(CI.on&&e.key=='Escape'){e.stopImmediatePropagation();e.preventDefault();fermeCasInt()}},true);
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{if(CI.vue)return;od(X,cam,vw)}}
function boucleCI(n){if(!CI.vue)return;const dt=Math.max(0,Math.min(.1,(n-CI.lt)/1000))*(mode=='play'?1:0);CI.lt=n;CI.tt+=dt;
 const L=dansCaserne();ciDessine(L,dt);
 const g=L.filter(u=>u.ty=='guer').length,f=L.filter(u=>u.ty=='fron').length,N=nuit(),sig=g+'|'+f+'|'+N;
 if(sig!=CI.sig){CI.sig=sig;const p=s=>`<span style="padding:3px 9px;background:#2a1d12cc;border:1px solid #e7c27a66;border-radius:6px">${s}</span>`;
  CI.bar.innerHTML=p(`⬆ Étage : ${g} Mennadir ${N?'au repos':'aux mannequins'}`)+p(`⬇ Rez-de-chaussée : ${f} Hadlathen ${N?'au repos':'aux cibles'}`)+p('❤ ils se soignent ici');
  CI.t.innerHTML=`<span>⚔️ Tour de garde · ${L.length} soldat${L.length>1?'s':''} à l’intérieur</span><span>${L.length?'ils ressortent dès qu’un ennemi approche':'les soldats rentrent ici entre les salves'} · Échap pour fermer</span>`}
 CI.raf=requestAnimationFrame(boucleCI)}
function ciDessine(L,dt){const X=CI.X,t=CI.tt,ob=typeof obsc=='function'?obsc():0;
 X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,CI.c.width,CI.c.height);X.setTransform(CI.s,0,0,CI.s,0,0);
 const bg=ciImg();if(bg.width)X.drawImage(bg,0,0,CIA.W,CIA.H);
 // soldats : l'étage d'abord, puis le rez-de-chaussée ; même corps animé que dehors (marche, coups en fondu)
 for(const u of [...L].sort((a,b)=>(a.cz?a.cz.y:0)-(b.cz?b.cz.y:0))){const z=u.cz;if(!z||z.a<=.01)continue;
  const p=u._cp||(u._cp={s:0,i:u.i,ty:u.ty,face:1,etat:'idle',at:0,hp:1,mx:1,x:0,y:0,ox:null,oy:null,_dec:3});
  Object.assign(p,{ty:u.ty,arme:u.ty=='fron'?(u.arme||'arc'):u.arme, // l'archer s'entraîne AVEC son arc (son arme de guerre reste rangée à l'armurerie)
  skin:u.skin,hp:u.hp,mx:u.mx,face:z.face,etat:z.etat,at:z.at,al:z.a,x:z.x/k0(p),y:0});
  const sk=skinJ(p);p._sk=sk;const Bk=sk&&BOSS_SKIN[sk];if(!Bk)continue;const k=CIA.h/Bk.h;p.x=z.x/k;p.y=0;
  X.save();X.translate(0,z.y);X.scale(k,k);dBoss(X,p,-1e6,2e6);X.restore();
  // tir à l'arc sur les cibles : une flèche part à chaque coup
  const P=casPlace(u,nuit());if(z.etat=='frappe'&&P.act=='tir'){const c=(z.at*TY.fron.cad)%1;if(c>.6&&!z.tire){z.tire=1;const[cx,cy]=CIA.cibles[P.c];CI.fl.push({x:z.x+40,y:z.y-CIA.h*.62,tx:cx-10+Math.random()*20,ty:cy-10+Math.random()*20,t:0})}if(c<.3)z.tire=0}
  if(u.hp<u.mx-.5&&z.a>.5){const bw=70,bx=z.x-bw/2,by=z.y-CIA.h-26;X.fillStyle='#000a';X.fillRect(bx-2,by-2,bw+4,12);X.fillStyle='#4fd18b';X.fillRect(bx,by,bw*u.hp/u.mx,8); // il se soigne : sa barre de vie remonte
   X.globalAlpha=.55+.45*Math.sin(t*4+u.i);X.fillStyle='#7dff9e';X.font='bold 30px system-ui';X.fillText('+',z.x+bw/2+6,by+10-6*((t*1.3+u.i*.37)%1));X.globalAlpha=1}
  if(nuit()&&z.etat=='idle'){X.font='bold 34px system-ui';X.fillStyle=`rgba(230,230,255,${.6+.3*Math.sin(t*2+u.i)})`;X.fillText('z',z.x+20,z.y-CIA.h-10-8*Math.sin(t*1.5+u.i));X.font='bold 24px system-ui';X.fillText('z',z.x+44,z.y-CIA.h-38-8*Math.sin(t*1.5+u.i+1))}}
 // flèches : vol droit jusqu'à la cible, puis restent plantées un instant
 CI.fl=CI.fl.filter(a=>{a.t+=dt;const T=.32,k=Math.min(1,a.t/T),x=a.x+(a.tx-a.x)*k,y=a.y+(a.ty-a.y)*k,an=Math.atan2(a.ty-a.y,a.tx-a.x);
  X.save();X.translate(x,y);X.rotate(an);X.strokeStyle='#5a3a1e';X.lineWidth=5;X.beginPath();X.moveTo(-58,0);X.lineTo(0,0);X.stroke();X.fillStyle='#bfc4c9';X.beginPath();X.moveTo(8,0);X.lineTo(-6,-6);X.lineTo(-6,6);X.fill();X.fillStyle='#e9e2d0';X.fillRect(-60,-6,14,4);X.fillRect(-60,2,14,4);X.restore();
  return a.t<T+1.2});
 // lueur des torches
 X.save();X.globalCompositeOperation='lighter';for(const[x,y]of CIA.torches){const fl=.85+.1*Math.sin(t*11+x)+.05*Math.sin(t*23+y),g=X.createRadialGradient(x,y,6,x,y,280);g.addColorStop(0,`rgba(255,160,60,${.2*fl})`);g.addColorStop(1,'rgba(255,130,40,0)');X.fillStyle=g;X.fillRect(x-280,y-280,560,560)}X.restore();
 if(ob>0){X.fillStyle=`rgba(8,10,28,${.3*ob})`;X.fillRect(0,0,CIA.W,CIA.H)}}
const k0=p=>{const sk=skinJ(p),Bk=sk&&BOSS_SKIN[sk];return Bk?CIA.h/Bk.h:1};
