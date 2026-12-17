// ============ SAISONS, MÉTÉO (neige, pluie + éclaboussures), TEINTE DES ARBRES ============
// Données (durées, rendements, cultures) : SAIS dans donnees.js. Ici : l'état de la saison, la météo, et les fonctions utilisées par les fermiers et le décor.
// FORCE : réglages du mode admin/testeur (null = automatique). sais : 0 à 3 ; pluie et neige : 1 forcé, 0 coupé
const FORCE={sais:null,pluie:null,neige:null,nuages:null,chaleur:null,lucioles:null};
let SO=0; // saison de départ de la partie (0 à 3), tirée au hasard au lancement : printemps, été, automne ou hiver
const saisonI=()=>FORCE.sais!=null?FORCE.sais:(Math.floor((jourN()-1)/SAIS_JOURS)+SO)%4,saison=()=>SAIS[saisonI()],
 saisonProg=()=>(((jourN()-1)%SAIS_JOURS)+heure()/CYC)/SAIS_JOURS; // 0 à 1 dans la saison en cours
const cultureDe=(s,i)=>{const L=saison().cultures;return L.length?L[i%L.length]:null}; // culture de la parcelle i (alternance sur les cultures de la saison)
const rendement=()=>{const[a,b]=saison().rend;return a+(b-a)*Math.random()}; // printemps : tirage dans [a,b] ; été : fixe et faible
// ---- météo : piscines de particules fixes (aucune allocation pendant le jeu) ----
const NF=220,NP=240,NS=90,flo={x:new Float32Array(NF),y:new Float32Array(NF),v:new Float32Array(NF),p:new Float32Array(NF)},
 gou={x:new Float32Array(NP),y:new Float32Array(NP),v:new Float32Array(NP),g:new Float32Array(NP)},
 spl=Array.from({length:NS},()=>({t:9,x:0,y:0,k:1,o:0}));let sn=0,pl_=0,iSpl=0;const SPLD=.85; // éclaboussure (0 à .3 s) puis onde qui s'étale (jusqu'à .85 s)
const hh=x=>{x=Math.sin(x*127.1+311.7)*43758.5453;return x-Math.floor(x)};
for(let i=0;i<NF;i++){flo.x[i]=Math.random();flo.y[i]=Math.random()*600-300;flo.v[i]=22+Math.random()*30;flo.p[i]=Math.random()*6}
for(let i=0;i<NP;i++){gou.x[i]=Math.random();gou.y[i]=Math.random()*600-300;gou.v[i]=520+Math.random()*180;gou.g[i]=GY-9+Math.random()*10}
// ---- épisodes météo, vraiment au hasard : une averse arrive, dure un moment, puis il fait sec un bon moment ----
// sec : secondes de temps sec entre deux épisodes ; dure : durée d'un épisode ; force : intensité tirée au hasard (0.4 = bruine, 1 = déluge)
const METEO={debut:[45,110], // jamais de pluie ni de neige dès le lancement : il faut d'abord voir le ciel se couvrir
 pluie:{0:{sec:[70,170],dure:[25,60]},2:{sec:[50,130],dure:[30,75]}},   // printemps, automne (l'été : pas de pluie)
 neige:{3:{sec:[25,70],dure:[50,120]}},                                 // hiver : chutes de neige fréquentes, mais pas en continu
 force:[.45,1]};
const MT={k:null,on:0,t:null,f:1,sais:-1}; // état : type (pluie/neige), en cours ou non, temps restant, force
function meteoTire(){const si=saisonI(),P=METEO.pluie[si],N=METEO.neige[si];MT.sais=si;MT.k=N?'neige':P?'pluie':null;MT.on=0;
 const r=(a)=>a[0]+Math.random()*(a[1]-a[0]);MT.t=MT.t==null?r(METEO.debut):MT.k?r((P||N).sec):60}
function meteoAvance(dt){if(MT.t==null||MT.sais!==saisonI())meteoTire();MT.t-=dt;if(MT.t>0||!MT.k)return;
 const C=(METEO.pluie[saisonI()]||METEO.neige[saisonI()]),r=a=>a[0]+Math.random()*(a[1]-a[0]);
 if(MT.on){MT.on=0;MT.t=r(C.sec)}else{MT.on=1;MT.t=r(C.dure);MT.f=r(METEO.force)}}
const pluieCible=()=>FORCE.pluie!=null?FORCE.pluie:MT.on&&MT.k=='pluie'?MT.f:0;
const neigeCible=()=>FORCE.neige!=null?FORCE.neige:MT.on&&MT.k=='neige'?MT.f:0;
const ciel_couvert=()=>MT.t!=null&&MT.k&&(MT.on||MT.t<14); // le ciel se couvre ~14 s avant l'averse
const meteoMaj=dt=>{gelMaj();if(mode=='play'&&!fin)meteoAvance(dt);sn+=(neigeCible()-sn)*Math.min(1,dt*.6);pl_+=(pluieCible()-pl_)*Math.min(1,dt*.5);if(!neigeCible()&&sn<.02)sn=0;if(!pluieCible()&&pl_<.02)pl_=0;
 for(const a of spl)if(a.t<SPLD)a.t+=dt;const dv=typeof AIR!='undefined'?AIR.f*AIR.dir*.09*dt:0;
 const y0=M.y0||-200,n=Math.floor(pl_*NP);
 for(let i=0;i<NP;i++){if(i>=n){if(gou.y[i]>=gou.g[i])continue}gou.y[i]+=gou.v[i]*dt;gou.x[i]=(gou.x[i]+dv+1)%1;if(gou.y[i]>=gou.g[i]){if(i<n){const a=spl[iSpl++%NS];a.t=0;a.x=gou.x[i];a.y=gou.g[i];a.k=.7+Math.random()*.6;a.o=Math.random()<.45}gou.y[i]=i<n?y0-Math.random()*60:gou.g[i];gou.x[i]=Math.random()}}  // impact : la goutte est recyclée et une éclaboussure naît au point d'impact
 const m=Math.floor(sn*NF);for(let i=0;i<m;i++){flo.y[i]+=flo.v[i]*dt;flo.x[i]+=Math.sin(M.t*.8+flo.p[i])*.012*dt*10;if(flo.y[i]>GY-9+Math.random()*10){flo.y[i]=y0-Math.random()*40;flo.x[i]=Math.random()}}};
// pluie et neige dessinées avec l'atlas assets/meteo (MET) ; si une image manque, l'ancien dessin au trait prend le relais
const CHUTES=['chute1','chute2','chute3'],ECL=['eclab1','eclab2','eclab3','eclab4'],OND=['onde1','onde2','onde3','onde4'];
const meteoDraw=(X,cam,vw,y0,y1)=>{if(sn<=0&&pl_<=0&&!spl.some(a=>a.t<SPLD))return;X.save();const im=typeof MET=='function'?MET:()=>null,t=M.t||0;
 if(sn>0){X.fillStyle='rgba(205,225,255,'+.10*sn+')';X.fillRect(cam,y0,vw,GY-y0+30);X.fillStyle='#fff';const m=Math.floor(sn*NF),FL=im('flocon'),NG=im('neige');
  for(let i=0;i<m;i++){if(flo.y[i]<y0)continue;const x=cam+flo.x[i]*vw,y=flo.y[i],a=.55+.4*((i*7)%5)/5;
   if(i%7==0&&FL){const z=5+(i%3)*1.5;X.globalAlpha=a;X.save();X.translate(x,y);X.rotate(t*.6+i);X.drawImage(FL,-z/2,-z/2,z,z);X.restore()}       // gros flocon qui tourne
   else if(i%7==1&&NG){const z=3.5+(i%2);X.globalAlpha=a;X.drawImage(NG,x-z/2,y-z/2,z,z)}                                                    // petit paquet de neige
   else{X.globalAlpha=a;const r=1.6+(i%3)*.8;X.fillRect(x,y,r,r)}}X.globalAlpha=1}
 if(pl_>0||spl.some(a=>a.t<SPLD)){X.fillStyle='rgba(30,45,70,'+.16*pl_+')';X.fillRect(cam,y0,vw,GY-y0+30);const n=Math.floor(pl_*NP),w=typeof AIR!='undefined'?AIR.f:0,dir=typeof AIR!='undefined'?AIR.dir:1,BI=im('chute_bi');
  const C=CHUTES.map(im);
  if(C[0]){X.globalAlpha=.9;for(let i=0;i<n;i++){if(gou.y[i]<y0)continue;const x=cam+gou.x[i]*vw,y=gou.y[i],k=i%3,h=[12,17,24][k];
    if(w>.3&&BI){const hw=h*BI.width/BI.height;X.save();X.translate(x,y);X.scale(-dir,1);X.drawImage(BI,0,-h,hw,h);X.restore()}           // pluie couchée par le vent
    else{const c=C[k]||C[0],cw=Math.max(1.4,h*c.width/c.height);X.drawImage(c,x-cw/2,y-h,cw,h)}}X.globalAlpha=1}
  else{X.strokeStyle='rgba(200,222,255,.8)';X.lineWidth=1;X.beginPath();for(let i=0;i<n;i++){if(gou.y[i]<y0)continue;const x=cam+gou.x[i]*vw;X.moveTo(x,gou.y[i]);X.lineTo(x-3,gou.y[i]-14)}X.stroke()}
  const E=ECL.map(im),O=OND.map(im);
  for(const a of spl){if(a.t>=SPLD)continue;const x=cam+a.x*vw;
   if(E[0]){if(a.t<.3){const f=Math.min(3,Math.floor(a.t/.3*4)),e=E[f]||E[0],ew=14*a.k,eh=ew*e.height/e.width;X.globalAlpha=.85;X.drawImage(e,x-ew/2,a.y-eh+1,ew,eh)}   // couronne d'éclaboussure en 4 temps
    if(a.o&&O[0]){const k=a.t/SPLD,f=Math.min(3,Math.floor(k*4)),o=O[f]||O[0],ow=(8+12*k)*a.k,oh=ow*o.height/o.width;X.globalAlpha=(1-k)*.55;X.drawImage(o,x-ow/2,a.y-oh/2+1,ow,oh)}} // onde dans la flaque
   else if(a.t<.5){const k=a.t/.5;X.globalAlpha=(1-k)*.8;X.strokeStyle='#cfe4ff';X.lineWidth=1;X.beginPath();X.ellipse(x,a.y,2+8*k*a.k,1+2.6*k*a.k,0,0,7);X.stroke()}
   X.globalAlpha=1}
  if(typeof gouttieres=='function')gouttieres(X,cam,vw,t)}
 X.restore()};
// ---- teinte des arbres : l'image teintée est fabriquée UNE fois par saison puis gardée (aucun filtre pendant le dessin) ----
const TEI={};
const teinte=(im,cle)=>{if(!im||!im.width)return im;const s=saisonI(),k=cle+s,f=saison().filtre;if(!f)return im;if(TEI[k])return TEI[k];if(typeof OffscreenCanvas=='undefined'&&!document.createElement)return im;
 const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');if(!('filter' in x))return im;x.filter=f;x.drawImage(im,0,0);x.filter='none';
 if(saison().neige){x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,0,0,c.height);g.addColorStop(0,'rgba(245,250,255,.62)');g.addColorStop(.55,'rgba(245,250,255,.28)');g.addColorStop(1,'rgba(245,250,255,0)');x.fillStyle=g;x.fillRect(0,0,c.width,c.height)} // neige sur la cime
 TEI[k]=c;return c};

// ---- infos de test (mode admin) : petit encart en haut à gauche ----
let DBG=0;const dbgMaj=()=>{let d=document.getElementById('dbg');if(!DBG){if(d)d.hidden=true;return}if(!d){d=document.createElement('div');d.id='dbg';d.style.cssText='position:fixed;z-index:8;left:.5rem;top:4.2rem;background:#000b;color:#9f9;font:11px monospace;padding:4px 6px;border-radius:4px;pointer-events:none;white-space:pre';document.body.appendChild(d)}d.hidden=false;
 const P=S[0].bat.ferme?parcs(0):[],F=un.filter(u=>u.s==0&&u.job=='nour'&&u.hp>0);d.textContent='saison '+saison().n+(FORCE.sais!=null?' (forcée)':'')+' | jour '+jourN()+' | '+Math.round(heure())+'/'+CYC+'s '+(nuit()?'nuit':'jour')+' | x'+M.vit+'\npluie '+pl_.toFixed(2)+(FORCE.pluie!=null?'*':'')+' neige '+sn.toFixed(2)+(FORCE.neige!=null?'*':'')+'\nparcelles '+P.map(p=>p.c[0]+Math.round(p.g*100)).join(' ')+'\nfermiers '+F.map(u=>u.st[0]+(u.pcn??'-')).join(' ')};

// ---- hiver : NEIGE SUR TOUS LES ASSETS. Chaque image du décor (bâtiments, sol, herbes, décor, base, mine) reçoit un capuchon de neige qui suit sa silhouette. L'image est fabriquée UNE fois (cache NEI), le reste du jeu ne voit rien : Spr.img rend l'image enneigée tant que c'est l'hiver. ----
const NEI={},NEIGE_RE=/^assets\/(bat|deco|sol|base|mine\/entree|mine\/pont|mine\/cadre)/;
const gel=()=>!!saison().gel;
const neiger=(im,n)=>{const w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');c.complete=true;if('filter' in x)x.filter='saturate(.6) brightness(1.07)';x.drawImage(im,0,0);x.filter='none';
 let d;try{d=x.getImageData(0,0,w,h)}catch(e){return c}
 const D=d.data,prof=Math.max(3,Math.min(26,h*.05)),sd=n.length*1.7;
 for(let i=0;i<w;i++){let y=0;while(y<h&&D[(y*w+i)*4+3]<140)y++;if(y>=h)continue;
  const k=prof*(.55+.45*Math.sin(i*.11+sd)+.35*hh(Math.floor(i/5)+sd)); // épaisseur qui varie : monticules
  for(let j=0;j<k&&y+j<h;j++){const q=((y+j)*w+i)*4;if(D[q+3]<140)continue;const t=j/k,a=.94-.45*t,r=248-43*t,g=251-29*t,b=255-10*t;D[q]=D[q]*(1-a)+r*a;D[q+1]=D[q+1]*(1-a)+g*a;D[q+2]=D[q+2]*(1-a)+b*a}}
 x.putImageData(d,0,0);return c};
// verdir : change la teinte des seuls pixels VERTS (buissons, mousse, herbe) selon la saison ; baies, fleurs, roche et terre ne bougent pas
const VERT_RE=/^assets\/(deco\/[bfr]\d|sol\.webp)/;
const verdir=(im)=>{const[hu,sa,li]=saison().veg,w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');c.complete=true;x.drawImage(im,0,0);let d;try{d=x.getImageData(0,0,w,h)}catch(e){return c}const D=d.data;
 for(let q=0;q<D.length;q+=4){if(D[q+3]<8)continue;const r=D[q]/255,g=D[q+1]/255,b=D[q+2]/255,k=Math.min(1,Math.max(0,(g-r-.02)/.12))*(g>=b?1:0);if(k<=0)continue;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),L=(mx+mn)/2,dl=mx-mn;let S=dl?dl/(1-Math.abs(2*L-1)):0,H=hu<0?(((b-r)/dl+2)*60):hu; // H de départ : vert
  S=Math.min(1,S*(1+(sa-1)*k));const L2=Math.min(1,L+li*k),Hn=hu<0?H:(((b-r)/dl+2)*60)*(1-k)+hu*k;
  const C=(1-Math.abs(2*L2-1))*S,X_=C*(1-Math.abs((Hn/60)%2-1)),m=L2-C/2;let R=0,G=0,B=0;if(Hn<60){R=C;G=X_}else if(Hn<120){R=X_;G=C}else if(Hn<180){G=C;B=X_}else if(Hn<240){G=X_;B=C}else if(Hn<300){R=X_;B=C}else{R=C;B=X_}
  D[q]=(R+m)*255;D[q+1]=(G+m)*255;D[q+2]=(B+m)*255}
 x.putImageData(d,0,0);return c};
const VC={};
{const o=Spr.img.bind(Spr);Spr.img=n=>{const i=o(n);if(!i.complete||!i.width)return i;const v=VERT_RE.test(n),ng=gel()&&NEIGE_RE.test(n);if(!v&&!ng)return i;const k=n+saisonI();if(VC[k])return VC[k];let r=v?verdir(i):i;if(ng)r=neiger(r,n);return VC[k]=r}}
let gelAvant=null;const gelMaj=()=>{const g=saisonI();if(g===gelAvant)return;gelAvant=g;Spr.mc={};if(typeof SOL!='undefined')SOL=null}; // les caches du moteur (copies réduites, tuile du sol) repartent de zéro au changement de saison
// ---- lac gelé : la glace remplace l'eau animée et les poissons (voir dMare) ----
const gelMare=(X,x0,y0,w,h,F,cx,cy,rx,ry)=>{X.save();X.fillStyle='rgba(205,228,245,.94)';X.fillRect(F.x,F.y,F.w,F.h);X.strokeStyle='rgba(255,255,255,.7)';X.lineWidth=1;X.beginPath();for(let i=0;i<7;i++){const a=F.x+F.w*hh(i*3.1),b=F.y+F.h*hh(i*5.3);X.moveTo(a,b);X.lineTo(a+F.w*.12*(hh(i)-.5)*2,b+F.h*.25);X.lineTo(a+F.w*.2*(hh(i+9)-.5),b+F.h*.5)}X.stroke();
 X.beginPath();X.ellipse(cx,cy,w*rx,h*ry,0,0,7);X.fillStyle='rgba(222,240,252,.97)';X.fill();X.strokeStyle='rgba(120,165,205,.8)';X.lineWidth=1.2;X.stroke();X.strokeStyle='rgba(255,255,255,.8)';X.lineWidth=.8;X.beginPath();for(let i=0;i<4;i++){const a=cx+w*rx*(hh(i*2.3)*1.4-.7),b=cy+h*ry*(hh(i*4.1)*1.2-.6);X.moveTo(a,b);X.lineTo(a+w*rx*.3*(hh(i)-.5)*2,b+h*ry*.3)}X.stroke();X.restore()};
// ---- ciel nuageux : l'hiver de jour, et l'automne quand il pleut. Nuages en dérive lente, déjà fabriqués en gris (cache). ----
let cl_=0;const NCL=[['n4',.05,.30,0],['n5',.07,.12,1],['n6',.04,.55,2],['n4',.06,.78,3],['n5',.05,.92,4],['n6',.08,.35,5]],NCC={};
const nuagesCible=()=>FORCE.nuages!=null?FORCE.nuages:ciel_couvert()||saisonI()==2||(gel()&&!nuit())||pl_>.05||sn>.05?1:0; // nuages dès qu'il pleut ou neige ; l'automne le ciel reste couvert
const nuageImg=n=>{const i=Spr.img('assets/nuages/'+n+'.webp');if(!i.complete||!i.width)return null;const k=n+(gel()?'w':'a');if(NCC[k])return NCC[k];const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');if('filter' in x)x.filter=gel()?'brightness(1.75) saturate(.3)':'brightness(.62) saturate(.5)';x.drawImage(i,0,0);return NCC[k]=c};
// les nuages sont posés sur l'ÉCRAN (pas dans le monde) : zoom ou dézoom, ils gardent la même taille et la même place, ils dérivent juste doucement
const ciel=(X,cam,vw,y0)=>{cl_+=(nuagesCible()-cl_)*.02;if(cl_<.02)return;const cv=M.cv,W=cv.clientWidth||1600,H=cv.clientHeight||900,dpr=cv.width/W,e=H/900,t=M.t;
 X.save();X.setTransform(dpr,0,0,dpr,0,0);X.globalAlpha=Math.min(.85,cl_)*(1-.45*obsc());
 for(const[n,v,py,i]of NCL){const im=nuageImg(n);if(!im)continue;const w=im.width*.55*e,h=im.height*.55*e,L=W+w*2,x=((i*.29*L-t*v*40-cam*.02)%L+L)%L-w,y=16*e+py*120*e;X.drawImage(im,x,y,w,h)}X.restore()};
// ---- été : effet de chaleur (ondulation thermique près de l'horizon + voile chaud) ----
let ch_=0;const chaleurCible=()=>FORCE.chaleur!=null?FORCE.chaleur:saison().chaleur&&!nuit()?1:0;
// v1.12 : refait. Avant : 46 bandes de 5 px recopiées sur le canevas lui-même, décalées au pixel près = effet en escalier, saccadé, personnages illisibles.
// Maintenant : une seule copie de la zone dans un canevas à part, puis des bandes fines décalées en sous-pixel (glissement doux) ;
// la déformation ne touche que le paysage lointain (au-dessus des têtes) et s'éteint en douceur vers le bas : personnages et bâtiments au sol restent nets.
const CHAL={haut:260,bas:95,bande:2,amp:.9,vit:1.4,voile:.06},CHC=document.createElement('canvas'),CHX=CHC.getContext('2d');
const chaleur=(X,cam,vw,y0)=>{ch_+=(chaleurCible()-ch_)*.02;if(ch_<.02)return;const cv=X.canvas,m=X.getTransform(),t=M.t,top=GY-CHAL.haut,bot=GY-CHAL.bas;
 X.save();X.fillStyle='rgba(255,170,60,'+CHAL.voile*ch_+')';X.fillRect(cam,y0,vw,GY-y0);X.restore(); // voile chaud
 const px0=Math.max(0,Math.floor(cam*m.a+m.e)),pw=Math.min(cv.width-px0,Math.ceil(vw*m.a)),sy0=Math.max(0,Math.round(top*m.d+m.f)),sy1=Math.min(cv.height,Math.round(bot*m.d+m.f)),ph=sy1-sy0;if(pw<=0||ph<=0)return;
 if(CHC.width!==pw||CHC.height!==ph){CHC.width=pw;CHC.height=ph}CHX.clearRect(0,0,pw,ph);CHX.drawImage(cv,px0,sy0,pw,ph,0,0,pw,ph); // une seule copie
 X.save();X.setTransform(1,0,0,1,0,0);X.imageSmoothingEnabled=true;const sl=Math.max(1,Math.round(CHAL.bande*m.d));
 for(let y=0;y<ph;y+=sl){const k=y/ph,f=Math.sin(Math.PI*Math.min(1,k*1.25))*ch_, // 0 en haut et en bas de la zone : aucune couture visible
  o=(Math.sin(t*CHAL.vit+y*.045)*.7+Math.sin(t*CHAL.vit*1.9+y*.11)*.3)*CHAL.amp*m.a*f;if(Math.abs(o)<.05)continue;const h=Math.min(sl,ph-y);
  X.drawImage(CHC,0,y,pw,h,px0+o,sy0+y,pw,h)}
 X.restore()};

// ---- automne : lucioles autour de la mare, le soir et la nuit. 10 insectes par mare, trajectoires douces (sinus), clignotement lent, halo additif. Aucun tableau alloué : tout est calculé à partir de l'indice. ----
const NLUC=10,LUCI=Float32Array.from({length:NLUC*4},(_,i)=>hh(i*1.37+.5));
let lu_=0;const luciolesCible=()=>FORCE.lucioles!=null?FORCE.lucioles:saisonI()==2?Math.min(1,obsc()*1.4):0;
const lucioles=(X,cam,vw)=>{lu_+=(luciolesCible()-lu_)*.03;if(lu_<.02)return;const t=M.t;X.save();X.globalCompositeOperation='lighter';
 for(const b of S){const P=b.bat&&b.bat.mare;if(!P||!P.done||P.x<cam-300||P.x>cam+vw+300)continue;const W=BIMG_W('mare');
  for(let i=0;i<NLUC;i++){const a=LUCI[i*4],c=LUCI[i*4+1],d=LUCI[i*4+2],e=LUCI[i*4+3],
   x=P.x+(a-.5)*W*1.5+Math.sin(t*(.25+d*.3)+i*2.1)*26+Math.sin(t*.9+e*9)*5,y=GY-12-c*85+Math.sin(t*(.35+e*.3)+i*1.3)*14+Math.cos(t*.8+d*7)*4,
   k=.5+.5*Math.sin(t*(1.1+d*1.3)+i*3.7),al=lu_*(.25+.75*k*k);if(al<.03)continue;
   const g=X.createRadialGradient(x,y,0,x,y,13);g.addColorStop(0,'rgba(235,255,120,'+al+')');g.addColorStop(.35,'rgba(190,240,90,'+al*.45+')');g.addColorStop(1,'rgba(160,220,60,0)');X.fillStyle=g;X.fillRect(x-13,y-13,26,26);
   const LU=typeof MET=='function'?MET('luciole'):null;if(LU){X.globalAlpha=Math.min(1,al*1.3);X.drawImage(LU,x-3.5,y-2.5,7,5);X.globalAlpha=1}else{X.fillStyle='rgba(255,255,210,'+Math.min(1,al*1.3)+')';X.fillRect(x-1,y-1,2,2)}}}
 X.restore()};
