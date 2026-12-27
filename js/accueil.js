// L'ACCUEIL : la coupe de la montagne, telle qu'elle est dans le jeu, et une caméra qui y descend.
//   le monde    3600 x 3840 px (img/monde/m__.webp), 2 px par unité du jeu, coin haut gauche en (2500, -197,4)
//   la page     on fait défiler, la caméra suit un chemin (VUE). Elle est tenue par un ressort amorti : jamais d'à-coup, même à la molette
//   les plans   ciel, volcan, falaise et lettres du titre (WebGL, js/roche.js), brume, village et mine, Bren, bois de devant, poussières, premiers plans flous.
//               Chaque plan a sa profondeur p : il se déplace p fois ce que se déplace la caméra. Devant p > 1, derrière p < 1. La souris (ou l'inclinaison du téléphone) penche le tout
//   les portes  survoler « Entrer » fait avancer la caméra ; cliquer la fait passer à travers, l'image se referme en losange
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=document.documentElement,calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,lis=t=>t*t*(3-2*t),pas=(v,a,b)=>cl((v-a)/(b-a));
const X0=2500,Y0=-197.4,XF=4300,YF=1722.6,SOL=340,FEU=3664,ASSIS=3722,MINE=3466;
// ---------- le chemin : [quand, x, y, grossissement]. Sur téléphone, on vise le lieu lui-même ----------
const VUE=[[0,3560,186,.86,.5],[.34,3560,188,.86,.5],[.66,3500,318,1.16,.5],[.84,3470,470,1.2,.5],[1,3480,585,1.26,.5],[1.18,3480,592,1.26,.5],[1.85,3470,672,1.2,.5],[2.12,3465,676,1.2,.5],[2.85,2945,668,1.26,.5],[3.12,2935,668,1.26,.5],[3.8,2850,650,1.42,.5],[4.1,2850,650,1.42,.5],[4.5,3350,770,.94,.5],[4.9,4000,655,1.1,.5],[5.12,4010,655,1.1,.5],[5.5,3860,930,.92,.5],[5.92,3700,1225,1.02,.5],[6.12,3700,1232,1.02,.5],[6.9,3480,1700,1,.5],[7,3480,1700,1,.5]];
// la cinquième valeur : à quelle hauteur de l'écran on place le lieu. Sur téléphone il monte, le panneau de bois prend le bas
const VUET=[[0,3618,196,.92,.42],[.30,3618,196,.92,.42],[.66,3490,320,1.10,.42],[.84,3440,470,1.12,.38],[1,3352,582,1.18,.30],[1.18,3340,590,1.18,.30],[1.85,3482,634,1.08,.34],[2.12,3490,634,1.08,.34],[2.85,2880,628,1.22,.34],[3.12,2862,628,1.22,.34],[3.8,2636,634,1.34,.32],[4.1,2630,634,1.34,.32],[4.5,3300,760,.95,.36],[4.9,4046,650,1.26,.34],[5.12,4052,650,1.26,.34],[5.5,3860,930,.9,.36],[5.92,3706,1200,1.16,.34],[6.12,3706,1205,1.16,.34],[6.9,3480,1740,1,.5],[7,3480,1740,1,.5]];
const FIN=7;
const suit=(K,s,out)=>{let i=1;while(i<K.length-1&&s>K[i][0])i++;const a=K[i-1],b=K[i],t=lis(pas(s,a[0],b[0]));for(let k=1;k<a.length;k++)out[k-1]=mix(a[k],b[k],t);return out};
// ---------- Bren : [quand, x, y]. L'escalier est celui que les mineurs ont taillé ----------
const PAS=[[.30,ASSIS,SOL+1],[.62,MINE,SOL+1],[.76,MINE+2,490],[.86,3440,491],[1,3368,580],[1.18,3350,602],[1.42,3264,701],[1.55,3264,702],[1.85,3420,702],[2.12,3420,702],[2.75,2905,702],[3.12,2880,702],[3.75,2640,702],[9,2640,702]];
// les portes : où l'on entre à chaque étage. Leur lumière ne bouge pas
const PORTE=[,[3350,590],[3500,640],[2880,640],[2606,640],[4052,640],[3706,1200]];
// les premiers plans : [image, étage, place à l'écran (x, y, en part d'écran), profondeur, taille, retourné, place sur téléphone]
const AV=[['av-branche',0,.45,-.455,1.55,.85,1,[.66,-.45]],['av-branche',0,-.47,-.48,1.8,1.0,0,0],
 ['av-etai',2,-.66,.10,1.45,1.35,0,0],['av-etai',3,.70,.08,1.5,1.5,0,0],['av-cristal',3,-.47,.46,1.7,.55,0,0],
 ['av-voute',4,0,-.47,1.35,1.6,0,[0,-.45]],['av-voute',5,.05,-.47,1.4,1.6,1,[0,-.45]],['av-cristal',5,-.43,.43,1.7,.62,0,0],['av-cristal',5,-.35,.50,2.0,.42,1,0],
 ['av-lave',6,-.40,.46,1.55,.95,0,[-.40,.13]],['av-lave',6,.44,.56,1.85,1.15,1,[.52,.20]]];
// l'obscurité de la montagne, selon la profondeur
const NUIT=[[380,0],[470,.42],[720,.42],[900,.30],[1120,.22],[1280,0]];
const IM={},img=(n,f)=>{const i=IM[n]=new Image();i.src=f||'img/monde/'+n+'.webp';return i};['bren','foyer','flammes','feuilles','brume','av-branche'].forEach(n=>img(n));
const DORT=[0,1],LEVE=[2,3,4,5],MARCHE=11,FOULEE=92,KB=2.5,TORCHE=[,,,,,[46,64],[116,29],[116,29],[116,29],[116,29],[118,30],[124,33],[124,33],[123,33],[124,33],[123,32],[124,32],[123,32],[124,32]];

const scene=$('.scene'),terre=$('.terre'),ciel=$('.ciel'),monts=$('.monts'),film=$('.terre video'),arrets=$$('.arret'),fil=$$('.fil a'),cv=$('#acteurs'),X=cv.getContext('2d'),om=$('#ombre'),Y=om.getContext('2d');
let W=0,H=0,u0=1,dpr=1,tel=0,PL=1,s=0,sv=0,cam=[0,0,1,.5],but=[0,0,1,.5],B=[0,0,1,.5],pe={x:0,y:0,X:0,Y:0},ap=0,apv=0,pt=0,trem=0,deb=0,sou={x:-1,y:-1,a:0,k:0},der=0,vu=-1;
const versX=x=>(x-cam[0])*u()+W/2,versY=y=>(y-cam[1])*u()+H*cy(),u=()=>u0*cam[2],cy=()=>cam[3],cy0=()=>tel?.42:.5;
function mesure(){W=R.clientWidth;H=scene.clientHeight;tel=W<760||W<H*.8?1:0;dpr=Math.min(2,devicePixelRatio||1);u0=tel?Math.max(H/600,W/330):Math.max(H/500,W/1010);PL=H*(tel?1.05:1.15);$('.monde').style.height=FIN*PL+H+'px';for(const c of[cv]){c.width=W*dpr;c.height=H*dpr;c.style.width=W+'px';c.style.height=H+'px'}om.width=Math.ceil(W/6);om.height=Math.ceil(H/6);om.style.width=W+'px';om.style.height=H+'px';falaise.taille()}

// ---------- la falaise du Mont-Creux, et les huit lettres posées dessus ----------
const LET=[['A',0,293,-47.7,199.2],['g',293,232,-46,140.7],['e',525,226,-46,134.1],['o',751,245,-46,153.3],['f',996,210,-47.3,98.7],['W',1206,385,-46,293.1],['a',1591,244,-46,152.1],['r',1835,211,-46,117.9]],LW=2046,LH=354,EM=300,ESP={e:66,f:58},feuilles=[];
const falaise={ok:0,t0:0,async charge(){const c=$('#falaise'),r=RocheHG.paroi(c);if(!r)return;try{const[a,b,l,n]=await Promise.all([r.image('img/grotte/falaise.webp'),r.image('img/grotte/falaiser.webp'),r.sprite('img/monde/titre.webp'),r.net('img/monde/titre-r.webp')]);Object.assign(this,{r,a,b,tl:l,tn:n,c,ok:1});this.taille();R.classList.add('grave')}catch(e){console.warn('falaise',e)}},
 taille(){if(!this.ok)return;const r=this.r;r.taille(W,H,Math.min(devicePixelRatio||1,tel?2.2:W>1700?1.15:1.6));const l=tel?Math.max(W*3.9,H*1.85):Math.max(W*1.44,H*2.06);this.l=l;this.h=l*810/2400;
  // la taille suit l'écran ; sur téléphone, le nom tient sur deux lignes et reste au-dessus des toits
  const f=this.f=tel?Math.min(W*.302,(H*cy0()-58-46*u0*.92)/1.60):Math.min(W*.163,H*.30),k=f/EM,P=this.P=[],pose=(t,x,y)=>{for(const[c,ax,w,x0,adv]of LET)if(t.includes(c)){P.push({c,x:x+x0*k,y:y-240*k,w:w*k,h:LH*k,uv:[ax/LW,0,w/LW,1]});x+=(adv+3+(ESP[c]||0))*k}},L=t=>LET.reduce((s,l)=>s+(t.includes(l[0])?l[4]+3+(ESP[l[0]]||0):0),0)*k-3*k-(t.includes('W')?0:ESP.e*k);
  if(tel){pose('Age',(W-L('Age'))/2-3,0);pose('ofWar',(W-L('ofWar'))/2-4,f*.80)}else pose('AgeofWar',(W-L('AgeofWar'))/2,0)},
 dessine(t,F,vac){if(!this.ok)return;const y=versY(SOL),k=cam[2],loin=y<-20;this.c.style.visibility=loin?'hidden':'';if(loin)return;const r=this.r,z=1+(k-1)*.7,cx=W/2,X_=((tel?3618:3560)-cam[0])*u0*(tel?.04:.62)+pe.x*5;
  // on place la falaise dans l'écran, puis on grossit autour du centre, un peu moins que le village : elle est derrière
  r.cam={x:cx-(cx+X_)/z,y:0,z};const base=y/z,hy=base-this.h*(tel?.99:.985),ox=tel?-this.l*.108:-W*.085;r.t=t;
  const E=(x,y_)=>({x:r.cam.x+x/z,y:y_/z}),lu=F.map(l=>({...E(l.x,l.y),z:l.z,i:l.i,c:l.c}));r.L=lu;r.lune={d:[-.50,-.60,.62],i:.80,c:[.52,.62,.98]};r.amb=[.062,.070,.112];r.efface();r.mur({r:this.a,h:this.b,x:ox,y:hy,w:this.l,h_:this.h});
  // les lettres : elles tombent une à une, s'encastrent, et leurs ombres suivent la lune, le feu et la main du visiteur
  const f=this.f,by=tel?base-(SOL-174)*u0*.92-f*.80-f*.10:base-(SOL-96)*u0*.86-f*.10,bas=calme?9:(this.t0??=0,t-(this.t0||=t)),pas_=[1/LW,1/LH],feu=lu.filter(l=>l.i>.3).slice(0,3);
  const V=this.P.map((p,i)=>{const v=cl((bas-.25-i*.11)/.42),e=v*v*v,g=1+.75*(1-e),dx=pe.x*-3.5;if(v>=1&&!(p.d)){p.d=1;if(!calme&&bas<3){trem=.5;for(let q=0;q<9;q++)braises.push([(p.x+p.w*(.25+.5*Math.random())-r.cam.x)*z,(by+p.y+p.h*.80)*z,(Math.random()-.5)*90,-10-Math.random()*50,.8,0,'#8d7f72'])}}return{p,v,X:p.x+dx+p.w/2,Y:by+p.y+p.h/2+pe.y*-2-(1-e)*f*.5,g,a:cl(v*3),e}});
  const pose=(q,o)=>r.lettre({r:this.tl,h:this.tn,x:q.X-q.p.w/2*q.g+(o.dx||0),y:q.Y-q.p.h/2*q.g+(o.dy||0),w:q.p.w*q.g,h_:q.p.h*q.g,uv:q.p.uv,pas:pas_,ombre:o.o,flou:o.f||0,a:(o.a??1)*q.a});
  for(const q of V)if(q.a>0){const l=1+4*(1-q.e);pose(q,{o:1,f:4.6,a:.62,dx:f*.01,dy:f*.035});pose(q,{o:1,f:2.6+l*.3,a:.55*q.e,dx:f*.045*l,dy:f*.075*l});for(const u of feu){const dx=q.X-u.x,dy=q.Y-u.y,d=Math.hypot(dx,dy)||1,m=Math.min(.16,.03+d/5200)*f,i=u.i/(1+(d/420)**2);if(i>.05)pose(q,{o:1,f:3.1,a:Math.min(.6,i*.5)*q.e,dx:dx/d*m,dy:dy/d*m})}}
  for(const q of V)if(q.a>0)pose(q,{});
  // une feuille se détache, le vent vient de la droite
  if(!calme&&bas>1.6&&feuilles.length<(tel?5:9)&&Math.random()<.018){const q=V[Math.random()<.65?this.P.findIndex(p=>p.c==='e'):this.P.findIndex(p=>p.c==='r')];feuilles.push({x:(q.X-r.cam.x+(Math.random()-.5)*q.p.w*.4)*z,y:(q.Y+(Math.random()-.4)*f*.3)*z,k:Math.random()<.7?0:Math.random()<.5?1:2,p:Math.random()*6,s:.5+Math.random()*.5,v:1})}}};

// ---------- dessin des acteurs ----------
const flamme=(x,y,e,t)=>{const i=IM.flammes;if(i.width)X.drawImage(i,(t*16|0)%32*108,0,108,138,x-54*e,y-128*e,108*e,138*e)};
function bren(k,x,y,q,sens,feu,t){const e=q/KB,i=IM.bren;if(!i.width)return null;X.save();X.translate(x,y);X.scale(sens,1);X.drawImage(i,k*200,0,200,176,-90*e,-170*e,200*e,176*e);const T=TORCHE[k];if(T&&feu)flamme((T[0]-90)*e,(T[1]-170)*e+5*e,.70*e,t);X.restore();return T?[x+sens*(T[0]-90)*e,y+(T[1]-176)*e]:null}
const chaud=(x,y,r,a,c='255,150,60')=>{const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},${a})`);g.addColorStop(.35,`rgba(${c},${a*.4})`);g.addColorStop(1,`rgba(${c},0)`);X.globalCompositeOperation='lighter';X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);X.globalCompositeOperation='source-over'};
const LX=2660,LY=556,PO=[[54,128,24,164],[206,128,26,164],[280,128,24,164],[432,128,26,164],[504,128,24,164],[44,126,192,26],[268,126,192,26],[492,126,194,26],[778,78,24,216],[934,78,28,216],[1524,140,24,150],[1660,140,22,150],[1546,246,116,14]]; // les bois du premier plan, repris dans le film : Bren passe derrière
const braises=[];
// ---------- les mineurs parlent : la langue s'écrit, le français se dévoile ; un mot connu s'éclaire quand on le touche ----------
const parole={el:$('.palabre-mine'),mots:null,n:-1,i:0,t:0,q:null,k:-1,QUI:[[3474,642],[3546,642],[3383,650]],NOM:['Azrumir','Ifrihith','Azrudir'],SENS:["le joyau de la pierre", "la brume de la grotte", "l’homme de la pierre"],dit(t){return t.replace(/\{(s?)([01])\}/g,(_,s,i)=>(s?this.SENS:this.NOM)[this.duo[+i]])},
 charge(){if(this.mots)return;this.mots=1;const c=document.createElement('script');c.src='js/langue-mots.js';c.onload=()=>{this.mots=window.LANGUE};document.head.append(c)},
 ecrit(l){const q=l[0],a=this.dit(l[1]),f=this.dit(l[2]),e=this.el;e.textContent='';const n=document.createElement('i');n.className='qui-parle';n.textContent=this.NOM[this.duo[q]];const b=document.createElement('b'),s=document.createElement('span');s.textContent=f;this.L=[];for(const m of a.split(/([\p{L}’']+)/u)){if(!m)continue;const w=document.createElement('span'),d=this.mots?.lex?.[m.toLowerCase()];if(d){w.className='mot';w.tabIndex=0;w.dataset.sens=d[0]}b.append(w);this.L.push([w,m])}e.append(n,b,s);this.f=s;this.nb=a.length;this.k=-1;this.larg=0;b.style.minHeight='';
  // on réserve la place finale : la bulle ne tremble pas pendant que le texte s'écrit
  this.L.forEach(([w,m])=>w.textContent=m);this.larg=e.offsetWidth;this.haut=e.offsetHeight;e.style.width=this.larg+'px';b.style.minHeight=b.offsetHeight+'px'},
 suit(dt){const v=s>1.72&&s<2.62&&film.readyState>1?1:0;if(s>.8)this.charge();if(!v||!this.mots?.lex){this.el.style.visibility='hidden';this.el.style.opacity=0;return}
  this.t+=dt;if(!this.q){if(this.t<.8)return;const P=window.PALABRES_||[];this.n=(this.n+1+(Math.random()*3|0))%P.length;this.q=P[this.n];this.i=0;this.t=0;this.duo=[[0,1],[1,0],[0,1],[2,0]][Math.random()*4|0];this.el.style.width='';this.ecrit(this.q[0])}
  const c=Math.floor(this.t*30),fin=this.nb/30;if(c!==this.k){this.k=c;let r=c;for(const[w,m]of this.L){w.textContent=m.slice(0,Math.max(0,r));r-=m.length}}this.f.style.opacity=calme?1:pas(this.t,fin+.1,fin+.5);
  if(this.t>fin+2.6+this.nb*.02){this.t=0;this.i++;if(this.i>=this.q.length){this.q=null;this.el.style.visibility='hidden';this.t=-1.2;return}this.el.style.width='';this.ecrit(this.q[this.i])}
  const[wx,wy]=this.QUI[this.duo[this.q[this.i][0]]],x=versX(wx),y=versY(wy)-34*u(),X_=cl(x,this.larg/2+10,W-this.larg/2-(tel?10:60));this.el.style.visibility='visible';this.el.style.opacity=pas(s,1.74,1.9)*(1-pas(s,2.35,2.6))*Math.min(1,this.t*6);this.el.style.setProperty('--bec',(x-X_+this.larg/2)+'px');this.el.style.transform=`translate3d(${Math.round(X_-this.larg/2)}px,${Math.round(Math.max(tel?58:70,y-this.haut))}px,0)`}};
const GR=Array.from({length:46},(_,i)=>[(i*.6180)%1,(i*.3819+.13)%1,.7+((i*.7548)%1)*1.1,(i*.5698)%1]);

function image(ms){requestAnimationFrame(image);if(document.hidden||!W)return;const t=calme?0:ms/1000,dt=Math.min(.05,(ms-der)/1000||.016);der=ms;
 const cible=cl(scrollY/PL,0,FIN);
 // ressort critique sur la page, puis sur la caméra : la molette devient un mouvement de caméra
 const w=calme?60:7.5;sv+=(w*w*(cible-s)-2*w*sv)*dt;s+=sv*dt;if(Math.abs(cible-s)<1e-4&&Math.abs(sv)<1e-4){s=cible;sv=0}
 // la souris penche la scène (le village et le feu, eux, ne bougent pas) ; l'appel de la porte fait avancer la caméra
 pe.X=sou.a?(sou.x/W-.5)*2:pen.x;pe.Y=sou.a?(sou.y/H-.5)*2:pen.y;pe.x+=(pe.X-pe.x)*Math.min(1,dt*3.2);pe.y+=(pe.Y-pe.y)*Math.min(1,dt*3.2);{const w=6;apv+=(w*w*(appel-ap)-2*w*apv)*dt;ap+=apv*dt}
 suit(tel?VUET:VUE,s,but);for(let i=0;i<4;i++)cam[i]=but[i];const n0=Math.round(s),po=PORTE[n0];
 if(po&&(ap>.001||pt)){const e=ap*.16+(pt?pt*pt*2.6:0),m=ap*.12+(pt?lis(cl(pt*1.4))*.88:0);cam[2]*=1+e;cam[0]=mix(cam[0],po[0],m);cam[1]=mix(cam[1],po[1],m)}
 if(trem>.01){cam[1]+=Math.sin(ms*.09)*trem*2.2/u0;trem*=Math.exp(-dt*9)}
 {const q=u(),dx=W/2/q,a=H*cy()/q,b=H*(1-cy())/q;const mo=pas(s,.7,1);cam[0]=cl(cam[0]+mo*pe.x*(tel?2:5)/u0,X0+dx,XF-dx);cam[1]=Math.min(cam[1]+mo*pe.y*(tel?1:2.5)/u0,YF-b)}
 const q=u(),tx=versX(X0),ty=versY(Y0);terre.style.transform=`translate3d(${tx}px,${ty}px,0) scale(${q/2})`;
 const enHaut=cam[1]<700;ciel.style.visibility=monts.style.visibility=enHaut?'':'hidden';
 if(enHaut){const e=u0*(tel?.72:.86)*(1+(cam[2]-1)*.25),mx=W*(tel?.74:.845)-572*e-(cam[0]-3560)*u0*.10,my=mix(versY(SOL),H*.8-(cam[1]-212)*u0*.30,.55)-537*e+(tel?20:10)*u0;monts.style.transform=`translate3d(${Math.min(0,Math.max(W-1600*e,mx))}px,${my}px,0) scale(${e})`;ciel.style.transform=`translate3d(${pe.x*3-4}px,${-(cam[1]-212)*u0*.10+pe.y*2}px,0) scale(1.03)`}
 // ---------- lumières et acteurs ----------
 X.setTransform(dpr,0,0,dpr,0,0);X.clearRect(0,0,W,H);X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';const LU=[],MU=[],vac=.9+.07*Math.sin(t*11)+.05*Math.sin(t*6.3);
 // la brume passe derrière le feu, poussée par le vent de droite
 const nappe=(y,h,a,v,p)=>{const i=IM.brume;if(!i||!i.width||a<=.01)return;const w=h*4*q/1.4,x0=-(((t*v+(cam[0]-3500)*q*p)%w)+w)%w,Y_=versY(y);X.globalAlpha=a;for(let x=x0;x<W;x+=w)X.drawImage(i,x,Y_-h*q,w,h*q);X.globalAlpha=1};
 if(cam[1]<520)nappe(SOL+14,62,.30,16,1.02);
 // le feu : le foyer, toujours vu de face, puis les flammes plantées sur les bûches, puis les pierres de devant
 if(cam[1]<520){const x=versX(FEU),y=versY(SOL+2),e=q/2,f=IM.foyer,k=14,y0=y-94*e;chaud(x,y-16*q,125*q,.34*vac);if(f.width){X.imageSmoothingEnabled=false;X.drawImage(f,k*132,0,132,104,x-66*e,y0,132*e,104*e);flamme(x,y0+71*e,e*.96,t);X.drawImage(f,k*132,104,132,104,x-66*e,y0,132*e,104*e);X.imageSmoothingEnabled=true}
  if(!calme&&Math.random()<.16&&y>0&&y<H+60)braises.push([x+(Math.random()-.5)*22*q,y-30*q,-14-Math.random()*22,-38-Math.random()*46,1.2,0]);
  MU.push({x,y:y-30*q,z:150,i:1.9*vac})}
 // Bren
 let to=null;const P=suit(PAS,Math.max(s,PAS[0][0]),[0,0]);
 if(s<3.95&&IM.bren.width){let k,sens=1,feu=1,al=1,av=suit(PAS,Math.max(s-.004,PAS[0][0]),[0,0]),ap_=suit(PAS,Math.max(s+.004,PAS[0][0]),[0,0]),vx=ap_[0]-av[0];
  if(s<.06){k=DORT[(t/2.8|0)%2];sens=-1;feu=0}else if(s<.26){k=LEVE[Math.min(3,(s-.06)/.05|0)];sens=-1;feu=0}else if(s<.30){k=6;sens=-1;feu=0}
  else if(Math.abs(vx)<.4){k=calme?6:[6,6,7,6,8,6,9,6][(t/2.3|0)%8];sens=s<2?(s>1.5?1:-1):-1;if(s>1.9&&s<2.2)sens=1}else{k=MARCHE+((Math.abs(P[0])/FOULEE*8|0)%8);if(vx<0)k=MARCHE+(7-(((P[0]/FOULEE*8|0)%8)+8)%8);sens=Math.sign(vx)}
  if(s<.62&&P[0]>FEU+6)feu=0;if(s>.60&&s<.78)al=s<.69?1-pas(s,.60,.66):pas(s,.73,.78);if(s>3.62)al=1-pas(s,3.62,3.8);
  X.globalAlpha=al;to=bren(k,versX(P[0]),versY(P[1]),q,sens,feu,t);X.globalAlpha=1;if(!feu)to=null;
  if(to){to.push(al);chaud(to[0],to[1],95*q,.30*vac*al);LU.push([to[0],to[1],190*q,al*vac]);if(s<.8)MU.push({x:to[0],y:to[1],z:120,i:1.1*al*vac})}
  // les bois de devant
  if(film.readyState>1&&P[1]>600&&s>1.4&&s<3.4)for(const[a,b,c,d]of PO)X.drawImage(film,a,b,c,d,versX(LX+a/2),versY(LY+b/2),c/2*q,d/2*q)}
 // la lumière des portes : elle attend au même endroit, et grandit quand on s'apprête à entrer
 for(let n=4;n<7;n++){const a=pas(s,n-.85,n-.2)*(1-pas(s,n+.3,n+.9));if(a<=0)continue;const[x,y]=PORTE[n],X_=versX(x),Y_=versY(y),k=(1+.45*ap)*(.95+.05*Math.sin(t*2.2+n));LU.push([X_,Y_,(n===6?330:290)*q*k,a]);chaud(X_,Y_,(n===4?130:170)*q*k,a*(.20+.22*ap),n===5?'90,170,255':'255,150,60')}
 if(po&&n0<4&&ap>.02)chaud(versX(po[0]),versY(po[1]),200*q,.16*ap);
 if(s>4.4&&s<5.7)nappe(735,70,.34*pas(s,4.4,4.9)*(1-pas(s,5.3,5.7)),12,1.05);
 for(let i=braises.length;i--;){const b=braises[i];if((b[4]-=dt*1.3)<=0){braises.splice(i,1);continue}b[0]+=b[2]*dt;b[1]+=b[3]*dt-sv*PL*dt*.6;X.globalAlpha=Math.min(1,b[4]);X.fillStyle=b[6]||(b[4]>.6?'#ffd98a':'#f0782a');const e=2+1.6*b[4];X.fillRect(b[0]|0,b[1]|0,e,e)}X.globalAlpha=1;
 // la main du visiteur
 if(sou.a){sou.k+=(1-sou.k)*dt*4;LU.push([sou.x,sou.y,Math.max(190,W*.15),.85*sou.k]);MU.push({x:sou.x,y:sou.y,z:105,i:1.35*sou.k*(.95+.05*Math.sin(t*9))})}
 if(tel)for(const l of MU)l.i*=.42;falaise.dessine(t,MU,vac);
 {const i=IM.feuilles;if(i.width)for(let k=feuilles.length;k--;){const f=feuilles[k];f.p+=dt*2.4;f.x-=(26+16*Math.sin(f.p*.7))*dt*f.s*1.6;f.y+=(20+14*Math.sin(f.p))*dt*f.s-sv*PL*dt*.9;if(f.y>versY(SOL)-4||f.x<-30){f.v-=dt*1.5;f.y=Math.min(f.y,versY(SOL)-4)}if(f.v<=0){feuilles.splice(k,1);continue}const e=(tel?15:20)*f.s;X.save();X.globalAlpha=Math.min(1,f.v)*.95;X.translate(f.x,f.y);X.rotate(Math.sin(f.p)*1.1);X.scale(1,.55+.45*Math.cos(f.p*1.3));X.drawImage(i,f.k*32,0,32,32,-e/2,-e/2,e,e);X.restore()}}
 // ---------- l'obscurité ----------
 {const a=NUIT,n=y=>{let i=1;while(i<a.length-1&&y>a[i][0])i++;return mix(a[i-1][1],a[i][1],pas(y,a[i-1][0],a[i][0]))},yh=cam[1]-H*cy()/q,yb=cam[1]+H*(1-cy())/q;Y.clearRect(0,0,om.width,om.height);if(yb>380){const g=Y.createLinearGradient(0,0,0,om.height);for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(8,5,9,${n(mix(yh,yb,i/8)).toFixed(3)})`);Y.fillStyle=g;Y.fillRect(0,0,om.width,om.height);Y.globalCompositeOperation='destination-out';const L=LU.slice();for(const[x,y,r]of[[2745,650,120],[2960,652,120],[3258,612,130],[3415,612,130],[3560,612,120],[3492,612,90],[3424,560,80],[2606,640,170]])L.push([versX(x),versY(y),r*q,.8]);
   for(const[x,y,r,i]of L){if(x<-r||y<-r||x>W+r||y>H+r)continue;const c=Y.createRadialGradient(x/6,y/6,0,x/6,y/6,r/6);c.addColorStop(0,`rgba(0,0,0,${Math.min(1,i)})`);c.addColorStop(.45,`rgba(0,0,0,${Math.min(1,i)*.55})`);c.addColorStop(1,'rgba(0,0,0,0)');Y.fillStyle=c;Y.fillRect((x-r)/6,(y-r)/6,r/3,r/3)}Y.globalCompositeOperation='source-over'}}
 // ---------- tout près de nous : la poussière des galeries, puis les premiers plans ----------
 if(s>.75&&s<6.6){const a=pas(s,.75,1.1)*(1-pas(s,6.2,6.6))*.55;for(const[x,y,p,f]of GR){const X_=((x*W*1.3-(cam[0]-3400)*q*p-t*7*p)%(W*1.1)+W*1.1)%(W*1.1)-W*.05,Y_=((y*H*1.3-(cam[1]-600)*q*p+Math.sin(t*.6+f*9)*9)%(H*1.1)+H*1.1)%(H*1.1)-H*.05,e=p>1.4?3:2;X.globalAlpha=a*(.35+.65*Math.abs(Math.sin(t*.7+f*20)));X.fillStyle=p>1.2?'#ffcf8a':'#c9a27a';X.fillRect(X_|0,Y_|0,e,e)}X.globalAlpha=1}
 for(const[n,s0,fx,fy,p,e,m,F]of AV){if(tel&&!F)continue;const roc=n==='av-lave',pro=roc?1-pas(Math.abs(s-s0),.86,.96):1-pas(Math.abs(s-s0),.34,.72);if(pro<=0){if(Math.abs(s-s0)<1.2&&!IM[n])img(n);continue}const i=IM[n];if(!i){img(n);continue}if(!i.width)continue;suit(tel?VUET:VUE,s0,B);const z=Math.pow(cam[2]/B[2],p),k=u0*B[2]*p,[ax,ay]=tel?F:[fx,fy],E=Math.max(e*(tel?H*.62:H)/900,n==='av-voute'?W*1.75/i.width:0)*z,X0_=W/2+(ax*W-(cam[0]-B[0])*k*(roc?.25:1))*z-pe.x*16*p,Y_=H/2+(ay*H-((roc?but[1]:cam[1])-B[1])*k)*z-pe.y*7*p,w=i.width*E,h=i.height*E,X_=roc?ax<0?Math.min(X0_,w/2-12):Math.max(X0_,W-w/2+12):X0_;if(X_+w/2<0||X_-w/2>W||Y_+h/2<0||Y_-h/2>H)continue;X.globalAlpha=pro*(1-pt);const ba=n==='av-branche'?Math.sin(t*1.1+fx*9)*.012:0;X.save();X.translate(X_,Y_);if(ba)X.rotate(ba);if(m)X.scale(-1,1);X.drawImage(i,-w/2,-h/2,w,h);X.restore();X.globalAlpha=1}
 // ---------- les textes, le fil ----------
 for(const e of arrets){const n=+e.dataset.s,a=(n===0?1-pas(s,.10,.36):n===FIN?pas(s,FIN-.32,FIN-.05):pas(s,n-.24,n-.05)*(1-pas(s,n+.17,n+.38)))*(1-pt),d=(n-s)*(n&&n<FIN?(tel?260:90):40);if(e._a!==a||pt){e._a=a;e.style.opacity=tel&&n&&n<FIN?Math.min(1,a*2.5):a;e.style.visibility=a>.01?'visible':'hidden';e.style.transform=calme?'':tel&&n&&n<FIN?`translate3d(0,${((1-lis(a))*e.offsetHeight*1.05).toFixed(1)}px,0)`:`translate3d(0,${d.toFixed(1)}px,0)`}}
 parole.suit(dt);
 if(n0!==vu){vu=n0;appel=0;fil.forEach((e,i)=>e.setAttribute('aria-current',i===n0?'step':'false'))}
 if(s>1.2&&s<4.2&&!calme){if(film.paused)film.play().catch(()=>{})}else if(!film.paused)film.pause();const m=$('.fond-magma');if(m){const o=pas(s,6.2,6.9);m.style.opacity=o;if(o>0&&!calme){if(m.paused)m.play().catch(()=>{})}else if(!m.paused)m.pause()}
 if(pt){pt=Math.min(1,(ms-deb)/620)}}

// ---------- entrer : la caméra passe la porte, l'image se referme en losange, la page s'ouvre ----------
let appel=0;const pen={x:0,y:0},entrees=$$('.arret .entrer');
const entre=(a,ev)=>{if(ev&&(ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.button>0))return;ev?.preventDefault();if(pt)return;if(calme){location.href=a.href;return}pt=.001;deb=performance.now();const x=W/2,y=H*cam[3],r=Math.max(W,H)*1.6;scene.animate([{clipPath:`polygon(${x}px ${y-r}px,${x+r}px ${y}px,${x}px ${y+r}px,${x-r}px ${y}px)`},{clipPath:`polygon(${x}px ${y}px,${x}px ${y}px,${x}px ${y}px,${x}px ${y}px)`}],{duration:640,easing:'cubic-bezier(.55,0,.7,.4)',fill:'forwards'}).id='porte';setTimeout(()=>location.href=a.href,600)};
entrees.forEach(a=>{a.addEventListener('click',e=>entre(a,e));a.addEventListener('pointerenter',()=>appel=1);a.addEventListener('pointerleave',()=>appel=0);a.addEventListener('focus',()=>appel=1);a.addEventListener('blur',()=>appel=0)});
addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.closest('a,button,input,summary'))return;const n=Math.round(s),a=entrees.find(a=>+a.closest('.arret').dataset.s===n);if(a&&Math.abs(s-n)<.25)entre(a)});
addEventListener('pageshow',()=>{pt=0;scene.getAnimations().forEach(a=>a.id==='porte'&&a.cancel())});
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;sou.x=e.clientX;sou.y=e.clientY;sou.a=1},{passive:true});R.addEventListener('pointerleave',()=>{sou.a=0;sou.k=0});
addEventListener('deviceorientation',e=>{if(e.gamma==null)return;pen.x=cl(e.gamma/22,-1,1);pen.y=cl((e.beta-48)/26,-1,1)},{passive:true});
const va=n=>scrollTo({top:n*PL,behavior:calme?'auto':'smooth'});fil.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();va(i)}));$$('[data-va]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();va(+a.dataset.va)}));
// les tuiles du bas n'arrivent que quand on descend
const tuiles=$$('.terre img[data-src]');const plus=()=>{const m=(s+1.6)*1;tuiles.forEach(i=>{if(!i.src&&+i.dataset.a<=m)i.src=i.dataset.src})};setInterval(plus,250);
let lw=0,lh=0;const refait=()=>{const w=R.clientWidth,h=scene.clientHeight;if(w===lw&&(h===lh||matchMedia('(pointer:coarse)').matches))return;const p=PL>1?scrollY/PL:0;lw=w;lh=h;mesure();if(p>0)scrollTo(0,p*PL)};
refait();addEventListener('resize',refait);s=cl(scrollY/PL,0,FIN);falaise.charge();requestAnimationFrame(image);
{const H_={'#heros':2,'#captures':3,'#saga':6,'#histoire':1,'#fond':7}[location.hash];if(H_!=null)setTimeout(()=>{scrollTo(0,H_*PL);s=H_},60)}
if(/[?&]essai/.test(location.search))window.ESSAI={va:n=>{scrollTo(0,n*PL);s=n;sv=0},get PL(){return PL}};
})();
