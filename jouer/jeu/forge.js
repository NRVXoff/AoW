// ===== FORGE (page d'améliorations) et POSE DES MAISONS (le joueur choisit l'emplacement) =====
// ---------- forge ----------
let fSel='bucheron',fSig='';
const ouvreForge=()=>{if(!bati(0,'forge')||fin)return;PL.on=0;$('choix').hidden=true;$('forge').hidden=false;fSig='';rendForge()};
const fermeForge=()=>{$('forge').hidden=true};
// panneau de l'armurerie (façon Stronghold 2) : stock de chaque arme / maximum, et ce que le forgeron fabrique en ce moment
const ARMU_NOM={epee:'Épée',hache:'Hache',lance:'Lance',arc:'Arc',maillet:'Masse',fronde:'Fronde',casque:'Casque',bouclier:'Bouclier'};
const ouvreArmu=()=>{if(!bati(0,'armurerie')||fin)return;PL.on=0;$('choix').hidden=true;$('forge').hidden=true;$('armu').hidden=false;rendArmu(1)},fermeArmu=()=>{$('armu').hidden=true};
function rendArmu(force){if($('armu').hidden)return;const st=V(S[0]).stock,fu=un.find(u=>!u.s&&u.job=='forge'&&u.hp>0),sig=JSON.stringify([st,fu&&fu.fab]);if(!force&&sig==rendArmu.sig)return;rendArmu.sig=sig;
 $('astock').innerHTML=Object.keys(ARMES).map(k=>{const n=st[k]||0;return`<div class="ast"><img src="assets/armes/${k}.webp" alt="${ARMU_NOM[k]}" onerror="this.style.visibility='hidden'"><b>${n} / ${ARMU.max}</b><small>${ARMU_NOM[k]}${fu&&fu.fab==k?' · en forge ⚒️':''}</small><div class="bar"><i style="width:${Math.min(100,n/ARMU.max*100)}%"></i></div></div>`}).join('')}
const fChoix=k=>{fSel=k;fSig='';rendForge()};
const fAmeliore=k=>{if(ameliore(0,k)){snd('evolve');tx.push({x:S[0].bat.forge.x,y:GY-200,t:'⚒️ '+UPK[k].n,l:1.8});fSig='';rendForge();hud()}};
const nomNiv=(u,l)=>u.niv?u.niv[Math.min(l,u.niv.length-1)]:'Niveau '+l;
function rendForge(){if($('forge').hidden)return;const s=S[0],sig=JSON.stringify([fSel,s.up,['or','bois','fer','argent'].map(r=>Math.floor(s[r]))]);if(sig==fSig)return;fSig=sig;
 $('fres').innerHTML=['or','bois','fer','argent'].map(r=>`<span>${r=='fer'||r=='argent'?`<img class="mi" src="assets/chariot/ic_${r=='fer'?'fer':'ag'}.webp" alt="${r}">`:MIN_ICO[r]} ${Math.floor(s[r])}</span>`).join('');
 $('fl').innerHTML=Object.keys(UPG).map(k=>{const c=UPG[k],n=c.l.reduce((a,u)=>a+lv(0,u.k),0),m=c.l.reduce((a,u)=>a+u.max,0);return`<button class="${k==fSel?'on':''}" onclick="fChoix('${k}')">${c.img?`<img src="${c.img}" alt="">`:`<span class="ic">${c.ico}</span>`}${c.n}<small>${n}/${m}</small></button>`}).join('');
 $('fd').innerHTML=UPG[fSel].l.map(u=>{const l=lv(0,u.k),c=coutUp(0,u.k),ok=assez(0,c);
  return`<div class="up"><b>${u.n} · ${nomNiv(u,l)}</b><span class="pip">${'●'.repeat(l)}${'○'.repeat(u.max-l)}</span><span>${u.d}${c&&u.niv?` Suivant : <b>${nomNiv(u,l+1)}</b>.`:''}</span>${c?`<button ${ok?'':'disabled'} onclick="fAmeliore('${u.k}')">Améliorer<br><small>${coutT(c)}</small></button>`:'<button disabled>Niveau max</button>'}</div>`}).join('')}
setInterval(rendForge,300);setInterval(rendArmu,400);
// ---------- pose des bâtiments : bouton -> (pour les maisons : choix du modèle) -> clic sur l'emplacement voulu ----------
const PL={on:0,k:'maison',v:1};
const choixMaison=()=>{if(!ok()||S[0].mais.length>=MAISONS_MAX||S[0].bois<COUT_MAISON)return;fermeForge();$('choix').hidden=false};
const commencePose=(k,v,nom)=>{PL.on=1;PL.k=k;PL.v=v;fermeForge();$('choix').hidden=true;$('aide').hidden=false;$('aide').textContent='Clique où tu veux poser : '+nom+' (Échap pour annuler)';
 const kk=PL.k=='maison'?'maison'+v:k;let vu=0;for(let x=M.cam+60;x<M.cam+M.vw-60;x+=20)if(placeOK(0,x,kk)){vu=1;break}
 if(!vu)for(let x=70;x<murx0(0);x+=20)if(placeOK(0,x,kk)){M.vers(x+250);break}}; // si rien de libre à l'écran, la caméra montre un emplacement libre
const poseMaison=v=>commencePose('maison',v,'la maison');
const poseBat=k=>commencePose(k,1,BAT[k].n);
const annulePose=()=>{PL.on=0;$('choix').hidden=true;$('aide').hidden=true};
const clePose=()=>PL.k=='maison'?'maison'+PL.v:PL.k;
M.onClic=(wx,wy)=>{if(mode!='play')return;
 if(PL.on){const b=S[0],B=BAT[PL.k]||FEU,bon=PL.k=='feu'?poseFeu(wx):PL.k=='maison'?maison(0,wx,PL.v):batir(0,PL.k,wx);
  if(bon){snd('buy');annulePose()}else{snd('ui');$('aide').textContent=(PL.k=='maison'?b.bois<MAISON[PL.v].bois||b.or<MAISON[PL.v].or:b.bois<B.bois||b.or<(B.or||0))?'Pas assez de ressources':PL.k=='feu'?'Impossible ici : trop près de la base, de la mine, d’un bâtiment ou d’un autre feu':'Impossible ici : trop près de la mine, d’une forêt ou d’un bâtiment'}return}
 const F=S[0].bat.forge;if(F&&F.done){const w=BIMG_W('forge'),h=BIMG.forge[1];if(Math.abs(wx-F.x)<w/2&&wy>GY-h&&wy<GY+10)ouvreForgeInt()}
 const A=S[0].bat.armurerie;if(A&&A.done){const w=BIMG_W('armurerie'),h=BIMG.armurerie[1];if(Math.abs(wx-A.x)<w/2&&wy>GY-h&&wy<GY+10)ouvreArmuInt()}
 const C=S[0].bat.caserne;if(C&&C.done){const w=BIMG_W('caserne'),h=BIMG.caserne[1];if(Math.abs(wx-C.x)<w/2&&wy>GY-h&&wy<GY+10)ouvreCasInt()}}; // clic sur la forge, ou sur l'armurerie (stock)
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{od(X,cam,vw);if(!PL.on||!M.souris)return;const x=M.souris[0],k=clePose(),B=BAT[PL.k]||FEU,ress=PL.k=='maison'?S[0].bois>=MAISON[PL.v].bois&&S[0].or>=MAISON[PL.v].or:S[0].bois>=B.bois&&S[0].or>=(B.or||0),okp=placeOK(0,x,k)&&ress,w=PL.k=='feu'?56:BIMG_W(k); // fantôme du bâtiment sous la souris
 const col=okp?'#4fd18b88':'#ff4d4d88';X.save();X.globalAlpha=.6;PL.k=='feu'?feuCamp(X,{x,a:1}):batiment(X,k,x,0,1);X.globalAlpha=1;X.fillStyle=col;X.beginPath();X.ellipse(x,GY+6,w*.45,8,0,0,7);X.fill();
  if(PL.k=='ferme'){if(champX(0,x)!=null)for(const c of cxs(0,{x})){X.beginPath();X.ellipse(c,GY+6,CHW/2,8,0,0,7);X.fill();X.strokeStyle=col;X.lineWidth=2;X.setLineDash([8,6]);X.beginPath();X.moveTo(x,GY+16);X.lineTo(c,GY+16);X.stroke();X.setLineDash([]);X.fillStyle='#ffffffcc';X.font='bold 12px Fredoka,sans-serif';X.textAlign='center';X.fillText('champ',c,GY+30)}}
  X.restore()}}
