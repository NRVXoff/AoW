// ============ ORAGES : éclairs, flash du ciel, tonnerre ============
// L'automne reste la saison des pluies et des orages, mais sans en faire trop : la plupart des averses restent de simples pluies
// (le joueur doit aussi profiter des couleurs de l'automne). Quand une averse tourne à l'orage, il a un niveau : petit, moyen ou gros.
// Printemps : rare, seulement sur une forte averse, presque toujours un petit orage. Été : orages de chaleur sans pluie (nuages et grondements au loin),
// et de temps en temps une tempête sèche plus violente. Hiver : pas d'orage.
// Éclairs : dessinés par le moteur, ou avec les textures de l'atlas assets/orage/ quand elles sont chargées.
// Sons : pluie en boucle (on décide nous-mêmes quand elle s'éteint, petit à petit), lit de pluie d'orage selon le niveau, tonnerre de vrais fichiers
// qui arrive après l'éclair, d'autant plus tard que l'éclair est loin. Repli : tonnerre fabriqué par le son du jeu si un fichier manque.
const ORAGE={
 automne:{chance:.3,niv:[['petit',.45],['moyen',.4],['gros',.15]]},        // part des averses qui tournent à l'orage ; tirage du niveau
 printemps:{chance:.15,forceMin:.75,niv:[['petit',.85],['moyen',.15]]},     // seulement les averses fortes (force >= forceMin)
 ete:{debut:[150,300],sec:[300,600],dure:[35,60],tempete:.25},              // orages de chaleur : attente au lancement, temps calme entre deux, durée ; part de tempêtes sèches
 NIV:{petit:{coups:[12,22],proche:.05,force:0,sombre:.5},                   // secondes entre deux éclairs ; part d'éclairs proches ; force mini de la pluie ; assombrissement
      moyen:{coups:[7,14],proche:.25,force:.75,sombre:.85},
      gros:{coups:[4,9],proche:.45,force:.9,sombre:1},
      chaleur:{coups:[9,18],proche:0,force:0,sombre:.3},
      tempete:{coups:[5,10],proche:.3,force:0,sombre:.45}},
 eclair:{vie:.42,flash:.5,flashLoin:.14,nappe:.5,horiz:.25},               // durée d'un éclair ; flash proche / lointain ; part d'éclairs « en nappe » l'été ; part d'éclairs dans les nuages
 son:{vol:1,pluie:.75,lit:.85,nuages:.7},                                   // volumes (curseur Ambiance) : tonnerre, pluie simple, lit de pluie d'orage, nuages d'été
 ciel:.32,scene:.14};                                                       // assombrissement maxi pendant un orage : du fond (ciel, montagnes) et de toute la scène
FORCE.orage=null; // mode admin : 1 = orage forcé, 0 = coupé, null = automatique
const ORG={on:0,k:null,niv:null,t:null,c:2,ep:0,mt:0,sombre:0,L:[]}; // k : 'pluie' ou 'chaleur' ; niv : petit/moyen/gros/chaleur/tempete ; t : minuterie de l'été ; c : prochain éclair ; L : éclairs en cours
const orAlea=a=>a[0]+Math.random()*(a[1]-a[0]);
function orageReset(){ORG.on=0;ORG.k=null;ORG.niv=null;ORG.ete=0;ORG.t=null;ORG.c=2;ORG.mt=0;ORG.sombre=0;ORG.L.length=0}
// ---- tracé d'un éclair : déplacement du point milieu, plus quelques branches ----
function orChemin(x0,y0,x1,y1,n,amp){let P=[x0,y0,x1,y1];for(let k=0;k<n;k++){const Q=[P[0],P[1]];for(let i=2;i<P.length;i+=2){const ax=P[i-2],ay=P[i-1],bx=P[i],by=P[i+1],l=Math.hypot(bx-ax,by-ay);Q.push((ax+bx)/2+(Math.random()-.5)*l*amp,(ay+by)/2+(Math.random()-.5)*l*amp*.2,bx,by)}P=Q}return P}
function orageFrappe(proche){const cam=M.cam,vw=M.vw||1600,y0=M.y0||-200,ete=ORG.k=='chaleur';if(proche==null)proche=Math.random()<(ORAGE.NIV[ORG.niv]||ORAGE.NIV.petit).proche;
 const d=proche?Math.random()*.25:.45+Math.random()*.55,x=cam+vw*(.08+.84*Math.random()),top=y0+10+Math.random()*40;
 const bas=proche?GY-2:GY-235-Math.random()*110+d*40,nappe=ete&&!proche&&Math.random()<ORAGE.eclair.nappe;
 const P=nappe?null:orChemin(x,top,x+(Math.random()-.5)*(proche?160:90),bas,proche?6:5,.42),B=[];
 if(P){const nb=proche?2+Math.floor(Math.random()*3):Math.floor(Math.random()*2);for(let b=0;b<nb;b++){const i=2*Math.floor(P.length/2*(.15+.5*Math.random())),sx=P[i],sy=P[i+1],dx=(Math.random()<.5?-1:1)*(40+Math.random()*110)*(proche?1:.6);B.push(orChemin(sx,sy,sx+dx,sy+(60+Math.random()*140)*(proche?1:.5),4,.5))}}
 const nuage=!proche&&!nappe&&Math.random()<ORAGE.eclair.horiz; // éclair qui court dans les nuages
 const e={x,top,bas,d,P,B,t:0,proche,nappe,nuage,img:Math.floor(Math.random()*99),mir:Math.random()<.5};ORG.L.push(e);
 tonnerre(proche,d,x);return e}
// intensité d'un éclair au temps t : trait principal, extinction, puis 1 ou 2 « retours » (le scintillement des vrais éclairs)
const orPulse=t=>t<.05?1:t<.09?.3:t<.14?.95:t<.19?.35:t<.24?.7:t<ORAGE.eclair.vie?.7*(1-(t-.24)/(ORAGE.eclair.vie-.24)):0;
// ---- tonnerre : bruit brun filtré. Proche : un claquement sec puis un grondement. Loin : seulement un grondement grave et long ----
let TONB=null;
function tonBuf(){if(TONB)return TONB;const n=Math.floor(AC.sampleRate*7),b=AC.createBuffer(2,n,AC.sampleRate);for(let ch=0;ch<2;ch++){const c=b.getChannelData(ch);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;c[i]=l*3.5}}return TONB=b}
// tonnerre en fichiers : petit (loin), moyen, gros (proche), et la tempête d'été ; 2 exemplaires de chaque pour que deux coups puissent se chevaucher
const TONF={};for(const n of ['petit','moyen','gros','ete'])TONF[n]=[0,1].map(()=>{const a=new Audio('assets/son/tonnerre-'+n+'.mp3');a.preload='auto';return{a,g:typeof route=='function'?route(a):null}});
const sonVol=(o,v)=>{v=Math.max(0,Math.min(1,v));if(o.g)o.g.gain.value=v;else o.a.volume=v};
function tonnerre(proche,d,x){if(typeof AC=='undefined'||mute||pist!='jeu'||!(OPT.amb>0))return;
 const n=ORG.niv=='tempete'&&d<.5?'ete':d<.25?'gros':d<.6?'moyen':'petit',L=TONF[n],o=L&&(L.find(o=>o.a.paused)||L[0]);
 if(o&&o.a.readyState>=2){const v=OPT.amb*(typeof AMB_K!='undefined'?AMB_K:.4)*2.2*ORAGE.son.vol*(1-d*.45)*(typeof ambZoom=='function'?.5+.5*ambZoom():1),del=proche?.05+d*1.2:1+d*4.5;
  setTimeout(()=>{if(mute||pist!='jeu'||mode!='play')return;AC.resume?.();o.a.currentTime=0;sonVol(o,v);o.a.play().catch(()=>{})},del*1000);return}
 tonSynth(proche,d,x)}
function tonSynth(proche,d,x){AC.resume?.();
 const lx=M.cam+(M.vw||1600)/2,pan=Math.max(-1,Math.min(1,(x-lx)/((M.vw||1600)*.6)))*.7,v=Math.min(1.5,OPT.amb*ORAGE.son.vol*(1-d*.55)),
  del=proche?.05+d*1.2:1+d*4.5,t0=AC.currentTime+del,dur=proche?4+Math.random()*2.5:5+Math.random()*3,out=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();
 if(out.pan)out.pan.value=pan;out.connect(AC.destination);
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=tonBuf();f.type='lowpass';f.frequency.value=proche?320:110+80*(1-d);
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v*(proche?.9:.6),t0+(proche?.08:.5));let tt=t0+(proche?.3:.9);while(tt<t0+dur*.8){g.gain.linearRampToValueAtTime(v*(proche?.9:.6)*(.35+.65*Math.random())*(1-(tt-t0)/dur),tt);tt+=.25+Math.random()*.5}
 g.gain.linearRampToValueAtTime(0,t0+dur);s.connect(f).connect(g).connect(out);s.start(t0,Math.random()*.5);s.stop(t0+dur+.1);
 if(proche){const n=Math.floor(AC.sampleRate*.5),b=AC.createBuffer(1,n,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
  const k=AC.createBufferSource(),h=AC.createBiquadFilter(),q=AC.createGain();k.buffer=b;h.type='highpass';h.frequency.value=900;q.gain.value=v*.55;k.connect(h).connect(q).connect(out);k.start(t0)}}
// ---- état : quand y a-t-il un orage ? ----
const orNiv=l=>{let r=Math.random();for(const e of l){r-=e[1];if(r<=0)return e[0]}return l[0][0]};
function orageMaj(dt){const si=saisonI();let on=0,k=null,niv=ORG.niv;
 if(FORCE.orage!=null){on=FORCE.orage;k=si==1?'chaleur':'pluie';if(on&&!niv)niv=k=='chaleur'?'chaleur':'moyen'}
 else if(si==0||si==2){ // printemps, automne : une averse peut tourner à l'orage (tiré une fois, au début de l'averse)
  const pluie=MT.on&&MT.k=='pluie';if(pluie&&!ORG.mt){const C=si==2?ORAGE.automne:ORAGE.printemps;ORG.ep=(si==0&&MT.f<C.forceMin)?0:Math.random()<C.chance?1:0;
   if(ORG.ep){niv=orNiv(C.niv);MT.f=Math.max(MT.f,ORAGE.NIV[niv].force)}}
  ORG.mt=pluie?1:0;on=pluie&&ORG.ep;k='pluie'}
 else if(si==1){ // été : orages de chaleur, sans pluie ; parfois une tempête sèche
  if(ORG.t==null)ORG.t=orAlea(ORAGE.ete.debut);ORG.t-=dt;if(ORG.t<=0){ORG.ete=!ORG.ete;ORG.t=orAlea(ORG.ete?ORAGE.ete.dure:ORAGE.ete.sec);if(ORG.ete)niv=Math.random()<ORAGE.ete.tempete?'tempete':'chaleur'}
  on=ORG.ete?1:0;k='chaleur'}
 if(on&&!ORG.on)ORG.c=2+Math.random()*3;
 ORG.on=on;ORG.k=k;ORG.niv=on?niv:null;const N=ORAGE.NIV[ORG.niv];ORG.sombre+=((on&&N?N.sombre:0)-ORG.sombre)*Math.min(1,dt*.5);
 if(on&&N){ORG.c-=dt;if(ORG.c<=0){orageFrappe();ORG.c=orAlea(N.coups)}}
 for(const e of ORG.L)e.t+=dt;if(ORG.L.length&&ORG.L[0].t>ORAGE.eclair.vie)ORG.L=ORG.L.filter(e=>e.t<=ORAGE.eclair.vie)}
{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode=='play'&&!fin&&!window.TUTO)orageMaj(dt);orageSon(dt)}} // le son est suivi même en pause, pour s'éteindre en douceur
// ---- dessin ----
const ORA=n=>{const i=Spr.img('assets/orage/'+n+'.webp');return i.complete&&i.width?i:null}; // textures de l'atlas (si présentes)
function orTrait(X,P,w,a,fd){if(!P)return;X.beginPath();X.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)X.lineTo(P[i],P[i+1]);
 const col=c=>{if(!fd)return 'rgb('+c+')';const g=X.createLinearGradient(0,fd[0],0,fd[1]);g.addColorStop(0,'rgba('+c+',1)');g.addColorStop(.7,'rgba('+c+',1)');g.addColorStop(1,'rgba('+c+',0)');return g}; // fd : fondu vers le bas (éclairs lointains qui passent derrière les montagnes)
 X.globalAlpha=a*.28;X.lineWidth=w*7;X.strokeStyle=col('143,168,255');X.stroke();X.globalAlpha=a*.55;X.lineWidth=w*2.6;X.strokeStyle=col('201,214,255');X.stroke();X.globalAlpha=a;X.lineWidth=w;X.strokeStyle=col('255,255,255');X.stroke()}
// dans le ciel (derrière les arbres et les bâtiments) : lueur dans les nuages + le trait de l'éclair
function orageCiel(X,cam,vw,y0){if(ORG.sombre>.01){X.fillStyle='rgba(18,22,38,'+(ORAGE.ciel*ORG.sombre*(1-(typeof obsc=='function'?obsc():0)*.5))+')';X.fillRect(cam,y0,vw,GY-y0)} // ciel et montagnes assombris pendant l'orage
 if(!ORG.L.length)return;X.save();X.globalCompositeOperation='lighter';X.lineJoin=X.lineCap='round';
 for(const e of ORG.L){const p=orPulse(e.t);if(p<=0)continue;const k=1-e.d*.6,r=(e.nappe?340:240)*(1-e.d*.3),gy=e.nappe?e.bas-60:e.top+30;
  const g=X.createRadialGradient(e.x,gy,0,e.x,gy,r);g.addColorStop(0,'rgba(200,210,255,'+(.42*p*k)+')');g.addColorStop(1,'rgba(200,210,255,0)');X.fillStyle=g;X.fillRect(e.x-r,gy-r,2*r,2*r);
  if(e.nappe)continue;
  const at=typeof orageAtlas=='function'?orageAtlas(X,e,p):0;if(at)continue;
  const w=e.proche?2.6:1.3*(1-e.d*.4);
  const fd=e.proche?null:[e.top,e.bas]; // les éclairs lointains s'effacent vers l'horizon
  orTrait(X,e.P,w,p*k,fd);for(const b of e.B)orTrait(X,b,w*.55,p*k*.75,fd)}
 X.restore()}
// par-dessus la scène : ciel assombri pendant l'orage de pluie, flash de l'éclair, lueur au point d'impact
function orageEcran(X,cam,vw,y0,y1){if(ORG.sombre<.01&&!ORG.L.length)return;const ob=typeof obsc=='function'?obsc():0;X.save();
 if(ORG.sombre>.01){X.fillStyle='rgba(14,18,32,'+(ORAGE.scene*ORG.sombre*(1-ob*.5))+')';X.fillRect(cam,y0,vw,y1-y0)}
 let f=0;for(const e of ORG.L){const p=orPulse(e.t);f=Math.max(f,p*(e.proche?ORAGE.eclair.flash:ORAGE.eclair.flashLoin)*(1-e.d*.5));
  if(e.proche&&p>0){const ix=e.ix??e.P[e.P.length-2],g=X.createRadialGradient(ix,GY,0,ix,GY,120);g.addColorStop(0,'rgba(220,230,255,'+(.5*p)+')');g.addColorStop(1,'rgba(220,230,255,0)');X.globalCompositeOperation='lighter';X.fillStyle=g;X.fillRect(ix-120,GY-120,240,240);const im=ORA('impact');if(im){const iw=150,ih=iw*im.height/im.width;X.globalAlpha=p;X.drawImage(im,ix-iw/2,GY-ih*.85,iw,ih);X.globalAlpha=1}X.globalCompositeOperation='source-over'}}
 if(f>.005){X.globalCompositeOperation='lighter';X.fillStyle='rgba(185,200,255,'+Math.min(.6,f*(1+ob*.7))+')';X.fillRect(cam,y0,vw,y1-y0)}
 X.restore()}
// ---- textures de l'atlas (assets/orage/) : grands éclairs (proches), fins (lointains), horizontaux (dans les nuages), impact au sol ----
const ORAT={grand:['grand1','grand2','grand3','grand4','grand5','grand6'],loin:['loin1','loin2','loin3'],nuage:['nuage1','nuage2']},
 ORPT=[[.51,.941],[.463,.914],[.314,.938],[.357,.935],[.447,.928],[.524,.929]]; // pointe de chaque grand éclair (fraction largeur, hauteur) : elle touche le sol pile au point d'impact
setTimeout(()=>{for(const L of Object.values(ORAT))L.forEach(n=>Spr.img('assets/orage/'+n+'.webp'));Spr.img('assets/orage/impact.webp')},0);
function orageAtlas(X,e,p){const L=e.nuage?ORAT.nuage:e.proche?ORAT.grand:ORAT.loin,im=ORA(L[e.img%L.length]);if(!im)return 0;const k=1-e.d*.6;
 let w,h,x,y;if(e.nuage){w=(260+140*(1-e.d))*(.8+(e.img%5)*.08);h=w*im.height/im.width;x=e.x-w/2;y=e.top+30+(e.img%4)*12}
 else if(e.proche){const q=ORPT[e.img%ORPT.length];h=(e.bas-e.top)/q[1];w=im.width*h/im.height;x=e.x-w/2;y=e.top;e.ix=e.mir?2*e.x-(x+q[0]*w):x+q[0]*w}
 else{h=e.bas-e.top;w=im.width*h/im.height;x=e.x-w/2;y=e.top}
 X.save();if(e.mir){X.translate(2*e.x,0);X.scale(-1,1)}
 X.globalCompositeOperation='source-over';X.globalAlpha=p*k*(e.proche?1:.8);X.drawImage(im,x,y,w,h); // le trait blanc reste net même sur un ciel clair
 X.globalCompositeOperation='lighter';X.globalAlpha=p*k*.6;X.drawImage(im,x,y,w,h);X.restore();return 1}
// ---- sons d'ambiance : pluie simple, lit de pluie d'orage (petit orage / orage moyen ou gros), nuages d'été ----
// Chaque boucle a son volume qui glisse doucement vers sa cible : quand la pluie diminue, le son s'éteint petit à petit avec elle.
const ORS={};for(const [k,f] of [['pluie','pluie'],['petit','pluie-orage'],['fort','orage-pluie']]){const a=new Audio('assets/son/'+f+'.mp3');a.loop=true;a.preload='auto';ORS[k]={a,g:typeof route=='function'?route(a):null,v:0}}
const ORNU={a:new Audio('assets/son/ete-nuages.mp3'),t:3};ORNU.a.preload='auto';ORNU.g=typeof route=='function'?route(ORNU.a):null;
function orageSon(dt){const on=pist=='jeu'&&mode=='play'&&!mute&&OPT.amb>0&&!fin,K=OPT.amb*(typeof AMB_K!='undefined'?AMB_K:.4)*2.2*(typeof ambZoom=='function'?ambZoom():1),
  pl=typeof pl_!='undefined'?pl_:0,lit=ORG.on&&ORG.k=='pluie'?(ORG.niv=='petit'?'petit':'fort'):null;
 const cible={pluie:lit?0:pl*ORAGE.son.pluie,petit:lit=='petit'?Math.max(.35,pl)*ORAGE.son.lit:0,fort:lit=='fort'?Math.max(.35,pl)*ORAGE.son.lit:0};
 for(const k in ORS){const o=ORS[k];o.v+=((on?cible[k]:0)-o.v)*Math.min(1,dt*(on?.45:3));
  if(o.v>.003){if(o.a.paused&&on){AC.resume?.();o.a.play().catch(()=>{})}sonVol(o,o.v*K)}else if(!o.a.paused){o.a.pause()}}
 // été : nuages lourds et premier grondement, rejoués de temps en temps pendant un orage de chaleur
 if(on&&ORG.on&&ORG.k=='chaleur'){ORNU.t-=dt;if(ORNU.t<=0&&ORNU.a.readyState>=2){ORNU.t=14+Math.random()*16;AC.resume?.();ORNU.a.currentTime=0;sonVol(ORNU,K*ORAGE.son.nuages);ORNU.a.play().catch(()=>{})}}
 else{ORNU.t=2+Math.random()*3;if(!on&&!ORNU.a.paused)ORNU.a.pause()}}
