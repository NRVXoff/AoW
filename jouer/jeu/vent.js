// ===== AIR (v1.12, moteur Haine-Gine) =====
// Des rafales arrivent de temps en temps : on voit passer des traînées d'air et quelques feuilles,
// on entend le vent (assets/son/vent.mp3, réglé avec le curseur Ambiance) et l'éolienne de la ferme tourne plus vite.
// AIR.f : force actuelle (0 = calme, 1 = grosse rafale) ; AIR.ang : angle des pales de l'éolienne (radians)
const AIR={f:.06,cible:.06,t:6,dir:-1, // dir -1 : le vent vient TOUJOURS de la droite (le mur de nuages de Tillamor) et souffle vers la gauche
ang:0,L:[],
 calme:[.03,.12],      // force entre deux rafales
 rafale:[.55,1],       // force d'une rafale
 attente:[9,22],       // secondes de calme entre deux rafales
 duree:[4,8],          // durée d'une rafale (s)
 tourne:[.35,5],       // vitesse des pales (rad/s) : au calme, en pleine rafale
 traits:7,           // traînées d'air par seconde en pleine rafale
 // selon la saison : le vent vient par ÉPISODES (quelques rafales rapprochées), puis s'arrête un bon moment.
 // episode : durée d'une période venteuse (s) ; pause : calme total entre deux périodes ; attente/duree : entre et pendant les rafales d'une période
 SAIS:[{episode:[20,40],pause:[90,180],attente:[6,14],duree:[4,7],calme:[.02,.07]},   // printemps : il passe un moment, puis plus rien longtemps
       {episode:[12,25],pause:[120,220],attente:[8,16],duree:[3,6],calme:[.02,.06]},  // été : rare et court
       null,                                                                           // automne : pas de vent, les nuages restent dans le ciel
       {episode:[50,110],pause:[20,50],attente:[3,8],duree:[5,10],calme:[.08,.18]}],  // hiver : souvent là, souvent fort
 ep:0,pause:null};

const vRnd=(a,b)=>a+Math.random()*(b-a);
const SVENT=new Audio('assets/son/vent.mp3');SVENT.loop=true;SVENT.preload='auto';
const vgv=typeof route=='function'?route(SVENT):null;
const volVent=v=>{v=Math.max(0,Math.min(1,v));if(vgv)vgv.gain.value=v;else SVENT.volume=v};
// hiver : les rafales (celles qui dévient les flèches) ont un son de blizzard, plus agressif, rejoué en boucle tant que la rafale dure
const SBLIZ=new Audio('assets/son/blizzard.mp3');SBLIZ.loop=true;SBLIZ.preload='auto';const vgbz=typeof route=='function'?route(SBLIZ):null;
const volBliz=v=>{v=Math.max(0,Math.min(1,v));if(vgbz)vgbz.gain.value=v;else SBLIZ.volume=v};

function ventMaj(dt){
 const Z=AIR.SAIS[typeof saisonI=='function'?saisonI():0];
 if(!Z){AIR.cible=.015;AIR.ep=0;AIR.pause=null}                       // automne : air immobile
 else{if(AIR.pause==null)AIR.pause=vRnd(...Z.pause)*.5;               // début de partie : un premier calme plus court
  if(AIR.ep>0){AIR.ep-=dt;AIR.t-=dt;
   if(AIR.t<=0){if(AIR.cible>.3){AIR.cible=vRnd(...Z.calme);AIR.t=vRnd(...Z.attente)}else{AIR.cible=vRnd(...AIR.rafale);AIR.t=vRnd(...Z.duree)}}
   if(AIR.ep<=0){AIR.pause=vRnd(...Z.pause);if(AIR.cible>.3)AIR.cible=vRnd(...Z.calme)}}   // fin de la période venteuse
  else{AIR.cible=Math.min(AIR.cible,Z.calme[0]);AIR.pause-=dt;if(AIR.pause<=0){AIR.ep=vRnd(...Z.episode);AIR.t=0;AIR.cible=Z.calme[1]}}}
 AIR.f+=(AIR.cible-AIR.f)*Math.min(1,dt*(AIR.cible>AIR.f?.9:.45)); // la rafale monte vite, retombe doucement
 AIR.ang+=dt*(AIR.tourne[0]+(AIR.tourne[1]-AIR.tourne[0])*AIR.f);
 // traînées d'air et feuilles, autour de la caméra
 const cam=M.cam||0,vw=M.vw||1600,n=AIR.f>.25?AIR.traits*AIR.f*dt:0;
 for(let k=0;k<n||(Math.random()<n-k&&k<1);k++){const fe=Math.random()<.3*AIR.f;
  AIR.L.push({x:AIR.dir>0?cam-80+Math.random()*vw*.5:cam+vw+80-Math.random()*vw*.5,y:GY-20-Math.random()*(fe?140:300),v:vRnd(380,620)*AIR.dir,l:vRnd(60,150),t:0,d:vRnd(1.1,1.9),fe,ph:Math.random()*6,c:fe?(Math.random()<.5?'#7a9a3a':'#b07a2a'):null,pe:fe&&typeof particuleRafale=='function'?particuleRafale():null,fl:Math.random()<.5?-1:1})}
 for(const p of AIR.L){p.t+=dt;p.x+=p.v*dt*(.6+.6*AIR.f);if(p.fe){p.y+=Math.sin(p.t*5+p.ph)*30*dt+12*dt}}
 AIR.L=AIR.L.filter(p=>p.t<p.d);
 // son : seulement en partie, suit la force du vent, réglé par le curseur Ambiance
 const on=pist=='jeu'&&mode=='play'&&!mute&&OPT.amb>0;
 const hiv=saisonI()==3,vv=on?OPT.amb*(typeof AMB_K!='undefined'?AMB_K:.4)*(typeof ambZoom=='function'?ambZoom():1)*Math.min(1,Math.max(0,(AIR.f-.1)*1.4)):0; // le volume suit la force du vent : il retombe petit à petit quand la rafale s'arrête
 const S1=hiv?SBLIZ:SVENT,S2=hiv?SVENT:SBLIZ;if(!S2.paused)S2.pause();
 if(on&&vv>.002){if(S1.paused){AC.resume?.();S1.play().catch(()=>{})}(hiv?volBliz:volVent)(vv*(hiv?1.3:1))}else if(!S1.paused)S1.pause();
}

function ventDessin(X,cam,vw){
 if(typeof ambDessin=='function')ambDessin(X,cam,vw);
 for(const p of AIR.L){if(p.x<cam-200||p.x>cam+vw+200)continue;const k=p.t/p.d,a=Math.sin(Math.PI*k);
  if(p.fe&&p.pe&&pDessin(X,p.pe[0],p.x,p.y,p.pe[2],p.pe[3],p.t,p.ph,p.t*7+p.ph,a,p.fl))continue; // particule de saison (atlas)
  if(p.fe){X.save();X.translate(p.x,p.y);X.rotate(p.t*7+p.ph);X.globalAlpha=a;X.fillStyle=p.c;X.beginPath();X.ellipse(0,0,4,2,0,0,7);X.fill();X.restore();continue}
  const l=p.l*AIR.dir,g=X.createLinearGradient(p.x,0,p.x-l,0);g.addColorStop(0,'rgba(255,252,240,0)');g.addColorStop(.35,'rgba(255,252,240,.9)');g.addColorStop(1,'rgba(255,252,240,0)');
  X.save();X.globalAlpha=.55*a*Math.min(1,AIR.f*1.2);X.strokeStyle=g;X.lineWidth=2.2;X.lineCap='round';X.beginPath();
  for(let k=0;k<=12;k++){const q=k/12,xx=p.x-l*q,yy=p.y+Math.sin(q*Math.PI*2+p.ph+p.t*3)*4;k?X.lineTo(xx,yy):X.moveTo(xx,yy)}
  if(p.ph>4.6){const cx=p.x-l*.25,cy=p.y-7;X.moveTo(cx+7,cy);X.arc(cx,cy,7,0,Math.PI*1.6)} // petite boucle d'air
  X.stroke();X.restore()}
}

{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode=='play'&&!fin)ventMaj(dt);else if(!SVENT.paused)SVENT.pause()}}
