// ===== INTÉRIEUR DE L'ARMURERIE (v1.12) : clic sur l'armurerie = fenêtre comme les maisons et la forge =====
// Décor : assets/armurerie/interieur.webp (ChatGPT, 1774 x 887). Les 5 emplacements y sont vides : le moteur y range le stock réel, pièce par pièce.
// Pièces : assets/armurerie/<pièce>.webp. Le forgeron y entre par la porte, avec la pièce dans les bras (même marche que dehors), la pose à son emplacement et ressort.
// Tout est en PIXELS DE L'IMAGE (1774 x 887). Pour déplacer un élément, change ses nombres ici.
const AIA={W:1774,H:887,
 pied:782,  // ligne des pieds du forgeron sur le plancher
 porte:205, // x de la porte
 K:.96,     // taille du forgeron (il mesure environ 265 px, la porte 310)
 vit:105,   // vitesse de marche (px/s)
 pas:22,    // px parcourus par image de marche
 // emplacements : x gauche, x droite, puis pour chaque sorte : comment ranger les 8 pièces
 cases:{
  epee:    {x0:372,x1:522,bas:650,h:185,t:'debout'},   // râtelier à épées : debout, pointe en haut
  maillet: {x0:592,x1:738,bas:652,h:165,t:'debout'},   // râtelier à masses d'armes
  arc:     {x0:796,x1:954,bas:690,h:215,t:'debout'},   // râtelier à arcs
  casque:  {x0:1028,x1:1198,sol:[585,666],h:52,t:'etag'}, // étagère à casques : 4 par planche
  bouclier:{x0:1282,x1:1416,cr:[488,588],h:50,t:'crochet'}}, // panneau à boucliers : 4 crochets par rangée
 torches:[[531,300],[1215,300]]}; // flammes des torches peintes (lueur animée)
const AI={on:0,vue:0},AI_ITEMS=['epee','maillet','arc','casque','bouclier'];
const armuCase=k=>{const C=AIA.cases[k]||AIA.cases.epee;return[(C.x0+C.x1)/2]}; // x où le forgeron dépose la pièce (jeu/village.js)
const aiImg=k=>Spr.img('assets/armurerie/'+k+'.webp');

// ---- une sorte de pièce rangée : n pièces dans son emplacement ----
function aiCase(X,k,n){const C=AIA.cases[k];if(!C||n<=0)return;const im=aiImg(k);if(!im.width)return;n=Math.min(ARMU.max,n);
 const pose=(x,yb,h)=>{const w=im.width*h/im.height;X.drawImage(im,x-w/2,yb-h,w,h)};
 X.save();X.shadowColor='rgba(0,0,0,.5)';X.shadowBlur=8;X.shadowOffsetX=3;X.shadowOffsetY=3;
 if(C.t=='debout'){const dx=(C.x1-C.x0)/(ARMU.max-1);for(let i=0;i<n;i++)pose(C.x0+i*dx,C.bas,C.h)}
 else if(C.t=='etag'){const dx=(C.x1-C.x0)/4;for(let i=0;i<n;i++)pose(C.x0+dx*(i%4+.5),C.sol[i<4?1:0],C.h)}
 else{const dx=(C.x1-C.x0)/3;for(let i=0;i<n;i++)pose(C.x0+dx*(i%4),C.cr[i<4?0:1]+C.h+6,C.h)}
 X.restore()}

// ---- ouverture / fermeture (même fenêtre que les maisons) ----
function ouvreArmuInt(){if(AI.on||mode!='play'&&mode!='pause')return;if(!bati(0,'armurerie')||!S[0].bat.armurerie.done)return;AI.on=1;snd('ui');PL.on=0;$('choix').hidden=true;
 const L=['assets/armurerie/interieur.webp',...AI_ITEMS.map(k=>'assets/armurerie/'+k+'.webp')];
 Promise.all(L.map(n=>{const i=Spr.img(n);return i.decode?i.decode().catch(()=>0):0})).then(()=>{if(AI.on&&!AI.vue){try{montreAI()}catch(e){console.error('armurerie',e);fermeArmuInt()}}})}
function montreAI(){const r=M.cv.getBoundingClientRect(),d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:30;touch-action:none';
 const f=document.createElement('canvas');f.width=Math.max(1,Math.round(M.cv.width/3));f.height=Math.max(1,Math.round(M.cv.height/3));f.getContext('2d').drawImage(M.cv,0,0,f.width,f.height);
 f.style.cssText=`position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;filter:blur(5px) brightness(.6);transform:scale(1.03)`;d.appendChild(f);
 const cpt=r.height<600,hT=cpt?20:32,hB=cpt?44:60;
 const cw=Math.min(r.width*.96,(r.height-hT-hB-6)*AIA.W/AIA.H,1250),ch=cw*AIA.H/AIA.W,dpr=Math.min(devicePixelRatio||1,M.dprMax||2),L=r.left+(r.width-cw)/2,T=r.top+hT+Math.max(0,(r.height-hT-hB-ch)/2);
 const c=document.createElement('canvas');c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr);c.style.cssText=`position:absolute;left:${L}px;top:${T}px;width:${cw}px;height:${ch}px;border:3px solid #1d130b;border-radius:6px;box-shadow:0 8px 30px #000c`;d.appendChild(c);
 const t=document.createElement('div');t.style.cssText=`position:absolute;left:${L}px;top:${T-(cpt?17:27)}px;width:${cw}px;display:flex;justify-content:space-between;color:#fff;white-space:nowrap;overflow:hidden;font:600 ${cpt?11:15}px system-ui,sans-serif;text-shadow:0 1px 3px #000;pointer-events:none`;d.appendChild(t);
 // le stock, en bas : icône + nombre / 8
 const bar=document.createElement('div');bar.style.cssText=`position:absolute;left:${L}px;top:${T+ch+(cpt?5:8)}px;width:${cw}px;display:flex;gap:${cpt?5:10}px;justify-content:center;font:700 ${cpt?12:14}px system-ui,sans-serif;color:#ffe7a6;pointer-events:none`;d.appendChild(bar);
 c.addEventListener('pointerdown',e=>e.stopPropagation());d.addEventListener('pointerdown',e=>{e.preventDefault();fermeArmuInt()});document.body.appendChild(d);
 Object.assign(AI,{vue:1,cpt,d,c,X:c.getContext('2d'),s:c.width/AIA.W,t,bar,lt:performance.now(),tt:0,P:null,sig:''});AI.raf=requestAnimationFrame(boucleAI)}
function fermeArmuInt(){if(!AI.on)return;cancelAnimationFrame(AI.raf);if(AI.d)AI.d.remove();Object.assign(AI,{on:0,vue:0,d:null,c:null,X:null,t:null,bar:null})}
addEventListener('keydown',e=>{if(AI.on&&e.key=='Escape'){e.stopImmediatePropagation();e.preventDefault();fermeArmuInt()}},true);
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{if(AI.vue)return;od(X,cam,vw)}}

function boucleAI(n){if(!AI.vue)return;const dt=Math.max(0,Math.min(.1,(n-AI.lt)/1000))*(mode=='play'?1:0);AI.lt=n;AI.tt+=dt;
 const fu=un.find(u=>!u.s&&u.job=='forge'&&u.ty=='vill'&&u.hp>0),st=V(S[0]).stock;aiDessine(fu,st);
 const sig=JSON.stringify(AI_ITEMS.map(k=>st[k]||0));if(sig!=AI.sig){AI.sig=sig;AI.bar.innerHTML=AI_ITEMS.map(k=>`<span style="display:flex;align-items:center;gap:5px;padding:3px 8px;background:#2a1d12cc;border:1px solid #e7c27a66;border-radius:6px"><img src="assets/icones/forge_${k}.webp" style="height:${AI.cpt?24:30}px;border-radius:3px">${Math.min(ARMU.max,st[k]||0)} / ${ARMU.max}</span>`).join('')}
 if(AI.tt-(AI.tl||-1)>.4){AI.tl=AI.tt;const tot=AI_ITEMS.reduce((a,k)=>a+(st[k]||0),0);AI.t.innerHTML=`<span>🛡️ Armurerie · ${tot} pièce${tot>1?'s':''} rangée${tot>1?'s':''}${fu&&fu.dansA&&fu.port?' · le forgeron apporte : '+(ARMES[fu.pk]?.n||''):''}</span><span>touche à côté pour sortir</span>`}
 AI.raf=requestAnimationFrame(boucleAI)}
function aiDessine(fu,st){const X=AI.X,t=AI.tt,ob=typeof obsc=='function'?obsc():0;
 X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,AI.c.width,AI.c.height);X.setTransform(AI.s,0,0,AI.s,0,0);
 const bg=aiImg('interieur');if(bg.width)X.drawImage(bg,0,0,AIA.W,AIA.H);
 for(const k of AI_ITEMS)aiCase(X,k,st[k]||0);
 // lueur des torches qui vacille
 X.save();X.globalCompositeOperation='lighter';for(const[x,y]of AIA.torches){const fl=.85+.1*Math.sin(t*11+x)+.05*Math.sin(t*23+y),g=X.createRadialGradient(x,y,6,x,y,300);g.addColorStop(0,`rgba(255,160,60,${.22*fl})`);g.addColorStop(1,'rgba(255,130,40,0)');X.fillStyle=g;X.fillRect(x-300,y-300,600,600)}X.restore();
 // le forgeron : même planche HD que dehors (marche avec la pièce dans les bras, puis marteau sur l'épaule)
 if(fu&&fu.dansA){const ix=fu.ax??AIA.porte,n=forgeAnim(fu),A=FA[n],P=AI.P||(AI.P={lx:ix,d:0});P.d+=Math.abs(ix-P.lx);const bouge=Math.abs(ix-P.lx)>.01;P.lx=ix;
  const i=bouge?Math.floor(P.d/AIA.pas)%A[0]:0,im=faImg(n,i),k=AIA.K;
  X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(ix,AIA.pied+2,70,9,0,0,7);X.fill();
  if(im.width){X.save();X.translate(ix,AIA.pied);X.scale((fu.face||1)*k,k);X.drawImage(im,-A[1],-A[2]);X.restore()}}
 if(ob>0){X.fillStyle=`rgba(8,10,28,${.35*ob})`;X.fillRect(0,0,AIA.W,AIA.H)}}
