// ===== STOCKAGE ET CABANES (v1.12, façon Stronghold) =====
// ENTREPÔT : le bois, l'or, le fer et l'argent ont une capacité. La mairie garde un petit stock (STOCK.base) ; chaque entrepôt en ajoute.
//   Plein : l'ouvrier attend devant avec sa charge, jusqu'à ce que tu dépenses ou que tu construises / agrandisses un entrepôt.
//   Les ouvriers livrent au dépôt le PLUS PROCHE (mairie ou entrepôt). L'entrepôt s'agrandit : petit -> moyen.
// CABANES : camp de bûcherons (près d'une forêt) et cabane de mineur (près de la mine). Une recrue sort de la cabane de son métier
//   qui a de la place (5 par cabane), coupe les arbres autour de SA cabane, et y dort la nuit. Sans cabane : elle sort de la base, comme avant.
const STOCK={
 base:{bois:200,or:250,fer:40,argent:20},                                   // ce que la mairie garde sans entrepôt
 niv:[null,{n:'Petit entrepôt',img:'entrepot1',h:128,cap:{bois:300,or:300,fer:80,argent:40}},
           {n:'Entrepôt moyen',img:'entrepot2',h:140,bois:140,or:60,t:10,cap:{bois:800,or:800,fer:220,argent:110}}],
 max:3,cabMax:4,minMax:2,places:5,msg:6};
const RES=['bois','or','fer','argent'],RES_ICO={bois:'🪵',or:'💰',fer:'🔩',argent:'🥈'};
for(let i=1;i<=STOCK.max;i++){BAT['entrepot'+i]={n:'Entrepôt',e:'📦',bois:60,or:0,t:9,req:0,multi:1,d:'Stocke le bois, l’or, le fer et l’argent.'};BIMG['entrepot'+i]=['entrepot1',STOCK.niv[1].h]}
for(let i=1;i<=STOCK.cabMax;i++){BAT['cabane'+i]={n:'Camp de bûcherons',e:'🪓',bois:40,or:0,t:7,req:0,multi:1,d:'Les bûcherons y naissent, coupent autour et y dorment.'};BIMG['cabane'+i]=['cabane',118]}
for(let i=1;i<=STOCK.minMax;i++){BAT['cabanem'+i]={n:'Cabane de mineur',e:'⛏',bois:40,or:20,t:7,req:0,multi:1,d:'Les mineurs y naissent et y dorment, près de la mine.'};BIMG['cabanem'+i]=['cabanem',118]}
const entrepots=s=>Object.keys(S[s].bat).filter(k=>k.startsWith('entrepot')).map(k=>S[s].bat[k]);
const cabanes=(s,job)=>Object.keys(S[s].bat).filter(k=>job=='or'?k.startsWith('cabanem'):k.startsWith('cabane')&&!k.startsWith('cabanem'));
// capacité d'une ressource : la mairie + chaque entrepôt (pendant qu'il s'agrandit, il garde la capacité de son niveau d'avant)
function capRes(s,r){let c=STOCK.base[r]||0;for(const h of entrepots(s)){const n=h.done?(h.niv||1):(h.prev||0);if(n)c+=STOCK.niv[n].cap[r]||0}return c}
const rangeR=(s,r,q)=>Math.max(0,Math.min(q,capRes(s,r)-Math.floor(S[s][r]||0)));      // combien on peut encore ranger
// dépôt le plus proche de l'ouvrier : l'arrière de la mairie ou un entrepôt terminé
function depotX(u){let best=dropx(u.s),d=Math.abs(best-u.x);for(const h of entrepots(u.s)){if(!h.done&&!h.prev)continue;const e=Math.abs(h.x-u.x);if(e<d){d=e;best=h.x}}return best}
const cabX=u=>{const h=u.cab&&S[u.s].bat[u.cab];return h&&h.done?h.x:null};
const pleinT={};function pleinMsg(u,r){if(u.s)return;const t=M.t||0;if(t-(pleinT[r]||-99)<STOCK.msg)return;pleinT[r]=t;tx.push({x:u.x,y:u.y-VH-30,t:'Entrepôt plein ('+({bois:'bois',or:'or',fer:'fer',argent:'argent'}[r]||r)+') : construis ou agrandis un entrepôt',l:2.4})}
const nCab=(s,k)=>un.filter(u=>u.s==s&&u.hp>0&&u.cab===k).length;

// à chaque pas : plafonds, image de chaque entrepôt selon son niveau, rattachement des ouvriers à leur cabane
let stockT=0;{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode!='play'||fin)return;const b=S[0];
 for(const r of RES){const c=capRes(0,r);if(b[r]>c)b[r]=c}
 for(const h of entrepots(0)){const N=STOCK.niv[h.done?(h.niv||1):(h.niv||1)];BIMG[h.k]=[N.img,N.h]}
 for(const u of un){if(u.s||u.ty!='vill'||u.hp<=0)continue;if(u.cab&&!b.bat[u.cab])u.cab=null; // cabane démolie
  if(u.cabV)continue;u.cabV=1;if(u.job!='bois'&&u.job!='or')continue; // nouvelle recrue : elle sort de la cabane de son métier qui a de la place
  const L=cabanes(0,u.job).filter(k=>b.bat[k].done&&nCab(0,k)<STOCK.places).sort((a,c)=>nCab(0,a)-nCab(0,c));if(L[0]){u.cab=L[0];u.x=b.bat[L[0]].x+((u.i%5)-2)*8;u.face=-u.face||1;}}
 if((stockT-=dt)>0)return;stockT=2; // toutes les 2 s : une cabane qui a de la place accueille l'ouvrier sans cabane le plus proche
 for(const job of['bois','or'])for(const k of cabanes(0,job)){const h=b.bat[k];if(!h.done||nCab(0,k)>=STOCK.places)continue;
  const u=un.filter(u=>!u.s&&u.hp>0&&u.ty=='vill'&&u.job==job&&!u.cab).sort((a,c)=>Math.abs(a.x-h.x)-Math.abs(c.x-h.x))[0];if(u)u.cab=k}}}

// ---- boutons (onglet Construire) ----
const libreK=pre=>{for(let i=1;i<=99;i++){const k=pre+i;if(!BAT[k])return null;if(!S[0].bat[k])return k}return null};
const nEnt=()=>entrepots(0).length,nCabB=()=>cabanes(0,'bois').length,nCabM=()=>cabanes(0,'or').length;
const petitEnt=()=>entrepots(0).find(h=>h.done&&(h.niv||1)==1);
function bEntrepot(){const k=libreK('entrepot');if(k)bBat(k)}
function bCabane(){const k=libreK('cabane');if(k)bBat(k)}
function bCabaneM(){const k=libreK('cabanem');if(k)bBat(k)}
function bAgrandir(){const h=petitEnt(),N=STOCK.niv[2],b=S[0];if(!ok()||!h||b.bois<N.bois||b.or<N.or)return;b.bois-=N.bois;b.or-=N.or;
 Object.assign(h,{niv:2,prev:1,done:false,p:0,u:null,dur:N.t});BIMG[h.k]=[N.img,N.h];snd('buy');tx.push({x:h.x,y:GY-200,t:'⬆ '+N.n+' en chantier',l:1.8})}
bouton(2,bEntrepot,()=>L(`📦 Entrepôt ${nEnt()}/${STOCK.max} · 60 🪵`,`📦 ${nEnt()}/${STOCK.max}`),()=>!libreK('entrepot')||S[0].bois<60);
bouton(2,bAgrandir,()=>L(`⬆ Entrepôt moyen · ${STOCK.niv[2].bois} 🪵 ${STOCK.niv[2].or} 💰`,'⬆📦'),()=>!petitEnt()||S[0].bois<STOCK.niv[2].bois||S[0].or<STOCK.niv[2].or);
bouton(2,bCabane,()=>L(`🪓 Camp de bûcherons ${nCabB()}/${STOCK.cabMax} · 40 🪵`,`🪓 ${nCabB()}/${STOCK.cabMax}`),()=>!libreK('cabane')||S[0].bois<40);
bouton(2,bCabaneM,()=>L(`⛏ Cabane de mineur ${nCabM()}/${STOCK.minMax} · 40 🪵 20 💰`,`⛏ ${nCabM()}/${STOCK.minMax}`),()=>!libreK('cabanem')||S[0].bois<40||S[0].or<20);

// ---- HUD : « 120/500 » pour le bois, l'or, le fer et l'argent ----
{const oh=hud;hud=function(){oh();const b=S[0],m={g:'or',w:'bois',fe:'fer',ag:'argent'};for(const id in m){const e=$(id);if(e)e.textContent=Math.floor(b[m[id]])+'/'+capRes(0,m[id])}}}
setInterval(()=>{if(mode=='play')hud()},700);

// ---- au-dessus des bâtiments : remplissage de l'entrepôt, « n/5 » sur les cabanes ----
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{od(X,cam,vw);if(typeof INT!='undefined'&&INT.vue)return;const b=S[0],u=(M.cv.width/(M.cv.clientWidth||M.cv.width))/M.k;
 X.save();X.textAlign='center';X.textBaseline='middle';X.font='bold '+(12*u)+'px system-ui,sans-serif';
 for(const k in b.bat){const h=b.bat[k];if(!h.done||h.x<cam-150||h.x>cam+vw+150)continue;const top=Math.max(GY+PIED-(BIMG[k]?BIMG[k][1]:120)-14*u,M.y0+78*u);
  if(k.startsWith('entrepot')){const W=64*u;let i=0;for(const r of RES){const c=capRes(0,r)-(STOCK.base[r]||0)||1,f=Math.min(1,b[r]/capRes(0,r)),y=top-(3-i)*6*u; // une petite jauge par ressource
    X.fillStyle='#000a';X.fillRect(h.x-W/2-1*u,y-1.5*u,W+2*u,5*u);X.fillStyle=f>=.98?'#ff5a4a':{bois:'#b98243',or:'#f2c84b',fer:'#9fb0c0',argent:'#e3e7ee'}[r];X.fillRect(h.x-W/2,y-.5*u,W*f,3*u);i++}}
  else if(k.startsWith('cabane')){const job=k.startsWith('cabanem')?'or':'bois',n=nCab(0,k),t=n+'/'+STOCK.places,w=X.measureText(t).width+24*u,hh=18*u;
   X.fillStyle='rgba(22,15,9,.82)';X.strokeStyle=n>=STOCK.places?'#ffb347':'#e7c27a';X.lineWidth=1.5*u;X.beginPath();X.roundRect(h.x-w/2,top-hh/2,w,hh,6*u);X.fill();X.stroke();
   X.fillStyle=n>=STOCK.places?'#ffb347':'#fff';X.fillText((job=='or'?'⛏ ':'🪓 ')+t,h.x,top+.5*u)}}
 X.restore()}}

// ---- CONTENU VISIBLE DES ENTREPÔTS (atlas assets/stock/), façon Stronghold ----
// Un vrai tas serré : la rangée du SOL se remplit d'abord sur toute la largeur, objets collés les uns aux autres,
// puis chaque rangée du dessus a un objet de moins, décalée d'une demi-largeur : chaque objet repose sur deux objets du dessous (un tas en pyramide, rien ne flotte).
// Tailles et inclinaisons légèrement variées (toujours les mêmes pour un emplacement donné), le tas monte jusqu'au plafond.
// Le nombre d'objets suit le remplissage ; ils sont répartis entre les ressources selon ce qu'il y a vraiment.
// Dessiné avec le bâtiment : les personnages passent devant ; rien ne sort de l'ouverture.
const REMP={niv:[null,{ouv:[[.205,.795,.47,.945]],col:5},{ouv:[[.125,.462,.53,.955],[.543,.88,.53,.955]],col:4}],
 ordre:['bois','fer','argent','or'],objet:{bois:'buches',fer:'pierre',argent:'tonneau',or:'caisse'},hMoy:.82,tasse:.93,actif:false}; // contenu visible désactivé pour l'instant (mettre actif:true pour le remettre)
const STK=n=>{const i=Spr.img('assets/stock/'+n+'.webp');return i.width?i:null};
const remHasard=i=>{const v=Math.sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v)};
function stockDedans(X,k,w,h){if(!REMP.actif)return;const E=S[0].bat[k];if(!E||!E.done)return;const R=REMP.niv[E.niv||1],b=S[0];if(!R)return;
 // emplacements : rangée par rangée (toutes ouvertures), du sol vers le plafond ; rangées impaires décalées d'une demi-case
 const geo=R.ouv.map(o=>{const x0=-w/2+o[0]*w,x1=-w/2+o[1]*w;return{x0,x1,yH:-h+o[2]*h,yS:-h+o[3]*h,cs:(x1-x0)/R.col}});
 const nr=Math.max(...geo.map(g=>Math.ceil((g.yS-g.yH)/(g.cs*REMP.hMoy*REMP.tasse))));
 const pl=[];for(let rg=0;rg<Math.min(nr,R.col);rg++)geo.forEach((g,oi)=>{const nc=R.col-rg;for(let c=0;c<nc;c++)pl.push({oi,rg,s:2*c+rg})});
 const q={},o_=REMP.ordre;let f=0,sq=0;for(const r of o_){q[r]=Math.min(1,(b[r]||0)/Math.max(1,capRes(0,r)));f+=q[r]/o_.length;sq+=q[r]}
 const N=Math.round(f*pl.length);if(!N)return;
 const part=o_.map(r=>sq?q[r]/sq*N:0),n=part.map(Math.floor);let reste=N-n.reduce((a,c)=>a+c,0);part.map((p,i)=>[p-n[i],i]).sort((a,c)=>c[0]-a[0]).forEach(([_,i])=>{if(reste>0){n[i]++;reste--}});
 const liste=[];o_.forEach((r,i)=>{for(let j=0;j<n[i];j++)liste.push(REMP.objet[r])});
 // hauteur du tas par demi-case : un objet couvre 2 demi-cases et se pose sur la plus haute des deux
 const hm=geo.map(()=>new Array(2*R.col).fill(0));
 geo.forEach((g,oi)=>{X.save();X.beginPath();X.rect(g.x0,g.yH,g.x1-g.x0,g.yS-g.yH);X.clip();
  for(let i=0;i<N;i++){const P=pl[i];if(P.oi!=oi)continue;const it=STK(liste[i]);if(!it)continue;
   const r1=remHasard(i),r2=remHasard(i+97),H=hm[oi],base=Math.max(H[P.s],H[P.s+1]);
   const iw=g.cs*(.94+.1*r1),ih=it.height*iw/it.width,cx=g.x0+g.cs*(P.s/2+.5),fond=g.yS-base;
   X.save();X.translate(Math.round(cx),Math.round(fond));X.rotate((r2-.5)*.09);X.drawImage(it,Math.round(-iw/2),Math.round(-ih),Math.round(iw),Math.round(ih));X.restore();
   H[P.s]=H[P.s+1]=base+ih*REMP.tasse}
  X.restore()})}
setTimeout(()=>{['caisse','tonneau','tonneau_couche','sac','buches','planches','pierre','minerai','lingots_fer','lingots_argent','coffre_or','sac_or'].forEach(n=>Spr.img('assets/stock/'+n+'.webp'))},0);
