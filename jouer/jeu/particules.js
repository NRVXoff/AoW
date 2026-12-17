// ===== PARTICULES DÉCORATIVES (v1.12, moteur Haine-Gine) =====
// Atlas assets/meteo/ : feuilles, pétales, akènes, graines, plumes, pollen, flocons, gouttes, éclaboussures, ondes.
// Chaque saison a son panel : ce qui passe dans les rafales (AIR) et ce qui flotte doucement quand l'air est calme.
const MET=n=>{const i=Spr.img('assets/meteo/'+n+'.webp');return i.width?i:null};
const PSAIS=[ // [nom, poids, taille px, type de vol] ; vol : 'f' feuille qui tournoie, 'p' plané léger, 'g' grain qui scintille
 {rafale:[['f_verte',3,11,'f'],['f_erable',2,12,'f'],['petale_rose',4,8,'f'],['petale_blanc',3,8,'f'],['akene',2,11,'p']],
  calme:[['petale_rose',3,7,'f'],['petale_blanc',2,7,'f'],['akene',2,10,'p'],['pollen',3,3,'g']],calmeN:.7},   // printemps
 {rafale:[['akene',3,11,'p'],['graine',3,9,'f'],['f_verte',1,10,'f'],['plume',1,12,'p'],['pollen',2,3,'g']],
  calme:[['akene',3,10,'p'],['pollen',4,3,'g'],['graine',1,8,'f']],calmeN:.55},                                 // été
 {rafale:[['f_jaune',4,11,'f'],['f_rouge',4,11,'f'],['f_morte',3,12,'f'],['plume',1,12,'p']],
  calme:[['f_jaune',3,10,'f'],['f_rouge',3,10,'f'],['f_morte',2,11,'f']],calmeN:.8},                            // automne
 {rafale:[['f_givre',3,10,'f'],['flocon',4,7,'p'],['neige',3,5,'p']],
  calme:[],calmeN:0}];                                                                                            // hiver (la neige fait le reste)
const pTire=l=>{let s=0;for(const e of l)s+=e[1];let r=Math.random()*s;for(const e of l){r-=e[1];if(r<=0)return e}return l[0]};
const PAMB=[];let ambT=0;
function particuleRafale(){const P=PSAIS[saisonI()]||PSAIS[0];return pTire(P.rafale)}
// particules du calme : tombent du haut ou flottent au ras de l'herbe, poussées par le vent ambiant
function ambMaj(dt){const P=PSAIS[saisonI()]||PSAIS[0],cam=M.cam||0,vw=M.vw||1600,y0=M.y0||-200;
 ambT-=dt;if(P.calmeN&&ambT<=0&&PAMB.length<40){ambT=1/P.calmeN*vRnd(.5,1.5);const e=pTire(P.calme),bas=e[3]=='g'||Math.random()<.4;
  PAMB.push({n:e[0],sz:e[2],v:e[3],x:cam+Math.random()*vw,y:bas?GY-10-Math.random()*90:y0+Math.random()*120,t:0,d:vRnd(9,16),ph:Math.random()*6,r:Math.random()*6,fl:Math.random()<.5?-1:1})}
 const w=AIR.f*AIR.dir;
 for(const p of PAMB){p.t+=dt;const chute=p.v=='f'?16:p.v=='p'?5:1.5;p.x+=(w*90+Math.sin(p.t*.7+p.ph)*10)*dt;p.y+=(chute+Math.sin(p.t*1.3+p.ph)*8)*dt;if(p.y>GY-4){p.y=GY-4;p.d=Math.min(p.d,p.t+.8)}p.r+=dt*(p.v=='f'?1.6:.5)}
 for(let i=PAMB.length-1;i>=0;i--)if(PAMB[i].t>PAMB[i].d)PAMB.splice(i,1)}
// dessine une particule : feuille qui tournoie (retournement 3D par l'écrasement), plané qui se balance, grain qui scintille
function pDessin(X,n,x,y,sz,v,t,ph,r,al,fl){const im=MET(n);if(!im)return 0;X.save();X.translate(x,y);X.globalAlpha=al;
 if(v=='g'){X.globalCompositeOperation='lighter';X.globalAlpha=al*(.55+.45*Math.sin(t*3+ph))}
 else if(v=='f'){X.rotate(r);X.scale(fl||1,Math.cos(t*2.4+ph)*.85+.15*Math.sign(Math.cos(t*2.4+ph)||1))}
 else X.rotate(Math.sin(t*1.5+ph)*.5);
 const s=sz*1.4/Math.max(im.width,im.height);X.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);X.restore();return 1}
function ambDessin(X,cam,vw){for(const p of PAMB){if(p.x<cam-60||p.x>cam+vw+60)continue;const a=Math.min(1,p.t/1.2,(p.d-p.t)/1.2);pDessin(X,p.n,p.x,p.y,p.sz,p.v,p.t,p.ph,p.r,a*.95,p.fl)}}
{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode=='play'&&!fin)ambMaj(dt)}}

// ---- gouttières : pendant la pluie et ~25 s après, l'eau perle au bord du toit de la ferme, grossit, tombe et éclabousse le sol ----
const GOUT={apres:25,pousse:[.35,.9],h:5};let gMouille=0;const GTT={};
function gouttieres(X,cam,vw,t){const dt=Math.min(.05,M.rdt||.016);if(gMouille<=0&&pl_<=.1)return;
 const P=MET('pend'),G=MET('goutte')||P,E=ECL.map(MET);if(!P)return;
 S.forEach((b,s)=>{const F=b.bat&&b.bat.ferme;if(!F||!F.done||F.x<cam-300||F.x>cam+vw+300)return;const half=FERME.W/2+FERME.debord;
  [-1,1].forEach(c=>{for(let j=0;j<1;j++){const k=s+'_'+c+'_'+j,x=F.x+c*(half-2),y=GY+PIED-FERME.mur+2; // l'eau ne tombe qu'aux deux bouts du toit, comme en vrailet g=GTT[k];
   if(!g)g=GTT[k]={e:'p',t:Math.random(),d:vRnd(...GOUT.pousse),y:0};g.t+=dt*(gMouille/GOUT.apres*.7+.3);
   if(g.e=='p'){const z=Math.min(1,g.t/g.d);X.globalAlpha=.9;X.drawImage(P,x-1*z,y,2*z,GOUT.h*1*z);if(z>=1){g.e='c';g.t=0;g.y=y+GOUT.h*.8}}   // la goutte gonfle sous le toit
   else if(g.e=='c'){g.y+=dt*(60+g.t*700);X.globalAlpha=.9;X.drawImage(G,x-1.1,g.y-3.6,2.2,3.6);if(g.y>=GY+PIED-2){g.e='s';g.t=0}}                 // elle tombe
   else{if(E[0]){const f=Math.min(3,Math.floor(g.t/.28*4)),e=E[f]||E[0],ew=7,eh=ew*e.height/e.width;X.globalAlpha=.8;X.drawImage(e,x-ew/2,GY+PIED-eh,ew,eh)}
    if(g.t>.28){g.e='p';g.t=0;g.d=vRnd(...GOUT.pousse)*(gMouille>0&&pl_<=.1?2.5:1)}}                                                         // éclaboussure puis une nouvelle goutte
   X.globalAlpha=1}})})}

// ---- APRÈS LA PLUIE (atlas assets/meteo : perle, perles, gouttelettes) ----
// humide : 1 sous la pluie, puis sèche doucement en ~25 s (GOUT.apres). Pendant ce temps :
//  - des perles d'eau brillent sur l'herbe, toujours aux mêmes endroits (tirées d'après la position, pas au hasard à chaque image)
//  - l'eau continue de goutter du toit de la grange
//  - un personnage qui marche dans l'herbe mouillée fait gicler de petites gouttelettes à ses pieds
const PERL={pas:30,part:.65,taille:[2.4,4.2],brille:2.2,gicle:1.4};
const humide=()=>Math.max(Math.min(1,(typeof pl_!='undefined'?pl_:0)*1.3),gMouille/GOUT.apres);
const ph_=k=>{const s=Math.sin(k*127.1+311.7)*43758.5453;return s-Math.floor(s)};
{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode!='play'||fin)return;gMouille=pl_>.1?GOUT.apres:Math.max(0,gMouille-dt);
 const h=humide();if(h<.15||(typeof sn!='undefined'&&sn>.1))return;
 for(const u of un){if(u.hp<=0||u.dedans||u.surMur||u.grimpe||u.etat!='marche'||(u.y??GY)<GY-6)continue;if(u.x<M.cam-40||u.x>M.cam+M.vw+40)continue;
  if(Math.random()<dt*PERL.gicle*h)for(let q=0;q<3;q++)fx.push({x:u.x+(Math.random()-.5)*10,y:GY-1,r:.9+Math.random()*.9,l:.3+Math.random()*.2,a:.85,c:Math.random()<.5?'#d8ecff':'#a9cde8',vx:(Math.random()-.5)*50,vy:-35-Math.random()*40,g:240})}}}
function perlesHerbe(X,cam,vw,t){const h=humide();if(h<.05||(typeof sn!='undefined'&&sn>.1))return;const A=[MET('perle'),MET('perles'),MET('gouttelettes')];if(!A[0])return;
 X.save();for(let k=Math.floor((cam-20)/PERL.pas);k<=Math.ceil((cam+vw+20)/PERL.pas);k++){const a=ph_(k);if(a>PERL.part)continue;const b=ph_(k+.37),c=ph_(k+.71);
  const im=A[b<.7?0:b<.92?1:2]||A[0],x=k*PERL.pas+c*24,y=GY-7-b*9,z=PERL.taille[0]+(PERL.taille[1]-PERL.taille[0])*c,w=z*im.width/Math.max(im.width,im.height)*(im===A[2]?1.6:1),hh=w*im.height/im.width;
  const dis=Math.min(1,h*1.6-c*.6); // les plus petites sèchent en premier
  if(dis<=0)continue;X.globalAlpha=dis*(.55+.45*Math.max(0,Math.sin(t*PERL.brille+k*1.7)));X.drawImage(im,x-w/2,y-hh,w,hh)}
 X.restore()}
// dessin : par-dessus l'herbe, et les gouttes du toit continuent après l'averse (pendant la pluie, la météo les dessine déjà)
{const ad=ambDessin;ambDessin=function(X,cam,vw){ad(X,cam,vw);const t=M.t||0;perlesHerbe(X,cam,vw,t);if(pl_<=.05&&gMouille>0&&!spl.some(a=>a.t<SPLD))gouttieres(X,cam,vw,t)}}
// ---- automne : des feuilles orange, rouges et brunes se détachent des arbres et descendent en tournoyant jusqu'au sol ----
// FEUA.parArbre : feuilles par seconde et par arbre visible ; FEUA.max : nombre maxi de particules d'ambiance à la fois
const FEUA={parArbre:.12,max:80,types:[['f_jaune',4,11,'f'],['f_rouge',4,11,'f'],['f_morte',2,12,'f']]};
function feuillesArbres(dt){if(saisonI()!=2||PAMB.length>=FEUA.max||typeof ARB=='undefined')return;const cam=M.cam||0,vw=M.vw||1600;
 const vois=[...DT,...nd.filter(n=>n.t!='or')];
 for(const n of vois){if(n.x<cam-40||n.x>cam+vw+40||(n.q!=null&&n.q<=0)||n.tb>0)continue;if(Math.random()>FEUA.parArbre*dt)continue;
  const I=aimg(ARB[n.v%6][0]);if(!I||!I.width)continue;const h=I.height*TK*(n.e||1)*(1-ENF),w=I.width*h/I.height,e=pTire(FEUA.types);
  PAMB.push({n:e[0],sz:e[2]*(.85+Math.random()*.3),v:e[3],x:n.x+(Math.random()-.5)*w*.6,y:AY-h*(.45+Math.random()*.35),t:0,d:30,ph:Math.random()*6,r:Math.random()*6,fl:Math.random()<.5?-1:1});
  if(PAMB.length>=FEUA.max)break}}
{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode=='play'&&!fin)feuillesArbres(dt)}}
