// ===== CONSEILLER (v1.12) : petites indications sur le côté gauche, façon Age of Empires =====
// Non invasif : 3 conseils au maximum, sous le bandeau des salves, mis à jour chaque seconde. Clic = ouvre le bon menu.
// Chaque règle : [priorité, test, icône, texte, action au clic]. La priorité la plus basse passe en premier.
const CONSEIL={max:3,orBeaucoup:600,boisPeu:15,pvBas:.5,stockPres:.8};
// Appel anticipé d'une salve : bonus d'or = secondes gagnées × BONUS_APPEL
const BONUS_APPEL=.4;
const bonusAppel=()=>SOLO&&SV.n<SV.liste.length&&!SV.file.length&&!SV.enc?Math.round(Math.max(0,SV.t)*BONUS_APPEL):0;
const appelSalve=()=>{const b=bonusAppel(),n=SV.n;lanceSalve();if(SV.n>n&&b>0){S[0].or+=b;tx.push({x:cx0(),y:GY-150,t:'⚡ Salve appelée en avance : +'+b+' 💰',l:2.4})}};
const conseils=()=>{
 const b=S[0],sol=un.filter(u=>u.s==0&&u.hp>0&&u.ty!='vill'),vil=j=>un.filter(u=>u.s==0&&u.hp>0&&u.ty=='vill'&&u.job==j).length,
  ouvre=t=>()=>{onglet=t;hud()},forge=()=>ouvreForge(),R=[],
  pret=typeof etatPrets=='function'?etatPrets():{n:0,pr:0,sans:0},calme=!SV.file.length&&!SV.enc&&SOLO;
 const add=(p,ok,ic,t,a)=>{if(ok)R.push({p,ic,t,a})};
 add(1,calme&&SV.n<SV.liste.length&&SV.t<=60&&!sol.length,'⚔️',bati(0,'caserne')?'Aucun soldat ! Recrute dans Armée':'Aucun soldat ! Construis la Tour de garde',bati(0,'caserne')?ouvre(1):ouvre(2));
 add(2,b.hp<b.mx*CONSEIL.pvBas,'🏰','Base abîmée : un bûcheron libre la répare entre les salves',ouvre(0));
 add(3,pret.sans>0,'🗡️',pret.sans+' soldat'+(pret.sans>1?'s':'')+' sans arme : '+(pret.cause||'forge des armes'),pret.act||forge);
 add(4,!vil('bois'),'🪓','Aucun bûcheron : le bois ne rentre plus',ouvre(0));
 add(5,!vil('or'),'⛏','Aucun mineur : l’or ne rentre plus',ouvre(0));
 add(6,pop(0)>=cap(0),'🏠','Population au maximum : construis une maison',()=>{if(typeof choixMaison=='function')choixMaison();else ouvre(2)()});
 add(7,!bati(0,'caserne')&&!b.bat.caserne,'⚔️','Construis la Tour de garde pour recruter des soldats',ouvre(2));
 add(8,!bati(0,'forge')&&!b.bat.forge,'⚒️','Construis une forge : armes, outils et améliorations',ouvre(2));
 add(9,bati(0,'forge')&&!vil('forge'),'🔨','Engage un forgeron pour fabriquer les armes',ouvre(0));
 add(10,bati(0,'forge')&&b.fer<1&&!lv(0,'pioche'),'🔩','Pas de fer : améliore la pioche des mineurs (Forge › Mineur)',forge);
 add(11,bati(0,'forge')&&lv(0,'pioche')==1&&b.argent<1&&b.fer>=40,'🥈','Pas d’argent : pioche d’acier pour creuser plus profond (Forge › Mineur)',forge);
 add(12,!bati(0,'ferme')&&!b.bat.ferme,'🌾','Construis une ferme : la nourriture sert à recruter',ouvre(2));
 add(11,bati(0,'ferme')&&!bati(0,'grenier')&&!b.bat.grenier&&(b.gStock||0)>4,'🥕','Tes légumes pourrissent dans la grange : construis un grenier',ouvre(2));
 add(9,typeof CO!='undefined'&&CO.some(c=>c.e=='pose'&&!c.toit),'🐦','Des corbeaux mangent tes récoltes : plante un épouvantail',ouvre(2));
 add(13,typeof capNour=='function'&&b.nour>=capNour(0),'🌾',bati(0,'grenier')?'Grenier plein : dépense la nourriture (Armée, Entraînement)':'Nourriture au maximum : construis un grenier',bati(0,'grenier')?ouvre(1):ouvre(2));
 // stockage : la base seule ne garde pas grand-chose ; on prévient AVANT que ce soit plein (CONSEIL.stockPres : part de la limite)
 if(typeof capRes=='function'&&typeof entrepots=='function'){const ent=entrepots(0).some(h=>h.done),pres=['bois','or','fer','argent'].filter(r=>(b[r]||0)>=capRes(0,r)*CONSEIL.stockPres),nm={bois:'bois',or:'or',fer:'fer',argent:'argent'};
  add(3.5,!ent&&pres.length,'📦',(pres.some(r=>(b[r]||0)>=capRes(0,r)-1)?'Base pleine':'Base presque pleine')+' ('+pres.map(r=>nm[r]).join(', ')+') : construis un entrepôt pour stocker plus',ouvre(2));
  add(3.6,ent&&pres.some(r=>(b[r]||0)>=capRes(0,r)-1),'📦','Entrepôt plein ('+pres.filter(r=>(b[r]||0)>=capRes(0,r)-1).map(r=>nm[r]).join(', ')+') : agrandis-le ou dépense',ouvre(2))}
 add(14,b.bois<CONSEIL.boisPeu&&vil('bois')<2,'🪵','Bois presque vide : engage un bûcheron de plus',ouvre(0));
 add(15,COUT_UP[b.t]!=null&&b.bois>=COUT_UP[b.t]&&b.or>=COUT_UP_OR[b.t],'🏰','Tu peux agrandir ta base (U)',ouvre(2));
 add(16,bati(0,'forge')&&b.or>=CONSEIL.orBeaucoup&&Object.keys(UPK).some(k=>{const c=coutUp(0,k);return c&&assez(0,c)}),'💰','Beaucoup d’or : améliore à la Forge',forge);
 const m=b.mur,R1=MUR[1],Rn=MUR[(m.lv||0)+1],nobs=(b.obs||[]).length;
 add(2.5,m.lv&&m.breche&&calme,'💥','Brèche dans le rempart : tes bûcherons la réparent (garde du bois)',ouvre(0));
 add(7.5,!m.lv&&!m.ch&&SV.n>=1&&b.bois>=R1.bois,'🧱','Pose une palissade devant ta base (touche R)',()=>typeof lancePoseB=='function'&&lancePoseB('mur'));
 add(15.5,m.lv&&!m.ch&&Rn&&b.bois>=Rn.bois&&b.or>=Rn.or,'🧱','Tu peux renforcer ton rempart : '+(Rn?Rn.n:''),ouvre(2));
 add(16.5,m.lv&&!nobs&&b.bois>=BARR.obst.pieux.bois,'🔺','Pose des pieux ou un fossé devant ton rempart (X / C)',()=>typeof lancePoseB=='function'&&lancePoseB('pieux'));
 add(17,calme&&SV.n<SV.liste.length&&SV.t>60&&pret.n>=3&&pret.pr>=pret.n,'⚡','Armée prête : appelle la salve maintenant (+'+bonusAppel()+' 💰)',appelSalve);
 R.sort((a,c)=>a.p-c.p);return R.slice(0,CONSEIL.max)};
{const box=document.createElement('div');box.id='conseils';const v=$('veille');if(v)v.appendChild(box);let sig='',t=0,L=[];
 box.onclick=e=>{const el=e.target.closest('button');if(!el)return;const c=L[+el.dataset.i];if(c&&c.a){snd('ui');c.a()}};
 const oh=hud;hud=function(){oh();if(mode!='play'||fin)return;const n=performance.now();if(n-t<1000)return;t=n;
  L=SOLO?conseils():[];const s=L.map(c=>c.ic+c.t).join('|');if(s===sig)return;sig=s;
  box.innerHTML=L.map((c,i)=>`<button data-i="${i}" title="Clic : ouvrir">${c.ic} ${c.t}</button>`).join('')}}
