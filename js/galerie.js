// LA GALERIE PEINTE : la grotte des cinématiques du jeu. On fait défiler, Bren marche ; devant une fresque il s'arrête, lève la torche, et la caméra s'approche.
//   PLANS, du fond vers nous : la paroi, ses peintures et ses gravures (relief, lumière point par point, ombre de Bren) ; Bren ; rochers noirs du premier plan
(async()=>{const S=document.querySelector('.galerie-peinte'),cv=S.querySelector('canvas'),r=RocheHG.paroi(cv);if(!r){// sans WebGL : les mêmes peintures, à la suite, et le sceau reste à briser
 S.classList.add('simple');const A=[...S.querySelectorAll('.legende')],se=S.querySelector('.sceau'),im=(a,i)=>{const m=new Image();m.src=`img/grotte/${i<9?'g'+(i+1):'mur-peint'}.webp`;m.alt='';m.loading='lazy';a.prepend(m)};A.slice(0,4).forEach(im);A.slice(4).forEach(a=>a.hidden=true);A[3].after(se);se.querySelector('.briser').onclick=()=>{se.remove();A.slice(4).forEach((a,i)=>{a.hidden=false;im(a,i+4)})};return}
const calme=matchMedia('(prefers-reduced-motion: reduce)').matches,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,lis=t=>t*t*(3-2*t),pas=(v,a,b)=>cl((v-a)/(b-a));
const D='img/grotte/',LEG=[...S.querySelectorAll('.legende')],sceau=S.querySelector('.sceau'),GP={};
// les pans : [image, relief, x, largeur]. Deux passages de la même galerie, cousus pierre à pierre (gen/v3/raccords.py)
const PA=[['gal0','gal0r',-400,1400],['gal1','gal1r',1000,1000],['gal2','gal2r',2000,1000],['gal3','gal3r',3000,1000],['gal4','gal4r',4000,1000],['gal1b','gal1br',5000,1000],['gal2','gal2r',6000,1000],['gal3','gal3r',7000,1000],['gal4','gal4r',8000,1000],['gal5','gal5r',9000,860],['mur','mur-relief',9860,1520],['sortie','sortier',11380,960],['gal1','gal1r',12340,1000]];
const FR=[1500,2500,3500,4500,5500,6500,7500,8500,9500],BOUT=10440,SORTIE=11790,ARRETS=[...FR,BOUT,SORTIE],SCEL=4;
let W=0,H=0,k=1,d=1,u=1,PL=1,ouvert=0,s=0,sv=0,vis=1,sou={k:0,a:0,px:0,py:0},der=0,xB=540,cam={x:0,y:360,z:1};
const T={},charge=(n,sp)=>T[n]||(T[n]=(sp?r.sprite:r.image)((n.startsWith('m:')?'img/monde/'+n.slice(2):D+n)+'.webp').then(t=>GP[n]=t,()=>0));
const nb=()=>(ouvert?ARRETS.length:SCEL+1);
function mesure(){const w=cv.parentNode.clientWidth,h=cv.parentNode.clientHeight;if(w===W&&(h===H||matchMedia('(pointer:coarse)').matches))return;const p=PL>1?(scrollY-S.offsetTop)/PL:0;W=w;H=h;u=H/720;d=Math.min(devicePixelRatio||1,W*H>1.7e6?1:W<760?2:1.35);r.taille(W,H,d);entree();PL=H*1.25;S.style.height=nb()*PL+H+'px';if(p>0)scrollTo(0,S.offsetTop+p*PL)}
// s va de 0 à nb : entre n et n+1 il marche vers la fresque n, puis il la regarde
const ou=s=>{const n=Math.floor(s),f=s-n,a=n?ARRETS[n-1]:540,b=ARRETS[n]??SORTIE;if(!ouvert&&n>=SCEL)return[mix(FR[SCEL-1],4830,lis(pas(f,0,.75))),0,-1];return[mix(a,b,lis(pas(f,.03,.55))),n<=FR.length?pas(f,.44,.62)*(1-pas(f,.88,.995)):0,n]};
S.querySelector('.briser')?.addEventListener('click',()=>{ouvert=1;S.classList.add('ouvert');const y=scrollY;S.style.height=nb()*PL+H+'px';scrollTo(0,y);casse=1});let casse=0,ecl=[];
await Promise.all([charge('gal0'),charge('gal0r'),charge('gal1'),charge('gal1r'),charge('m:bren',1),charge('m:flammes',1),charge('mur-avant',1),document.fonts.load('900 90px Grenze')]);
// ce qui est gravé dans la roche : à l'entrée le losange et le nom de la galerie, au milieu le sceau, à la sortie le losange
const gs=r.grave((g,w,h)=>RocheHG.losange(g,w/2,h/2,h*.47),190,270,15,2);gs.x=4985-95;gs.y=250;
const gx=r.grave((g,w,h)=>RocheHG.losange(g,w/2,h/2,h*.47),230,330,18,3,4);gx.x=SORTIE+205-115;gx.y=150;
let ge=null,geT=-1;function entree(){const e=W<760||W<H*.8?1:0;if(e===geT)return;geT=e;if(ge)r.G.deleteTexture(ge.t);const w=e?590:960,h=e?410:330,L=e?['La galerie','peinte']:['La galerie peinte'],lo=e?56:64;
 ge=r.grave((g,w,h)=>{RocheHG.losange(g,w/2,lo+6,lo);let f=e?132:128;const m=()=>{g.font=`900 ${f}px Grenze`;return Math.max(...L.map(t=>g.measureText(t).width))};while(m()>w-30)f-=2;g.textAlign='center';g.textBaseline='alphabetic';L.forEach((t,i)=>g.fillText(t,w/2,lo*2+18+f*(.78+i*.84)))},w,h,13,3,4);ge.x=(e?580:660)-w/2;ge.y=e?34:66}
mesure();addEventListener('resize',mesure);S.classList.add('prete');
// une fiche peut envoyer droit devant une peinture : fresques.html#f3
const ancre=()=>{const m=/^#f(\d+)$/.exec(location.hash);if(m){const n=Math.min(+m[1],nb());scrollTo({top:S.offsetTop+(n-.15)*PL,behavior:'instant'});s=n-.15;sv=0}};ancre();addEventListener('hashchange',ancre);
const OR=[1.,.86,.57,1],TOR=[,,,,,,[116,29],[116,29],[116,29],[116,29],[118,30],[124,33],[124,33],[123,33],[124,33],[123,32],[124,32],[123,32],[124,32]];
function image(ms){requestAnimationFrame(image);if(!vis||document.hidden)return;if(ms-der<(calme?60:12))return;const dt=Math.min(.05,(ms-der)/1000||.016),t=calme?0:ms/1000;der=ms;const cible=cl((scrollY-S.offsetTop)/PL,0,nb()-.02),w=calme?60:6.5;sv+=(w*w*(cible-s)-2*w*sv)*dt;s+=sv*dt;
 const[x,pr,n]=ou(s),av=x-xB;xB=x;const etroit=W<760||W<H*.8,marche=Math.abs(av)>.25,sens=av<-.25?-1:1;
 // la caméra : elle le suit avec de l'avance, puis cadre la peinture. Téléphone debout : la fresque tient dans la largeur, la roche monte et descend autour, le texte a son parchemin en bas
 const Wv=W/u,fx=n>=0&&n<FR.length?FR[n]:BOUT,bout=n===FR.length?1:0,zp=W/(bout?1180:700)/u,zm=etroit?zp:cl(Math.min((Wv*.94)/700,1.42),1,1.42),z=mix(etroit?W/600/u:1.04,bout&&!etroit?1.02:zm,lis(pr)),cx=mix(x+(etroit?40:120),fx,lis(pr))+sou.px*10,cyy=mix(etroit?400:352,bout?330:(etroit?352:286),lis(pr))+sou.py*5;
 sou.px+=((sou.k?sou.x/W*2-1:0)-sou.px)*dt*3;sou.py+=((sou.k?sou.y/H*2-1:0)-sou.py)*dt*3;
 cam.z=u*z;cam.x=cx-W/2/cam.z;cam.y=cyy-H*(etroit?mix(.40,.355,lis(pr)):.5)/cam.z;r.cam=cam;r.t=t;
 const vac=.94+.05*Math.sin(t*11)+.04*Math.sin(t*6.3),E=172/150,kk=marche?11+((Math.floor((sens>0?x:-x)/158*8)%8)+8)%8:(pr>.4?9:[6,6,7,6,8][(t/2.4|0)%5]),tb=TOR[kk]||[116,29],bx=x-(pr>.3&&!bout?0:0),tx=bx+sens*(tb[0]-90)*E,ty=668+(tb[1]-176)*E;
 r.L=[{x:tx,y:ty-pr*(bout?90:60),z:mix(118,190,pr),i:mix(3.1,4.6,pr)*vac,c:[1.30,.86,.42]}];if(sou.k>.02)r.L.push({x:cam.x+sou.x/cam.z,y:cam.y+sou.y/cam.z,z:130,i:1.9*sou.k,c:[1.25,.84,.44]});
 r.L.length=Math.min(8,r.L.length);r.amb=[.064,.058,.062];r.efface();
 const g0=cam.x,g1=cam.x+W/cam.z,om={t:GP['m:bren'],x:bx-90*E,y:668-170*E,w:200*E,h:176*E};
 for(let[a,b,px,pw]of PA){if(px===5000&&!ouvert){a='scelle';b='sceller';pw=960}if(px===6000&&!ouvert)continue;if(px+pw<g0-900||px>g1+900)continue;charge(a);charge(b);const i=FR.findIndex(f=>f>px&&f<px+pw),pn=i>=0&&(ouvert||i<SCEL)?'g'+(i+1):a==='mur'&&ouvert?'mur-peint':0;if(pn)charge(pn);if(!GP[a]||!GP[b]||px+pw<g0||px>g1)continue;const m=8;r.mur({r:GP[a],h:GP[b],x:px-m,y:0,w:pw+2*m,h_:720,peint:pn&&GP[pn]?(a==='mur'?{t:GP[pn],x:px-m,y:0,w:pw+2*m,h:720,a:1}:{t:GP[pn],x:FR[i]-330,y:78,w:660,h:372,a:1}):null,ombre:Math.abs(bx-px-pw/2)<pw/2+260?{...om,uv:[kk/19,1/19,sens]}:null,...(px===-400||px===1000?{grave:ge,coupe:OR,pente:1.5}:px===11380?{grave:gx,coupe:OR,pente:1.5}:px===4000||px===5000?{grave:gs,braise:ouvert?.25:1}:{})});
  // debout, l'écran est plus haut que la galerie : la paroi se prolonge en miroir, sans raccord
  if(etroit)for(const y of[0,1440])r.mur({r:GP[a],h:GP[b],x:px-m,y,w:pw+2*m,h_:-720})}
 r.pose(GP['m:bren'],bx-sens*90*E-(sens<0?0:0),668-170*E,sens*200*E,176*E,[kk/19,0,1/19,1],[1.1,1.1,1.1],70);{const f=(t*16|0)%32,fw=94*E*.86,fh=120*E*.86;r.pose(GP['m:flammes'],tx-fw/2,ty+6-fh,fw,fh,[f/32,0,1/32,1],[9,9,9])}
 // rochers et stalactites tout près de nous
 {const a=GP['mur-avant'],p=1.32,L=1100*1.25,x0=cx*p;for(let i=Math.floor((x0-W/cam.z)/L)-1;i*L<x0+W/cam.z;i++){if(etroit){r.pose(a,i*L-(x0-cx),cam.y-20,L,H/cam.z+60,[0,0,1,1],[0,0,0],0)}else r.pose(a,i*L-(x0-cx),-60,L,840,[0,0,1,1],[.0,.0,.0],0)}}
 // les textes
 LEG.forEach((e,i)=>{const a=n===i&&(ouvert||i<SCEL)||n===i&&i===LEG.length-1?pas(pr,.45,.95):0;if(e._a!==a){e._a=a;e.style.opacity=a;e.style.visibility=a>.02?'visible':'hidden';e.style.transform=calme?'':`translateY(${(1-a)*18}px)`}});
 if(sceau){const a=!ouvert?pas(s,SCEL+.45,SCEL+.75):0;sceau.style.opacity=a;sceau.style.visibility=a>.02?'visible':'hidden'}
 S.style.setProperty('--av',cl(s/(nb()-.02)))}
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=cv.getBoundingClientRect();sou.x=e.clientX-b.left;sou.y=e.clientY-b.top;sou.k=1},{passive:true});document.documentElement.addEventListener('pointerleave',()=>sou.k=0);
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);requestAnimationFrame(image);if(/[?&]essai/.test(location.search))window.ESSAI={va:n=>{scrollTo(0,S.offsetTop+n*PL);s=n;sv=0},ouvre:()=>S.querySelector('.briser').click()}
})();
