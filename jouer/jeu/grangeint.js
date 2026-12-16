// ===== INTÉRIEUR DE LA GRANGE (v1.12) : grange sur DEUX niveaux =====
// Décor : assets/ferme/interieur.webp (1536 x 1024, ChatGPT). Clic sur la ferme = fenêtre, comme la Tour de garde.
// Les deux petites fenêtres sont transparentes : on y voit le ciel du jeu (jour / nuit).
// Qui est dedans :
//  - le fermier qui rapporte sa récolte : il entre par la grande porte, monte l'escalier, vide son sac sur le tas de foin de l'étage, redescend et ressort ;
//  - l'hiver (rien ne pousse), les fermiers s'abritent ici : le jour ils rangent les sacs, la nuit ils dorment sur le foin.
// Tout est en PIXELS DE L'IMAGE (1536 x 1024). Pour déplacer un élément, change ses nombres ici.
const GIA={W:1536,H:1024,
 sol:932,etage:500,   // lignes des pieds : rez-de-chaussée, étage
 porte:795,           // x de la grande porte
 escBas:[150,932],escHaut:[565,500], // bas et haut de l'escalier
 depot:1230,          // tas de foin de l'étage : là où il vide son sac
 h:178,vit:330,       // taille d'un fermier dessiné, vitesse (px/s)
 fenetres:[[1055,254,1137,342],[468,653,546,737]],
 lanternes:[[220,650],[1410,650],[905,150]],
 hiverJour:[[360,932],[1000,932],[1200,932]], // l'hiver, le jour : il range (va-et-vient entre les sacs et l'établi)
 hiverNuit:[[300,912],[640,500],[880,500],[1100,500]]}; // la nuit : il dort sur le foin
const GI={on:0,vue:0},giImg=()=>Spr.img('assets/ferme/interieur.webp');
const dansGrange=()=>un.filter(u=>!u.s&&u.hp>0&&u.job=='nour'&&(u.st=='grange'||(u.st=='abri'&&u.ab)));

// ---- le trajet de la récolte (appelé par l'IA du fermier dans jeu/gameplay.js) ----
// grangeEntre : il passe la porte ; la récolte est rangée tout de suite (pas de perte de temps pour le joueur), le trajet dans la grange est visuel
function grangeEntre(u){u.st='grange';u.al=0;u.gz={ph:'entre',x:GIA.porte,y:GIA.sol,t:0,face:-1}}
function grangeVie(u,dt){const z=u.gz;if(!z){u.st='aller';u.al=1;return}const V=GIA.vit,fat_=typeof fat=='function'?fat(u):1;z.t+=dt;
 const marche=x=>{const d=x-z.x;if(Math.abs(d)<6){z.x=x;return 1}z.face=Math.sign(d);z.x+=z.face*Math.min(Math.abs(d),V*fat_*dt);return 0};
 const esc=(sens)=>{const[a,b]=[GIA.escBas,GIA.escHaut],L=Math.hypot(b[0]-a[0],b[1]-a[1]);z.s=(z.s??(sens>0?0:1))+sens*V*.75*fat_*dt/L;const s=Math.max(0,Math.min(1,z.s));z.x=a[0]+(b[0]-a[0])*s;z.y=a[1]+(b[1]-a[1])*s;z.face=sens>0?1:-1;return sens>0?z.s>=1:z.s<=0};
 switch(z.ph){
  case'entre':if(marche(GIA.escBas[0]))z.ph='monte';break;
  case'monte':if(esc(1)){z.ph='etage';z.s=null;z.y=GIA.etage}break;
  case'etage':if(marche(GIA.depot)){z.ph='vide';z.t=0}break;
  case'vide':z.face=1;if(z.t>.9){z.ph='revient';u.port=null}break; // il vide son sac sur le tas de foin
  case'revient':if(marche(GIA.escHaut[0]))z.ph='descend';break;
  case'descend':if(esc(-1)){z.ph='sort';z.s=null;z.y=GIA.sol}break;
  case'sort':if(marche(GIA.porte)){u.gz=null;u.st='aller';u.al=1}break}}
// l'hiver : vie à l'intérieur (pas d'escalier pour dormir en bas ; ceux de l'étage y sont déjà installés)
function grangeHiver(u,dt){const z=u.gz||(u.gz={ph:'hiver',x:GIA.porte,y:GIA.sol,t:0,face:1,k:0});const N=typeof nuit=='function'&&nuit(),L=dansGrange(),i=Math.max(0,L.indexOf(u));z.t+=dt;
 if(N){const P=GIA.hiverNuit[i%GIA.hiverNuit.length];z.x=P[0]+Math.floor(i/GIA.hiverNuit.length)*40;z.y=P[1];z.dort=1;return}z.dort=0;if(z.y<GIA.sol-5)z.y=GIA.sol;
 const P=GIA.hiverJour[(z.k+i)%GIA.hiverJour.length],d=P[0]-z.x;if(Math.abs(d)<6){if(z.t>2.5){z.k++;z.t=0}z.bouge=0}else{z.face=Math.sign(d);z.x+=z.face*Math.min(Math.abs(d),GIA.vit*.6*dt);z.bouge=1;z.t=0}}

// ---- ouverture / fermeture (comme la Tour de garde, jeu/casernint.js) ----
function ouvreGrange(){if(GI.on||mode!='play'&&mode!='pause')return;if(!bati(0,'ferme'))return;GI.on=1;snd('ui');PL.on=0;$('choix').hidden=true;
 const i=giImg();Promise.resolve(i.decode?i.decode().catch(()=>0):0).then(()=>{if(GI.on&&!GI.vue){try{montreGI()}catch(e){console.error('grange',e);fermeGrange()}}})}
function montreGI(){const r=M.cv.getBoundingClientRect(),d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:30;touch-action:none';
 const f=document.createElement('canvas');f.width=Math.max(1,Math.round(M.cv.width/3));f.height=Math.max(1,Math.round(M.cv.height/3));f.getContext('2d').drawImage(M.cv,0,0,f.width,f.height);
 f.style.cssText=`position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;filter:blur(5px) brightness(.6);transform:scale(1.03)`;d.appendChild(f);
 const cpt=r.height<600,hT=cpt?20:32,hB=cpt?44:60;
 const cw=Math.min(r.width*.96,(r.height-hT-hB-6)*GIA.W/GIA.H,1250),ch=cw*GIA.H/GIA.W,dpr=Math.min(devicePixelRatio||1,M.dprMax||2),L=r.left+(r.width-cw)/2,T=r.top+hT+Math.max(0,(r.height-hT-hB-ch)/2);
 const c=document.createElement('canvas');c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr);c.style.cssText=`position:absolute;left:${L}px;top:${T}px;width:${cw}px;height:${ch}px;border:3px solid #1d130b;border-radius:6px;box-shadow:0 8px 30px #000c`;d.appendChild(c);
 const t=document.createElement('div');t.style.cssText=`position:absolute;left:${L}px;top:${T-(cpt?17:27)}px;width:${cw}px;display:flex;justify-content:space-between;color:#fff;white-space:nowrap;overflow:hidden;font:600 ${cpt?11:15}px system-ui,sans-serif;text-shadow:0 1px 3px #000`;d.appendChild(t);
 const bar=document.createElement('div');bar.style.cssText=`position:absolute;left:${L}px;top:${T+ch+(cpt?5:8)}px;width:${cw}px;display:flex;gap:${cpt?5:10}px;justify-content:center;font:700 ${cpt?12:14}px system-ui,sans-serif;color:#ffe7a6;pointer-events:none;flex-wrap:wrap`;d.appendChild(bar);
 c.addEventListener('pointerdown',e=>e.stopPropagation());d.addEventListener('pointerdown',e=>{e.preventDefault();fermeGrange()});document.body.appendChild(d);
 Object.assign(GI,{vue:1,d,c,X:c.getContext('2d'),s:c.width/GIA.W,t,bar,lt:performance.now(),tt:0,sig:'',poussiere:[]});GI.raf=requestAnimationFrame(boucleGI)}
function fermeGrange(){if(!GI.on)return;cancelAnimationFrame(GI.raf);if(GI.d)GI.d.remove();Object.assign(GI,{on:0,vue:0,d:null,c:null,X:null,t:null,bar:null})}
addEventListener('keydown',e=>{if(GI.on&&e.key=='Escape'){e.stopImmediatePropagation();e.preventDefault();fermeGrange()}},true);
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{if(GI.vue)return;od(X,cam,vw)}}
{const oc=M.onClic;M.onClic=(wx,wy)=>{if(mode=='play'&&!(typeof PL!='undefined'&&PL.on)){const F=S[0].bat.ferme;if(F&&F.done&&Math.abs(wx-F.x)<FERME.W/2+10&&wy>GY+PIED-FERME.mur-FERME.toit&&wy<GY+10)return ouvreGrange()}oc(wx,wy)}}
// l'hiver, ceux qui sont à l'abri vivent dans la grange
{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode!='play'||fin)return;for(const u of un)if(!u.s&&u.job=='nour'&&u.hp>0&&u.st=='abri'&&u.ab)grangeHiver(u,dt)}}
function boucleGI(n){if(!GI.vue)return;const dt=Math.max(0,Math.min(.1,(n-GI.lt)/1000))*(mode=='play'?1:0);GI.lt=n;GI.tt+=dt;
 const L=dansGrange();giDessine(L,dt);
 const N=typeof nuit=='function'&&nuit(),hiv=L.some(u=>u.st=='abri'),sig=L.length+'|'+N+'|'+hiv+'|'+(S[0].nour|0);
 if(sig!=GI.sig){GI.sig=sig;const p=s=>`<span style="padding:3px 9px;background:#2a1d12cc;border:1px solid #e7c27a66;border-radius:6px">${s}</span>`;
  GI.bar.innerHTML=p(`🌾 Réserve : ${S[0].nour|0} nourriture`)+p(N&&hiv?'🌙 la nuit : ils dorment sur le foin':hiv?(N?'❄️ hiver : ils dorment sur le foin':'❄️ hiver : rien ne pousse, ils rangent la grange'):'⬆ ils montent vider leur récolte sur le tas de foin');
  GI.t.innerHTML=`<span>🌾 Ferme · ${L.length} fermier${L.length>1?'s':''} à l’intérieur</span><span>Échap pour fermer</span>`}
 GI.raf=requestAnimationFrame(boucleGI)}
function giDessine(L,dt){const X=GI.X,t=GI.tt,ob=typeof obsc=='function'?obsc():0;
 X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,GI.c.width,GI.c.height);X.setTransform(GI.s,0,0,GI.s,0,0);
 // le ciel du jeu derrière les deux fenêtres
 const fj=Spr.img('assets/fond-jour.webp'),fn=Spr.img('assets/fond-nuit.webp');
 for(const[a,b,c,d]of GIA.fenetres){X.save();X.beginPath();X.rect(a-2,b-2,c-a+4,d-b+4);X.clip();X.fillStyle='#9cc3de';X.fillRect(a-2,b-2,c-a+4,d-b+4);
  if(fj.width){const sw=fj.width*.12,sh=sw*(d-b)/(c-a),sx=fj.width*(.2+.5*a/GIA.W),sy=fj.height*.25;X.drawImage(fj,sx,sy,sw,sh,a-2,b-2,c-a+4,d-b+4);if(ob>0&&fn.width){X.globalAlpha=ob;X.drawImage(fn,sx*fn.width/fj.width,sy*fn.height/fj.height,sw*fn.width/fj.width,sh*fn.height/fj.height,a-2,b-2,c-a+4,d-b+4)}}X.restore()}
 const bg=giImg();if(bg.width)X.drawImage(bg,0,0,GIA.W,GIA.H);
 // les fermiers : mêmes images que dehors (jeu/ferme.js), à l'échelle de la grange
 const k=GIA.h/295;
 for(const u of[...L].sort((a,b)=>(a.gz?a.gz.y:0)-(b.gz?b.gz.y:0))){const z=u.gz;if(!z)continue;
  let n='idle',f=0;
  if(z.dort){n='dort'}else if(z.ph=='vide'){n=z.t<.45?'foin':'seme'}else if(u.port=='nour'&&z.ph&&z.ph!='hiver'){n='foin'} // dans la grange il ne range que le foin
  const bouge=z.ph=='entre'||z.ph=='monte'||z.ph=='etage'||z.ph=='revient'||z.ph=='descend'||z.ph=='sort'||z.bouge;
  if(bouge){z.d=(z.d||0)+GIA.vit*dt;const L=n=='foin'?(F2I(F2FOIN[0]).width?F2FOIN:null):F2M;if(!L){n='foin'}else n=L[Math.floor(z.d/(F2.pas/F2.k*k)*16)%16]} // même cycle de marche que dehors (avec ou sans sac)
  const im=F2I(n);if(!im.width)continue;const a=z.ph=='entre'?Math.min(1,z.t*3):z.ph=='sort'?Math.min(1,Math.abs(z.x-GIA.porte)/60+.05):1,bob=0;
  X.save();X.globalAlpha=a*.8;X.fillStyle='rgba(0,0,0,.22)';X.beginPath();X.ellipse(z.x,z.y+2,n=='dort'?60:38,8,0,0,7);X.fill();X.globalAlpha=a;
  X.translate(z.x,z.y+bob);X.scale(z.face||1,1);const kk=k*(n=='dort'?F2.dortK:1);X.drawImage(im,-F2.ax*kk,-F2.ay*kk,im.width*kk,im.height*kk);X.restore();
  if(z.ph=='vide'&&z.t>.4&&z.t<.9){for(let q=0;q<3;q++)GI.poussiere.push({x:z.x+40+Math.random()*30,y:z.y-70,vx:20+Math.random()*40,vy:-20+Math.random()*30,t:0,c:Math.random()<.5?'#e0b84e':'#c9973a'})} // foin qui tombe du sac
  if(z.dort){X.font='bold 34px system-ui';X.fillStyle=`rgba(230,230,255,${.6+.3*Math.sin(t*2+u.i)})`;X.fillText('z',z.x+30,z.y-70-8*Math.sin(t*1.5+u.i))}}
 // garde-corps de l'étage PAR-DESSUS les fermiers : ils sont derrière, comme dans une vraie grange
 {const R=Spr.img('assets/ferme/interieur_rambarde.webp');if(R.width)X.drawImage(R,640,360,R.width,R.height)}
 // brins de foin et poussière
 GI.poussiere=GI.poussiere.filter(p=>{p.t+=dt;p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;X.save();X.globalAlpha=Math.max(0,1-p.t/1.2);X.strokeStyle=p.c;X.lineWidth=3;X.beginPath();X.moveTo(p.x,p.y);X.lineTo(p.x+8,p.y+3);X.stroke();X.restore();return p.t<1.2&&p.y<GIA.etage+10});
 // lueur des lanternes
 X.save();X.globalCompositeOperation='lighter';for(const[x,y]of GIA.lanternes){const fl=.85+.1*Math.sin(t*9+x),g=X.createRadialGradient(x,y,6,x,y,260);g.addColorStop(0,`rgba(255,170,70,${(.12+.18*ob)*fl})`);g.addColorStop(1,'rgba(255,130,40,0)');X.fillStyle=g;X.fillRect(x-260,y-260,520,520)}X.restore();
 if(ob>0){X.fillStyle=`rgba(8,10,28,${.3*ob})`;X.fillRect(0,0,GIA.W,GIA.H)}}
// ---- « n/total » au-dessus de la grange quand des fermiers sont dedans (même pastille que les maisons, taille fixe à l'écran) ----
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{od(X,cam,vw);if(typeof INT!='undefined'&&INT.vue)return;const F=S[0].bat.ferme;if(!F||!F.done||F.x<cam-200||F.x>cam+vw+200)return;
 const T_=un.filter(u=>!u.s&&u.hp>0&&u.job=='nour'),n=T_.filter(u=>u.st=='abri'&&u.ab).length;if(!n)return;
 const u=(M.cv.width/(M.cv.clientWidth||M.cv.width))/M.k,y=Math.max(GY+PIED-FERME.mur-FERME.toit-16*u,M.y0+78*u),t=n+'/'+T_.length,plein=n>=T_.length;
 X.save();X.textAlign='center';X.textBaseline='middle';X.font='bold '+(13*u)+'px system-ui,sans-serif';const w=X.measureText(t).width+22*u,hh=19*u,x0=F.x-w/2;
 X.fillStyle='rgba(22,15,9,.82)';X.strokeStyle=plein?'#ffb347':'#e7c27a';X.lineWidth=1.6*u;X.beginPath();X.roundRect(x0,y-hh/2,w,hh,6*u);X.fill();X.stroke();
 X.fillStyle=plein?'#ffb347':'#fff';X.fillText(t,F.x+5*u,y+.5*u);X.fillStyle='#e7c27a';X.beginPath();X.arc(x0+8*u,y-2.5*u,2.6*u,0,7);X.fill();X.fillRect(x0+5*u,y+1*u,6*u,4*u);X.restore()}}
