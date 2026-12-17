// ===== MAISONS v1.00 : occupation (« 2/3 » au-dessus de la maison), lumière des fenêtres la nuit, vue intérieure au clic =====
// Coût : un seul passage sur les unités par image pour compter les occupants ; la lueur est un petit sprite calculé une fois.
// La vue intérieure n'existe que pendant qu'elle est ouverte : à la fermeture tout est supprimé (canevas, PNJ croquis), et pendant
// qu'elle est ouverte le plateau n'est plus dessiné (le jeu continue de tourner : la nuit passe, les PNJ dorment).

// ---- réglages (modifiables) ----
// Fenêtres de chaque maison, en pixels de son image (assets/bat/maison1.webp, maison2.webp) : la lumière en sort la nuit quand quelqu'un est dedans.
const TOIT={1:230,2:150}; // haut du toit (sous la fumée), en pixels de l'image : l'indicateur « 2/3 » se pose juste au-dessus
const FEN={1:[[172,560,1.1],[318,560,1.1],[450,355,.8],[480,565,1.3]],2:[[210,320,.9],[450,375,.8],[470,530,1],[180,570,1.1],[575,590,1.2]]}; // [x, y, taille]
// fumée des cheminées, dessinée par le moteur (les nouvelles images n'ont plus de fumée figée) : CHEM = haut de la cheminée, en pixels de l'image
const CHEM={1:[388,128],2:[340,78]},FUM={n:5,vie:5.5,taille:26,monte:85,alpha:.32};
function fumeeMaisons(X,cam,vw){const t=M.t||0,w=typeof AIR!='undefined'?AIR.f*AIR.dir:0;X.save();
 for(const s of SOLO?[0]:[0,1])for(const h of S[s].mais){if(!h.done||h.x<cam-200||h.x>cam+vw+200)continue;const c=CHEM[h.v||1];if(!c||!c[1])continue;const q=ptMaison(h,s,c[0],c[1]);if(!q)continue;
  for(let i=0;i<FUM.n;i++){const u=((t/FUM.vie)+i/FUM.n+(h.x%97)/97)%1,im=Spr.img('assets/feu/fu'+(i%3+1)+'.webp');if(!im.width)continue;const sz=FUM.taille*(.45+1.3*u)*(h.rang?.92:1);
   X.globalAlpha=FUM.alpha*Math.min(1,u*5)*(1-u);X.drawImage(im,q[0]+u*(12+w*60)+Math.sin(t*.9+i)*4-sz/2,q[1]-u*FUM.monte-sz*.7,sz,sz*im.height/im.width)}}
 X.restore()}
// ---- lueur : sprite calculé une seule fois, même teinte que les lampes des mineurs ----
let GLO=null;const glo=()=>{if(GLO)return GLO;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,185,85,1)');g.addColorStop(.4,'rgba(255,150,60,.42)');g.addColorStop(1,'rgba(255,130,40,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return GLO=c};

// ---- occupants : compte une fois par image ----
const occN=()=>{for(const b of S)for(const h of b.mais)h.n=0;for(const u of un)if(u.st=='dedans'&&u.hp>0&&u.dom&&u.dom.k=='maison')u.dom.n=(u.dom.n||0)+1};
const placesM=h=>MAISON[h.v||1].places;
// point d'une image de maison -> monde (la maison est posée au pied sur GY+5, retournée côté ennemi, réduite à 92 % au rang du fond)
const ptMaison=(h,s,px,py)=>{const k='maison'+(h.v||1),im=bimg(k);if(!im.width)return null;const sc=h.rang?.92:1,e=BIMG[k][1]*sc/im.height;return[h.x+(px-im.width/2)*e*(s?-1:1),GY+(h.rang?PIED_RANG:PIED)-(im.height-py)*e]};

const INT={on:0,vue:0,h:null};
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{if(INT.vue)return; // vue intérieure ouverte : on ne dessine pas le plateau (il est caché derrière le fond flou)
 occN();od(X,cam,vw);fumeeMaisons(X,cam,vw);const ob=obsc(),G=glo();
 // la nuit : lumière des fenêtres des maisons habitées (plus forte quand la maison est pleine), vacillante comme les lampes
 if(ob>0){X.save();X.globalCompositeOperation='lighter';(SOLO?[0]:[0,1]).forEach(s=>{const b=S[s];if(s&&!SOLO&&brou&&b.bx>S[0].exp)return;for(const h of b.mais){if(!h.done||!h.n||h.x<cam-200||h.x>cam+vw+200)continue;const I=ob*(.35+.65*Math.min(1,h.n/placesM(h)));
  (FEN[h.v||1]||[]).forEach(([px,py,t],i)=>{const q=ptMaison(h,s,px,py);if(!q)return;const f=.9+.07*Math.sin(M.t*8.3+i*2.1+h.x)+.03*Math.sin(M.t*14.7+i*5+h.x),r=34*t*f;X.globalAlpha=Math.min(1,.55*I);X.drawImage(G,q[0]-r,q[1]-r,2*r,2*r);X.globalAlpha=Math.min(1,.3*I);X.drawImage(G,q[0]-r*2.4,q[1]-r*1.4,r*4.8,r*3.4)})}});X.restore()}
 // indicateur « n/places » au-dessus de tes maisons habitées (taille fixe à l'écran)
 const u=(M.cv.width/(M.cv.clientWidth||M.cv.width))/M.k;X.save();X.textAlign='center';X.textBaseline='middle';X.font='bold '+(13*u)+'px system-ui,sans-serif';
 for(const h of S[0].mais){if(!h.done||!h.n||h.x<cam-100||h.x>cam+vw+100)continue;const P=placesM(h),q=ptMaison(h,0,0,0);if(!q)return X.restore();const k='maison'+(h.v||1),y=Math.max((ptMaison(h,0,0,TOIT[h.v||1]||0)||[0,GY-300])[1]-14*u,M.y0+78*u), /* au-dessus du toit, mais jamais sous la barre de ressources */t=h.n+'/'+P,w=X.measureText(t).width+22*u,hh=19*u,x0=h.x-w/2;
  X.fillStyle='rgba(22,15,9,.82)';X.strokeStyle=h.n>=P?'#ffb347':'#e7c27a';X.lineWidth=1.6*u;X.beginPath();X.roundRect(x0,y-hh/2,w,hh,6*u);X.fill();X.stroke();
  X.fillStyle=h.n>=P?'#ffb347':'#fff';X.fillText(t,h.x+5*u,y+.5*u);X.fillStyle='#e7c27a';X.beginPath();X.arc(x0+8*u,y-2.5*u,2.6*u,0,7);X.fill();X.fillRect(x0+5*u,y+1*u,6*u,4*u)} // petit bonhomme + « 2/3 »
 X.restore()}}

// ---- clic sur une de tes maisons finies : vue intérieure ----
{const oc=M.onClic;M.onClic=(wx,wy)=>{if(mode=='play'&&!PL.on&&!INT.on){const h=S[0].mais.find(h=>{if(!h.done)return 0;const k='maison'+(h.v||1),sc=h.rang?.92:1;return Math.abs(wx-h.x)<BIMG_W(h.v||1)*sc*.42&&wy>GY+5-BIMG[k][1]*sc*.9&&wy<GY+14});if(h)return ouvreInt(h)}oc(wx,wy)}}
addEventListener('keydown',e=>{if(INT.on&&e.key=='Escape'){e.stopImmediatePropagation();e.preventDefault();fermeInt()}},true);
// libellés de la fenêtre « Quelle maison ? » (prix et places viennent de MAISON, donnees.js)
{const B=document.querySelectorAll('#choix button');[1,2].forEach((v,i)=>{const s=B[i]&&B[i].querySelector('small');if(s){const C=MAISON[v];s.innerHTML=C.n+'<br>👤 '+C.places+' · '+C.bois+'🪵'+(C.or?' '+C.or+'💰':'')}})}

