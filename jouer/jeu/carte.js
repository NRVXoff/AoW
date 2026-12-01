// ===== ÉCRAN DE LA CARTE : dessin, chemins, marqueurs et animations (la logique est dans jeu/zones.js) =====
const CW=2463,CH_=879,cx=v=>v/CW*100+'%',cy=v=>v/CH_*100+'%';
let zSel=0,aValider=-1;
// chemin d'un îlot au suivant : courbe en S (ou courbe lisse par les points "via" si une zone en a)
const trace=i=>{const a=ZONES[i-1],b=ZONES[i];if(!b.via){const m=(a.x+b.x)/2;return`M${a.x} ${a.y} C${m} ${a.y} ${m} ${b.y} ${b.x} ${b.y}`}
 const P=[[a.x,a.y],...b.via,[b.x,b.y]];let d=`M${P[0][0]} ${P[0][1]}`;
 for(let k=0;k<P.length-1;k++){const p0=P[k-1]||P[k],p1=P[k],p2=P[k+1],p3=P[k+2]||p2;d+=` C${p1[0]+(p2[0]-p0[0])/6} ${p1[1]+(p2[1]-p0[1])/6} ${p2[0]-(p3[0]-p1[0])/6} ${p2[1]-(p3[1]-p1[1])/6} ${p2[0]} ${p2[1]}`}return d};
// couleur de la brume : dorée à gauche (soleil), violette à droite (Osric)
const brumeC=x=>{const t=x/CW,m=(u,v)=>Math.round(u+(v-u)*t);return`rgb(${m(232,150)},${m(220,128)},${m(196,196)})`};
let revele=-1; // îlot qui sort de la brume (animation après une victoire)
const etat=i=>aValider>=0&&i===aValider+1?'verrou':zoneFaite(i)?'fait':zoneDispo(i)?'dispo':'verrou'; // pendant la validation, la zone suivante reste dans la brume jusqu'à l'animation
function rendCarte(){const svg=ZONES.slice(1).map((z,k)=>{const i=k+1,e=etat(i);
  return`<path class="ch ch-${e}" id="ch${i}" d="${trace(i)}"/>`}).join('');
 $('cpath').innerHTML=`<svg viewBox="0 0 ${CW} ${CH_}" preserveAspectRatio="none">${svg}</svg>`;
 $('cmark').innerHTML=ZONES.map((z,i)=>{const e=etat(i),fait=e=='fait'&&i!==aValider,rv=i===revele,brume=e=='verrou'||rv,bas=z.y>CH_/2;
  const zi=`<span class="zi">${fait?'<img src="assets/carte/embleme.webp" alt="Zone conquise">':e=='dispo'?'<img src="assets/carte/losange.webp" alt="Prochaine zone">':'<img src="assets/carte/crane.webp" alt="Zone verrouillée">'}</span>`;
  return`<button class="zm zm-${e} ${bas?'bas':'haut'}${i==zSel?' sel':''}" id="zm${i}" style="left:${cx(z.x)};top:${cy(z.y)};width:${z.w/CW*100}%" onclick="choisitZone(${i})" title="${z.n}">
   <img class="ile${rv?' eveil':''}" src="assets/carte/iles/${i+1}.webp" alt="">${brume?`<i class="brume${rv?' part':''}" style="--b:${brumeC(z.x)}"></i>`:''}
   ${bas?'':zi}<span class="zl">${bas?zi:''}<span class="zn">${i+1}. ${z.n}</span></span></button>`}).join('');
 const n=ZONES.filter((z,i)=>zoneFaite(i)).length;$('cprog').textContent=`${n} / ${ZONES.length} zones conquises`;fiche()}
function fiche(){const z=ZONES[zSel],e=etat(zSel),V=vaguesZone(zSel),ty={nature:'Zone naturelle',camp:'Camp ennemi',chateau:'Zone finale'}[z.t];
 $('cfiche').innerHTML=`<div><b class="gold">${zSel+1}. ${z.n}</b><small>${ty} · ${V.liste.length} salves · boss : ${TY[z.boss].n} géant</small><p>${z.d}</p></div>`+
  (e=='verrou'?`<button disabled>🔒 Conquiers d’abord « ${ZONES[zSel-1].n} »</button>`:`<button onclick="entreZone(${zSel})">${e=='fait'?'↻ Rejouer la zone':'⚔ Lancer l’assaut'}</button>`)}
const choisitZone=i=>{zSel=i;rendCarte();snd('ui')};
function ouvreCarte(valide=-1){fermeForge();annulePose();$('fin').style.display='none';ov.hidden=true;$('ci').hidden=true;setMode('carte');setTrack('menu');
 aValider=valide;const p=prog();zSel=valide>=0?valide:Math.min(ZONES.length-1,ZONES.findIndex((z,i)=>!zoneFaite(i))<0?ZONES.length-1:ZONES.findIndex((z,i)=>!zoneFaite(i)));
 $('carte').hidden=false;rendCarte();if(valide>=0)setTimeout(()=>animeValidation(valide),450)}
function entreZone(i){if(!zoneDispo(i))return;ZC=i;$('carte').hidden=true;reset();setMode('play');saveBattle();play();tx.push({x:M.cam+M.vw/2,y:GY-200,t:'⚔ '+ZONES[i].n,l:3})}
// ---- animation de validation : médaillon qui tombe, impact, croix rouge tracée en deux coups, éclats, puis la zone suivante s'ouvre ----
function animeValidation(i){const b=$('zm'+i),zi=b.querySelector('.zi');zi.innerHTML='<img class="v-base" src="assets/carte/medaillon.webp" alt=""><img class="v-x1" src="assets/carte/embleme.webp" alt=""><img class="v-x2" src="assets/carte/embleme.webp" alt="">';
 const base=zi.querySelector('.v-base'),x1=zi.querySelector('.v-x1'),x2=zi.querySelector('.v-x2');
 const band=(a,b,c,d,t)=>{const lx=a+(c-a)*t,ly=b+(d-b)*t,w=13,nx=-(d-b),ny=c-a,l=Math.hypot(nx,ny),ox=nx/l*w,oy=ny/l*w;return`polygon(${a+ox}% ${b+oy}%,${lx+ox}% ${ly+oy}%,${lx-ox}% ${ly-oy}%,${a-ox}% ${b-oy}%)`};
 const trait=(el,a,b,c,d,del)=>el.animate([{clipPath:band(a,b,c,d,.001)},{clipPath:band(a,b,c,d,1)}],{duration:320,delay:del,easing:'cubic-bezier(.6,0,.3,1)',fill:'both'});
 b.classList.add('vanim');base.animate([{transform:'translateY(-120%) scale(1.8)',opacity:0},{transform:'translateY(0) scale(.92)',opacity:1,offset:.7},{transform:'scale(1.06)',offset:.85},{transform:'scale(1)'}],{duration:620,easing:'cubic-bezier(.3,1.4,.6,1)',fill:'both'});
 setTimeout(()=>{$('cbox').animate([{transform:'translate(0,0)'},{transform:'translate(-6px,4px)'},{transform:'translate(5px,-3px)'},{transform:'translate(-3px,2px)'},{transform:'translate(0,0)'}],{duration:280});snd('hit');poussiere(b)},520); // impact
 trait(x1,16,12,86,88,800);trait(x2,86,12,16,88,1180);setTimeout(()=>snd('hit'),820);setTimeout(()=>snd('hit'),1200); // la croix se trace
 setTimeout(()=>{snd('win');eclats(b);b.animate([{filter:'brightness(1)'},{filter:'brightness(1.8) drop-shadow(0 0 14px #ffcf5a)'},{filter:'brightness(1)'}],{duration:700})},1550);
 setTimeout(()=>{aValider=-1;const n=i+1;if(n<ZONES.length){zSel=n;revele=n;rendCarte();const c=$('ch'+n);if(c){const L=c.getTotalLength();c.style.strokeDasharray=L;c.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:1100,easing:'ease-in-out'}).onfinish=()=>{c.style.strokeDasharray=''}}
  setTimeout(()=>snd('evolve'),700);setTimeout(()=>{revele=-1},2400)}
  else{rendCarte();$('cfiche').insertAdjacentHTML('afterbegin','<b class="gold" style="font-size:2rem">Le royaume est à toi !</b>')}},2450)}
const poussiere=b=>{for(let k=0;k<10;k++){const s=document.createElement('i');s.className='pf';b.appendChild(s);const a=k/10*6.28;s.animate([{transform:'translate(-50%,-50%)',opacity:.9},{transform:`translate(calc(-50% + ${Math.cos(a)*60}px),calc(-50% + ${Math.sin(a)*24+10}px)) scale(2)`,opacity:0}],{duration:600,easing:'ease-out'}).onfinish=()=>s.remove()}};
const eclats=b=>{for(let k=0;k<16;k++){const s=document.createElement('i');s.className='pe';b.appendChild(s);const a=Math.random()*6.28,r=50+Math.random()*60;s.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r-30}px)) scale(.3)`,opacity:0}],{duration:900+Math.random()*400,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>s.remove()}};
