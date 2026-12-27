// LA FRISE : le nom de la page, taillé dans la paroi. Deux torches au mur, et la main du visiteur en porte une troisième.
document.querySelectorAll('.frise').forEach(async F=>{const T=F.querySelector('h1'),cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');F.prepend(cv);const r=RocheHG.paroi(cv);if(!r){cv.remove();return}
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches,I=u=>r.sprite('img/'+u);let roc,rel,tor,fla,g=null,W=0,H=0,d=1,sy=0,sou={x:0,y:0,k:0,a:0},vis=1;
try{[roc,rel,tor,fla]=await Promise.all([r.image('img/grotte/frise.webp'),r.image('img/grotte/friser.webp'),I('monde/torche.webp'),I('monde/flammes.webp'),document.fonts.load('900 90px Grenze')])}catch(e){cv.remove();return}
let mots=(F.dataset.grave||T.textContent).trim(),neuf=-9,sec=0;
// une autre parole à graver : le ciseau repart de la pierre nue
F.grave=t=>{mots=t;W=0;taille();neuf=calme?-9:sec};
function taille(){const w=F.clientWidth,h=F.clientHeight;if(!w||w===W&&h===H)return;W=w;H=h;d=Math.min(devicePixelRatio||1,W>1700?1:1.5);r.taille(W,H,d);
 // le titre se coupe en lignes, et la lettre prend la plus grande taille qui tient
 const c=document.createElement('canvas').getContext('2d');c.font='900 100px Grenze';const M=mots.split(' '),L=t=>c.measureText(t).width/100;let best=null;for(let n=1;n<=Math.min(3,M.length);n++){const coupe=(m,k)=>k===1?[[m.join(' ')]]:m.slice(0,m.length-k+1).flatMap((_,i)=>coupe(m.slice(i+1),k-1).map(q=>[m.slice(0,i+1).join(' '),...q]));for(const q of coupe(M,n)){const f=Math.min(W*(W<700?.88:.74)/Math.max(...q.map(L)),H*(W<700?.42:.50)/(n*.86+.2),W<700?96:230);if(!best||f>best.f*1.04)best={f,q}}}
 const f=best.f,q=best.q,gw=Math.ceil(Math.max(...q.map(L))*f+f*.3),lo=Math.min(f*.52,H*.13),gh=Math.ceil(f*(q.length*.86+.36)+lo*2.3);if(g)r.G.deleteTexture(g.t);
 g=r.grave((x,w_)=>{if(!F.dataset.nu)RocheHG.losange(x,w_/2,lo*1.05,lo);x.font=`900 ${f}px Grenze`;x.textAlign='center';q.forEach((t,i)=>x.fillText(t,w_/2,lo*2.2+f*(.74+i*.86)))},gw,gh,f*.11,3,4);g.x=(W-gw)/2;g.y=(H-gh)/2+(W<700?-6:8);dessine(0)}
function dessine(t){sec=t;if(!g)return;const z=Math.max(H/520,.8),p=scrollY*.25;r.cam={x:0,y:-p*0,z:1};r.t=t;const v=i=>.92+.06*Math.sin(t*11+i*2)+.05*Math.sin(t*6.7+i),xs=W<700?[W*.09,W*.91]:[W*.075,W*.925],yt=H*(W<700?.86:.60),e=W<700?.62:1;
 r.L=xs.map((x,i)=>({x:x+(i?-14:14)*e,y:yt-66*e,z:95,i:(W<700?.95:1.75)*v(i)}));if(sou.k>.02)r.L.unshift({x:sou.x,y:sou.y,z:95,i:1.7*sou.k*v(4)});else r.L.push({x:W/2+Math.sin(t*.23)*W*.16,y:H*1.02,z:200,i:W<700?.32:.55});r.amb=[.030,.030,.040];r.efface();
 r.mur({r:roc,h:rel,x:0,y:-60*z-p*.35,w:W,h_:720*z,rep:2000*z,grave:g,coupe:[1.,.86,.57,Math.min(1,Math.max(0,(t-neuf)/.5))||.001],pente:.1+1.4*Math.min(1,Math.max(0,(t-neuf)/.8))});
 xs.forEach((x,i)=>{const w=42*e,h=95*e;r.pose(tor,x-w/2,yt-46*e,w,h,[0,0,1,1],[1.3,1.3,1.3],6);const k=((t*16|0)+i*11)%32,fw=78*e,fh=100*e;r.pose(fla,x-fw/2+(i?3:3)*e,yt-128*e,fw,fh,[k/32,0,1/32,1],[9,9,9])})}
document.documentElement.classList.add('grave');taille();new ResizeObserver(taille).observe(F);
F.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=F.getBoundingClientRect();sou.tx=e.clientX-b.left;sou.ty=e.clientY-b.top;if(!sou.a){sou.x=sou.tx;sou.y=sou.ty}sou.a=1});F.addEventListener('pointerleave',()=>sou.a=0);
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(F);let der=0;const boucle=ms=>{requestAnimationFrame(boucle);if(!vis||document.hidden||ms-der<(sou.a?15:30))return;const dt=Math.min(.05,(ms-der)/1000);der=ms;sou.k+=((sou.a?1:0)-sou.k)*Math.min(1,dt*5);if(sou.a){sou.x+=(sou.tx-sou.x)*Math.min(1,dt*12);sou.y+=(sou.ty-sou.y)*Math.min(1,dt*12)}dessine(calme?0:ms/1000)};if(calme)addEventListener('scroll',()=>dessine(0),{passive:true});requestAnimationFrame(boucle)});
