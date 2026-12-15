// ===== BILAN DE FIN DE NIVEAU (v1.12) =====
// Sous « Victoire » / « Défaite » : temps de la partie, ennemis tués, soldats perdus, état de la base et du rempart, et une note de 1 à 3 étoiles.
// La meilleure note de chaque zone est gardée dans le profil (slot.etoiles[zone]).
const BIL={tues:0,perdus:0,vill:0};
const bilanReset=()=>{BIL.tues=0;BIL.perdus=0;BIL.vill=0};
// règles des étoiles (victoire seulement) : 1 = gagné ; 2 = base à 40 % ou plus ; 3 = base à 70 % ou plus ET 3 soldats perdus au maximum
const ETOILES={base2:.4,base3:.7,perdus3:3};
function noteBilan(i){if(!i)return 0;const b=S[0],pv=b.hp/b.mx;if(pv>=ETOILES.base3&&BIL.perdus<=ETOILES.perdus3)return 3;if(pv>=ETOILES.base2)return 2;return 1}
function afficheBilan(i){const ft=$('ft');if(!ft)return;let el=$('bilan');if(!el){el=document.createElement('div');el.id='bilan';ft.after(el)}
 const b=S[0],m=b.mur,n=noteBilan(i),mn=Math.floor(T/60),sc=Math.floor(T%60),pc=v=>Math.max(0,Math.round(v*100))+' %';
 const lig=[['⏱','Durée',mn+' min '+String(sc).padStart(2,'0')],['💀','Ennemis tués',BIL.tues],['⚔️','Soldats perdus',BIL.perdus],['🏰','Base',pc(b.hp/b.mx)]];
 if(m&&m.lv)lig.push(['🧱',MUR[m.lv].n,m.hp>0?pc(m.hp/m.mx):'brèche']);if(BIL.vill)lig.push(['👷','Villageois perdus',BIL.vill]);
 let rec='';if(SOLO&&i&&cur>=0){const a=SL(),p=a[cur];if(p){p.etoiles=p.etoiles||{};const av=p.etoiles[ZC]||0;if(n>av){p.etoiles[ZC]=n;jset('aow2_slots',a);if(av)rec='<p class="bil-rec">Nouveau record !</p>'}}}
 el.innerHTML=(i?`<div class="bil-et">${[1,2,3].map(k=>`<span class="${k<=n?'on':''}" style="animation-delay:${.35+k*.35}s">★</span>`).join('')}</div>`:'')+rec+
  `<table>${lig.map(([e,t,v])=>`<tr><td>${e}</td><td>${t}</td><td><b>${v}</b></td></tr>`).join('')}</table>`+
  (i&&n<3?`<p class="bil-aide">${n<2?'2 étoiles : finis avec la base à 40 % ou plus.':'3 étoiles : base à 70 % ou plus, et 3 soldats perdus au maximum.'}</p>`:'')}
