// ===== INTÉRIEUR DE LA FORGE (v1.12) : vue en coupe, comme les intérieurs des maisons, sur ton image assets/forge/interieur.webp =====
// Tout est en PIXELS DE CETTE IMAGE (1774 x 887). Pour déplacer un élément, change ses nombres ici.
// Le forgeron (jeu/village.js, metier) vit dans ce décor : il entre par la porte, frappe l'enclume, plonge la pièce dans le seau, ressort par la porte.
const FIA={W:1774,H:887,
 pied:795,          // ligne des pieds du forgeron (un peu en retrait : il passe DERRIÈRE l'enclume et le seau)
 S:.91,             // taille du forgeron : px d'intérieur par px de ses planches (il fait environ 250 px, la porte 290)
 vit:115,           // vitesse de marche dans la forge (px/s)
 pas:24,            // px parcourus par image de marche (8 images = un cycle de pas)
 fps:{prise:9,frappe:12,trempe:6}, // images par seconde de chaque geste
 porte:200,         // x de la porte (il entre et sort par là)
 foyer:1282,        // x de ses pieds quand il prend le métal dans le foyer
 enc:{x:960,y:816,h:92}, // ENCLUME sur billot (assets/forge/enclume.webp), devant lui : milieu, pied, hauteur. Sa table est à la hauteur de l'impact du marteau
 frappe:851,        // x de ses pieds pour forger : la tête du marteau (image 9) tombe sur le lingot posé sur l'enclume
 lingot:{w:46},     // largeur du lingot posé sur l'enclume
 seau:{x:1170,y:818,h:80}, // SEAU d'eau : centre, pied, hauteur
 trempe:1110,       // x de ses pieds pour plonger le lingot dans le seau
 coups:1.25,        // un coup de marteau tous les ~1,2 s : la pièce demande ARMES[k].t / coups coups
 foyerFeu:{x:1500,y:704,h:100,langues:[[-60,.72,7.3],[56,.8,8.1],[0,1,9.2]],braises:[1400,1600,662,712]}}; // FEU : pied des flammes, hauteur de la plus grande, langues [décalage x, taille, vitesse], zone des braises
// planches du forgeron (assets/forgeron/f_<nom>_NN.webp) : [nombre d'images, ancre x, ancre y (milieu des pieds)]
const FA={"frappe": [14, 159.5, 322.0], "marche_chaud": [8, 108.3, 272.1], "marche_marteau": [8, 92.0, 272.1], "marche_froid": [8, 108.3, 272.1], "trempe": [6, 187.3, 272.4], "prise": [7, 115.9, 274.1], "porte_arc": [14, 109.5, 278.3], "porte_bouclier": [14, 119.0, 279.3], "porte_armure": [14, 127.1, 279.4], "porte_epee": [14, 102.8, 281.2], "porte_casque": [14, 124.0, 278.4]};
const faImg=(n,i)=>Spr.img('assets/forgeron/f_'+n+'_'+String(i+1).padStart(2,'0')+'.webp');
const FIMG='assets/forge/interieur.webp',FI={on:0,vue:0},FI_FICH=[FIMG,'assets/forge/enclume.webp','assets/feu/fl1.webp','assets/feu/fl2.webp','assets/feu/fl3.webp','assets/feu/fl4.webp','assets/metiers/etincelles.webp','assets/forge/seau.webp','assets/forge/seau_plonge.webp'];
// x où il se tient : calculé pour que la tête du marteau (image du coup) tombe pile sur l'enclume
const fiFond=()=>Spr.img(FIMG);

// ---- ouverture / fermeture ----
function ouvreForgeInt(){if(FI.on||mode!='play'&&mode!='pause')return;if(!bati(0,'forge')||!S[0].bat.forge.done)return;FI.on=1;snd('ui');PL.on=0;$('choix').hidden=true;
 const FL=[...FI_FICH,...Object.entries(FA).flatMap(([n,v])=>Array.from({length:v[0]},(_,i)=>'assets/forgeron/f_'+n+'_'+String(i+1).padStart(2,'0')+'.webp')),'assets/forge/lingot_chaud.webp','assets/forge/lingot_froid.webp'];const P=Promise.all(FL.map(n=>{const i=Spr.img(n);return i.decode?i.decode().catch(()=>0):0}));P.then(()=>{if(FI.on&&!FI.vue){try{montreFI()}catch(e){console.error('forge',e);fermeForgeInt()}}})}
function montreFI(){const r=M.cv.getBoundingClientRect(),d=document.createElement('div');d.id='fiv';d.style.cssText='position:fixed;inset:0;z-index:30;touch-action:none';
 const f=document.createElement('canvas');f.width=Math.max(1,Math.round(M.cv.width/3));f.height=Math.max(1,Math.round(M.cv.height/3));f.getContext('2d').drawImage(M.cv,0,0,f.width,f.height);
 f.style.cssText=`position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;filter:blur(5px) brightness(.6);transform:scale(1.03)`;d.appendChild(f);
 const cpt=r.height<600,hT=cpt?20:32,hB=cpt?54:110; // téléphone (écran bas) : titre et barre compacts, la scène prend la place qui reste
 const cw=Math.min(r.width*.96,(r.height-hT-hB-6)*FIA.W/FIA.H,1250),ch=cw*FIA.H/FIA.W,dpr=Math.min(devicePixelRatio||1,M.dprMax||2),L=r.left+(r.width-cw)/2,T=r.top+hT+Math.max(0,(r.height-hT-hB-ch)/2);
 const c=document.createElement('canvas');c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr);c.style.cssText=`position:absolute;left:${L}px;top:${T}px;width:${cw}px;height:${ch}px;border:3px solid #1d130b;border-radius:6px;box-shadow:0 8px 30px #000c`;d.appendChild(c);
 const t=document.createElement('div');t.style.cssText=`position:absolute;left:${L}px;top:${T-(cpt?17:27)}px;width:${cw}px;display:flex;justify-content:space-between;color:#fff;white-space:nowrap;overflow:hidden;font:600 ${cpt?11:15}px system-ui,sans-serif;text-shadow:0 1px 3px #000;pointer-events:none`;d.appendChild(t);
 // barre de commandes : le forgeron fabrique et livre à l'armurerie ce que tu lui demandes
 const bar=document.createElement('div');bar.id='fibar';bar.style.cssText=`position:absolute;left:${L}px;top:${T+ch+(cpt?5:8)}px;width:${cw}px;display:flex;flex-wrap:${cpt?'nowrap':'wrap'};gap:${cpt?4:6}px;align-items:center;justify-content:center;font:600 13px system-ui,sans-serif;color:#ffe7a6`;d.appendChild(bar);
 c.addEventListener('pointerdown',e=>e.stopPropagation());bar.addEventListener('pointerdown',e=>e.stopPropagation());
 d.addEventListener('pointerdown',e=>{e.preventDefault();fermeForgeInt()});document.body.appendChild(d);
 Object.assign(FI,{vue:1,cpt,d,c,X:c.getContext('2d'),s:c.width/FIA.W,t,bar,lt:performance.now(),tt:0,vap:[],sig:'',A:null});fiBar(1);FI.raf=requestAnimationFrame(boucleFI)}
function fermeForgeInt(){if(!FI.on)return;cancelAnimationFrame(FI.raf);if(FI.d)FI.d.remove();Object.assign(FI,{on:0,vue:0,d:null,c:null,X:null,t:null,bar:null,A:null});
 const k=FIMG;delete Spr.c[k]}
addEventListener('keydown',e=>{if(FI.on&&e.key=='Escape'){e.stopImmediatePropagation();e.preventDefault();fermeForgeInt()}},true);
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{if(FI.vue)return;od(X,cam,vw)}} // vue ouverte : on ne dessine pas le plateau

// ---- commandes ----
// les 5 pièces qu'on peut commander au forgeron (icônes : assets/icones/forge_<pièce>.webp)
const FCMD=['epee','maillet','arc','casque','bouclier'];
const fiCmd=k=>{const v=V(S[0]);v.cmd=v.cmd||[];if(v.cmd.length>=6){snd('ui');return}v.cmd.push(k);snd('buy');FI.sig='';fiBar(1)};
const fiDel=()=>{const v=V(S[0]);if(v.cmd&&v.cmd.length){v.cmd.pop();snd('ui');FI.sig='';fiBar(1)}};
function fiBar(force){if(!FI.bar)return;const v=V(S[0]),st=v.stock,cmd=v.cmd||[],b=S[0],sig=JSON.stringify([st,cmd,['bois','fer','argent'].map(r=>Math.floor(b[r]))]);if(!force&&sig==FI.sig)return;FI.sig=sig;
 const bt=(k)=>{const R=ARMES[k],ok=b.bois>=R.bois&&b.fer>=R.fer&&b.argent>=R.argent;return`<button data-k="${k}" style="cursor:pointer;display:flex;align-items:center;gap:${FI.cpt?2:5}px;padding:${FI.cpt?'3px 5px':'4px 9px'};border:1px solid #e7c27a88;border-radius:6px;background:${ok?'#3b2a18':'#2a1d12'};color:${ok?'#ffe7a6':'#b9a37a'};font:inherit"><img src="assets/icones/forge_${k}.webp" style="height:${FI.cpt?30:38}px;border-radius:4px">${FI.cpt?'':R.n+' '}<small>(${st[k]||0})</small></button>`};
 FI.bar.innerHTML=(FI.cpt?'':`<span>Commander :</span>`)+FCMD.map(bt).join('')+(FI.cpt?`<span style="margin-left:4px;font-size:11px">File : ${cmd.length||'auto'}</span>`:`<span style="margin-left:8px">File : ${cmd.length?cmd.map(k=>ARMES[k].n).join(' → '):'aucune (il fabrique ce qui manque)'}</span>`)+(cmd.length?`<button id="fidel" style="cursor:pointer;padding:3px 8px;border:1px solid #e7c27a88;border-radius:6px;background:#3b2a18;color:#ffe7a6;font:inherit">↶</button>`:'')+`<button id="fiup" style="cursor:pointer;padding:4px 10px;border:1px solid #e7c27a;border-radius:6px;background:#5a3b1d;color:#fff;font:inherit">${FI.cpt?'⚒️':'⚒️ Améliorations'}</button>`;
 FI.bar.querySelectorAll('button[data-k]').forEach(x=>x.onclick=()=>fiCmd(x.dataset.k));const dl=FI.bar.querySelector('#fidel');if(dl)dl.onclick=fiDel;FI.bar.querySelector('#fiup').onclick=()=>{fermeForgeInt();ouvreForge()}}

// ---- boucle de la vue ----
function boucleFI(n){if(!FI.vue)return;const dt=Math.max(0,Math.min(.1,(n-FI.lt)/1000))*(mode=='play'?1:0);FI.lt=n;FI.tt+=dt;
 const fu=un.find(u=>!u.s&&u.job=='forge'&&u.ty=='vill'&&u.hp>0);fiDessine(fu,dt);
 if(FI.tt-(FI.tl||-1)>.4){FI.tl=FI.tt;fiBar();FI.t.innerHTML=`<span>⚒️ Forge${fu?(fu.dedans?({foyer:' · il va chercher le métal au foyer',prise:' · il sort le métal du feu',chaud:' · il porte le métal à l\'enclume',depot:' · il pose le métal',frappe:' · il forge : '+(ARMES[fu.fab]?.n||''),reprend:' · il reprend la pièce',seau:' · il va tremper la pièce',trempe:' · il trempe la pièce',sort:' · il sort livrer la pièce'}[fu.ph]||' · il travaille'):fu.port?' · le forgeron livre à l\'armurerie':' · il se repose dehors sur son tabouret'):' · pas de forgeron'}</span><span>${nuit()?'🌙 Nuit':'☀️ Jour'} · touche à côté pour sortir</span>`}
 FI.raf=requestAnimationFrame(boucleFI)}
function fiDessine(fu,dt){const X=FI.X,s=FI.s,t=FI.tt,ob=typeof obsc=='function'?obsc():0,Wd=FIA.W,Sol=FIA.sol;
 X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,FI.c.width,FI.c.height);X.setTransform(s,0,0,s,0,0);X.drawImage(fiFond(),0,0,FIA.W,FIA.H);
 // FEU de la forge : uniquement les flammes (assets/feu/fl1..fl4, les sprites du feu de camp), posées sur les bûches de ton image.
 // 3 langues de feu qui enchaînent les 4 images en fondu, chacune à son rythme ; braises qui rougeoient, escarbilles qui montent, lueur qui vacille sur la pièce
 {const F=FIA.foyerFeu,fl=[1,2,3,4].map(i=>Spr.img('assets/feu/fl'+i+'.webp')),pul=.85+.09*Math.sin(t*9.1)+.06*Math.sin(t*15.7+1.3);
  X.save();X.globalCompositeOperation='lighter';let g=X.createRadialGradient(F.x,F.y-30,8,F.x,F.y-30,170);g.addColorStop(0,`rgba(255,140,40,${.55*pul})`);g.addColorStop(1,'rgba(255,90,20,0)');X.fillStyle=g;X.fillRect(F.x-180,F.y-200,360,230); // fond du foyer éclairé
  const[b0,b1,b2,b3]=F.braises;g=X.createLinearGradient(0,b2,0,b3);g.addColorStop(0,`rgba(255,110,30,${.18*pul})`);g.addColorStop(1,`rgba(255,60,10,${.32*pul})`);X.fillStyle=g;X.fillRect(b0,b2,b1-b0,b3-b2);X.restore(); // bûches rougeoyantes
  if(fl.every(f=>f.width))for(const[dx,k,v]of F.langues){const ph=t*v+dx*.13+20,i0=Math.floor(ph)%4,u=ph%1,e=u*u*(3-2*u),sy=1+.07*Math.sin(t*11.3+dx)+.04*Math.sin(t*6.1+dx*2),sx=1-.04*Math.sin(t*8.7+dx),sk=.06*Math.sin(t*3.1+dx);
   for(const[i,al]of[[i0,1-e],[(i0+1)%4,e]]){const im=fl[i],h=F.h*k,w=im.width*h/im.height;X.save();X.globalAlpha=al;X.translate(F.x+dx,F.y);X.transform(sx,0,sk,sy,0,0);X.drawImage(im,-w/2,-h,w,h);X.restore()}}
  // escarbilles
  FI.esc=FI.esc||[];if(Math.random()<dt*14)FI.esc.push({x:F.x+(Math.random()-.5)*120,y:F.y-20-Math.random()*30,vx:(Math.random()-.5)*14,vy:-(40+Math.random()*50),l:1+Math.random()*.9,t:0,r:1.6+Math.random()*1.8});
  X.save();X.globalCompositeOperation='lighter';for(let i=FI.esc.length-1;i>=0;i--){const p=FI.esc[i];p.t+=dt;if(p.t>p.l||p.y<F.y-115){FI.esc.splice(i,1);continue}p.x+=(p.vx+12*Math.sin(t*5+i))*dt;p.y+=p.vy*dt;const a=1-p.t/p.l;X.fillStyle=`rgba(255,${170+Math.round(60*a)},80,${a})`;X.beginPath();X.arc(p.x,p.y,p.r,0,7);X.fill()}
  g=X.createRadialGradient(F.x,F.y-40,30,F.x,F.y-40,760);g.addColorStop(0,`rgba(255,150,50,${.24*pul})`);g.addColorStop(1,'rgba(255,120,30,0)');X.fillStyle=g;X.fillRect(0,0,Wd,FIA.H);X.restore()} // la lueur vacille sur toute la forge
 // le FORGERON (derrière l'enclume et le seau) : image par image, selon ce qu'il fait (jeu/village.js : u.ph)
 if(fu&&fu.dedans){const ix=fu.ix??FIA.porte,f=fiFrame(fu),im=faImg(f[0],f[1]),A=FA[f[0]],face=fu.face||1;
  X.fillStyle='rgba(0,0,0,.28)';X.beginPath();X.ellipse(ix,FIA.pied+2,70,9,0,0,7);X.fill();
  if(im.width){X.save();X.translate(ix,FIA.pied);X.scale(face*FIA.S,FIA.S);X.drawImage(im,-A[1],-A[2]);X.restore()}}
 // ENCLUME sur son billot, au premier plan
 const ea=Spr.img('assets/forge/enclume.webp');let tab=FIA.enc.y-FIA.enc.h;
 if(ea.width){const E=FIA.enc,w=ea.width*E.h/ea.height;X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(E.x,E.y,w*.42,7,0,0,7);X.fill();X.drawImage(ea,E.x-w/2,E.y-E.h,w,E.h);tab=E.y-E.h+E.h*.05}
 // LINGOT posé sur l'enclume : il refroidit un peu à chaque coup (passe du chaud au froid)
 if(fu&&fu.dedans&&fu.sur){const L=FIA.lingot,c=Spr.img('assets/forge/lingot_chaud.webp'),g=Spr.img('assets/forge/lingot_froid.webp'),p=Math.min(1,(fu.nb||0)/Math.max(1,fu.nc||1)),lx=FIA.frappe+FA.frappe[1]*0+118*FIA.S;
  if(c.width){const h=c.height*L.w/c.width;X.save();if(g.width){X.globalAlpha=p*.45;X.drawImage(g,lx-L.w/2,tab-h+6,L.w,h)}X.globalAlpha=1-p*.45;X.drawImage(c,lx-L.w/2,tab-h+6,L.w,h);X.globalCompositeOperation='lighter';const gl=X.createRadialGradient(lx,tab,2,lx,tab,90);gl.addColorStop(0,`rgba(255,140,40,${.45*(1-p*.5)})`);gl.addColorStop(1,'rgba(255,100,20,0)');X.fillStyle=gl;X.fillRect(lx-90,tab-90,180,180);X.restore()}}
 // métal chaud dans la pince : petite lueur autour de lui
 if(fu&&fu.dedans&&fu.lc=='chaud'&&!fu.sur){const ix=fu.ix??0,gx=ix+(fu.face||1)*95,gy=FIA.pied-110;X.save();X.globalCompositeOperation='lighter';const gl=X.createRadialGradient(gx,gy,2,gx,gy,110);gl.addColorStop(0,'rgba(255,140,40,.35)');gl.addColorStop(1,'rgba(255,100,20,0)');X.fillStyle=gl;X.fillRect(gx-110,gy-110,220,220);X.restore()}
 // SEAU d'eau : plein ; quand le lingot touche l'eau : seau avec éclaboussures et vapeur + vapeur animée qui monte
 {const B=FIA.seau,dip=fu&&fu.dedans&&fu.ph=='trempe'&&fu.pt>1/FIA.fps.trempe&&fu.pt<4.6/FIA.fps.trempe,q=dip?1:0,s0=Spr.img('assets/forge/seau.webp'),s1=Spr.img('assets/forge/seau_plonge.webp');
  FI.sq=(FI.sq||0)+((q?1:0)-(FI.sq||0))*Math.min(1,dt*8);const e=FI.sq;
  X.fillStyle='rgba(0,0,0,.3)';X.beginPath();X.ellipse(B.x,B.y,B.h*.55,7,0,0,7);X.fill();
  if(s0.width){const k=B.h/s0.height,w=s0.width*k;X.save();X.globalAlpha=1-e;X.drawImage(s0,B.x-w/2,B.y-B.h,w,B.h);X.restore()}
  if(e>.01&&s1.width){const k=B.h/(s0.height||125),w=s1.width*k,h=s1.height*k;X.save();X.globalAlpha=e;X.drawImage(s1,B.x-w/2,B.y-h,w,h);X.restore()}
  if(dip&&Math.random()<dt*16)FI.vap.push({x:B.x+(Math.random()-.5)*40,y:B.y-B.h-10,vx:(Math.random()-.5)*18,vy:-(60+Math.random()*50),r:10+Math.random()*8,l:1.6,t:0})}
 // étincelles de l'impact, là où le marteau touche l'enclume
 if(fu&&fu.dedans&&fu.sp!=null&&fu.sp<SPK.d){const im=Spr.img('assets/metiers/etincelles.webp');if(im.width){const i=Math.min(11,Math.floor(fu.sp/SPK.d*12)),fw=im.width/4,fh=im.height/3,w=200,h=w*fh/fw;X.save();X.globalCompositeOperation='lighter';X.drawImage(im,(i%4)*fw,Math.floor(i/4)*fh,fw,fh,FIA.frappe+118*FIA.S-w/2,tab-h+16,w,h);X.restore()}}
 // la nuit : la pièce est sombre, seul le foyer l'éclaire
 if(ob>0){X.fillStyle=`rgba(8,10,28,${.38*ob})`;X.fillRect(0,0,Wd,FIA.H)}}

// quelle image du forgeron montrer : [planche, n° d'image]
function fiFrame(u){const ph=u.ph,t=u.pt||0,F=FIA.fps,cl=(n,i)=>[n,Math.max(0,Math.min(FA[n][0]-1,i))];
 if(u.etat=='marche'||u.etat=='porte'){if(u.ph=='sort'&&u.fini)return[FPORTE[u.fini]||'porte_epee',Math.floor((u.pas||0)/FIA.pas)%FA[FPORTE[u.fini]||'porte_epee'][0]];const n=u.lc=='chaud'?'marche_chaud':u.lc=='froid'?'marche_froid':'marche_marteau';return[n,Math.floor((u.pas||0)/FIA.pas)%8]}
 if(ph=='prise')return cl('prise',Math.floor(t*F.prise));
 if(ph=='depot'||ph=='reprend')return['prise',6];
 if(ph=='frappe')return['frappe',Math.floor(t*F.frappe*fat(u))%14];
 if(ph=='trempe')return cl('trempe',Math.floor(t*F.trempe));
 return['prise',0]}
