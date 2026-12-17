// ===== DÉMOLIR / ANNULER (v1.12, moteur Haine-Gine) =====
// Bouton « Démolir » (onglet Construire, touche Suppr) : on vise un bâtiment, une maison, un feu de camp, un épouvantail, un obstacle ou la barricade,
// un 1er clic le sélectionne, un 2e clic confirme. Un CHANTIER pas fini est annulé et rendu en entier ; un bâtiment fini est démoli et rend la moitié.
// Clic droit, Échap ou le bouton « ✖ Annuler » arrêtent tout mode de pose (bâtiment, barricade, obstacle) ou de démolition.
const DEM={on:0,sel:null,rend:.5}; // rend : part du coût rendue pour un bâtiment terminé (un chantier est rendu à 100 %)

// tout ce que le joueur a construit, avec sa taille à l'écran et ce que ça rapporte
function demCibles(){const b=S[0],L=[];
 const add=(id,nom,x,w,h,cout,fini,fait)=>L.push({id,nom,x,w,h,cout,fini,fait});
 for(const k in b.bat){const h=b.bat[k],B=BAT[k];if(!B)continue;add('bat:'+k,B.n,h.x,BIMG_W(k),(BIMG[k]||[0,150])[1],{bois:B.bois,or:B.or||0},h.done,()=>demBat(k))}
 b.mais.forEach(h=>{const v=h.v||1,M_=MAISON[v];add('mais:'+b.mais.indexOf(h)+':'+Math.round(h.x),M_.n,h.x,BIMG_W(v),(BIMG['maison'+v]||[0,120])[1],{bois:M_.bois,or:M_.or||0},h.done,()=>demMaison(h))});
 b.feux.forEach(F=>add('feu:'+Math.round(F.x),'Feu de camp',F.x,60,70,{bois:FEU.bois,or:0},1,()=>{b.feux.splice(b.feux.indexOf(F),1)}));
 if(typeof epous=='function')epous(0).forEach((e,k)=>{if(e)add('epou:'+k,'Épouvantail',cxs(0)[k],44,96,{bois:EPOU.bois,or:0},1,()=>{epous(0)[k]=null})});
 if(typeof obsDe=='function')obsDe(0).forEach(o=>{const O=BARR.obst[o.k];add('obs:'+Math.round(o.x),O.n,o.x,O.larg+10,50,{bois:O.bois,or:O.or||0},1,()=>{const A=obsDe(0);A.splice(A.indexOf(o),1)})});
 const m=b.mur;
 if(m.ch){const R=MUR[m.ch.lv];add('murch','Chantier : '+R.n,murx0(0),murLargeur(0),200,{bois:R.bois,or:R.or||0},0,()=>{if(m.ch.u){m.ch.u.ch=null;m.ch.u.st='aller'}m.ch=null;if(!m.lv)delete m.x})}
 else if(m.lv){const R=MUR[m.lv];add('mur',R.n,murx0(0),murLargeur(0),220,{bois:R.bois,or:R.or||0},1,()=>{Object.assign(m,{lv:0,hp:0,mx:0,ouv:0,breche:0,s2:0,s2mx:0});delete m.x;un.forEach(u=>{if(!u.s&&(u.surMur||u.grimpe)){u.surMur=0;u.grimpe=null;u.y=u.y0??GY}})})}
 return L}

// démolir un bâtiment : on libère l'ouvrier du chantier, ceux qui sont dedans, et on ferme sa fenêtre intérieure si elle est ouverte
function demBat(k){const b=S[0],h=b.bat[k];if(!h)return;if(h.u){h.u.ch=null;h.u.st='aller';h.u=null}
 const ferme={forge:'fermeForgeInt',armurerie:'fermeArmuInt',caserne:'fermeCasInt',ferme:'fermeGrange'}[k];if(ferme&&typeof window[ferme]=='function')window[ferme]();
 if(k=='forge'&&typeof fermeForge=='function')fermeForge();if(k=='armurerie'&&typeof fermeArmu=='function')fermeArmu();
 for(const u of un){if(u.s)continue;if(k=='caserne'&&u.dedans=='caserne'&&typeof casSort=='function')casSort(u,null);
  if(k=='ferme'&&u.job=='nour'){u.st='aller';u.port=null;u.seau=0;u.dedans=0;u.al=1;u.pcn=null}}
 delete b.bat[k]}
function demMaison(h){const b=S[0];if(h.u){h.u.ch=null;h.u.st='aller';h.u=null}
 for(const u of un)if(u.dom===h){u.dom=null;u.fx=null;if(u.st=='dedans')u.st='aller';u.al=1}
 b.mais.splice(b.mais.indexOf(h),1)}

const demRend=c=>{const r=c.fini?DEM.rend:1;return{bois:Math.floor(c.cout.bois*r),or:Math.floor((c.cout.or||0)*r)}};
const demTxt=c=>{const r=demRend(c);return(r.bois?r.bois+' 🪵':'')+(r.or?' '+r.or+' 💰':'')||'rien'};
function demVise(wx,wy){let best=null,bw=1e9;for(const c of demCibles()){if(Math.abs(wx-c.x)>c.w/2||wy<GY-c.h-30||wy>GY+30)continue;const d=Math.abs(wx-c.x)/(c.w/2)+c.w/2000;if(d<bw){bw=d;best=c}}return best} // celui dont on vise le plus le centre (à égalité, le plus petit : un feu devant une maison)

function demolir(){if(fin)return;if(DEM.on)return finDem();annuleTout();DEM.on=1;DEM.sel=null;demAide('Clique sur ce que tu veux démolir (ou un chantier à annuler)')}
const labelDem=()=>L(DEM.on?'✖ Arrêter de démolir':'🪓 Démolir / annuler un chantier',DEM.on?'✖':'🪓');
const finDem=()=>{DEM.on=0;DEM.sel=null;$('aide').hidden=true};
const demAide=t=>{const a=$('aide');a.hidden=false;a.textContent=t+' · clic droit ou Échap pour annuler'};
function annuleTout(){if(typeof annulePose=='function')annulePose();if(typeof PB!='undefined'&&PB.on&&typeof finPoseB=='function')finPoseB();if(DEM.on)finDem()}
const modePose=()=>PL.on||(typeof PB!='undefined'&&PB.on)||DEM.on;

function demClic(wx,wy){const c=demVise(wx,wy);if(!c){DEM.sel=null;snd('ui');demAide('Rien à démolir ici');return}
 if(DEM.sel!==c.id){DEM.sel=c.id;snd('ui');demAide((c.fini?'Démolir ':'Annuler le chantier : ')+c.nom+' ? Rend '+demTxt(c)+'. Clique encore dessus pour confirmer');return}
 const r=demRend(c),b=S[0];c.fait();b.bois+=r.bois;b.or+=r.or;snd('buy');
 for(let i=0;i<16;i++)fx.push({x:c.x+(Math.random()-.5)*c.w*.8,y:GY-10-Math.random()*c.h*.6,r:4+Math.random()*7,l:.7+Math.random()*.6,a:.7,c:Math.random()<.5?'#9a8a74':'#6d5d4a',vx:(Math.random()-.5)*60,vy:-20-Math.random()*40,g:40}); // nuage de poussière
 tx.push({x:c.x,y:GY-c.h-20,t:(c.fini?'🪓 '+c.nom+' démoli':'↩ Chantier annulé')+' · +'+demTxt(c),l:1.8});finDem();if(typeof hud=='function')hud()}

// clic : clic droit = annuler ; en mode démolition, le clic vise ; sinon le jeu continue normalement
let demDroit=0;M.cv.addEventListener('pointerdown',e=>{demDroit=e.button==2});M.cv.addEventListener('contextmenu',e=>{e.preventDefault();if(modePose())annuleTout()});
{const oc=M.onClic;M.onClic=(wx,wy)=>{if(demDroit){demDroit=0;if(modePose())annuleTout();return}if(DEM.on&&mode=='play')return demClic(wx,wy);return oc(wx,wy)}}
// Échap
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k=='escape'&&DEM.on){finDem();e.stopImmediatePropagation()}else if(k=='delete'&&mode=='play'&&!e.repeat&&document.activeElement.tagName!='INPUT')demolir()},true);
// bouton « ✖ Annuler » sous la bulle d'aide (indispensable au doigt : pas d'Échap ni de clic droit sur téléphone)
{const a=document.createElement('button');a.id='annulPose';a.textContent='✖ Annuler';a.hidden=true;a.onclick=e=>{e.stopPropagation();annuleTout();snd('ui')};
 a.style.cssText='position:fixed;z-index:7;top:8.2rem;left:50%;transform:translateX(-50%);padding:.35rem .9rem;font:600 14px Fredoka,system-ui,sans-serif;color:#ffe9c4;background:#5a2318;border:2px solid #c9874a;border-radius:8px;cursor:pointer;zoom:var(--ui,1)';
 document.body.appendChild(a);setInterval(()=>{a.hidden=!(mode=='play'&&modePose())},150)}
// en mode démolition : ce qui est visé est entouré de rouge, ce qui est sélectionné clignote
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{od(X,cam,vw);if(!DEM.on)return;const v=M.souris?demVise(M.souris[0],M.souris[1]):null,t=M.t||0;
 for(const c of demCibles()){const sel=c.id===DEM.sel,vis=v&&v.id===c.id;if(!sel&&!vis)continue;X.save();X.globalAlpha=sel?.35+.25*Math.sin(t*8):.28;X.fillStyle='#ff3b2f';X.fillRect(c.x-c.w/2,GY-c.h-8,c.w,c.h+14);X.globalAlpha=1;
  X.strokeStyle='#ff6b5f';X.lineWidth=3;X.setLineDash([10,6]);X.strokeRect(c.x-c.w/2,GY-c.h-8,c.w,c.h+14);X.setLineDash([]);
  X.font='bold 15px Fredoka,system-ui,sans-serif';X.textAlign='center';const s=(c.fini?'🪓 ':'↩ ')+c.nom+' · +'+demTxt(c);X.lineWidth=4;X.strokeStyle='#000c';X.strokeText(s,c.x,GY-c.h-18);X.fillStyle='#fff';X.fillText(s,c.x,GY-c.h-18);X.restore()}}}
