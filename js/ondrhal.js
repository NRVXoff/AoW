// LA CARTE D'ONDRHAL : planche gravée à l'encre, et tout ce qui y vit. Unités : 1500 × 1000.
(()=>{const C=document.querySelector('.ondrhal');if(!C)return;
const cv=C.querySelector('canvas'),c=cv.getContext('2d'),livre=C.dataset.carte==='livre',calme=matchMedia('(prefers-reduced-motion: reduce)').matches,tactile=matchMedia('(hover: none)').matches;
const UW=1500,UH=1000,R='img/ondrhal/',TAU=Math.PI*2,{sin,cos,min,max,abs,hypot,PI}=Math,bo=(v,a,b)=>v<a?a:v>b?b:v,ez=x=>{x=bo(x,0,1);return x*x*(3-2*x)};
const im={};let prets=0;const NOMS=['cite','tour','arche','rocher','navire','rose','losange','ailes','i-gant','i-roi','i-tombe','i-aigle','i-rat','i-main','i-geant',...[0,1,2,3,4,5].map(i=>'nuage'+i)];
const charge=(n,f)=>new Promise(o=>{const i=new Image;i.onload=()=>{im[n]=i;o()};i.onerror=o;i.src=R+f});
// ---------- caméra
let W=0,H=0,D=1,K=1;const cam={x:750,y:500,z:1},but={x:750,y:500,z:1},vit={x:0,y:0,z:0};
const taille=()=>{W=C.clientWidth;H=C.clientHeight;D=min(devicePixelRatio||1,2,2600/max(1,W));cv.width=W*D;cv.height=H*D;reveil()};
const ech=()=>max(W/UW,H/UH)*cam.z;
const borne=()=>{K=ech();const a=W/2/K,b=H/2/K;cam.X=bo(cam.x,a,UW-a);cam.Y=bo(cam.y,b,UH-b)};
const proj=(x,y)=>[(x-cam.X)*K+W/2,(y-cam.Y)*K+H/2],inv=(x,y)=>[(x-W/2)/K+cam.X,(y-H/2)/K+cam.Y];
const sou={x:750,y:500,tx:750,ty:500,a:0,k:0,px:0,py:0};   // la lumière du curseur
// ---------- dessin
const pose=(n,x,y,w,o={})=>{const i=im[n];if(!i)return;const h=w*i.height/i.width;c.save();c.globalAlpha=o.a??1;c.translate(x,y);if(o.r)c.rotate(o.r);if(o.fx)c.scale(-1,1);c.drawImage(i,-w/2,-h*(o.ay??.5),w,h);c.restore()};
const lueur=(x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.35,`rgba(${col},${a*.42})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
const lisse=(P,n=14)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],e=P[i+1],f=P[min(P.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,g=k=>.5*(2*b[k]+(-a[k]+e[k])*t+(2*a[k]-5*b[k]+4*e[k]-f[k])*t*t+(-a[k]+3*b[k]-3*e[k]+f[k])*t*t*t);o.push([g(0),g(1)])}}o.push(P[P.length-1]);return o};
const chemin=P=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L[L.length-1];return{P,T,en(d){d=bo(d,0,T);let i=1;while(i<L.length-1&&L[i]<d)i++;const k=(d-L[i-1])/(L[i]-L[i-1]||1),a=P[i-1],b=P[i];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,Math.atan2(b[1]-a[1],b[0]-a[0])]}}};
let gr=7;const al=()=>(gr=(gr*16807)%2147483647)/2147483647;
const riv=chemin(lisse([[384,615],[408,632],[424,655],[440,682],[456,704],[484,722],[530,732],[585,722],[628,711],[668,716],[712,735],[752,755],[800,765],[850,772],[886,786],[905,798]]));
const eclats=Array.from({length:26},(_,i)=>({d:al()*riv.T,o:(al()-.5)*7,v:9+al()*8}));
const vagues=[];for(const[x0,y0,x1,y1,n]of[[8,440,70,900,9],[60,930,560,985,12],[1010,890,1240,985,8],[1300,400,1490,760,12],[1160,230,1210,360,4],[20,150,150,330,5],[180,180,420,240,4]])for(let i=0;i<n;i++)vagues.push({x:x0+al()*(x1-x0),y:y0+al()*(y1-y0),l:16+al()*30,p:al()*TAU,v:.35+al()*.4});
// les nuages : le vent vient toujours de la droite
const ciel=[];const N=(n,y,w,v,x,h,a=1)=>ciel.push({n:'nuage'+n,y,w,v,x,h,a,ox:0,oy:0,p:al()*TAU});
N(0,86,250,7.5,1010,1);N(3,214,150,10,330,.9);N(1,905,210,8.5,640,1);N(2,330,140,11,720,.85);N(4,610,118,12.5,1180,.8);N(5,470,84,14,180,.7);N(5,770,78,13,980,.7);N(4,950,130,9.5,1330,.9);
const brume=[[1290,372,150,2,0],[1420,352,170,1,1.7],[1215,480,120,4,3.1],[1465,508,130,3,4.4],[1330,470,110,5,5.2]];
const ouvre=Array.from({length:15},(_,i)=>{const x=180+(i%5)*285+(al()-.5)*90,y=170+(i/5|0)*320+(al()-.5)*90,a=Math.atan2(y-500,x-750);return{n:'nuage'+[0,1,2,3,0,4][i%6],x,y,w:430+al()*230,dx:cos(a)*1050,dy:sin(a)*760}});let t0=livre||calme?-9:null;
// les îles
const iles=[{n:'tour',x:1216,y:112,w:78,p:.4,h:7,o:1.2},{n:'rocher',x:1254,y:384,w:46,p:2.2,h:6,o:1.35},{n:'cite',x:1362,y:216,w:216,p:0,h:8,o:1},{n:'arche',x:1440,y:458,w:86,p:3.7,h:7,o:1.3}];
// l'encre invisible : presque rien à l'oeil nu, tout sous la lumière
const secrets=[['i-roi',84,262,84],['i-geant',98,908,122],['i-gant',1134,930,84],['i-aigle',1404,592,92],['i-main',596,800,52],['i-tombe',1014,822,46],['i-rat',1170,582,38]].map((s,i)=>({n:s[0],x:s[1],y:s[2],w:s[3],k:0,p:i}));
// les noms
const T_=[['Val-de-Brume',572,762,21,0],['Mont-Creux',300,664,16,1],['Forêt des Murmures',668,584,17,0],['Hautgarde',1086,536,20,0],['Plaines de Mirodir',838,684,18,0],['camp des Crocs',1110,770,14,1],['Marais de Corvel',882,884,18,0],['Îles Célestes',1362,408,20,0],['Ath Igenwen',1362,425,14,1],['Désert de Verre',636,262,14,1],['Citadelle Immobile',780,284,19,0],['Mer Lente',240,962,17,1],['Mer des Brumes',1392,684,18,1]];
const nom=(t,x,y,s,i,ls='0px',a=1)=>{c.font=`${i?'italic 600':'900'} ${s}px Grenze,Georgia,serif`;c.letterSpacing=ls;c.textAlign='center';c.lineJoin='round';c.globalAlpha=a;c.lineWidth=s>40?s*.12:s*.24;c.strokeStyle=s>40?'rgba(240,206,140,.45)':'rgba(230,200,132,.66)';c.strokeText(t,x,y);c.fillStyle=i?'#54290f':'#2f1508';c.fillText(t,x,y);c.globalAlpha=1};
const surArc=(t,P,s,ls)=>{c.font=`900 ${s}px Grenze,Georgia,serif`;c.letterSpacing='0px';c.textAlign='center';c.lineJoin='round';const L=[...t].map(l=>c.measureText(l).width+ls),S=L.reduce((a,b)=>a+b,0);let d=(P.T-S)/2;for(let q=0;q<2;q++){d=(P.T-S)/2;[...t].forEach((l,i)=>{const[x,y,a]=P.en(d+L[i]/2);d+=L[i];c.save();c.translate(x,y);c.rotate(a);if(q){c.fillStyle='#2f1508';c.fillText(l,0,0)}else{c.lineWidth=s*.22;c.strokeStyle='rgba(232,196,128,.6)';c.strokeText(l,0,0)}c.restore()})}};
const arcMonts=chemin(lisse([[128,318],[196,276],[300,238],[400,196],[498,130]]));
// ---------- la route de Bren, une étape par voyage
const V=[526,652],etapes=[[V,[470,712],[420,740],[372,690],[352,622],[338,596]],[[338,596],[352,622],[372,690],[420,740],[470,712],V],[V,[606,604],[640,598],[700,622],[752,646],[800,640],[824,606]],[[824,606],[800,640],[752,646],[700,622],[640,598],[640,560],[628,470]],[[628,470],[700,520],[790,488],[840,466],[900,470],[960,520],[988,500]],[[988,500],[986,580],[900,622],[790,645],[752,650],[690,618],[606,604],V],[V,[640,430],[900,330],[1130,300],[1340,262]],[[1340,262],[1300,560],[1120,790],[960,800],[892,806]],[[892,806],[936,745],[850,680],[900,500],[850,330],[790,238]],[[790,238],[720,320],[700,520],[640,598],[600,606],V]].map(P=>chemin(lisse(P)));
const PAL=[[0,0],[.09,1],[.22,3],[.3,3.5],[.38,4],[.52,5],[.68,6],[.78,7],[.88,8],[.96,9],[1,10]],palier=r=>{for(let i=1;i<PAL.length;i++)if(r<=PAL[i][0]+1e-6){const[a,b]=PAL[i-1],[e,f]=PAL[i];return b+(f-b)*bo((r-a)/(e-a),0,1)}return 10};let pas=0,pasB=0;
const trace=(E,f,a)=>{c.globalAlpha=a;const n=E.T*f;for(let d=5;d<n;d+=11){const[x,y,g]=E.en(d);c.save();c.translate(x,y);c.rotate(g);c.fillStyle='#8e1d0e';c.beginPath();c.moveTo(-3.6,-1.1);c.quadraticCurveTo(0,-2,3.6,-.7);c.quadraticCurveTo(1,1.8,-3.6,1.2);c.fill();c.restore()}c.globalAlpha=1};
// ---------- les bêtes et le navire
const vol=chemin(lisse([[330,560],[420,392],[600,300],[830,330],[1010,250],[1120,180],[1262,250]]));
const voliers=[{t:0,v:34,P:chemin(lisse([[1190,520],[1000,420],[780,350],[560,330],[330,410],[90,390]])),n:5},{t:55,v:30,P:chemin(lisse([[1120,860],[900,930],[640,960],[360,960],[60,860]])),n:4}];
const oiseau=(x,y,s,b)=>{const h=sin(b)*s*.55;c.beginPath();c.moveTo(x-s,y-h);c.quadraticCurveTo(x-s*.45,y-s*.42-h*.2,x,y);c.quadraticCurveTo(x+s*.45,y-s*.42-h*.2,x+s,y-h);c.stroke()};
const bouffee=(x,y,n,t,h,l,s,a)=>{for(let i=0;i<n;i++){const k=((t*.11+i/n)%1),X=x-l*k*k-sin(t*.7+i*2.3)*2*k,Y=y-h*k,r=s*(.35+k),A=a*sin(PI*min(1,k*1.15+.02));c.globalAlpha=max(0,A);c.fillStyle='#e3d6b8';c.strokeStyle='#4a2f1a';c.lineWidth=.9;c.beginPath();c.arc(X,Y,r,0,TAU);c.arc(X+r*.8,Y+r*.15,r*.72,0,TAU);c.fill();c.beginPath();c.arc(X,Y,r,PI*.75,PI*1.95);c.stroke();c.beginPath();c.arc(X+r*.8,Y+r*.15,r*.72,PI*1.35,PI*.35);c.stroke();c.beginPath();c.arc(X-r*.1,Y+r*.05,r*.42,PI*1.1,PI*2.2);c.stroke()}c.globalAlpha=1};
function dessine(t){borne();c.setTransform(K*D,0,0,K*D,(W/2-cam.X*K)*D,(H/2-cam.Y*K)*D);c.imageSmoothingQuality='high';
 const fond=im.carte||im.petite;if(!fond)return;c.drawImage(fond,0,0,UW,UH);const px=sou.px,py=sou.py;
 // la mer respire
 c.strokeStyle='#4a2a12';c.lineCap='round';for(const v of vagues){const k=(t*v.v*.22+v.p)%1,a=sin(PI*k)*.55,x=v.x-k*16;c.globalAlpha=a;c.lineWidth=.9;c.beginPath();c.moveTo(x-v.l/2,v.y);c.quadraticCurveTo(x-v.l/4,v.y-1.8,x,v.y);c.quadraticCurveTo(x+v.l/4,v.y+1.6,x+v.l/2,v.y-.3);c.stroke()}
 // la rivière coule, les douves frémissent
 c.strokeStyle='#e4efe6';for(const e of eclats){const d=(e.d+t*e.v)%riv.T,[x,y,g]=riv.en(d),q=sin(PI*d/riv.T),ox=-sin(g)*e.o*.6,oy=cos(g)*e.o*.6;c.globalAlpha=.5*q;c.lineWidth=1;c.beginPath();c.moveTo(x+ox-cos(g)*5,y+oy-sin(g)*5);c.lineTo(x+ox+cos(g)*5,y+oy+sin(g)*5);c.stroke()}
 for(let i=0;i<7;i++){const a=.35+i*.4+sin(t*.35+i)*.09,x=990+cos(a)*120,y=462+sin(a)*42;c.globalAlpha=.34*(.5+.5*sin(t*1.1+i*1.9));c.beginPath();c.moveTo(x-6,y);c.lineTo(x+6,y+.6);c.stroke()}
 // le marais : des bulles sous la boue
 c.strokeStyle='#2c3a34';for(let i=0;i<4;i++){const k=(t*.16+i*.27)%1,x=[832,892,936,866][i],y=[822,846,806,858][i];c.globalAlpha=.45*(1-k)*min(1,k*8);c.lineWidth=.9;c.beginPath();c.ellipse(x,y,2+k*13,.8+k*4.4,0,0,TAU);c.stroke()}c.globalAlpha=1;
 // l'ombre des nuages glisse sur la terre
 c.save();c.globalCompositeOperation='multiply';for(const n of ciel){const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(96,70,44,.20)');g.addColorStop(.6,'rgba(96,70,44,.12)');g.addColorStop(1,'rgba(96,70,44,0)');c.save();c.translate(n.x+n.ox+26,n.y+n.oy+62*n.h);c.scale(n.w*.52,n.w*.15);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}c.restore();
 // l'encre invisible
 c.save();c.globalCompositeOperation='multiply';for(const s of secrets){const d=hypot(sou.x-s.x,sou.y-s.y),v=tactile?ez(sin(t*.23-s.p*.9)*2.2-1.1)*.6:sou.k*ez(1.55-d/95);s.k=v;pose(s.n,s.x,s.y,s.w,{a:.07+.86*s.k})}
 {const d=hypot(sou.x-250,(sou.y-196)*1.6),v=tactile?ez(sin(t*.23+2)*2.2-1.1)*.6:sou.k*ez(1.7-d/120);c.font='italic 600 17px Grenze,Georgia,serif';c.letterSpacing='1px';c.textAlign='center';c.fillStyle='#6d1a0c';c.globalAlpha=.035+.8*v;c.fillText('Ulhun en azrugon ur ideslost law.',250,204)}c.restore();c.globalAlpha=1;c.letterSpacing='0px';
 // le Colosse respire, et souffle dans son sommeil
 bouffee(196,376,3,t*.55,14,30,4.2,.55);
 // le feu du Val, la gueule du volcan
 c.save();c.globalCompositeOperation='lighter';const f=.8+.12*sin(t*9.1)+.08*sin(t*14.7+1);lueur(525,640,46*f+8,'255,128,34',.42*f);lueur(455,502,38+5*sin(t*1.3),'255,84,18',.40+.10*sin(t*1.9));c.restore();
 for(let i=0;i<6;i++){const k=(t*.35+i/6)%1;c.globalAlpha=(1-k)*.9;c.fillStyle=k<.4?'#ffd58a':'#ff7a2a';c.fillRect(525-9*k*k+sin(t*3+i*2)*3*k,632-34*k,1.5,1.5)}c.globalAlpha=1;
 bouffee(455,498,6,t*.7,74,46,9,.72);bouffee(547,640,3,t,26,18,3.6,.6);bouffee(466,594,3,t+4,26,18,3.4,.55);bouffee(604,625,3,t+7,24,18,3.4,.55);
 // le moulin tourne
 pose('ailes',384.5,681,64,{r:-t*.55});
 // le verre du désert accroche la lumière ; dans la Citadelle, rien ne bouge
 for(let i=0;i<9;i++){const[x,y]=[[598,164],[650,163],[718,140],[897,140],[941,150],[1009,200],[926,232],[628,212],[728,264]][i],k=(t*.13+i*.37)%1,a=k<.12?sin(PI*k/.12):0;if(a>0){c.globalAlpha=a*.95;c.strokeStyle='#fffdf0';c.lineWidth=1.1;const l=9*a;c.beginPath();c.moveTo(x-l,y);c.lineTo(x+l,y);c.moveTo(x,y-l*1.5);c.lineTo(x,y+l*1.5);c.stroke()}}c.globalAlpha=1;
 if(livre){const n=Math.floor(pas+1e-4);for(let i=max(0,n-2);i<n;i++)trace(etapes[i],1,i<n-1?.28:.55);if(n<10&&pas-n>.002)trace(etapes[n],pas-n,.95)}
 // les oiseaux
 c.strokeStyle='#2b160a';c.lineWidth=1.25;for(const b of voliers){const d=((t+b.t)*b.v)%(b.P.T*2.4);if(d<b.P.T)for(let i=0;i<b.n;i++){const j=i-(b.n-1)/2,[x,y]=b.P.en(d-abs(j)*15);c.globalAlpha=.85*min(1,d/60,(b.P.T-d)/60);oiseau(x+abs(j)*4,y+j*11,5.2-abs(j)*.3,t*7+i*1.3)}}c.globalAlpha=1;
 // les îles flottent au-dessus de la Mer des Brumes
 c.save();c.globalCompositeOperation='multiply';for(const i of iles){c.fillStyle='rgba(104,70,36,.20)';c.beginPath();c.ellipse(i.x-14,i.y+i.w*.86+(i.n==='cite'?66:28),i.w*.40,i.w*.075,0,0,TAU);c.fill()}c.restore();
 const br=(b,av)=>{const[x,y,w,n,p]=b;pose('nuage'+n,x+sin(t*.09+p)*26+px*(av?16:6),y+sin(t*.31+p)*3+py*(av?8:3),w,{a:av?.95:.75})};br(brume[4],0);
 for(const i of iles){const y=i.y+sin(t*.55+i.p)*i.h,x=i.x+px*9*i.o;i.X=x;i.Y=y+py*6*i.o;pose(i.n,x,i.Y,i.w,{r:sin(t*.38+i.p)*.008});
  if(i.n==='cite'){const h=i.w*1.338,fx=x+i.w*.268;for(let q=0;q<9;q++){const k=(t*.8+q/9)%1;c.globalAlpha=.75*sin(PI*k);c.strokeStyle='#f7fbf2';c.lineWidth=1;const Y=i.Y-h*.5+h*(.60+.20*k);c.beginPath();c.moveTo(fx+((q*37)%11-5)*.9,Y);c.lineTo(fx+((q*37)%11-5)*.9,Y+7);c.stroke()}c.globalAlpha=1}}
 br(brume[0],1);br(brume[1],1);br(brume[2],1);br(brume[3],1);
 // le navire d'Ysmé, du Mont-Creux aux îles, puis retour
 {const T=vol.T/15,q=(t+12)%(T*2+16),al_=q<T,d=al_?q*15:q>T+8&&q<T*2+8?vol.T-(q-T-8)*15:-1;if(d>=0){const[x,y]=vol.en(d),u=min(1,d/45,(vol.T-d)/45),b=sin(t*1.1)*3;c.save();c.globalCompositeOperation='multiply';c.fillStyle=`rgba(80,58,34,${.18*u})`;c.beginPath();c.ellipse(x+10,y+74,20,4.5,0,0,TAU);c.fill();c.restore();pose('navire',x+px*8,y+b+py*5,54*(.6+.4*u),{a:u,fx:!al_,r:sin(t*.8)*.03})}}
 // la rose des vents et le titre
 pose('rose',1372,866,176,{r:sin(t*.21)*.045+px*.03});
 surArc('Monts de Mikdrazil',arcMonts,19,3.2);for(const n of T_)nom(n[0],n[1],n[2],n[3],n[4],n[4]?'.6px':'.3px');
 if(!livre){pose('losange',250,72,68,{a:1});c.save();c.globalCompositeOperation='lighter';lueur(250,72,24,'255,120,30',.20+.12*sin(t*1.5));c.restore();nom('ONDRHAL',250,172,62,0,'9px')}
 // les nuages passent, et s'écartent devant la main
 for(const n of ciel){const o=(livre?.55:.96)*n.a;pose(n.n,n.x+n.ox+px*22*n.h,n.y+n.oy+sin(t*.25+n.p)*3+py*12*n.h,n.w,{a:o*(1-.62*n.e)})}
 if(t0!==null){const k=(t-t0)/2.6;if(k<1)for(const n of ouvre){const e=ez(k)*k;pose(n.n,n.x+n.dx*e,n.y+n.dy*e,n.w*(1+e*.35),{a:min(1,(1-k)*2.6)})}}else for(const n of ouvre)pose(n.n,n.x,n.y,n.w);
 // la flamme que l'on tient
 if(sou.k>.01&&!livre){c.save();c.globalCompositeOperation='soft-light';lueur(sou.x,sou.y,170,'255,226,150',.75*sou.k);c.restore()}}
// ---------- les losanges cliquables suivent la carte
const pts=[...C.querySelectorAll('.point')].map(e=>({e,x:+e.dataset.x,y:+e.dataset.y,i:e.dataset.ile})),rep=C.querySelector('.repere'),repP={x:526,y:574};
const place=t=>{for(const p of pts){const q=p.i?iles[2]:null,[x,y]=proj(q&&q.X?p.x+q.X-q.x:p.x,(q&&q.Y?p.y+q.Y-q.y:p.y));p.e.style.transform=`translate(${x}px,${y}px)`}if(rep){const[x,y]=proj(repP.x,repP.y);rep.style.transform=`translate(${x}px,${y}px)`}};
// ---------- boucle
let vis=false,vu=0,raf=0,der=0,T=0;const reveil=()=>{if(!raf&&vis&&!document.hidden){der=performance.now();raf=requestAnimationFrame(tour)}};
function tour(ms){raf=0;if(!vis||document.hidden)return;const dt=min(.05,(ms-der)/1000);if(dt<.012&&!calme){raf=requestAnimationFrame(tour);return}der=ms;T+=calme?0:dt;if(t0===null&&prets&&vu)t0=T;
 for(const k of['x','y','z']){const s=k==='z'?1:1;vit[k]+=(16*(but[k]-cam[k])-8*vit[k])*dt*s;cam[k]+=vit[k]*dt;if(calme){cam[k]=but[k];vit[k]=0}}if(!livre&&but.z===1&&abs(cam.z-1)<.0005)cam.z=1;pas+=(pasB-pas)*min(1,dt*1.3);if(calme)pas=pasB;
 sou.k+=((sou.a?1:0)-sou.k)*min(1,dt*4);sou.x+=(sou.tx-sou.x)*min(1,dt*9);sou.y+=(sou.ty-sou.y)*min(1,dt*9);const ax=sou.a?(sou.tx-750)/750:0,ay=sou.a?(sou.ty-500)/500:0;sou.px+=(-ax-sou.px)*min(1,dt*2.4);sou.py+=(-ay-sou.py)*min(1,dt*2.4);
 for(const n of ciel){n.x-=n.v*dt;if(n.x<-n.w*.6){n.x=UW+n.w*.6;n.ox=n.oy=0}const dx=n.x+n.ox-sou.x,dy=(n.y+n.oy-sou.y)*1.6,d=hypot(dx,dy)||1,r=n.w*.62+30,f=sou.k*max(0,1-d/r);n.ox+=(dx/d*f*90-n.ox*.6)*dt*2;n.oy+=(dy/d*f*46-n.oy*.6)*dt*2;n.e=(n.e||0)+(f-(n.e||0))*min(1,dt*5)}
 dessine(T);place(T);if(!calme||abs(but.x-cam.x)>.1)raf=requestAnimationFrame(tour)}
// ---------- la main
if(!tactile&&!livre){C.addEventListener('pointermove',e=>{const b=C.getBoundingClientRect(),[x,y]=inv(e.clientX-b.left,e.clientY-b.top);sou.tx=x;sou.ty=y;if(!sou.a){sou.x=x;sou.y=y}sou.a=1});C.addEventListener('pointerleave',()=>sou.a=0)}
for(const p of pts){const on=()=>{if(tactile)return;const z=1.28;but.z=z;but.x=p.x-(p.x-750)/z;but.y=p.y-(p.y-500)/z;reveil()},off=()=>{but.x=750;but.y=500;but.z=1};p.e.addEventListener('pointerenter',on);p.e.addEventListener('pointerleave',off);p.e.addEventListener('focus',on);p.e.addEventListener('blur',off)}
// ---------- la lecture : à chaque chapitre la carte glisse vers le lieu
if(livre){const L={monde:[750,500,1,'Ondrhal'],valbrume:[526,660,1.9,'Val-de-Brume',526,574],montcreux:[318,540,1.9,'Mont-Creux, monts de Mikdrazil',330,540],plaines:[824,614,1.8,'Plaines de Mirodir',812,536],murmures:[634,462,1.7,'Forêt des Murmures',628,352],hautgarde:[990,392,1.7,'Hautgarde',985,236],nuages:[1330,250,1.6,'Îles Célestes',1410,100],corvel:[888,814,1.9,'Marais de Corvel',984,772],citadelle:[782,180,1.7,'Citadelle Immobile',852,96]},nm=document.getElementById('lieuNom');let un=1;
 const va=e=>{const l=L[e.dataset.lieu]||L.monde;but.x=l[0];but.y=l[1];but.z=l[2];pasB=palier(+e.dataset.route||0);nm.textContent=l[3];if(l[4]){repP.x=l[4];repP.y=l[5]}rep.style.opacity=l[4]?1:0;if(un){un=0;Object.assign(cam,but);pas=pasB}reveil()};
 const io=new IntersectionObserver(E=>E.forEach(e=>e.isIntersecting&&va(e.target)),{rootMargin:'-42% 0px -52% 0px'});document.querySelectorAll('.ch').forEach(e=>io.observe(e));const f=document.querySelector('.ch');if(f)va(f);
 const fe=document.querySelector('.feuille');if(fe)new ResizeObserver(()=>fe.style.setProperty('--l',fe.clientWidth+'px')).observe(fe)}
else if(C.parentElement.scrollWidth>C.parentElement.clientWidth+4)C.parentElement.scrollLeft=(C.parentElement.scrollWidth-C.parentElement.clientWidth)*.34;
taille();new ResizeObserver(taille).observe(C);document.addEventListener('visibilitychange',reveil);new IntersectionObserver(e=>{vis=e[0].isIntersecting;reveil()},{rootMargin:'120px'}).observe(C);new IntersectionObserver(e=>{if(e[0].isIntersecting)vu=1},{threshold:.3}).observe(C);
charge('petite','carte-m.webp').then(()=>{C.classList.add('vive');reveil()});Promise.all([...NOMS.map(n=>charge(n,n+'.webp')),document.fonts?.load('900 20px Grenze'),document.fonts?.load('italic 600 20px Grenze')]).then(()=>{prets=1;reveil();if(W*D*(livre?1.9:1)>1300)charge('carte','carte.webp').then(reveil)});
if(/essai/.test(location.search))window.CARTE={cam,but,sou,va:t=>T=t,ciel}})();
