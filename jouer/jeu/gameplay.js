// ===== AoW – gameplay : royaume à l'arrière (mine, forêt, champ, bâtiments), 3 ressources, rempart, combat de front =====
const $=id=>document.getElementById(id),M=new Moteur($('c'),{W,H});M.sol=GY+70;M.resize(),P=POSITIONS,f=(s,x)=>s?W-x:x;
let mode='intro',nd=[],un=[],tx=[],fx=[],mt=[],pj=[],pl=[],T=0,TO=0,VIS=0,fin=0,ai=2,raid=45,DT=[],RASE=[];
const CH={inv:0,force:0,vit:0,feu:0,carte:0}; // triches (Maj+Entrée)
// ---- jour / nuit : la nuit, tout le monde doit dormir pour remonter sa barre de sommeil ----
const CYC=JOUR+NUIT,heure=()=>(T+TO)%CYC,jl=()=>SAIS[typeof saisonI=='function'?saisonI():0].jour,nuit=()=>heure()>=jl(),jourN=()=>Math.floor((T+TO)/CYC)+1,obsc=()=>{const t=heure(),s=x=>x*x*(3-2*x),J=jl();return t<J-30?0:t<J?s((t-J+30)/30):t<CYC-25?1:s((CYC-t)/25)};
// ---- forge : niveaux d'amélioration ----
const lv=(s,k)=>(S[s].up&&S[s].up[k])||0,DGM={guer:s=>[1,1.4,1.9][lv(s,'arme_guer')],fron:s=>[1,1.35,1.75][lv(s,'arme_fron')],dino:s=>1+.15*lv(s,'harnais'),sham:s=>1+.3*lv(s,'totem')},HPM={guer:s=>1+.25*lv(s,'arm_guer'),dino:s=>1+.3*lv(s,'harnais')};
// Entraînement (fin de partie) : +8 % dégâts et PV par niveau, pour tous les soldats ; Fortifications : +20 % PV de la base et de la barricade par niveau
const ENTR=s=>1+.08*lv(s,'entrain'),FORT=s=>1+.2*lv(s,'rempart');for(const k of['guer','fron','dino','sham']){const d=DGM[k],h=HPM[k];DGM[k]=s=>d(s)*ENTR(s);HPM[k]=s=>(h?h(s):1)*ENTR(s)}
const zone=m=>m.pv>ZONE[1]+15?2:m.pv>ZONE[0]+15?1:0; // filons atteints : 0 or, 1 + fer, 2 + argent
const fat=u=>u.som>FAT.lent?1:.55+u.som/FAT.lent*.45; // fatigue : sous FAT.lent de sommeil, on marche, récolte et frappe moins bien (réglages dans donnees.js)
const S=[0,1].map(s=>({s,dir:s?-1:1,bx:f(s,P.base),hp:2000,mx:2000,t:0,or:100,bois:30,nour:20,fer:0,argent:0,up:{},fc:0,tc:0,mais:[],feux:[],bat:{},exp:0,mur:{lv:0,hp:0,mx:0,ouv:0,ch:null}}));
const hw=s=>BASE_IMG[S[s].t].w*KB/2; // demi-largeur de la base (change à chaque étape)
// ---- mode salves : le nuage remplace la base ennemie (S[1] devient un point de sortie invisible) ----
const NUAGE=P.front+300+CHAMP;if(SOLO){S[1].bx=NUAGE+hw(1);S[1].hp=S[1].mx=1e9;M.W=NUAGE+900;M.clamp()}
let SV={n:0,t:0,file:[],tg:0,enc:0,liste:SALVES,k:1,boss:'guer',bossMort:0};
const salveReset=()=>{GARN.o='tenir';GARN.x=null;RENF.file=[];RENF.att=0;RC[0]=RC[1]=null;const Z=vaguesZone(ZC);SV={n:0,t:T_PREMIERE/OPT.dif,file:[],tg:0,enc:0,liste:Z.liste,k:Z.k,boss:Z.boss,bossMort:0}};
const lanceSalve=()=>{if(!SOLO||SV.file.length||SV.n>=SV.liste.length)return;if(typeof prechargeArmees=='function')prechargeArmees();const c=SV.liste[SV.n];SV.n++;SV.enc=1;SV.t=T_ENTRE[OPT.dif<1?'facile':OPT.dif>1.2?'difficile':'normal'];SV.tg=0;
 SV.file=c.flatMap(([ty,n])=>Array(n).fill(ty));if(SV.n==SV.liste.length)SV.file.push('BOSS:'+SV.boss); // le boss sort en dernier // Thalizem devant, puis Igidir, Amusnalith et les cavaliers derrière
 cineVague();tx.push({x:cx0(),y:GY-190,t:'🔔 Salve '+SV.n+(SV.n==SV.liste.length?' : le boss arrive !':' : ils arrivent !'),l:2.8})}; // la cloche et la musique de combat sont gérées par le mélangeur (ui.js)
// ---- plan caméra à l'arrivée d'une salve : la caméra file vers le nuage, zoome sur les ennemis qui sortent (VAGUE_CAM.tient s), puis revient là où tu étais.
// Un glissement, une molette ou une flèche pendant le plan rend aussitôt la main au joueur. ----
const CIN={ph:0,t:0,x0:0,z0:1,x1:0,z1:1,xc:0,xs:0,zs:1,pan:1},cinE=k=>k*k*(3-2*k),cx0=()=>CIN.ph?NUAGE-60:M.cam+M.vw/2; // cx0 : où écrire les messages d'alerte (au nuage pendant le plan)
const cineVague=()=>{if(CIN.ph||fin||mode!='play')return;CIN.ph=1;CIN.t=0;CIN.x0=M.cam+M.vw/2;CIN.z0=M.z;CIN.z1=Math.min(M.zmax,Math.max(M.z,VAGUE_CAM.zoom));CIN.x1=CIN.xc=NUAGE-50;CIN.pan=Math.max(.7,Math.min(VAGUE_CAM.pan,.6+Math.abs(CIN.x1-CIN.x0)/3200));M.tel=260};
const cineStop=rest=>{if(!CIN.ph)return;CIN.ph=0;M.tel=40;if(rest)M.cadre(CIN.x0,CIN.z0)};
M.onCam=()=>cineStop(0);
const cineMaj=dt=>{if(!CIN.ph)return;CIN.t+=dt;let c,z;
 if(CIN.ph==1){const k=cinE(Math.min(1,CIN.t/CIN.pan));c=CIN.x0+(CIN.x1-CIN.x0)*k;z=CIN.z0+(CIN.z1-CIN.z0)*k;if(CIN.t>=CIN.pan){CIN.ph=2;CIN.t=0}}
 else if(CIN.ph==2){const e=un.filter(u=>u.s==1&&u.hp>0);if(e.length){const mx=e.reduce((a,u)=>a+u.x,0)/e.length;CIN.xc+=(Math.max(NUAGE-220,Math.min(NUAGE+10,mx-60))-CIN.xc)*Math.min(1,dt*2)} // plan fixe : léger travelling qui suit les ennemis qui sortent
  c=CIN.xc;z=CIN.z1+.03*cinE(Math.min(1,CIN.t/VAGUE_CAM.tient));if(CIN.t>=VAGUE_CAM.tient){CIN.ph=3;CIN.t=0;CIN.xs=c;CIN.zs=z}}
 else{const k=cinE(Math.min(1,CIN.t/CIN.pan));c=CIN.xs+(CIN.x0-CIN.xs)*k;z=CIN.zs+(CIN.z0-CIN.zs)*k;if(CIN.t>=CIN.pan){cineStop(0);M.cadre(CIN.x0,CIN.z0);return}}
 M.cadre(c,z)};
const salves=dt=>{const vivants=un.some(u=>u.s==1&&u.hp>0);
 if(SV.file.length){if((SV.tg-=dt)<=0){SV.tg=ECART;for(const q of SV.file.splice(0,GROUPE)){const B=q.startsWith('BOSS:'),u=mk(1,B?q.slice(5):q);if(B&&ZONES[ZC]&&ZONES[ZC].skin)u.skin=ZONES[ZC].skin;else if(!B&&ZONES[ZC]&&ZONES[ZC].troupes&&ZONES[ZC].troupes[u.ty])u.skin=ZONES[ZC].troupes[u.ty];u.x=NUAGE+40+Math.random()*60;u.ordre=1;const k=(1+.06*(SV.n-1))*SV.k*(OPT.dif>1.2?1.15:OPT.dif<1?.85:1)*(B?7:1);u.mx*=k;u.hp=u.mx;if(B){u.boss=1;tx.push({x:cx0(),y:GY-150,t:'👑 Le chef ennemi sort du nuage !',l:2.6});snd('boom')}}}} // les ennemis sortent du nuage par petits groupes
 else if(SV.n<SV.liste.length&&!vivants){const av=SV.t;if((SV.t-=dt)<=0)lanceSalve();else if(av>15&&SV.t<=15){tx.push({x:cx0(),y:GY-190,t:'⚠ Salve '+(SV.n+1)+' dans 15 s',l:2.6});if(!un.some(u=>!u.s&&u.hp>0&&u.ty!='vill'))tx.push({x:cx0(),y:GY-150,t:'Aucun soldat pour défendre ! Tour de garde puis Armée',l:4});snd('ui')}} // une seule alerte, 15 s avant
 if(SV.enc&&!SV.file.length&&!vivants){SV.enc=0;const b=30*SV.n;S[0].or+=b;tx.push({x:M.cam+M.vw/2,y:GY-190,t:'✔ Salve '+SV.n+' repoussée  +'+b+'💰',l:2.4});snd('win');
}
 // victoire : vérifiée à chaque image, et plus seulement au moment où la salve est validée (sinon, si le boss meurt dans la même image, la mort n'était pas encore enregistrée et la victoire ne venait jamais)
 if(!fin&&SV.n>=SV.liste.length&&!SV.enc&&!SV.file.length&&!vivants&&(SV.bossMort||un.some(u=>u.boss&&u.s==1&&u.hp<=0))){SV.bossMort=1;fin=1;endGame(1)}};
const monde=()=>{nd=[];(SOLO?[0]:[0,1]).forEach(s=>{nd.push({t:'or',x:f(s,P.mine),s,ex:0,pv:0,st:0,door:0,c:{s:0,ph:'attend',ch:0,t:0}});P.arbres.forEach((x,i)=>nd.push({t:'bois',x:f(s,x),s,q:120,mq:120,reg:0,v:i}));P.arbres2.forEach((x,i)=>nd.push({t:'bois',x:f(s,x),s,q:120,mq:120,reg:0,v:[3,1,5,0][i%4]}));(P.arbres0||[]).forEach((x,i)=>nd.push({t:'bois',x:f(s,x),s,q:120,mq:120,reg:0,v:[0,2,4,1,3,5][i%6]}))});decorInit([])}; // forêt 1 (feuillus et sapins) puis forêt 2 près de la base (surtout des sapins), puis les arbres de décor
// ---- arbres de décor (réglages : ARB_DECOR dans donnees.js). Même carte à chaque partie, jamais coupés par les bûcherons. rase(x,r) : les arbres à moins de r px de x tombent (on a construit dessus) ; RASE garde ces zones pour la sauvegarde. ----
const zonesSansArbre=()=>{const bm=BASE_IMG[BASE_IMG.length-1].w*KB/2,Z=[[P.mine-210,P.mine+210],[P.arbres[0]-130,P.arbres[P.arbres.length-1]+130],[P.arbres2[0]-130,P.arbres2[P.arbres2.length-1]+130],[P.base-bm-40,P.base+bm+40],[P.base+bm+P.mur-90,P.base+bm+P.mur+140]];return SOLO?Z:Z.concat(Z.map(([a,b])=>[W-b,W-a]))}; // ni sur la mine, ni dans les forêts, ni sur la base et sa barricade
const decorInit=liste=>{const A=ARB_DECOR,Z=zonesSansArbre(),fin=SOLO?NUAGE-260:W-80;DT=[];let pv=-1;
 for(let i=0;i*A.pas<fin;i++){if(hs_(i,41)>A.chance)continue;const x=Math.round(i*A.pas+hs_(i,43)*A.pas*.8+60);if(x<90||x>fin||Z.some(([a,b])=>x>a&&x<b))continue;
  let v=Math.floor(hs_(i,47)*6);if(v==pv)v=(v+1+Math.floor(hs_(i,49)*4))%6;pv=v;
  DT.push({t:'deco',x,v,q:1,mq:1,reg:0,k:i,e:A.echelle[0]+hs_(i,51)*(A.echelle[1]-A.echelle[0])})}
 RASE=liste.slice();liste.forEach(([x,r])=>rase(x,r,0))};
const rase=(x,r,anim=1)=>{if(anim)RASE.push([x,r]);
 for(const t of DT){if(t.q<=0||Math.abs(t.x-x)>r)continue;
  if(!anim){t.q=0;t.tb=9;continue} // rechargement d'une sauvegarde : l'arbre n'est plus là, sans animation
  t.q=0;t.tb=0;t.reg=1e9;t.nosouche=1;t.sd=Math.sign(t.x-x)||1; // il tombe du côté opposé au bâtiment, sans laisser de souche
  for(let i=0;i<9;i++)fx.push({x:t.x+(Math.random()-.5)*70,y:GY-70-Math.random()*90,r:2.6+Math.random()*2,l:1+Math.random()*.6,a:1,c:Math.random()<.5?'#6fae45':'#4c8136',vx:(Math.random()-.5)*70+t.sd*25,vy:-10-Math.random()*30,g:90})} // feuilles qui s'envolent
 if(typeof nd!='undefined')for(const n of nd){if(n.t!='bois'||n.abattu||Math.abs(n.x-x)>r)continue;n.abattu=1;n.q=0;n.reg=1e9;n.nosouche=1;n.tb=anim?0:9;n.sd=Math.sign(n.x-x)||1} // un arbre de forêt sous un bâtiment tombe aussi, et ne repousse plus
 DT=DT.filter(t=>t.q>0||t.tb<9)};
const rasesDeBatiments=()=>{const L=[],m=ARB_DECOR.marge;S.forEach(b=>{b.mais.forEach(h=>L.push([h.x,BIMG_W(h.v)/2+m]));for(const k in b.bat){const h=b.bat[k];L.push([h.x,BIMG_W(k)/2+m]);if(k=='ferme')for(const c of cxs(b.s,h))L.push([c,CHW/2+m])}b.feux.forEach(F=>L.push([F.x,40+m]));if(b.mur.lv||b.mur.ch)L.push([murx(b.s),60+m])});return L}; // vieille sauvegarde sans la liste des zones rasées : on la déduit des bâtiments déjà posés
// ---- mine : une seule entrée (la grotte en surface, m.x) ; dessous, la porte souterraine et la galerie qui s'enfonce vers l'arrière.
// Chariot sur rails : il attend au front de taille, roule jusqu'au monte-charge sous la grotte, la poulie hisse le minerai, puis il repart.
const mD=m=>m.x-S[m.s].dir*45,mI0=m=>m.x+S[m.s].dir*58,mF=m=>m.x-S[m.s].dir*(100+m.pv),clen=m=>Math.abs(mI0(m)-mF(m)),HISSE=2.4;
const cpos=(m,s)=>[mI0(m)-S[m.s].dir*s,YT,0]; // s = distance depuis le monte-charge
const chariot=(m,dt)=>{const c=m.c||(m.c={s:0,ph:'attend',ch:0,t:0}),L=clen(m);
 if(c.ph=='attend'){c.s=L;c.t+=dt;const tot=m.st+(m.sf||0)+(m.sa||0);if(tot>=30||(tot>0&&c.t>7)){c.ch=m.st;c.cf=m.sf||0;c.ca=m.sa||0;m.st=m.sf=m.sa=0;c.ph='va';c.t=0}}
 else if(c.ph=='va'){c.s-=115*dt;if(c.s<=0){c.s=0;c.ph='hisse';c.t=0}}
 else if(c.ph=='hisse'){c.t+=dt;if(c.t>=HISSE*.85&&(c.ch||c.cf||c.ca)){const k=m.caisse||(m.caisse={or:0,fer:0,ag:0});k.or+=c.ch;k.fer+=c.cf||0;k.ag+=c.ca||0;c.ch=c.cf=c.ca=0}if(c.t>=HISSE)c.ph='retour'}
 else{c.s+=150*dt;if(c.s>=L){c.s=L;c.ph='attend';c.t=0}}};
// mineur : entre dans la grotte (fondu), ressort par la porte souterraine, creuse au front de taille ; le soir il remonte par le même chemin
const pleine=m=>m.caisse&&m.caisse.or+m.caisse.fer+m.caisse.ag>=CAISSE&&!un.some(o=>o.haul&&o.hp>0&&o.nd===m); // la caisse est pleine et personne ne s'en occupe
const mineur=(u,dt,N,bon,g)=>{const s=u.st,d=S[u.s].dir;
 if(s=='attele'){const m=u.nd||nd.find(n=>n.s==u.s&&n.t=='or'),d=S[u.s].dir;if(!m){u.haul=0;u.st='aller';return 1}u.nd=m;const xh=m.x+d*(CARX+CARDC);if(va(u,xh,dt)){u.x=xh;u.face=d;if(m.caisse){u.cgo=m.caisse;m.caisse=null;u.st='tire'}else{u.haul=0;u.st='aller'}}return 1} // il contourne le chariot garé, saisit le timon (poignée en T) et le charge sur ses épaules : le chariot part avec ce qu'il contenait
 if(s=='tire'){const b=S[u.s],c=u.cgo||{or:0,fer:0,ag:0};if(va(u,typeof depotX=='function'?depotX(u):dropx(u.s),dt*TIRE)){if(typeof rangeR=='function'){const a=rangeR(u.s,'or',c.or),f_=rangeR(u.s,'fer',c.fer||0),g_=rangeR(u.s,'argent',c.ag||0);if(a+f_+g_<=0&&c.or+(c.fer||0)+(c.ag||0)>0){u.etat='idle';if(typeof pleinMsg=='function')pleinMsg(u,'or');return 1}c.or=a;c.fer=f_;c.ag=g_} // ce qui ne rentre pas dans l'entrepôt est perdu
 b.or+=c.or;b.fer+=c.fer;b.argent+=c.ag;tx.push({x:u.x,y:u.y-VH-16,t:'+'+c.or+'💰'+(c.fer?' +'+c.fer+'🔩':'')+(c.ag?' +'+c.ag+'🥈':''),ics:[['or',c.or],...(c.fer?[['fer',c.fer]]:[]),...(c.ag?[['ag',c.ag]]:[])],l:1.8});u.cgo=null;u.haul=0;u.st='cretour'}return 1} // il tire le chariot plein jusqu'à la base, vide le minerai, puis le ramène VIDE à la mine
 if(s=='cretour'){const m=u.nd||nd.find(n=>n.s==u.s&&n.t=='or');if(!m){u.st='aller';return 1}u.nd=m;const d=S[u.s].dir,xt=m.x+d*(CARX-CARDC);if(va(u,xt,dt*TIRE_R)){u.x=xt;u.st='aller'}return 1} // chariot vide : il le gare devant la grotte (le centre de la caisse tombe sur CARX), puis retourne piocher
 if(s=='aller'){if(N||u.rep)return 0;const m=nd.find(n=>n.s==u.s&&n.t=='or');if(!m)return 1;u.nd=m;u.port=null;if(va(u,m.x,dt)){if(pleine(m)){u.haul=1;u.st='attele'}else{u.st='entre';u.tm=.7}}return 1}
 const m=u.nd;if(!m){u.st='aller';return 1}
 if(s=='entre'){u.etat='marche';u.tm-=dt;u.al=Math.max(0,u.tm/.7);if(u.tm<=0){u.x=mD(m);u.y=YT;u.al=0;u.st='pin';u.tm=.75}return 1}
 if(s=='pin'){u.etat='idle';u.face=-d;u.tm-=dt;u.al=Math.max(0,Math.min(1,(.55-u.tm)/.4));if(u.tm<=0){u.al=1;u.st='galerie'}return 1}
 if(s=='depose'){if(va(u,mF(m)+d*6,dt)){u.port=null;u.etat='idle';u.face=-d;u.st='pose';u.tm=.3}return 1} // il porte le minerai dans ses bras jusqu'à la charrette (même s'il est tard : il finit son voyage)
 if(s=='pose'){u.etat='idle';u.tm-=dt;if(u.tm<=0){const c=u.cm||{st:0,sf:0,sa:0};m.st+=c.st;m.sf=(m.sf||0)+c.sf;m.sa=(m.sa||0)+c.sa;m.ex+=10;u.cm=null;u.x=Math.min(Math.max(u.x,Math.min(mF(m),m.x)),Math.max(mF(m),m.x));u.st='galerie'}return 1}
 if(s=='galerie'||s=='recolte'){if(N||u.rep){u.st='psort';return 1}
  if(pleine(m)){u.haul=1;u.st='psort';return 1}
  if(s=='galerie'){if(va(u,mF(m)+d*(14+(u.i%3)*16),dt)){u.st='recolte';u.tm=1.9/(1+.2*lv(u.s,'lampe'))}return 1}
  u.etat='frappe';u.cad=1.1;u.face=-d;const k=(u.at*u.cad)%1;if(k>.6&&!u.hit){u.hit=1;fx.push({x:u.x-d*24,y:YT-4-Math.random()*10,r:7,l:.22,a:.8,c:'#c9a46a'})}if(k<.3)u.hit=0; // la poussière part du fer de la pioche

  if((u.tm-=dt*fat(u))<=0){const z=zone(m);u.cm={st:Math.round(3*bon*g),sf:z>=1?2:0,sa:z>=2?1:0};u.port='or';u.st='depose';u.hit=0;u.tm=1.9/(1+.2*lv(u.s,'lampe'))}return 1} // le tas est ramassé à pleines mains, puis déposé dans la charrette (états depose / pose) // l'or va dans le tas, le chariot l'emporte
 if(s=='psort'){if(va(u,mD(m),dt)){u.st='pout';u.tm=.75}return 1}
 if(s=='pout'){u.etat='idle';u.tm-=dt;u.al=Math.max(0,Math.min(1,(u.tm-.1)/.4));if(u.tm<=0){u.x=m.x;u.y=u.y0;u.al=0;u.st='sortie';u.tm=.6}return 1}
 if(s=='sortie'){u.etat='marche';u.tm-=dt;u.al=Math.min(1,1-u.tm/.6);if(u.tm<=0){u.al=1;if(u.haul&&m.caisse){u.st='attele'}else{u.haul=0;u.st='aller'}}return 1}
 return 0};
const autour=u=>(u.i%2?1:-1)*(40+Math.floor((u.i%8)/2)*32); // place autour du feu : de chaque côté, jamais dessus
const feuProche=u=>S[u.s].feux.slice().sort((a,c)=>Math.abs(a.x-u.x)-Math.abs(c.x-u.x))[0],auFeu=u=>S[u.s].feux.some(F=>Math.abs(F.x-u.x)<FEU.rayon);
const feuOK=(s,x)=>{const b=S[s],m=nd.find(n=>n.s==s&&n.t=='or');return x>120&&x<(SOLO?NUAGE-250:W/2-200)&&Math.abs(x-b.bx)>hw(s)+30&&(!m||Math.abs(x-m.x)>120)&&b.feux.every(F=>Math.abs(F.x-x)>80)&&chantiers(b).every(h=>Math.abs(h.x-x)>75)};
const poseFeu=x=>{const b=S[0];if(b.bois<FEU.bois||b.feux.length>=FEU.max||!feuOK(0,x))return 0;b.bois-=FEU.bois;b.feux.push({x,a:0});rase(x,40+ARB_DECOR.marge);return 1};
const occ=h=>{let n=0;for(const v of un)if(v.dom===h&&v.hp>0)n++;return n};
const pop=s=>un.reduce((a,u)=>a+(u.s==s&&u.hp>0?TY[u.ty].pop:0),0),cap=s=>POP_BASE+S[s].mais.reduce((a,h)=>a+(h.done?MAISON[h.v||1].places:0),0)+(s?0:window.POPX||0);
const bati=(s,k)=>!!(S[s].bat[k]&&S[s].bat[k].done); // ce bâtiment est-il construit ?
const debloque=(s,ty,job)=>ty=='vill'?(job=='nour'?bati(s,'ferme'):job=='forge'?bati(s,'forge')&&!un.some(u=>u.s==s&&u.job=='forge'&&u.hp>0):job=='peche'?bati(s,'mare'):1):bati(s,TY[ty].bat);
const peut=(s,ty,job)=>S[s].or>=TY[ty].c&&S[s].nour>=TY[ty].nr&&pop(s)+TY[ty].pop<=cap(s)&&debloque(s,ty,job);
const mk=(s,ty,job)=>{const b=S[s],y0=GY+Math.random()*10-5,u={s,ty,job,va:Math.random()<.5?'houe':'pelle',x:b.bx+b.dir*(ty=='vill'?-(hw(s)-10):hw(s)-10),y:y0,y0,face:b.dir,hp:TY[ty].hp*(HPM[ty]?HPM[ty](s):1),mx:TY[ty].hp*(HPM[ty]?HPM[ty](s):1),etat:'idle',at:Math.random()*5,cad:1,som:1,st:'aller',tm:0,port:null,ordre:0,raid:0,hit:0,hc:0,hs:0,i:Math.floor(Math.random()*6),pp:0,cg:0,nd:null,ch:null,rep:0};un.push(u);return u};
const recrute=(s,ty,job)=>{if(!peut(s,ty,job))return 0;S[s].or-=TY[ty].c;S[s].nour-=TY[ty].nr;return mk(s,ty,job)};
const monte=s=>{const b=S[s],c=COUT_UP[b.t],o=COUT_UP_OR[b.t];if(!c||b.bois<c||b.or<o)return 0;b.bois-=c;b.or-=o;b.t++;b.mx+=500*FORT(s);b.hp+=500*FORT(s);fx.push({x:b.bx,y:GY-50,r:150,l:.7,a:.7,c:'#ffe08a'});tx.push({x:b.bx,y:GY-60-BASE_IMG[b.t].h*KB,t:'🏰 '+NOMS[b.t],l:2.2});return 1};
const maison=(s,x,v)=>{const b=S[s];v=v||(b.bois>=MAISON[2].bois+30&&b.or>=MAISON[2].or+60&&Math.random()<.4?2:1);const C=MAISON[v]; // v : 1 petite, 2 grande (l'IA prend une grande quand elle est riche)
 if(b.mais.length>=(x==null?P.maisons.length:MAISONS_MAX)||b.bois<C.bois||b.or<C.or||(x!=null&&!maisonOK(s,x,v)))return 0;b.bois-=C.bois;b.or-=C.or;const i=b.mais.length,h={k:'maison',v,x:x??f(s,P.maisons[i]),rang:x==null?i%2:0,p:0,done:false,u:null,dur:7};b.mais.push(h);rase(h.x,BIMG_W(h.v)/2+ARB_DECOR.marge);return 1}; // x donné : maison posée par le joueur ; sinon emplacement prévu (IA)
const batir=(s,k,x)=>{const b=S[s],B=BAT[k];if(b.bat[k]||b.t<B.req||b.bois<B.bois||b.or<B.or)return 0;let cx=null;
 if(x!=null){if(!placeOK(s,x,k))return 0;if(k=='ferme'){cx=champX(s,x);if(cx==null)return 0}} // x donné : emplacement choisi par le joueur ; sinon emplacement par défaut (ennemi, triche)
 if(x==null&&P[k]==null)return 0;b.bois-=B.bois;b.or-=B.or;b.bat[k]={k,x:x??f(s,P[k]),p:0,done:false,u:null,dur:B.t};if(cx!=null)b.bat[k].cx=cx;rase(b.bat[k].x,BIMG_W(k)/2+ARB_DECOR.marge);if(k=='ferme')for(const c of cxs(s,b.bat[k]))rase(c,CHW/2+ARB_DECOR.marge);return 1};
const coutUp=(s,k)=>{const u=UPK[k],l=lv(s,k);return l<u.max?u.c[l]:null},assez=(s,c)=>!!c&&Object.keys(c).every(r=>S[s][r]>=c[r]);
const ameliore=(s,k)=>{const b=S[s],c=coutUp(s,k);if(!bati(s,'forge')||!assez(s,c))return 0;for(const r in c)b[r]-=c[r];b.up=b.up||{};const f0=FORT(s);b.up[k]=lv(s,k)+1;if(k=='rempart'){const r=FORT(s)/f0,m=b.mur;b.hp+=b.mx*(r-1);b.mx*=r;if(m.lv){m.hp+=m.mx*(r-1);m.mx*=r}}
 for(const u of un)if(u.s==s&&u.hp>0&&HPM[u.ty]){const r=u.hp/u.mx;u.mx=TY[u.ty].hp*HPM[u.ty](s);u.hp=u.mx*r} // les soldats déjà recrutés profitent aussi de l'armure
 return 1};
// ---- placement libre : tout bâtiment se pose où tu veux dans ton royaume (derrière ta base), tant qu'il ne recouvre ni la mine, ni une forêt, ni un autre bâtiment ----
// les fermiers labourent de CHAQUE CÔTÉ de la ferme : un champ à droite (après l'abreuvoir) et un à gauche (après le fumier)
const CHD=360,CHG=275, // distance du centre de chaque champ au centre de la ferme (côté abreuvoir, côté fumier)
 cxs=(s,F)=>{F=F||S[s].bat.ferme;const x=F?F.x:f(s,P.ferme),sg=s?-1:1;return[x+sg*CHD,x-sg*CHG]},
 cxf=s=>cxs(s)[0],FC=CHD,CHW=PSIDE*PARCW+15; // cxf : champ côté abreuvoir ; CHW : largeur d'un champ
const forets=s=>[P.arbres,P.arbres2].map(L=>[f(s,(L[0]+L[L.length-1])/2),(L[L.length-1]-L[0])/2+70]);
const BMAX=()=>BASE_IMG[BASE_IMG.length-1].w*KB/2; // demi-largeur de la base à sa dernière étape : on ne construit jamais dessus
const occupe=s=>{const b=S[s],o=[[f(s,P.mine),120],[b.bx,BMAX()+20]];if(b.bat.ferme)for(const c of cxs(s))o.push([c,CHW/2]);for(const h of b.mais)o.push([h.x,BIMG_W(h.v)/2]);for(const k in b.bat)o.push([b.bat[k].x,BIMG_W(k)/2]);return o};
const bornes=s=>{const b=S[s],a=70,z=murx0(s)-b.dir*70;return s?[z,W-a]:[a,z]}; // tout le royaume, derrière ET devant la base, jusqu'à la barricade
const libre=(s,x,w,o)=>{const[a,z]=bornes(s);return x-w/2>=a-30&&x+w/2<=z+30&&o.every(([ox,r])=>Math.abs(ox-x)>=.72*(r+w/2))};
// ---- cultures : le champ est fait de NPARC parcelles qui poussent en 5 étapes (g de 0 à 1) ; l'agriculteur récolte une parcelle mûre puis la replante, ou soigne la plus avancée ----
const parcs=s=>{const F=S[s].bat.ferme;if(!F)return[];if(!F.pc||F.pc.length!=NPARC)F.pc=Array.from({length:NPARC},(_,i)=>({g:F.pc&&F.pc[i]?F.pc[i].g:(i%2?.15:.5),c:cultureDe(s,i)||'ble',u:null}));return F.pc};
const parcX=(s,i)=>cxs(s)[i<PSIDE?0:1]+((i%PSIDE)-(PSIDE-1)/2)*PARCW;
// croit : fait pousser les parcelles ; au changement de saison, ce qui ne convient plus est arraché et la saison choisit les cultures (hiver : rien ne pousse)
const croit=(b,dt)=>{const F=b.bat.ferme;if(!F||!F.done)return;const P=parcs(b.s),sa=saisonI(),S_=SAIS[sa];if(F.sa!==sa){F.sa=sa;P.forEach((p,i)=>{if(!S_.cultures.includes(p.c)||!S_.cultures.length){p.g=0;p.c=cultureDe(b.s,i)||p.c}})}
 if(!S_.pousse)return;const pl=typeof pl_!='undefined'?pl_:0;for(const p of P){p.eau=Math.max(0,(p.eau??.5)-dt/ARROSE.seche);if(pl>.05)p.eau=Math.min(1,p.eau+dt*pl/ARROSE.pluie); // la pluie arrose les champs : plus besoin d'aller au seau
 if(p.g<1)p.g=Math.min(1,p.g+dt*(ARROSE.sec+(1-ARROSE.sec)*Math.min(1,p.eau*1.5))/(CULT[p.c].pousse*S_.pousse))}}; // terre sèche : ça pousse moins vite (jeu/ferme.js : ARROSE)
// abri : se replier (hiver). Marche jusqu'à x puis s'efface ; sortAbri : réapparaît à la fin de l'hiver
const abri=(u,x,dt)=>{libereP(u);if(u.st!='abri'){u.st='abri';u.port=null;u.fab=null;u.ab=0}if(!u.ab&&va(u,x,dt))u.ab=1;if(u.ab){u.etat='idle';u.al=Math.max(0,(u.al??1)-dt*2.2)}return 1};
const sortAbri=(u,dt)=>{u.ab=0;u.al=Math.min(1,(u.al??0)+dt*2);u.etat='idle';if(u.al>=1)u.st='aller';return 1};
const libereP=u=>{if(u.pcn==null)return;const p=parcs(u.s)[u.pcn];if(p&&p.u===u)p.u=null;u.pcn=null};
// posChamp : place de travail d'un agriculteur DANS le champ (largeur CHW) : les agriculteurs vivants du camp se répartissent sur la largeur utile, et leur houe retombe sur la terre, jamais à côté
const posChamp=u=>{const L=un.filter(o=>o.s==u.s&&o.job=='nour'&&o.hp>0),k=Math.max(0,L.indexOf(u)),n=Math.max(1,L.length),d=S[u.s].dir,w=CHW/2-34;return cxf(u.s)-d*14+(n<2?0:(k/(n-1)*2-1)*w)};
const champX=(s,x)=>{const o=occupe(s),C=cxs(s,{x});return C.every(c=>libre(s,c,CHW,o))?C[0]:null}; // il faut la place pour les DEUX champs, de chaque côté de la ferme
const placeOK=(s,x,k)=>{if(k=='feu')return feuOK(s,x);const w=BIMG_W(k);if(!libre(s,x,w,occupe(s)))return 0;return k=='ferme'?champX(s,x)!=null:1};
const maisonOK=(s,x,v)=>placeOK(s,x,'maison'+(v||1));
const tailleCh=h=>h.k=='mur'?1:Math.max(.8,Math.min(2.2,(BIMG_W(h.k=='maison'?'maison'+(h.v||1):h.k)||150)/150)); // bâtiment large = chantier plus long
const RC=[null,null]; // chantier de réparation de chaque base (jamais sauvegardé : recréé au besoin)
const menace=s=>un.some(e=>e.s!=s&&e.hp>0&&e.ty!='vill'&&Math.abs(e.x-S[s].bx)<REPAR.zone);
const reparCh=s=>{const b=S[s],m=b.mur,r=RC[s]||(RC[s]={k:'repar',s,x:b.bx,done:true,u:null,p:0,dur:1}); // d'abord la base, puis le rempart (et sa barricade de second plan)
 const murA=m.lv&&!m.ch&&(m.hp<m.mx),ci=b.hp<b.mx?'base':murA?'mur':'',orM=ci=='mur'&&m.lv>=3?1:0;
 if(r.cible&&r.cible!=ci&&r.u&&ci){r.u.cs=null}r.cible=ci;r.x=ci=='mur'?murx0(s):b.bx;r.pourquoi=!ci?'':menace(s)?'alerte':b.bois<REPAR.reserve+REPAR.bois||b.or<orM?'bois':'';r.done=!ci||!!r.pourquoi;return r};
const chantiers=b=>b.mur.ch?[...b.mais,...Object.values(b.bat),b.mur.ch]:[...b.mais,...Object.values(b.bat)];
// rempart devant la base : palissade puis muraille. Les ennemis doivent le détruire pour passer.
const murx0=s=>S[s].mur.x??S[s].bx+S[s].dir*(hw(s)+P.mur), // ligne du rempart (posée par le joueur, jeu/barricade.js)
 murSec=s=>0, // plus de barricade de second plan // brèche : la barricade de second plan tient encore
 murx=s=>murx0(s)-(murSec(s)?S[s].dir*BARR.recul:0),murOK=s=>{const m=S[s].mur;return m.lv>0&&(m.hp>0||murSec(s))};
const rempart=s=>{const b=S[s],m=b.mur,R=MUR[m.lv+1];if(!R||m.ch||b.bois<R.bois||b.or<R.or)return 0;b.bois-=R.bois;b.or-=R.or;m.ch={k:'mur',lv:m.lv+1,x:murx(s),p:0,done:false,u:null,dur:R.t};rase(m.ch.x,(m.lv+1>=3?260:200)+ARB_DECOR.marge);return 1};
const termine=(s,h)=>{const b=S[s];h.done=true;if(h.u){h.u.ch=null;h.u.st='aller';h.u=null}if(h.k=='mur'){const m=b.mur;m.lv=h.lv;m.mx=m.hp=MUR[h.lv].hp*FORT(s);m.s2mx=m.s2=0;m.breche=0;m.ch=null;if(!s&&SOLO){GARN.x=drapeauBase();GARN.o=GARN.o=='repli'?'repli':'tenir';tx.push({x:GARN.x,y:GY-120,t:'🚩 La garnison tient devant la porte',l:2})}}tx.push({x:h.x,y:GY-110,t:h.k=='maison'?'🏠 +'+MAISON[h.v||1].places:h.k=='mur'?'🧱 '+MUR[h.lv].n:BAT[h.k].e+' '+BAT[h.k].n,l:1.8});if(!s)snd('buy')};
// ---- actions du joueur ----
const ok=()=>!fin&&mode=='play';
const buy=(ty,job)=>{if(ok()&&recrute(0,ty,job))snd('buy')};
const bMaison=()=>{if(ok()&&maison(0))snd('buy')};
const bBat=k=>{const b=S[0],B=BAT[k];if(ok()&&!b.bat[k]&&b.t>=B.req&&b.bois>=B.bois&&b.or>=B.or)poseBat(k)}; // clic sur le bouton : on choisit l'emplacement (voir forge.js)
const bFeu=()=>{const b=S[0];if(ok()&&b.bois>=FEU.bois&&b.feux.length<FEU.max)commencePose('feu',1,'le feu de camp')};
const bMur=()=>{if(!ok())return;const m=S[0].mur;if(!m.lv&&!m.ch&&SOLO&&typeof lancePoseB=='function'){lancePoseB('mur');return}if(rempart(0))snd('buy')}; // 1re fois : on choisit l'emplacement (jeu/barricade.js)
const bUp=()=>{if(ok()&&monte(0))snd('evolve')};
const drapeauBase=()=>S[0].mur.lv&&typeof murLargeur=='function'?murx0(0)+S[0].dir*(murLargeur(0)/2+BARR.devant):S[0].bx+S[0].dir*(hw(0)+60); // avec un rempart : la garnison au sol tient devant la porte
const drapeauX=()=>{if(GARN.x==null)GARN.x=drapeauBase();return GARN.x};
const ordre=o=>{if(!ok())return;const b=S[0],mx=SOLO?NUAGE-160:S[1].bx-S[1].dir*(hw(1)+60);drapeauX();
 if(o=='avancer')GARN.x=b.dir>0?Math.min(mx,GARN.x+GARN.pas):Math.max(mx,GARN.x-GARN.pas);
 if(o=='repli')GARN.x=drapeauBase();GARN.o=o=='repli'?'repli':'tenir';snd('ui');
 tx.push({x:GARN.x,y:GY-150,t:o=='repli'?'↩ Repli à la base':o=='avancer'?'⏩ En avant, au drapeau !':'🚩 On tient le drapeau',l:1.8})};
const vague=()=>{if(ok())un.forEach(u=>{if(u.s==0&&u.ty!='vill'&&u.ty!='sham')u.ordre=1})};
const boule=()=>{const p=S[0];if(!ok()||p.fc<1)return;p.fc=0;snd('boom');const e=un.filter(u=>u.s==1&&u.hp>0&&(u.x-S[1].bx)*S[1].dir>-10);for(let i=0;i<5;i++){const t=e.length?e[Math.floor(Math.random()*e.length)].x+Math.random()*60-30:W/2+Math.random()*300,y0=-40-i*50;mt.push({x:t-90*(GY-y0)/380,y:y0,vx:90,vy:380})}};
// ---- déplacements et comportements ----
const va=(u,x,dt)=>{const d=x-u.x;if(Math.abs(d)<4)return 1;u.face=Math.sign(d);u.x+=u.face*Math.min(Math.abs(d),TY[u.ty].v*fat(u)*(u.job=='bois'?1+.2*lv(u.s,'bvit'):1)*(CH.vit&&!u.s?2.2:1)*(typeof lentObs=='function'?lentObs(u):1)*dt);u.etat=u.port?'porte':'marche';return 0};
const dropx=s=>S[s].bx-S[s].dir*(hw(s)-8); // les villageois livrent à l'arrière de la base
const ICO={or:'💰',bois:'🪵',nour:'🌾'};
const vill=(u,dt)=>{const b=S[u.s],d=b.dir,v=TY.vill.v,g=u.s?OPT.dif:1,bon=1+.25*b.t;
 const N=nuit();
 if(u.st=='dedans'){u.etat='dort';if(N||u.rep){u.al=Math.max(0,(u.al??1)-dt*2.2)}else{u.etat='idle';u.al=Math.min(1,(u.al||0)+dt*2);if(u.al>=1){u.st='aller';u.dom=null}}return} // dans la maison : invisible, il dort ; au matin il ressort
 if(u.job=='or'&&mineur(u,dt,N,bon,g))return;
 if(!N&&!u.rep&&u.dom){u.dom=null;u.fx=null}
 if(u.st=='chantier'&&u.ch&&u.ch.k=='repar')reparCh(u.s);
 if(u.st=='chantier'&&(N||u.rep||!u.ch||u.ch.done)){if(u.ch){u.ch.u=null;u.ch=null}u.st='aller'}
 if((N||u.rep)&&u.job=='nour'&&(u.st=='aller'||u.st=='abri')&&!u.port&&b.bat.ferme&&b.bat.ferme.done)return abri(u,b.bat.ferme.x+((u.i%5)-2)*6,dt); // les fermiers dorment dans la GRANGE (sur le foin), pas dans les maisons
 if((N||u.rep)&&u.st=='aller'&&!u.port){u.sl=0; // la nuit, ou épuisé en pleine journée : la maison libre la plus proche (il y récupère très vite), ou par terre si elle est trop loin (il récupère lentement)
  if(!u.dom&&u.cab&&b.bat[u.cab]&&b.bat[u.cab].done&&occ(b.bat[u.cab])<(typeof STOCK!='undefined'?STOCK.places:5))u.dom=b.bat[u.cab]; // bûcheron ou mineur : il dort dans SA cabane
  if(!u.dom){const h=b.mais.filter(h=>h.done&&Math.abs(h.x-u.x)<HDIST&&occ(h)<MAISON[h.v||1].places).sort((a,c)=>Math.abs(a.x-u.x)-Math.abs(c.x-u.x))[0];u.dom=h||'sol';const F=h?null:feuProche(u);u.fx=F?F.x+autour(u):u.x+((u.i%6)-2.5)*56}
  if(u.dom==='sol'){{const F=feuProche(u);if(F&&(u.fx==null||Math.abs(u.fx-F.x)>FEU.rayon*.8))u.fx=F.x+autour(u)} // un feu de camp allumé après coup (ou plus près) : il le rejoint au lieu de rester dormir par terre
   if(u.fx!=null&&!va(u,u.fx,dt))return;const F=feuProche(u);if(F&&u.fx!=null)u.face=Math.sign(F.x-u.x)||u.face;u.etat='dort';return} // pas de maison libre : il va près d'un feu de camp s'il y en a un, sinon il dort sur place
  if(va(u,u.dom.x+(u.i-2.5)*4,dt)){u.st='dedans';u.al=1}return}
 if(u.job=='bois'&&u.st=='aller'&&!u.port){let h=chantiers(b).find(h=>!h.done&&!h.u);if(!h){const r=reparCh(u.s);if(!r.done&&!r.u){h=r;if(!u.s)tx.push({x:r.x,y:GY-200,t:r.cible=='mur'?'🔨 Réparation du rempart':'🔨 Réparation de la base',l:1.6})}}if(h){h.u=u;u.ch=h;u.st='chantier';u.hit=1;u.sl=0;u.cs=null;u.cph=null;u.nc=0;u.cc=0;u.fin=0}} // seuls les bûcherons construisent
 // CHANTIER : le bûcheron construit en tournant autour du bâtiment. Par côté : 3 coups debout, 2 coups à genou, puis il ramasse une planche et passe de l'autre côté.
 // Plus le bâtiment est large, plus le chantier est long (tailleCh) et plus il fait de va-et-vient.
 if(u.st=='chantier'){const h=u.ch,lw=h.k=='repar'?(h.cible=='mur'?120:Math.max(60,hw(u.s)-30)):h.k=='mur'?70:Math.max(52,(BIMG_W(h.k=='maison'?'maison'+(h.v||1):h.k)||104)/2-22);u.cs??=u.x<h.x?-1:1;
  if(va(u,h.x+u.cs*lw,dt)){u.etat='frappe';u.face=-u.cs;u.cph??='debout';
   // horloge propre à chaque phase (u.cc, 1 = un tour) : les phases commencent toujours à leur première image
   // debout (3 coups) -> il ramasse une planche, la baisse et la pose (séquence) -> à genou (2 coups, la planche s'efface) -> il se relève -> il passe de l'autre côté
   u.cad=u.cph=='ramasse'?.42:u.cph=='leve'?3:.9;u.cc=(u.cc||0)+dt*u.cad;
   if(u.cph=='ramasse'||u.cph=='leve'){if(u.cc>=1){if(u.cph=='ramasse')u.cph='genou';else{u.cph='debout';u.cs*=-1;u.etat='marche'}u.cc=0;u.nc=0;u.hit=1}}
   else{const k=u.cc%1;
    if(k>.6&&!u.hit){u.hit=1;u.nc=(u.nc||0)+1;
     if(h.k=='repar'){reparCh(u.s);if(!h.done&&h.cible=='mur'){const m=b.mur;b.bois-=REPAR.bois;if(m.lv>=3)b.or-=1;if(m.hp<m.mx)m.hp=Math.min(m.mx,m.hp+REPAR.pv*2);else m.s2=0;fx.push({x:h.x+u.cs*(lw-30)+(Math.random()-.5)*20,y:GY-30-Math.random()*30,r:9,l:.18,a:.8,c:'#f3e2b8'});if(!u.s)snd('hit');if(!u.s&&m.hp>=m.mx&&(m.s2||0)>=(m.s2mx||0))tx.push({x:h.x,y:GY-200,t:'✔ Rempart réparé',l:1.8})}else if(!h.done){b.bois-=REPAR.bois;b.hp=Math.min(b.mx,b.hp+REPAR.pv);fx.push({x:h.x+u.cs*(lw-30)+(Math.random()-.5)*20,y:GY-30-Math.random()*30,r:9,l:.18,a:.8,c:'#f3e2b8'});if(!u.s)snd('hit');if(!u.s&&b.hp>=b.mx)tx.push({x:b.bx,y:GY-200,t:'✔ Base réparée',l:1.8})}else if(!u.s&&h.pourquoi)tx.push({x:b.bx,y:GY-200,t:h.pourquoi=='bois'?'Réparation en pause : réserve de bois atteinte':'Réparation en pause : ennemis en vue',l:2.2});reparCh(u.s)}else{
     h.p=Math.min(1,h.p+fat(u)/(h.dur*tailleCh(h)));fx.push({x:h.x+u.cs*(lw-30)+(Math.random()-.5)*20,y:GY-(u.cph=='genou'?8:30)-Math.random()*20,r:9,l:.18,a:.8,c:'#f3e2b8'});if(!u.s)snd('hit');if(h.p>=.999)termine(u.s,h)}
     if((u.cph=='debout'&&u.nc>=3)||(u.cph=='genou'&&u.nc>=2))u.fin=1} // dernier coup de la phase : il finit son geste (retour à la pose de départ) avant de changer
    if(k<.3){u.hit=0;if(u.fin){u.fin=0;u.cph=u.cph=='debout'?'ramasse':'leve';u.cc=0;u.nc=0;u.hit=1}}}}else u.etat='marche';return} // chaque coup de marteau fait avancer le chantier
 if((u.job=='forge'||u.job=='peche')&&metier(u,dt,N))return; // forgeron et pêcheur : jeu/village.js
 if(u.job=='nour'){ // agriculteur : travaille le champ puis range la récolte à la ferme
  const F=b.bat.ferme;if(!F||!F.done)return;
  if(!saison().pousse)return abri(u,F.x,dt); // hiver sec et rude : rien ne pousse, les agriculteurs se replient dans la ferme
  if(u.st=='abri')return sortAbri(u,dt); // fin de l'hiver : ils ressortent
  if(u.st=='aller'){const P=parcs(u.s);if(u.pcn==null||!P[u.pcn]||P[u.pcn].u!==u){let L=P.map((p,i)=>i).filter(i=>!P[i].u||P[i].u.hp<=0||P[i].u.pcn!==i);if(!L.length)L=P.map((p,i)=>i);L.sort((a,c)=>(P[c].g>=1)-(P[a].g>=1)||(P[a].g>=1?Math.abs(parcX(u.s,a)-u.x)-Math.abs(parcX(u.s,c)-u.x):P[c].g-P[a].g));u.pcn=L[0];P[L[0]].u=u}
   const pc=P[u.pcn];if(!u.seau&&pc&&pc.g<1&&(pc.eau??.5)<ARROSE.seuil&&!(typeof pl_!='undefined'&&pl_>.3)&&typeof abreuvoirX=='function'){u.st='seau';return} // sous la pluie il n'a pas besoin du seau // terre sèche : il va d'abord remplir son seau à l'abreuvoir de l'éolienne
   if(va(u,parcX(u.s,u.pcn)-d*14,dt)){if(u.seau&&pc&&pc.g<1){u.st='arrose';u.tm=ARROSE.duree;return}u.st='recolte';u.soin=P[u.pcn].g<1;u.tm=u.soin?2.4:3.2*saison().recolte}}
  else if(u.st=='seau'){if(va(u,abreuvoirX(u.s),dt)){u.st='remplit';u.tm=ARROSE.remplit;u.face=S[u.s].dir}}
  else if(u.st=='remplit'){u.etat='idle';u.face=S[u.s].dir;if((u.tm-=dt)<=0){u.seau=1;u.st='aller'}}
  else if(u.st=='arrose'){u.etat='arrose';u.face=d;if((u.tm-=dt)<=0){const p=parcs(u.s)[u.pcn];if(p)p.eau=1;u.seau=0;u.st='recolte';u.soin=1;u.tm=1.6}}
  else if(u.st=='recolte'){u.etat='frappe';u.cad=.85;u.face=d;const k=(u.at*u.cad)%1;if(k>.6&&!u.hit){u.hit=1;for(let i=0;i<5;i++)fx.push({x:u.x+d*(18+Math.random()*10),y:GY-2-Math.random()*4,r:1.6+Math.random()*1.6,l:.35+Math.random()*.2,a:1,c:i%2?'#6b4426':'#4a2f1a',vx:(Math.random()-.3)*d*60,vy:-(25+Math.random()*50),g:260})}if(k<.3)u.hit=0;
   if((u.tm-=dt*fat(u))<=0){const p=parcs(u.s)[u.pcn];if(p&&p.g>=1){u.cg=Math.max(1,Math.round((RECOLTE_BASE+3*lv(u.s,'houe'))*bon*g*rendement()*CULT[p.c].val));u.port='nour';u.cult=p.c;u.st='retour';p.g=0;p.c=cultureDe(u.s,u.pcn)||p.c}else{if(p)p.g=Math.min(1,p.g+.12);u.st='aller'}libereP(u)}}
  else if(u.st=='grange'){if(typeof grangeVie=='function')grangeVie(u,dt);else u.st='aller'} // dans la grange : il monte vider sa récolte (jeu/grangeint.js)
  else{const gr=bati(u.s,'grenier'),foin=u.cult=='ble'||!gr,porte=foin?F.x:b.bat.grenier.x-d*34; // le FOIN (blé) se range dans la grange, tout le reste de la nourriture au grenier (s'il n'y a pas de grenier : dans la grange)
   if(va(u,porte,dt)){let q=u.cg;if(!gr&&u.cult!='ble'&&typeof GRANGE!='undefined'){b.gStock=b.gStock||0;q=Math.max(0,Math.min(q,GRANGE.cap-b.gStock));b.gStock+=q;if(q<u.cg)tx.push({x:u.x,y:u.y-VH-30,t:'Grange pleine : construis un grenier',l:1.6})} // sans grenier, les légumes s'entassent mal dans la grange et pourrissent (jeu/ferme.js : GRANGE)
    b.nour+=q;if(q)tx.push({x:u.x,y:u.y-VH-16,t:'+'+q+(u.cult=='ble'?'🌾':'🥕'),l:1.3});if(foin&&!u.s&&typeof grangeEntre=='function')grangeEntre(u);else{u.port=null;u.st='aller'}}}
  return}
 if(u.st=='aller'){ // 2 bûcherons maximum par arbre : un côté gauche, un côté droit ; le suivant choisit un autre arbre
  let n=u.nd&&u.nd.t==u.job&&u.nd.q>0&&u.nd.s==u.s&&(typeof cabX!='function'||cabX(u)==null||Math.abs(u.nd.x-cabX(u))<500)&& /* rattaché à une cabane : il lâche un arbre trop loin d'elle */(u.sl?!places(u.nd,u)[u.sl<0?0:1]:!places(u.nd,u).every(Boolean))?u.nd:null; // il garde son arbre et sa place tant qu'ils sont libres
  if(!n){u.sl=0;const R=typeof cabX=='function'?cabX(u)??u.x:u.x;n=nd.filter(n=>n.s==u.s&&n.t==u.job&&n.q>0&&!places(n,u).every(Boolean)).sort((a,c)=>Math.abs(a.x-R)-Math.abs(c.x-R))[0];if(!n){u.nd=null;return}u.nd=n}
  if(!u.sl){const[g,d2]=places(n,u);u.sl=g?1:d2?-1:u.x<n.x?-1:1}
  if(va(u,n.x+u.sl*BU.stand,dt)){u.st='recolte';u.tm=2.2/(1+.15*lv(u.s,'bhache'))}}
 else if(u.st=='recolte'){const m=u.nd;if(m.t=='bois'&&m.q<=0){u.hit=0;u.st='aller';u.sl=0;return} // arbre déjà abattu par un collègue : il en cherche un autre (sinon la souche et le tronc se relanceraient)
  u.etat='frappe';u.cad=1.1;u.face=m.t=='or'?d:Math.sign(m.x-u.x)||u.face;
  if(m.t=='bois'){const k=(u.at*u.cad)%1;if(k>.6&&!u.hit){u.hit=1;m.sh=1;m.sd=Math.sign(m.x-u.x)||1;if(!u.s)snd('hit');for(let i=0;i<4;i++)fx.push({x:m.x+(u.sl||0)*8,y:GY-34-Math.random()*26,r:2.3,l:.5,a:1,c:'#dcae6c',vx:(u.sl||-1)*(25+Math.random()*55),vy:-(25+Math.random()*60),g:240})}if(k<.3)u.hit=0} // chaque coup de hache secoue l'arbre
  if((u.tm-=dt*fat(u))<=0){if(m.t=='or'){u.cg=Math.round(22*bon*g);m.ex+=15;u.st='monte'}else{const q=Math.min(m.q,10+4*lv(u.s,'bhache'));m.q-=q;if(m.q<=0){m.reg=70;m.tb=0;m.sd=Math.sign(m.x-u.x)||1;m.k=(m.k|0)+1}u.cg=Math.round(q*bon*g);u.st='retour'}u.port=u.job}}
 else if(va(u,typeof depotX=='function'?depotX(u):dropx(u.s),dt)){const q=typeof rangeR=='function'?rangeR(u.s,u.job,u.cg):u.cg;if(q<=0){u.etat='idle';if(typeof pleinMsg=='function')pleinMsg(u,u.job);return}b[u.job]+=q;u.cg-=q;tx.push({x:u.x,y:u.y-VH-16,t:'+'+q+ICO[u.job],l:1.3});if(u.cg>0){u.etat='idle';return}u.port=null;u.st='aller';u.sl=0}}; // plein : il attend avec sa charge qu'il y ait de la place
const places=(n,me)=>{let g=0,d=0;for(const o of un)if(o!==me&&o.hp>0&&o.job=='bois'&&o.nd===n&&o.sl&&(o.st=='aller'||o.st=='recolte')){if(o.sl<0)g=1;else d=1}return[g,d]}; // [côté gauche pris, côté droit pris]
const FRn=[-1e9,-1e9];
// limites : un soldat reste entre l'arrière de sa base et l'avant de la base ennemie (ou de son rempart tant qu'il tient).
const lim=u=>{const b=S[u.s],e=1-u.s,en=S[e],d=b.dir,a=b.bx+d*(hw(u.s)-40),z=murOK(e)?murx(e)-d*150:en.bx-d*(hw(e)+8);u.x=d>0?Math.max(a,Math.min(z,u.x)):Math.min(a,Math.max(z,u.x))};
const degat=(c,dm)=>{if(CH.inv&&(c.o?c.o.s==0:c.s==0))return;if(c.o){c.o.hp-=dm*(c.o.surMur?BARR.protege:1);return}const en=S[c.s];if(c.k=='mur'){const m=en.mur;if(m.hp>0)m.hp-=dm;else m.s2=Math.max(0,(m.s2||0)-dm);fx.push({x:murx(c.s),y:GY-30,r:14,l:.2,a:.6,c:'#e8d6b0'})}else en.hp-=dm};
// le vent souffle de la brume (les ennemis) vers notre base : une flèche qui vole avec lui va plus vite et frappe plus fort,
// une flèche qui remonte le vent est freinée (vol plus long : la cible a le temps de bouger, elle peut rater). L'hiver, très venteux, devient dangereux.
const VFLE={vite:.45,degat:.35,freine:.35}; // par force de vent (AIR.f de 0 à 1)
const tir=(k,x,y,c,dm,v,g)=>{const X=c.o?c.o.x:c.k=='mur'?murx(c.s):S[c.s].bx-S[c.s].dir*hw(c.s)*.5,Y=c.o?c.o.y-34:GY-46,dx=X-x,dy=Y-y;
 if(k=='fleche'&&typeof AIR!='undefined'&&AIR.f>.1){const w=AIR.f;if(Math.sign(dx)==AIR.dir){v*=1+VFLE.vite*w;dm*=1+VFLE.degat*w}else v*=1-VFLE.freine*w}
 const t=Math.max(.16,Math.hypot(dx,dy)/v);pj.push({k,x,y,vx:dx/t,vy:dy/t-g*t/2,g,t,c,dm})}; // projectile en cloche (flèche, pierre)
const guerre=(u,dt)=>{const D=TY[u.ty],b=S[u.s],e=1-u.s,en=S[e],d=b.dir,ar=u.ordre||u.raid,N=nuit();
 if(!u.s&&!u.surMur&&!u.grimpe&&u.y<(u.y0??GY)-2)u.y=u.y0??GY; // filet de sécurité : un soldat qui n'est ni en haut ni sur l'échelle a toujours les pieds au sol
 if(!u.s&&typeof descMur=='function'&&descMur(u,dt))return; // sur le rempart : il doit redescendre par l'échelle / la tour avant d'aller ailleurs (jeu/barricade.js)
 if(!u.s&&!u.surMur&&soldatVillage(u,dt,N))return; // en haut du rempart, il ne part pas à l'armurerie ou à la caserne en marchant dans le vide // s'équiper à l'armurerie, s'entraîner ou dormir à la caserne : jeu/village.js
 if(u.ty=='sham'){u.hc-=dt;if(u.hc<=0){let n=0;for(const o of un)if(o!==u&&o.s==u.s&&o.hp>0&&o.hp<o.mx&&Math.abs(o.x-u.x)<=130){o.hp=Math.min(o.mx,o.hp+D.dg*(1+.1*b.t)*DGM.sham(u.s));n=1;fx.push({x:o.x,y:o.y-30,r:18,l:.3,a:.5,c:'#5dff9b'})}if(n){u.hc=2;u.hs=.6;if(!u.s)snd('heal')}}
  const q=u.s?W-u.x:u.x,fr=FRn[u.s],px=b.bx+d*(hw(u.s)+14);if(fr>-1e8&&!(N&&fr<(u.s?W-px:px)+140)){if(q<fr-70)va(u,u.x+d*20,dt)}else if(Math.abs(u.x-px)>6)va(u,px,dt);else if(N)u.etat='dort';
  if(u.hs>0){u.hs-=dt;u.etat='soigne'}lim(u);return}
 if(SOLO&&!u.s&&!u.raid){const PM=typeof posteMur=='function'?posteMur(u):null, // archer posté sur le rempart ou dans la tour (jeu/barricade.js)
  fx=PM?PM.x:drapeauX()+((u.i%7)-3)*14*(-d),R0=(sansArme(u)?34:D.rg+(u.ty=='fron'&&lv(u.s,'arme_fron')>=2?60:0))+(PM&&u.surMur?BARR.portee:0),rep=GARN.o=='repli';
  if(PM&&!u.surMur){ // il monte : échelle de la plateforme, ou escalier intérieur de la tour (vue en coupe, jeu/barricade.js)
   if(!u.grimpe){if(va(u,PM.ax,dt)){u.grimpe={t:0,tour:PM.tour,y0:u.y0??GY,yt:PM.y,ax:PM.ax};u.murAx=PM.ax;u.murTour=PM.tour;u.murY=PM.y}}
   else{const G=u.grimpe,k0=Math.min(1,G.t);G.t+=dt/(G.tour?3.2:1.5);const k=Math.min(1,G.t),yt=G.yt??PM.y,ax=G.ax??PM.ax;u.y=G.y0-(G.y0-yt)*k;u.etat='marche';
    if(G.tour){const z=Math.sin(k*Math.PI*6)*22;u.face=Math.sign(z-Math.sin(k0*Math.PI*6)*22)||u.face;u.x=ax+z}else u.x=ax;if(k>=1){u.surMur=1;u.grimpe=null;u.x=ax;u.y=yt}}
   return}
  if(!PM&&(u.surMur||u.grimpe)){u.y=u.y0??GY;u.surMur=0;u.grimpe=null} // ordre changé : il redescend
  let tg=null,bd=1e9;for(const o of un)if(o.s!=u.s&&o.hp>0){const q=Math.abs(o.x-u.x),pf=Math.abs(o.x-GARN.x);if((rep||PM?q<=R0+12:(q<280&&pf<GARN.portee+R0))&&q<bd){bd=q;tg=o}}
  if(tg&&bd<=R0){u.face=Math.sign(tg.x-u.x)||u.face;u.etat='frappe';u.cad=D.cad;const k=(u.at*D.cad)%1;if(k>.6&&!u.hit){u.hit=1;const dm=D.dg*(1+.1*b.t)*fat(u)*forceArme(u)*(DGM[u.ty]?DGM[u.ty](u.s):1)*(CH.force?5:1);if(R0>60){tir((u.skin=='arch'||u._sk=='archer')?'fleche':'pierre',u.x+d*14,u.y-52,{o:tg},dm,(u.skin=='arch'||u._sk=='archer')?640:520,(u.skin=='arch'||u._sk=='archer')?180:260);snd('shoot')}else{degat({o:tg},dm);sfxPos('coup',(u.x+tg.x)/2)}}if(k<.3)u.hit=0}
  else if(tg&&!PM)va(u,tg.x-Math.sign(tg.x-u.x)*Math.max(10,R0*.8),dt);
  else if(va(u,fx,dt)){u.face=d;if(N&&!enDanger())u.etat='dort'}
  if(PM&&u.surMur)u.y=PM.y; // il marche sur la plateforme / le chemin de ronde jusqu'à sa place
  lim(u);return}
 const R_=sansArme(u)?34:D.rg+(u.ty=='fron'&&lv(u.s,'arme_fron')>=2?60:0); // l'arc tire plus loin
 let tg=null,bd=1e9;for(const o of un)if(o.s!=u.s&&o.hp>0&&(o.x-S[o.s].bx)*S[o.s].dir>-10){const q=Math.abs(o.x-u.x);if(q<(ar?320:280)&&q<bd){bd=q;tg=o}}
 const rg=Math.max(R_,36),mo=murOK(e),mx=murx(e)-d*130,der=o=>mo&&(o.x-mx)*d>0, // der : la cible est à l'abri derrière le rempart ennemi
  hit=c=>{u.etat='frappe';u.cad=D.cad;const k=(u.at*D.cad)%1;if(k>.6&&!u.hit){u.hit=1;const dm=D.dg*(1+.1*b.t)*fat(u)*forceArme(u)*(DGM[u.ty]?DGM[u.ty](u.s):1)*(u.boss?2.5:1)*(CH.force&&!u.s?5:1);if(R_>60){tir((u.skin=='arch'||u._sk=='archer')?'fleche':'pierre',u.x+d*14,u.y-52,c,dm,(u.skin=='arch'||u._sk=='archer')?640:520,(u.skin=='arch'||u._sk=='archer')?180:260);snd('shoot')}else{degat(c,dm);sfxPos('coup',(u.x+(c.x??u.x))/2)}}if(k<.3)u.hit=0};
 if(tg&&Math.abs(tg.x-u.x)<=R_){u.face=Math.sign(tg.x-u.x)||u.face;hit({o:tg})}
 else if(mo&&(tg?der(tg):ar)){if(Math.abs(mx-u.x)<=rg+16){u.face=d;hit({k:'mur',s:e})}else va(u,mx-d*(rg+12),dt)}
 else if(tg)va(u,tg.x-Math.sign(tg.x-u.x)*Math.max(10,R_*.8),dt);
 else if(ar&&SOLO&&!u.s)va(u,NUAGE-160-u.i*14,dt); // mode salves : ils tiennent la lisière du nuage
 else if(ar){if(Math.abs(en.bx-u.x)<=hw(e)+rg+8){u.face=d;hit({k:'base',s:e})} /* marge > arrêt de va() (sinon ils s'arrêtaient 3 px trop loin et ne frappaient jamais) */else va(u,en.bx-d*(hw(e)+rg-8),dt)}  // les guerriers ne dépassent JAMAIS la base ennemie
 else{const F=feuProche(u);if(!va(u,F?F.x+autour(u):b.bx+d*(hw(u.s)+30+u.i*18),dt)){}else{if(F)u.face=Math.sign(F.x-u.x)||u.face;if(N)u.etat='dort'}} // sans ennemi : ils se rassemblent au feu de camp le plus proche (sinon devant la base) ; // la nuit, sans ennemi en vue, les soldats dorment à leur poste
 lim(u)};
// ---- IA ennemie : mêmes règles que le joueur. Économie et bâtiments d'abord, puis harcèlement, puis grande vague ----
const IA=dt=>{if((ai-=dt)>0)return;ai=1;const s=S[1],m=un.filter(u=>u.s==1&&u.hp>0),v=m.filter(u=>u.ty=='vill'),g=m.filter(u=>u.ty!='vill'),nb=j=>v.filter(x=>x.job==j).length;
 if(v.length<Math.min(bati(1,'ferme')?15:9,3+Math.floor(T/22))){const j=bati(1,'ferme')&&nb('nour')<3?'nour':nb('or')<=nb('bois')+1?'or':'bois';recrute(1,'vill',j)}
 if(bati(1,'forge')){const L=['pioche','fleches','arme_guer','bhache','houe','arme_fron','lampe','arm_guer','harnais','totem','bvit'];ameliore(1,L[Math.floor(T/7)%L.length])}
 if(T>12)batir(1,'ferme');if(T>50)batir(1,'caserne');if(T>150)batir(1,'hutte');if(T>210)batir(1,'forge');if(T>260)batir(1,'ecurie');
 if(pop(1)>=cap(1)-1)maison(1);
 monte(1);
 if(s.t>=1&&s.mur.lv<1||s.t>=3&&s.mur.lv<2||s.t>=4&&s.mur.lv<3)rempart(1);
 const dif=OPT.dif,t0=250/dif,J=Math.max(0,(T-t0)/CYC); // t0 : avant, l'ennemi ne recrute aucun soldat (facile ≈ 5 min, normal ≈ 4 min, difficile ≈ 3 min) ; J : pression qui monte ensuite
 const eco=COUT_UP[s.t]&&s.bois>=COUT_UP[s.t]&&g.length>=3+s.t; // garde son or pour faire évoluer sa base
 if(T>t0&&v.length>=5&&!eco&&g.length<2+Math.floor(J*2.5*dif)+s.t*2){const r=Math.random(),ty=r<.12&&bati(1,'hutte')?'sham':r<.35?'fron':r<.5&&bati(1,'ecurie')?'dino':'guer';recrute(1,ty)}
 if(!nuit()&&T>t0+40&&(raid-=1)<=0&&g.length){raid=Math.max(28,95-J*18)/dif*(.8+Math.random()*.4);g.filter(x=>!x.ordre&&!x.raid&&x.ty!='sham').slice(0,1+Math.floor(J)).forEach(x=>x.raid=1)}  // harcèlement de jour : d'abord un éclaireur, puis des groupes de plus en plus gros et fréquents
 if(!nuit()&&J>1.2/dif&&g.filter(x=>!x.raid&&x.ty!='sham').length>=5+2*s.t)g.forEach(x=>{if(x.ty!='sham')x.ordre=1})};
// ---- tours de garde (réglages : TOUR dans donnees.js) ----
// Chaque archer a son état dans ARCH[base][k] : tc = temps avant le prochain tir, ch = temps de charge restant (la corde se tend ; le bruit de l'arc a démarré), rel = vibration de la corde après le lâcher, tg = cible visée. Le bruit de l'arc démarre au DÉBUT de la charge et la flèche part TOUR.charge s plus tard, pile sur le claquement de la corde.
let ARCH=[[],[]];
const tours=i=>{const b=S[i],P=TOUR.pos[b.t];if(!P)return[];const I=BASE_IMG[b.t];return P.map(([px,py,pr])=>[b.bx+b.dir*(px-I.w/2)*KB,GY+PIED_BASE-(I.h-py)*KB,pr||TOUR.portee])}; // position écran de chaque archer (l'image de la base est posée sur GY+8, retournée pour le camp de droite)
const cibleTour=(i,x0,pris,pr)=>{let tg=null,bd=pr;for(const o of un)if(o.s!=i&&o.hp>0&&(o.x-S[o.s].bx)*S[o.s].dir>-10&&!pris.includes(o)){const q=Math.abs(o.x-x0);if(q<bd){bd=q;tg=o}}return tg}; // l'ennemi le plus proche de la tour, hors de ceux que l'autre tour a déjà en joue
// ---- fatigue : la barre de sommeil se vide selon ce que fait le personnage et se remplit en dormant (réglages dans FAT, donnees.js) ----
// travail > déplacement > repos pour se fatiguer ; maison > sol pour récupérer. Un villageois épuisé de jour (sous FAT.pause) lâche son travail et va dormir, puis reprend.
function fatigue(u,dt,N){
 if(u.etat=='dort')u.som=Math.min(1,u.som+dt/(u.st=='dedans'?FAT.maison:auFeu(u)?FEU.repos:FAT.sol));
 else{const a=u.etat=='frappe'||u.etat=='soigne'?(u.ty=='vill'?FAT.travail[u.job]||FAT.travail.bois:FAT.soldat):u.etat=='marche'||u.etat=='porte'?FAT.marche:FAT.repos;u.som=Math.max(0,u.som-dt/a);
  if(u.som<=0&&u.ty!='vill'&&!(CH.inv&&!u.s))u.hp-=.8*dt} // à bout, un SOLDAT perd de la vie ; un villageois (PNJ) ne meurt jamais d'épuisement : il ralentit (FAT.lent) et va se reposer (FAT.pause)
 if(u.ty=='vill'){if(!u.rep&&!N&&u.som<FAT.pause)u.rep=1;else if(u.rep&&u.som>=(u.st=='dedans'?FAT.reprise:FAT.repriseSol))u.rep=0}}
function maj(dt){T+=dt;for(const u of un){u.ox=u.x;u.oy=u.y}FRn[0]=FRn[1]=-1e9;for(const o of un)if(o.hp>0&&o.ty!='vill'&&o.ty!='sham'){const q=o.s?W-o.x:o.x;if(q>FRn[o.s])FRn[o.s]=q}
 const N=nuit();let vx=S[0].bx+hw(0)+VUE+80;
 for(const u of un){u.at+=dt;if(u.hp>0&&!u.s&&u.x+VUE>vx)vx=u.x+VUE;if(u.hp<=0){if(u.etat!='mort'){u.etat='mort';u.at=0;if(typeof BIL!='undefined'){if(u.s==1)BIL.tues++;else if(u.ty!='vill')BIL.perdus++;else BIL.vill++}if(!u.s&&(u.ty=='guer'||u.ty=='fron')&&!u.boss)RENF.file.push(u.ty);u.port=null;if(u.boss&&!fin)SV.bossMort=1;if(SOLO&&u.s==1&&!fin){const r=Math.round(TY[u.ty].c*PRIME);S[0].or+=r;tx.push({x:u.x,y:u.y-90,t:'+'+r+'💰',l:1.2})}if(u.ch){u.ch.u=null;u.ch=null}}if(u.at>(u.skin?4:1.4))u.del=1;continue}u.etat='idle';u.ty=='vill'?vill(u,dt):guerre(u,dt);if(u.st=='dedans'&&u.al<=0)u.etat='dort';
  if(u.ty!='vill'&&u.hp<u.mx&&u.etat!='frappe'&&u.etat!='marche'&&auFeu(u)){u.hp=Math.min(u.mx,u.hp+u.mx*FEU.soin*dt);if(Math.random()<dt*1.2)fx.push({x:u.x+(Math.random()-.5)*16,y:u.y-30-Math.random()*30,r:9,l:.4,a:.45,c:'#ffb45d'})} // au repos près d'un feu de camp : la vie remonte
  fatigue(u,dt,N)}
 for(const b of S)for(const F of b.feux){F.a=Math.max(0,Math.min(1,(F.a||0)+(N?dt/4:-dt/6)));feuMaj(F,dt)} // les feux s'allument doucement le soir et s'éteignent le matin
 if(SOLO){VIS=1e9;S[0].exp=NUAGE+260}else{VIS=vx;S[0].exp=Math.max(S[0].exp,vx)}if(CH.feu)S[0].fc=1;
 un=un.filter(u=>!u.del);
 nd.forEach(n=>{if(n.t=='or'){n.pv+=(Math.min(ZONE[lv(n.s,'pioche')],n.ex*.3)-n.pv)*Math.min(1,dt*1.5);const op=un.some(u=>u.nd===n&&u.hp>0&&(u.st=='pin'||u.st=='pout'));n.door=Math.max(0,Math.min(1,(n.door||0)+(op?4:-2.5)*dt));chariot(n,dt)}else{n.sh=Math.max(0,(n.sh||0)-dt*2.4);if(n.q<=0){n.tb=(n.tb||0)+dt;if((n.reg-=dt)<=0)n.q=n.mq}}});
 DT.forEach(t=>{if(t.q<=0)t.tb+=dt});if(DT.some(t=>t.q<=0&&t.tb>1.4))DT=DT.filter(t=>t.q>0||t.tb<=1.4); // les arbres de décor abattus par une construction disparaissent une fois tombés
 S.forEach((b,i)=>{if(SOLO&&i)return;croit(b,dt);b.tc-=dt;chantiers(b).forEach(h=>{if(h.u&&h.u.hp<=0)h.u=null});if(!i&&RENF.file.length&&(RENF.tc-=dt)<=0){RENF.tc=2;if(!menace(0)&&!fin){const ty=RENF.file[0],b0=S[0];if(b0.or-TY[ty].c<RENF.reserveOr){if(!RENF.att){RENF.att=1;tx.push({x:b0.bx,y:GY-230,t:'Renfort en attente : pas assez d’or ('+RENF.file.length+')',l:2.2})}}else if(recrute(0,ty)){RENF.file.shift();RENF.att=0;tx.push({x:b0.bx,y:GY-230,t:'⚔ Renfort : 1 '+TY[ty].n+' remplace un mort',l:2})}else if(!RENF.att){RENF.att=1;tx.push({x:b0.bx,y:GY-230,t:'Renfort en attente : pas de place ou de nourriture',l:2.2})}}}if(RC[i]&&RC[i].u&&(RC[i].u.hp<=0||RC[i].u.ch!==RC[i]))RC[i].u=null;
  const m=b.mur,pres=un.some(u=>u.s==i&&u.hp>0&&u.ty!='vill'&&!u.surMur&&Math.abs(u.x-murx(i))<120);m.ouv+=((pres?1:0)-m.ouv)*Math.min(1,dt*5); // la porte s'ouvre quand tes troupes arrivent
  if(m.lv&&m.hp<=0&&!m.breche){m.hp=0;m.breche=1;fx.push({x:murx0(i),y:GY-30,r:70,l:.5,a:.7,c:'#c9b38a'});tx.push({x:murx0(i),y:GY-100,t:m.lv>=3&&m.s2>0?'💥 Brèche ! La barricade de second plan tient':'💥 Brèche dans la palissade',l:2.2});if(!i)snd('boom')} // brèche : le niveau reste, il faut réparer
  if(m.breche&&m.lv>=3&&m.s2<=0&&!m.s2m){m.s2m=1;tx.push({x:murx0(i)-b.dir*BARR.recul,y:GY-90,t:'💥 Second plan tombé',l:1.8})}
  if(m.breche&&m.hp>=m.mx*BARR.breche){m.breche=0;m.s2m=0;m.s2=m.s2mx||0;if(!i)tx.push({x:murx0(i),y:GY-100,t:'🧱 Brèche refermée',l:1.8})}
  if(typeof majObs=='function')majObs(i,dt);
  {const P=tours(i),A=ARCH[i];if(!P.length)A.length=0;
   P.forEach(([x0,y0,pr],k)=>{if(!archerOK(i,k))return;const w=A[k]||(A[k]={tc:k*TOUR.cad[0]*.5,ch:0,rel:0,tg:null});w.tc-=dt;if(w.rel>0)w.rel-=dt; // la 2e tour est décalée d'un demi-tir : elles ne tirent pas ensemble
    if(w.ch>0){w.ch-=dt;if(w.ch<=0){ // la corde claque : la flèche part maintenant
     let tg=w.tg;if(!tg||tg.hp<=0)tg=cibleTour(i,x0,[],pr); // cible morte pendant la charge : on en reprend une
     w.tg=null;w.rel=.25;if(tg)tir('fleche',x0,y0,{o:tg},TOUR.deg[b.t]*[1,1.5,2.1][lv(i,'fleches')],430,520)}}
    else if(w.tc<=0){const pris=A.filter((q,j)=>j!=k&&q.ch>0&&q.tg).map(q=>q.tg),tg=cibleTour(i,x0,pris,pr)||cibleTour(i,x0,[],pr);
     if(tg){w.tg=tg;w.ch=TOUR.charge;w.tc=TOUR.cad[lv(i,'fleches')]||TOUR.cad[0];if(!i)sfxTir()}}})}});
 pj=pj.filter(q=>{q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if((q.t-=dt)>0)return 1;const o=q.c.o;if(!o||(o.hp>0&&Math.abs(o.x-q.x)<46)){degat(q.c,q.dm);fx.push({x:q.x,y:q.y,r:9,l:.15,a:.7,c:'#fff3c4'})}else if(q.k=='fleche')pl.push({x:q.x,r:Math.atan2(q.vy,q.vx),l:4});return 0}); // touche si la cible est encore là, sinon la flèche se plante au sol
 pl=pl.filter(q=>(q.l-=dt)>0);
 mt=mt.filter(m=>{m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.y<GY)return 1;for(const o of un)if(o.s==1&&o.hp>0&&Math.abs(o.x-m.x)<70&&o.y<=GY+12)o.hp-=SORT.dg*(1+SORT.parAge*S[0].t)*(o.boss?SORT.boss:1);fx.push({x:m.x,y:GY,r:62,l:.35,c:'#ff7a1a'},{x:m.x,y:GY-8,r:30,l:.25,c:'#ffe08a'});snd('boom');return 0});
 meteoMaj(dt);fx=fx.filter(a=>{if(a.vx!=null){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=(a.g||0)*dt}return(a.l-=dt)>0});tx.forEach(a=>{a.l-=dt;a.y-=22*dt});tx=tx.filter(a=>a.l>0);SOLO?salves(dt):IA(dt);cineMaj(dt);if(SOLO){const E=un.filter(u=>u.s==1&&u.hp>0);mixer(E.length>0||SV.file.length>0,E.some(u=>u.boss));hurlement(dt,E)}
 S.forEach((b,i)=>{if(b.hp<=0&&!fin){fin=1;endGame(i)}})}
M.onUpdate=dt=>{if(mode=='play'&&!fin&&!window.TUTO)maj(dt)}; // TUTO : didacticiel ouvert, le temps est arrêté
// ---- vieille sauvegarde (base à l'ancienne place) : la base passe dans la clairière, les forêts reprennent leurs places,
// et un bâtiment qui se retrouve sous la nouvelle base est déplacé au plus près, là où il y a de la place ----
function carteV2(){(SOLO?[0]:[0,1]).forEach(s=>{const b=S[s];b.bx=f(s,P.base);
 const X=[...P.arbres,...P.arbres2,...(P.arbres0||[])];let k=0;for(const n of nd)if(n.t=='bois'&&n.s==s&&k<X.length)n.x=f(s,X[k++]);
 for(;k<X.length;k++)nd.push({t:'bois',x:f(s,X[k]),s,q:120,mq:120,reg:0,v:[0,2,4,1,3,5][k%6]}); // forêt de gauche ajoutée aux anciennes parties
 const dans=(x,w)=>Math.abs(x-b.bx)<BMAX()+w/2;
 const bouge=(h,cle,ote,remet)=>{if(!dans(h.x,BIMG_W(cle)))return;ote();let nx=null;for(let d=0;d<4000&&nx==null;d+=20)for(const x of[h.x-d,h.x+d])if(nx==null&&placeOK(s,x,cle))nx=x;remet();if(nx!=null){h.x=nx;if(cle=='ferme'&&h.cx!=null)h.cx=champX(s,nx)??h.cx}};
 for(const k2 in b.bat){const h=b.bat[k2];bouge(h,k2,()=>delete b.bat[k2],()=>b.bat[k2]=h)}
 b.mais.forEach((h,i)=>bouge(h,'maison'+(h.v||1),()=>b.mais.splice(i,1,{x:-1e6,v:h.v}),()=>b.mais.splice(i,1,h)))})}
