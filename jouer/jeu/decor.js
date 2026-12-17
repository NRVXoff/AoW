// ===== AoW – décor et affichage : sol en couches, arbres, bâtiments, rempart, projectiles, personnages =====
// Chaque élément est dessiné une fois dans une petite image en mémoire, puis réutilisé.
// Pour le remplacer par une vraie illustration : dépose un PNG transparent dans a-remplacer/decor/ (noms dans LISEZMOI.txt).
const O='#16100b',CV={},DEC={};
const deco=n=>{if(!(n in DEC)){DEC[n]=null;const i=new Image();i.onload=()=>DEC[n]=i;i.onerror=()=>{};i.src='a-remplacer/decor/'+n+'.png'}return DEC[n]};
const cvs=(k,w,h,fn)=>{if(!CV[k]){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);x.translate(w/2,h-6);x.lineJoin=x.lineCap='round';fn(x);CV[k]={c,w,h}}return CV[k]};
const put=(X,k,x,y,fl,w,h,fn,ht)=>{const d=deco(k.replace(/_.*/,''));X.save();X.translate(x,y);if(fl)X.scale(-1,1);if(d){const s=ht/d.height;X.drawImage(d,-d.width*s/2,-ht,d.width*s,ht)}else{const q=cvs(k,w,h,fn);X.drawImage(q.c,-q.w/2,-(q.h-6),q.w,q.h)}X.restore()};
const sh=(x,p,c,lw=2.4)=>{x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();if(c){x.fillStyle=c;x.fill()}if(lw){x.lineWidth=lw;x.strokeStyle=O;x.stroke()}};
const rond=(x,cx,cy,r,c,lw=2.4)=>{x.beginPath();x.arc(cx,cy,r,0,7);if(c){x.fillStyle=c;x.fill()}if(lw){x.lineWidth=lw;x.strokeStyle=O;x.stroke()}};
const trait=(x,a,b,c,d,col,lw=1.4)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.strokeStyle=col;x.lineWidth=lw;x.stroke()};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const chaume=(x,p,n=14)=>{sh(x,p,'#d8a94a');const R=rnd(p[0][0]*7+91|0||5),ax=p[0],bl=p[p.length-1],br=p[1];x.save();x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.clip();for(let i=0;i<n*3;i++){const t=R(),u=R(),X0=bl[0]+(br[0]-bl[0])*t,Y0=bl[1],X1=ax[0]+(X0-ax[0])*.25,Y1=ax[1]+(Y0-ax[1])*.25,a=u*.7;trait(x,X1+(X0-X1)*a,Y1+(Y0-Y1)*a,X1+(X0-X1)*(a+.25),Y1+(Y0-Y1)*(a+.25),R()<.5?'#b07f2c':'#f0cf7a',1.2)}x.restore()};
const planches=(x,x0,y0,w,h,c='#8a5a2b')=>{sh(x,[[x0,y0],[x0+w,y0],[x0+w,y0+h],[x0,y0+h]],c);for(let i=x0+7;i<x0+w-2;i+=8)trait(x,i,y0+2,i,y0+h-2,'#5e3b1a',1.1);const R=rnd(w*13+h|0);for(let i=0;i<w/9;i++)rond(x,x0+4+R()*(w-8),y0+4+R()*(h-8),1,'#5e3b1a',0)};
const pieu=(x,cx,h,w=9,c='#7a4b22')=>{sh(x,[[cx-w/2,0],[cx-w/2,-h+8],[cx,-h],[cx+w/2,-h+8],[cx+w/2,0]],c);trait(x,cx-1,-h+12,cx-1,-3,'#5e3b1a',1.1);sh(x,[[cx-w/2+1,-h+8],[cx,-h+1],[cx+w/2-1,-h+8]],'#e8d6b0',0)};
const pierres=(x,x0,x1,y,n,r=6)=>{const R=rnd((x0*31+x1)|0||3);for(let i=0;i<n;i++){const cx=x0+(x1-x0)*(i+.5)/n,rr=r*(.8+R()*.5);x.beginPath();x.ellipse(cx,y-rr*.6,rr*1.25,rr,0,0,7);x.fillStyle=R()<.5?'#8a8378':'#a39b8c';x.fill();x.lineWidth=2;x.strokeStyle=O;x.stroke();trait(x,cx-rr*.5,y-rr*.9,cx+rr*.2,y-rr*1.1,'#c9c2b4',1.2)}};
const ART={
 arbre:(v,l)=>x=>{const k=.7+.3*l/3,R=rnd(v*97+11);sh(x,[[-9,0],[-5,-26],[-4,-60*k],[4,-60*k],[5,-26],[10,0],[4,-3],[-3,-3]],'#7a4b22');trait(x,-2,-8,-1,-50*k,'#5e3b1a');trait(x,3,-6,2,-40*k,'#9a6a3a');
  if(v%3==1){const B=[[0,-92,30],[-24,-74,22],[24,-76,22],[-12,-104,20],[14,-108,19],[0,-66,24]].map(b=>[b[0]*k,b[1]*k,b[2]*k]);B.forEach(b=>rond(x,b[0],b[1],b[2]+2.2,O,0));B.forEach(b=>rond(x,b[0],b[1],b[2],'#3f7f3a',0));B.forEach(b=>rond(x,b[0]-b[2]*.25,b[1]-b[2]*.3,b[2]*.6,'#5aa04a',0));for(let i=0;i<16;i++)rond(x,(R()*70-35)*k,(-60-R()*60)*k,2+R()*2,R()<.5?'#2f6b34':'#79bb5a',0);[[-14,-70],[10,-88],[20,-62]].forEach(a=>rond(x,a[0]*k,a[1]*k,2.6,'#d9482b',1))}
  else{const hh=(v%3==2?150:130)*k,n=v%3==2?5:4;for(let i=0;i<n;i++){const t=i/n,y0=-28-(hh-40)*t,w=(46-30*t)*k,y1=y0-(hh-28)/n-14,p=[[0,y1]];for(let j=0;j<=6;j++)p.push([w-j*w/3,y0-(j%2?7:0)]);sh(x,p,i%2?'#346f37':'#2f6b3a');x.save();x.beginPath();p.forEach((q,m)=>m?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.clip();sh(x,[[0,y1],[-w,y0],[-w*.35,y0],[0,y1+12]],'#4f9a4a',0);x.restore();trait(x,-w*.5,y0-10,-w*.2,y0-18,'#79bb5a',1.3)}}},
 souche:()=>x=>{sh(x,[[-10,0],[-7,-14],[7,-14],[11,0]],'#7a4b22');x.beginPath();x.ellipse(0,-14,7,3,0,0,7);x.fillStyle='#d9b77e';x.fill();x.lineWidth=2;x.strokeStyle=O;x.stroke();rond(x,0,-14,2.6,null,1);[-16,15].forEach(a=>sh(x,[[a,0],[a+3,-9],[a+6,0]],'#4f9a4a',1.5))},
 maison:()=>x=>{sh(x,[[-24,0],[-24,-26],[24,-26],[24,0]],'#c9935a');for(let i=-18;i<24;i+=12)trait(x,i,-24,i,-2,'#a8763f',1.2);[-24,24].forEach(a=>sh(x,[[a-3,0],[a-3,-30],[a+3,-30],[a+3,0]],'#7a4b22',2));
  sh(x,[[-7,0],[-7,-17],[0,-21],[7,-17],[7,0]],'#2a1a10');sh(x,[[-9,0],[-9,-18],[-6,-18],[-6,0]],'#7a4b22',1.6);sh(x,[[6,0],[6,-18],[9,-18],[9,0]],'#7a4b22',1.6);rond(x,15,-15,3.4,'#ffcf5a',1.6);
  chaume(x,[[0,-64],[34,-22],[-34,-22]]);chaume(x,[[0,-66],[20,-40],[-20,-40]],8);sh(x,[[-3,-64],[0,-72],[3,-64]],'#7a4b22',2);pierres(x,-27,27,1,6,5)},
 ferme:()=>x=>{planches(x,-40,-40,80,40);sh(x,[[-14,0],[-14,-28],[14,-28],[14,0]],'#6b4423');trait(x,0,-28,0,0,O,2);trait(x,-13,-27,-1,-1,'#4a2f17',2);trait(x,13,-27,1,-1,'#4a2f17',2);
  chaume(x,[[0,-78],[52,-36],[-52,-36]],18);sh(x,[[-8,-46],[-8,-58],[8,-58],[8,-46]],'#2a1a10');trait(x,0,-58,0,-46,'#7a4b22',2);
  [[-58,0,11],[-46,-1,9],[-52,-16,9]].forEach(b=>{rond(x,b[0],b[1]-b[2],b[2],'#e3bd55');rond(x,b[0],b[1]-b[2],b[2]*.55,null,1.2);rond(x,b[0],b[1]-b[2],b[2]*.2,'#b07f2c',0)});
  sh(x,[[48,0],[46,-12],[52,-18],[58,-12],[57,0]],'#cdb38a');trait(x,48,-12,57,-12,'#7a4b22',2);trait(x,62,0,60,-36,'#7a4b22',2.5);[-3,0,3].forEach(a=>trait(x,60,-36,60+a,-46,'#9b9a96',1.6));pierres(x,-42,42,1,8,4)},
 caserne:()=>x=>{for(let i=-50;i<=50;i+=10)if(Math.abs(i)>14)pieu(x,i,52+((i*7)%9+9)%9,10);sh(x,[[-16,0],[-16,-58],[16,-58],[16,0]],'#3a2616');sh(x,[[-20,0],[-20,-62],[-14,-62],[-14,0]],'#7a4b22');sh(x,[[14,0],[14,-62],[20,-62],[20,0]],'#7a4b22');sh(x,[[-24,-58],[-24,-68],[24,-68],[24,-58]],'#8a5a2b');
  rond(x,0,-63,6,'#e8e0cf');rond(x,-2.2,-64,1.3,O,0);rond(x,2.2,-64,1.3,O,0);trait(x,-2,-59,2,-59,O,1.2);
  [[-36,-24,'#b3261e'],[36,-24,'#c98a2b']].forEach(s=>{rond(x,s[0],s[1],10,s[2]);rond(x,s[0],s[1],3,'#d8c9a8',1.5);trait(x,s[0]-7,s[1],s[0]+7,s[1],O,1.2)});
  trait(x,-44,-2,-30,-50,'#7a4b22',3);trait(x,-30,-2,-44,-50,'#7a4b22',3);rond(x,-29,-52,4.5,'#9b9a96',2);rond(x,-45,-52,4.5,'#9b9a96',2);
  trait(x,58,0,58,-100,'#7a4b22',3.5);trait(x,58,0,58,-100,O,.6);sh(x,[[58,-98],[86,-92],[78,-84],[88,-74],[58,-70]],'#b3261e');sh(x,[[66,-90],[72,-84],[66,-78]],'#f2c230',1);pierres(x,-52,52,1,10,4)},
 hutte:()=>x=>{trait(x,-10,-96,22,0,'#7a4b22',3);trait(x,10,-96,-22,0,'#7a4b22',3);sh(x,[[0,-86],[36,0],[-36,0]],'#a8794a');sh(x,[[0,-86],[-36,0],[-14,0]],'#8f633a',0);trait(x,0,-86,-14,0,'#6b4423',1.2);trait(x,0,-86,16,0,'#6b4423',1.2);
  sh(x,[[-8,0],[0,-30],[8,0]],'#2a1a10');x.strokeStyle='#3fb8a8';x.lineWidth=2;x.beginPath();x.arc(15,-30,6,0,5.2);x.stroke();x.beginPath();x.arc(-15,-26,4,1,6.6);x.stroke();[[-6,-56],[0,-60],[6,-56]].forEach(q=>rond(x,q[0],q[1],1.8,'#e8d6b0',0));
  [[-12,-98,'#3fb8a8'],[12,-98,'#e8e0cf']].forEach(q=>sh(x,[[q[0],q[1]],[q[0]-3,q[1]-13],[q[0]+3,q[1]-11]],q[2],1.4));
  trait(x,-46,0,-46,-44,'#7a4b22',3);rond(x,-46,-48,7,'#e8e0cf');rond(x,-48.5,-49,1.6,O,0);rond(x,-43.5,-49,1.6,O,0);trait(x,-52,-54,-56,-62,'#e8e0cf',2.5);trait(x,-40,-54,-36,-62,'#e8e0cf',2.5);
  x.beginPath();x.ellipse(46,-9,10,8,0,0,Math.PI);x.fillStyle='#2e2a28';x.fill();x.lineWidth=2.2;x.strokeStyle=O;x.stroke();x.beginPath();x.ellipse(46,-9,10,3,0,0,7);x.fillStyle='#5dff9b';x.fill();x.stroke();const g=x.createRadialGradient(46,-16,0,46,-16,22);g.addColorStop(0,'#5dff9b88');g.addColorStop(1,'#5dff9b00');x.fillStyle=g;x.fillRect(24,-40,44,40);[[40,-22],[50,-30],[45,-40]].forEach(q=>rond(x,q[0],q[1],2,'#b8ffd0',0));pierres(x,34,58,1,3,4)},
 enclos:()=>x=>{[[-20,-66,.5],[4,-72,.2],[28,-64,-.2]].forEach(r=>{x.beginPath();x.moveTo(r[0]-16,0);x.quadraticCurveTo(r[0]-18+r[2]*10,r[1],r[0]+14,r[1]+10);x.lineWidth=8.5;x.strokeStyle=O;x.stroke();x.lineWidth=5;x.strokeStyle='#e8e0cf';x.stroke()});
  x.beginPath();x.ellipse(26,-6,22,8,0,0,7);x.fillStyle='#c9a04a';x.fill();x.lineWidth=2.4;x.strokeStyle=O;x.stroke();for(let i=0;i<12;i++)trait(x,8+i*3.2,-4,12+i*3,-11,'#8f6c2a',1.2);[[18,-13],[28,-15],[37,-12]].forEach(e=>{x.beginPath();x.ellipse(e[0],e[1],5,6.5,0,0,7);x.fillStyle='#f1ead8';x.fill();x.lineWidth=1.8;x.strokeStyle=O;x.stroke();rond(x,e[0]-1,e[1]-1,1,'#9fb7a0',0)});
  for(let i=-66;i<=66;i+=22)pieu(x,i,34+((i*5)%7+7)%7,8);trait(x,-66,-14,66,-14,'#5e3b1a',5);trait(x,-66,-14,66,-14,'#8a5a2b',3);trait(x,-66,-26,66,-26,'#5e3b1a',5);trait(x,-66,-26,66,-26,'#8a5a2b',3);
  trait(x,-48,0,-48,-56,'#7a4b22',3);trait(x,-48,-56,-34,-56,'#7a4b22',3);sh(x,[[-38,-54],[-30,-44],[-34,-34],[-42,-40]],'#b3432e');trait(x,-36,-52,-36,-44,'#e8e0cf',2)},
 palissade:()=>x=>{trait(x,10,-4,40,-34,O,7);trait(x,10,-4,40,-34,'#7a4b22',4.5);trait(x,6,-2,38,-14,O,7);trait(x,6,-2,38,-14,'#7a4b22',4.5);[[41,-35],[39,-15]].forEach(q=>rond(x,q[0],q[1],2,'#e8d6b0',0));
  [[-20,58],[-10,66],[0,61],[10,68],[20,57]].forEach(q=>pieu(x,q[0],q[1],11));trait(x,-25,-22,25,-22,'#c9b38a',3);trait(x,-25,-42,25,-42,'#c9b38a',3);rond(x,-2,-32,9,'#b3261e');rond(x,-2,-32,2.6,'#d8c9a8',1.4);pierres(x,-26,26,1,5,4)},
 muraille:()=>x=>{sh(x,[[-26,0],[-24,-78],[24,-78],[26,0]],'#8a8378');const R=rnd(77);for(let y=-70;y<0;y+=13){trait(x,-25,y,25,y,'#5f594f',1.4);for(let i=-24+((y/13)%2?6:0);i<26;i+=14)trait(x,i,y,i,y+13,'#5f594f',1.4)}for(let i=0;i<9;i++)rond(x,-20+R()*40,-70+R()*66,1.3+R()*2,R()<.5?'#a39b8c':'#6f695e',0);
  [-24,-8,8].forEach(a=>sh(x,[[a,-78],[a,-92],[a+12,-92],[a+12,-78]],'#9a9285'));sh(x,[[-28,-78],[28,-78],[28,-74],[-28,-74]],'#6f695e',2);[[-16,-12],[4,-30],[-6,-52]].forEach(q=>rond(x,q[0],q[1],3.4,'#5f8f3a',0));
  trait(x,30,-40,30,-60,'#7a4b22',3);sh(x,[[26,-60],[30,-72],[34,-60]],'#ff9a2e',1.6);const g=x.createRadialGradient(30,-64,0,30,-64,20);g.addColorStop(0,'#ffb02e77');g.addColorStop(1,'#ffb02e00');x.fillStyle=g;x.fillRect(10,-84,40,40);
  trait(x,22,-2,44,-22,O,7);trait(x,22,-2,44,-22,'#7a4b22',4.5);rond(x,45,-23,2,'#e8d6b0',0);pierres(x,-30,30,1,6,5)},
 mine:()=>x=>{[[-40,0,26,30],[34,0,24,26],[-10,-8,40,42],[-58,0,15,14],[58,0,13,12]].forEach(b=>{x.beginPath();x.ellipse(b[0],b[1],b[2],b[3],0,Math.PI,0);x.closePath();x.fillStyle='#8a8378';x.fill();x.lineWidth=2.6;x.strokeStyle=O;x.stroke();trait(x,b[0]-b[2]*.5,b[1]-b[3]*.7,b[0]-b[2]*.1,b[1]-b[3]*.9,'#c9c2b4',1.6);trait(x,b[0]+b[2]*.3,b[1]-b[3]*.3,b[0]+b[2]*.5,b[1]-b[3]*.6,'#5f594f',1.4)});
  x.beginPath();x.ellipse(0,0,19,30,0,Math.PI,0);x.closePath();x.fillStyle='#120c08';x.fill();sh(x,[[-25,0],[-23,-34],[-17,-34],[-18,0]],'#7a4b22');sh(x,[[18,0],[17,-34],[23,-34],[25,0]],'#7a4b22');sh(x,[[-29,-33],[-29,-41],[29,-41],[29,-33]],'#8a5a2b');
  trait(x,0,-33,0,-26,O,1.4);sh(x,[[-4,-26],[4,-26],[3,-17],[-3,-17]],'#ffcf5a',1.6);const g=x.createRadialGradient(0,-21,0,0,-21,24);g.addColorStop(0,'#ffcf5a77');g.addColorStop(1,'#ffcf5a00');x.fillStyle=g;x.fillRect(-24,-45,48,48);
  sh(x,[[44,-4],[42,-18],[70,-18],[68,-4]],'#7a4b22');rond(x,49,-3,4,'#3a2616');rond(x,63,-3,4,'#3a2616');[[48,-20,4],[55,-23,5],[62,-20,4],[58,-17,3]].forEach(q=>rond(x,q[0],q[1],q[2],'#f2c230',1.6));[[-34,-14],[30,-24],[-52,-6]].forEach(q=>rond(x,q[0],q[1],2.2,'#f2c230',1))},
 buisson:()=>x=>{[[-10,-7,9],[2,-11,11],[12,-6,8]].forEach(b=>rond(x,b[0],b[1],b[2]+2,O,0));[[-10,-7,9],[2,-11,11],[12,-6,8]].forEach(b=>rond(x,b[0],b[1],b[2],'#3f7f3a',0));[[-12,-10,5],[0,-15,6]].forEach(b=>rond(x,b[0],b[1],b[2],'#5aa04a',0));[[-6,-8],[6,-13],[13,-6]].forEach(q=>rond(x,q[0],q[1],2,'#d9482b',.8))},
 rocher:()=>x=>pierres(x,-14,14,1,2,8),
 fleurs:()=>x=>[[-8,'#ffd84a'],[0,'#ff7a9a'],[8,'#fff']].forEach((q,i)=>{trait(x,q[0],0,q[0]+1,-9-i*2,'#3f7f3a',1.6);rond(x,q[0]+1,-10-i*2,2.8,q[1],1)}),
 champi:()=>x=>[[-5,8,5],[5,5,3.6]].forEach(q=>{sh(x,[[q[0]-1.5,0],[q[0]-1.5,-q[1]],[q[0]+1.5,-q[1]],[q[0]+1.5,0]],'#f1ead8',1.4);x.beginPath();x.ellipse(q[0],-q[1],q[2],q[2]*.75,0,Math.PI,0);x.closePath();x.fillStyle='#c9482b';x.fill();x.lineWidth=1.6;x.strokeStyle=O;x.stroke();rond(x,q[0]-1,-q[1]-2,1,'#fff',0)}),
 herbe:()=>x=>[-9,-5,-1,3,7].forEach((a,i)=>sh(x,[[a-2,0],[a+(i%2?3:-2),-9-i%3*3],[a+2,0]],i%2?'#5aa04a':'#4f9a4a',1.2)),
 os:()=>x=>{trait(x,-12,-2,10,-6,O,5.5);trait(x,-12,-2,10,-6,'#e8e0cf',3);rond(x,-12,-2,2.6,'#e8e0cf',1.4);rond(x,10,-6,2.6,'#e8e0cf',1.4);rond(x,-2,-10,5,'#e8e0cf',1.8);rond(x,-3.5,-11,1.2,O,0);rond(x,-.3,-11,1.2,O,0)},
 lance:()=>x=>{trait(x,-6,0,8,-26,O,4);trait(x,-6,0,8,-26,'#7a4b22',2.2);sh(x,[[6,-24],[12,-34],[11,-23]],'#9b9a96',1.4);sh(x,[[-14,0],[-10,-10],[-2,-12],[0,0]],'#b3261e',1.6)}};
const DIM={mine:[160,62,60]}; // largeur, hauteur de l'image dessinée, hauteur d'un PNG de remplacement
const pose=(X,k,x,fl)=>{X.save();X.translate(x,GY+3);X.scale(1.5,1.5);put(X,k,0,0,fl,DIM[k][0],DIM[k][1],ART[k](),DIM[k][2]);X.restore()}; // entrée de mine à l'échelle des personnages
// bâtiments illustrés (assets/bat/) : hauteur à l'écran. Un PNG du même nom dans a-remplacer/decor/ les remplace.
const BIMG={hutte:['hutte',303],maison1:['maison1',316],maison2:['maison2',326],caserne:['caserne',215],armurerie:['armurerie',195],grenier:['grenier',230],mare:['mare',125],ferme:['ferme',309],forge:['forge',205],ecurie:['ecurie',158],mur:['barricade',230]}; // hauteurs à l'échelle des personnages (72 px) ; la largeur suit toujours les proportions de l'image
const BIMG_W=k=>{if(k=='ferme'&&typeof FERME!='undefined')return FERME.Wt;const key=typeof k=='number'?'maison'+k:k,im=bimg(key),h=BIMG[key][1];return im.width?im.width*h/im.height:h*.95};
const bimg=k=>deco(k)||Spr.img('assets/bat/'+BIMG[k][0]+'.webp');
// dessine un bâtiment ; p<1 = en chantier : fondations, puis il monte par paliers à chaque coup de marteau, derrière un échafaudage
const batiment=(X,k,x,fl,p=1,sc=1,py=PIED_K[k]??PIED)=>{const im=bimg(k);if(!im.width)return[0,0];const neuf=k=='ferme'&&typeof fermeDessin=='function',h=neuf?FERME.Ht*sc:BIMG[k][1]*sc,w=neuf?FERME.Wt*sc:im.width*h/im.height,y=GY+py,dr=()=>neuf?fermeDessin(X):X.drawImage(im,-w/2,-h,w,h); // ferme : grange dessinée par le moteur (jeu/ferme.js)
 X.save();X.translate(x,y);if(fl)X.scale(-1,1);
 if(p>=1){dr();if(typeof stockDedans=='function'&&k.startsWith('entrepot'))stockDedans(X,k,w,h)}else{const q=Math.max(.1,Math.round(p*10)/10),hh=h*q;
  X.fillStyle='#5d4027';X.strokeStyle=O;X.lineWidth=1.5;X.beginPath();X.ellipse(0,-2,w*.46,5,0,0,7);X.fill();X.stroke(); // terre retournée
  X.save();X.beginPath();X.rect(-w/2,-hh,w,hh);X.clip();dr();X.restore();
  const e=w*.4,t=Math.min(h*.96,hh+16);X.strokeStyle=O;X.lineWidth=4.4;const sc_=()=>{X.beginPath();[-e,e].forEach(o=>{X.moveTo(o,0);X.lineTo(o,-t)});for(let yy=14;yy<t;yy+=24){X.moveTo(-e-4,-yy);X.lineTo(e+4,-yy)}X.moveTo(-e,-2);X.lineTo(e,-Math.min(t,26));X.stroke()};sc_();X.strokeStyle='#9a6a3a';X.lineWidth=2.2;sc_();
  X.fillStyle='#8a5a2b';X.strokeStyle=O;X.lineWidth=1.2;[[-e-16,0],[-e-9,0],[-e-13,-5]].forEach(([a,b])=>{X.beginPath();X.ellipse(a,b-3,5,3,0,0,7);X.fill();X.stroke()})} // tas de rondins
 X.restore();return[w,h]};
const chantier=(X,h,fl)=>batiment(X,h.k=='maison'?'maison'+(h.v||1):h.k,h.x,fl,h.done?1:h.p);
// arbres illustrés (assets/arbres/) : t1 pommier, t3 feuillu, t5 chêne, t2 t4 t6 sapins ; n1 = feuillu nu, n2 = sapin nu.
// Animés par le moteur : vent, secousse à chaque coup de hache, feuillage qui se dégarnit, chute quand il est abattu.
// Puis la SOUCHE et le TRONC COUPÉ (s1-s6, sn1-sn2) restent au sol, du côté où l'arbre est tombé, jusqu'à ce que l'arbre repousse.
const AY=GY-13,SOUCHE_K=.6; // AY : ligne où les arbres sont plantés (rang du fond du plateau) ; SOUCHE_K : taille de la souche et du tronc coupé (1 = taille d'origine)
const ENF=.1,VENT=5,TRANCHES=10; // ENF : part du bas de l'image enterrée (les racines passent SOUS le sol) ; VENT : déplacement de la cime en px ; TRANCHES : l'arbre est dessiné en tranches horizontales pour plier (le pied ne bouge pas, la cime oui)
const TK=.5; // TAILLE DES ARBRES : pixels d'écran par pixel d'image (monte-le pour des arbres plus grands, baisse-le pour des plus petits)
// par type d'arbre : [arbre, arbre nu, souche+tronc, souche+tronc nu (sans feuilles), échelle de la souche, échelle de la souche nue]
const ARB=[['t1','n1','s1','sn1',1.194,1.265],['t2','n2','s2','sn2',1.311,1.354],['t3','n1','s3','sn1',1.215,1.265],['t4','n2','s4','sn2',1.341,1.354],['t5','n1','s5','sn1',1.248,1.265],['t6','n2','s6','sn2',1.380,1.354]],aimg=i=>teinte(Spr.img('assets/arbres/'+i+'.webp'),'a'+i);
const arbre=(X,n)=>{const A=ARB[n.v%6],I=aimg(A[0]),B=aimg(A[1]);if(!I.width||!B.width)return;const t=M.t,r=n.q/n.mq,fl=n.v%2?-1:1,hI=I.height*TK*(n.e||1),hB=B.height*TK*(n.e||1),
  des=(im,h,rot,a,sc=1,pl=0)=>{const w=im.width*h/im.height,hv=h*(1-ENF);X.save();X.translate(n.x,AY);X.rotate(rot);X.scale(fl*sc,sc);X.globalAlpha=a;
   if(!pl){X.beginPath();X.rect(-w,-h,2*w,h);X.clip();X.drawImage(im,-w/2,-hv,w,h)} // d'un bloc (chute, repousse) : tout ce qui est sous le sol est coupé
   else{const sv=im.height*(1-ENF)/TRANCHES,dv=hv/TRANCHES;for(let i=0;i<TRANCHES;i++){const u=(i+.5)/TRANCHES;X.drawImage(im,0,sv*(TRANCHES-1-i),im.width,sv,-w/2+pl*u*u*fl,-dv*(i+1),w,dv+.7)}} // plié : chaque tranche se décale un peu plus que celle du dessous
   X.restore()},
  reste=a=>{if(a<=0)return;const nu=hs_(n.x,n.k|0)>.7,P=aimg(nu?A[3]:A[2]);if(!P.width)return;const h=P.height*TK*(nu?A[5]:A[4])*SOUCHE_K,w=P.width*h/P.height;X.save();X.globalAlpha=a;X.translate(n.x,AY+1);X.scale((n.sd||1)<0?-1:1,1);X.beginPath();X.rect(-w,-h,2*w,h);X.clip();X.drawImage(P,-w/2,-h*.88,w,h);X.restore()}; // la souche est au centre de l'image, le tronc coupé part du côté de la chute (3 fois sur 10 : tronc nu)
 ombre(X,n.x,AY-2,(r<=0?20:34)*(n.e||1),.3);
 if(r<=0){const tb=n.tb||0;if(!n.nosouche)reste(n.reg>=14?Math.min(1,Math.max(0,(tb-.9)/.4)):Math.max(0,1-(1-n.reg/14)*2)); // la souche apparaît quand l'arbre touche le sol, et s'efface pendant la repousse
  if(tb<1.25){const k=Math.min(1,tb/1.05),a=k*k*1.5*(n.sd||1)+(tb>1.05?Math.sin((tb-1.05)*30)*.03:0);des(n.nosouche?I:B,n.nosouche?hI:hB,a,tb>.95?Math.max(0,1-(tb-.95)/.3):1)} // l'arbre bascule et tombe (un arbre de décor abattu par une construction garde son feuillage et ne laisse pas de souche)
  else if(n.reg<14){const k=1-n.reg/14;des(I,hI,Math.sin(t*1.3+n.x)*.02,Math.min(1,k*2),.15+.85*k)}return} // repousse
 const vA=typeof AIR!='undefined'?AIR.f:0,vD=typeof AIR!='undefined'?AIR.dir:-1,rot=0,pl=(Math.sin(t*1.1+n.x*.05)+.35*Math.sin(t*2.7+n.x*.11))*VENT*(1+vA)+vA*vD*VENT*2.4+(n.sh||0)*7*Math.sin(t*42)*(n.sd||1)||.001,f=saison().sansFeuilles?0:Math.max(0,Math.min(1,(r-.12)/.38));
 if(f<1)des(B,hB,rot,1,1,pl);if(f>0)des(I,hI,rot,f,1,pl)}; // moins il reste de bois, plus le feuillage disparaît
// champ : sillons de terre et blé qui pousse et ondule
const CHFOND=7; // le champ est reculé de 7 px : au 2e plan, les PNJ passent devant
const champ=(X,s)=>{const F=S[s].bat.ferme;if(!F)return;cxs(s).forEach((x,cote)=>{X.save();X.translate(0,-CHFOND);X.translate(x,GY);X.scale(1.3,1.3);X.translate(-x,-GY);try{champ0(X,s,x,F,cote);if(typeof champHumide=='function')champHumide(X,s,x,cote)}finally{X.restore()}})}; // un champ de chaque côté de la ferme
const champ0=(X,s,x,F,cote=0)=>{const rx=PSIDE*PARCW/1.3/2+6;X.beginPath();X.ellipse(x,GY+3,rx,7,0,Math.PI,0);X.closePath();X.fillStyle='#5a3a20';X.fill();X.lineWidth=2;X.strokeStyle=O;X.stroke();for(let i=-rx+8;i<=rx-8;i+=12.4){X.beginPath();X.ellipse(x+i,GY+1,5,2,0,0,7);X.fillStyle='#3d2714';X.fill()}
 if(F.done){const P=parcs(s);for(let i=cote*PSIDE;i<(cote+1)*PSIDE;i++){const g=P[i].g,st=g>=1?4:Math.min(3,Math.floor(g*4)),im=Spr.img('assets/champ/'+CULT[P[i].c].img+'_'+(st+1)+'.webp');if(!im.width)continue;const w=40,h=im.height*w/im.width,px=x+((i%PSIDE)-(PSIDE-1)/2)*PARCW/1.3,sw=st>=2?Math.sin(T*1.6+i*1.7)*.025:0;X.save();X.translate(px,GY+4);X.rotate(sw);X.drawImage(im,-w/2,-h,w,h);X.restore()}}};
// sol en couches façon bac à sable : herbe, terre, racines, roche et filons
const TW=640,TH=H-GY+16;let SOL=null,ROC=null;
const tuile=()=>{const c=document.createElement('canvas');c.width=TW*2;c.height=TH*2;const x=c.getContext('2d'),R=rnd(4242),rep=fn=>[-TW,0,TW].forEach(o=>{x.save();x.translate(o,0);fn();x.restore()});x.scale(2,2);x.lineJoin='round';
 const g=x.createLinearGradient(0,10,0,TH);g.addColorStop(0,'#7a5634');g.addColorStop(.45,'#5d4027');g.addColorStop(1,'#3a2817');x.fillStyle=g;x.fillRect(0,10,TW,TH);
 for(let i=0;i<70;i++){const X0=R()*TW,Y0=22+R()*70,w=8+R()*22,col=R()<.5?'#694826':'#8a6540';rep(()=>{x.beginPath();x.ellipse(X0,Y0,w,3+R()*4,0,0,7);x.fillStyle=col;x.globalAlpha=.55;x.fill();x.globalAlpha=1})}
 const yr=X0=>92+10*Math.sin(X0/TW*6.283*2)+6*Math.sin(X0/TW*6.283*5+1);x.beginPath();x.moveTo(0,TH);for(let i=0;i<=TW;i+=8)x.lineTo(i,yr(i));x.lineTo(TW,TH);x.closePath();const g2=x.createLinearGradient(0,90,0,TH);g2.addColorStop(0,'#57504a');g2.addColorStop(1,'#2b2724');x.fillStyle=g2;x.fill();x.beginPath();for(let i=0;i<=TW;i+=8)i?x.lineTo(i,yr(i)):x.moveTo(i,yr(i));x.lineWidth=2.5;x.strokeStyle='#1d1814';x.stroke();
 for(let i=0;i<34;i++){const X0=R()*TW,Y0=108+R()*(TH-116),w=10+R()*16,h=6+R()*8,r=R();rep(()=>{x.beginPath();x.ellipse(X0,Y0,w,h,r,0,7);x.fillStyle='#6a625a';x.fill();x.lineWidth=1.8;x.strokeStyle='#221d19';x.stroke();x.beginPath();x.ellipse(X0-w*.2,Y0-h*.3,w*.5,h*.3,r,0,7);x.fillStyle='#857c72';x.fill()})}
 [['#f2c230',7],['#c9763a',6],['#b9c4cc',5]].forEach(([col,n])=>{for(let i=0;i<n;i++){const X0=R()*TW,Y0=112+R()*(TH-122);rep(()=>{for(let j=0;j<5;j++){const a=X0+(R()-.5)*18,b=Y0+(R()-.5)*12;x.beginPath();x.arc(a,b,1.6+R()*1.8,0,7);x.fillStyle=col;x.fill();x.lineWidth=1;x.strokeStyle='#221d19';x.stroke()}})}});
 for(let i=0;i<40;i++){const X0=R()*TW,Y0=26+R()*62,r=2+R()*3.5;rep(()=>{x.beginPath();x.ellipse(X0,Y0,r*1.3,r,0,0,7);x.fillStyle='#9a8f80';x.fill();x.lineWidth=1.4;x.strokeStyle='#2a2018';x.stroke()})}
 for(let i=0;i<16;i++){const X0=R()*TW,l=14+R()*26,k=(R()-.5)*14;rep(()=>{x.beginPath();x.moveTo(X0,16);x.quadraticCurveTo(X0+k,16+l*.6,X0+k*1.6,16+l);x.lineWidth=1.6;x.strokeStyle='#3d2714';x.stroke()})}
 x.beginPath();x.moveTo(0,8);for(let i=0;i<=TW;i+=10)x.lineTo(i,8),x.lineTo(i+5,17+6*Math.abs(Math.sin(i*1.7))+(i%40==0?5:0));x.lineTo(TW,8);x.closePath();x.fillStyle='#4c8136';x.fill();x.lineWidth=2;x.strokeStyle=O;x.stroke();x.fillStyle='#6fae45';x.fillRect(0,7,TW,6);x.fillStyle=O;x.fillRect(0,5.5,TW,2);
 for(let i=0;i<TW;i+=7){const h=3+4*Math.abs(Math.sin(i*2.3));x.beginPath();x.moveTo(i,7);x.lineTo(i+1.5+Math.sin(i)*2,7-h);x.lineTo(i+3.5,7);x.fillStyle=i%14?'#6fae45':'#4c8136';x.fill()}return c};
// ---- mine (assets/mine/) : sprites, minerais recolorés, galerie (voir plus bas) ----
const MI=n=>Spr.img('assets/mine/'+n+'.webp');
// minerais : la pépite d'or recolorée une seule fois en fer (gris brun) et en argent (blanc bleuté), sans lire les pixels
const MINC={};const minerai=n=>{if(n=='or')return Spr.img('assets/or.webp');if(MINC[n])return MINC[n];const o=Spr.img('assets/or.webp');if(!o.width)return o;const c=document.createElement('canvas');c.width=o.width;c.height=o.height;const x=c.getContext('2d');
 x.drawImage(o,0,0);x.globalCompositeOperation='color';x.fillStyle=n=='fer'?'#7d6a5e':'#a9b6c8';x.fillRect(0,0,c.width,c.height);if(n=='argent'){x.globalCompositeOperation='soft-light';x.fillStyle='#ffffff';x.fillRect(0,0,c.width,c.height)}x.globalCompositeOperation='destination-in';x.drawImage(o,0,0);return MINC[n]=c};let RS=null;
// ---- mine v0.35 : planches du level designer (assets/mine/). De l'ancienne mine on ne garde que le chariot en fer et les minerais.
// voie : une tuile de 4 traverses sans raccord, posée en motif ANCRÉ SUR LE MONDE (les traverses ne glissent pas quand la galerie s'allonge)
const VT=3.3,MINE_IE=162; // VT : le dessus du rail est à VT px sous le haut de la tuile ; MINE_IE : le fond de la galerie est à 162 px du puits (place pour butoir + treuil)
// v0.38 : la voie n'est plus remplie avec un motif (createPattern + clip) : sur canevas accéléré (carte graphique), ce remplissage prenait ~60-70 % du temps
// d'une image dès qu'un mineur était à l'écran. On prépare UNE fois une bande de VN traverses (+ copies réduites pour le dézoom) et on la pose par
// simples drawImage, ancrée sur le monde comme avant, seulement sur la partie visible. VOIE_LEG=1 : ancien dessin (pour comparer).
let VS=null,VOIE_LEG=0;const VN=16;
const voieB=T=>{if(VS&&VS.T===T)return VS;const c=document.createElement('canvas');c.width=T.width*VN;c.height=T.height;const x=c.getContext('2d');for(let i=0;i<VN;i++)x.drawImage(T,i*T.width,0);return VS={T,L:[c]}};
const voieN=(V,m)=>{for(let j=1;j<=m;j++)if(!V.L[j]){const p=V.L[j-1],c=document.createElement('canvas');c.width=Math.ceil(V.L[0].width/2**j);c.height=Math.ceil(V.L[0].height/2**j);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(.5,.5);x.drawImage(p,0,0);V.L[j]=c}return V.L[m]};
const voie=(X,x0,x1)=>{const T=MI('voie');if(!T.width||x1-x0<1)return;const h=T.height/2,M_=X.getTransform();
 if(VOIE_LEG||M_.b||M_.c||!(M_.a>0)){X.save();X.beginPath();X.rect(x0,YT-8,x1-x0,26);X.clip();let ok=0;
  try{const P=X.createPattern(T,'repeat');P.setTransform(new DOMMatrix([.5,0,0,.5,0,0]));X.translate(0,YT-1-VT);X.fillStyle=P;X.fillRect(x0,0,x1-x0,h);ok=1}catch(e){}
  if(!ok){const w=T.width/2;for(let x=Math.floor(x0/w)*w;x<x1;x+=w)X.drawImage(T,x,YT-1-VT,w+1,h)}X.restore();return}
 const a=Math.max(x0,-M_.e/M_.a-4),b=Math.min(x1,(X.canvas.width-M_.e)/M_.a+4);if(b<=a)return; // partie visible seulement
 const V=voieB(T),s=M_.a*.5,m=s>.5?0:Math.min(3,Math.floor(Math.log2(1/s))),C=voieN(V,m),k=2/2**m,W=T.width/2*VN,y=YT-1-VT; // k : pixels de la bande par px du monde
 for(let x=Math.floor(a/W)*W;x<b;x+=W){const u0=Math.max(x,a),u1=Math.min(x+W,b);if(u1>u0)X.drawImage(C,(u0-x)*k,0,(u1-u0)*k,T.height/2**m,u0,y,u1-u0+(u1<b?.5:0),h)}}; // +0,5 : pas de fente entre deux bandes
// corde : tuile de 3 spires répétée le long d'un segment (corde du monte-charge)
const corde=(X,x0,y0,x1,y1,w=5)=>{const B=MI('corde');if(!B.width)return;const L=Math.hypot(x1-x0,y1-y0);if(L<1)return;const h=B.height/B.width*w;X.save();X.translate(x0,y0);X.rotate(Math.atan2(y1-y0,x1-x0)-Math.PI/2);X.beginPath();X.rect(-w/2,0,w,L);X.clip();for(let o=0;o<L;o+=h)X.drawImage(B,-w/2,o,w,h+.6);X.restore()};
const galerie=(X,m,cam,vw)=>{const d=S[m.s].dir,E=m.x,I0=mI0(m),F=mF(m),Fe=F-d*42,Ce=YT-112,Ie=I0+d*MINE_IE,lo=Math.min(Fe,Ie)-60,hi=Math.max(Fe,Ie)+60;if(hi<cam||lo>cam+vw)return;
 const sx=I0,sw=20,LU=[]; // puits du monte-charge ; LU : lueurs des lanternes (x,y,rayon,force), dessinées à la fin, découpées dans la galerie
 const tun=()=>{X.beginPath();X.moveTo(Fe,YT+5);X.lineTo(Ie-d*12,YT+5);X.quadraticCurveTo(Ie,YT+5,Ie,(Ce+YT)/2);X.quadraticCurveTo(Ie,Ce,Ie-d*14,Ce);X.lineTo(sx+d*sw,Ce);X.lineTo(sx+d*sw,GY+14);X.lineTo(sx-d*sw,GY+14);X.lineTo(sx-d*sw,Ce);X.lineTo(Fe+d*30,Ce);X.quadraticCurveTo(Fe-d*10,Ce,Fe-d*8,(Ce+YT)/2);X.quadraticCurveTo(Fe-d*8,YT+5,Fe,YT+5);X.closePath()};
 X.save();tun();X.fillStyle='#1d140d';X.fill();X.clip();const ro=Spr.img('assets/roche.webp');if(ro.width){X.globalAlpha=.32;const rw=380,rh=rw*ro.height/ro.width;for(let x=Math.floor(lo/rw)*rw;x<hi;x+=rw)for(let y=GY-20;y<YT+10;y+=rh)X.drawImage(ro,x,y,rw,rh);X.globalAlpha=1} // parois rocheuses
 const sh=X.createLinearGradient(0,Ce,0,YT+5);sh.addColorStop(0,'#0d0805cc');sh.addColorStop(.6,'#0d080566');sh.addColorStop(1,'#0d0805aa');X.fillStyle=sh;X.fillRect(lo,GY,hi-lo,YT-GY+10);X.restore();
 X.lineWidth=4;X.strokeStyle='#0b0704';tun();X.stroke();
 const B0=E-d*230,B1=E-d*370,pont=Math.abs(F-E)>344,ca=Math.min(B0,B1)-16,cb=Math.max(B0,B1)+16; // gouffre : il n'apparaît que quand le front de taille l'a dépassé (avant, il s'ouvrait dans la roche) ; le pont fait 172 px et pose ses bouts sur le sol des deux côtés
 const dansG=x=>pont&&x>ca&&x<cb;
 if(pont){const a=Math.min(B0,B1),b=Math.max(B0,B1),g=X.createLinearGradient(0,YT,0,YT+180);g.addColorStop(0,'#0b0704');g.addColorStop(1,'#000');X.fillStyle=g;X.beginPath();X.moveTo(a,YT+4);X.quadraticCurveTo(a+8,YT+90,a+30,YT+200);X.lineTo(b-30,YT+200);X.quadraticCurveTo(b-8,YT+90,b,YT+4);X.fill()}
 for(let p=ZONE[0]+40;p<Math.abs(E-F)-60;p+=70){const x=E-d*(70+p),z=p>ZONE[1]+40?'argent':'fer',im=minerai(z),hs=Math.abs(Math.sin(p*7.1))%1;if(dansG(x))continue;if(im.width){X.globalAlpha=.9;X.drawImage(im,x-9,Ce+8+hs*14,18,18);X.drawImage(im,x+14,YT-26-hs*10,15,15);X.globalAlpha=1}} // filons visibles dans les parois
 // cadres de bois (portique allongé) tous les 190 px, une lanterne suspendue à chacun ; rien au-dessus du gouffre
 {const CA=MI('cadre'),LA=MI('lanterne'),L=Math.abs(E-F);if(CA.width)for(let p=450;p+62<L+30;p+=190){const x=E-d*p;if(x+62>ca&&x-62<cb&&pont)continue;
  const w=CA.width/2,h=CA.height/2,y=YT+3-h;if(LA.width)X.drawImage(LA,x-9,y+7,18,LA.height/LA.width*18);X.drawImage(CA,x-w/2,y,w,h);LU.push([x,y+7+36,95,.85])}}
 // applique (lanterne sur potence murale) à gauche de la porte souterraine
 {const AP=MI('applique');if(AP.width){const w=48,h=w*AP.height/AP.width,ax=E-d*178;X.save();X.translate(ax,YT-34-h);if(d<0)X.scale(-1,1);X.drawImage(AP,-w/2,0,w,h);X.restore();LU.push([ax+d*(106.3/150-.5)*w,YT-34-h+138.9/192*h,90,.9])}}
 // entrée souterraine (planche 2, la charpente à une lanterne) : plus de porte, un portique ouvert ; sa lanterne s'avive quand un mineur passe (m.door)
 {const P_=MI('entree-mine');if(P_.width){const h=108,w=h*P_.width/P_.height,o=m.door||0,dx=mD(m);X.save();X.translate(dx,YT+4);if(d<0)X.scale(-1,1);X.drawImage(P_,-w/2,-h,w,h);X.restore();
   LU.push([dx+d*(.288-.5)*w,YT+4-h+.42*h,100,.8+.5*o]);if(o>.02)LU.push([dx,YT-34,62,.7*o])}}
 {const Fx=F-d*26,f0=Math.min(Fx,Ie),f1=Math.max(Fx,Ie),seg=(a,b)=>{if(b-a<2)return;X.fillStyle='#2b1e14';X.fillRect(a,YT+4,b-a,9);voie(X,a,b)};if(pont){seg(f0,ca+2);seg(cb-2,f1)}else seg(f0,f1)} // le sol et la voie s'arrêtent de chaque côté du gouffre
 if(pont){const P=MI('pont');if(P.width){const w=P.width/2,h=P.height/2;X.drawImage(P,(ca+cb)/2-w/2,YT-3.8,w,h)}} // tablier à rails sur chevalet
 {const L=[['or',m.st],['fer',m.sf||0],['argent',m.sa||0]],n=L.reduce((a,q)=>a+q[1],0);let i=0;if(n>0)for(const[k,q]of L){const im=minerai(k);if(!im.width)continue;for(let j=0;j<Math.min(4,Math.ceil(q/6))&&i<9;j++,i++)X.drawImage(im,F+d*(14+i%3*10)-9,YT-16-Math.floor(i/3)*9,18,18)}} // tas au front de taille : or, fer, argent
 // ---- monte-charge : potence + roue au-dessus du puits, treuil au fond, butoir qui arrête le chariot sous le crochet ----
 const c=m.c,C=MI('chariot'),PT=MI('potence'),PS=MI('potence-sangle'),CR=MI('crochet'),TR=MI('treuil'),BU=MI('butoir'),RR=13.1,wx=I0+d*RR,wy=Ce-3+30.7;let hy=Ce+22,charge=0;
 if(c&&c.ph=='hisse'){const t=c.t/HISSE,bas=YT-56;hy=t<.3?Ce+22+(bas-Ce-22)*Anim.E.io(t/.3):t<.42?bas:bas-(bas-GY+30)*Anim.E.in((t-.42)/.58);charge=t>=.42&&(c.ch||c.cf||c.ca)?1:0}
 X.save();X.beginPath();X.rect(I0-40,GY+14,80,YT-GY);X.clip(); // corde, crochet et minerai montent dans le puits derrière la potence, et disparaissent sous la grotte
 if(hy>wy)corde(X,I0,wy,I0,Math.min(hy,YT));if(CR.width){const w=14,h=w*CR.height/CR.width;X.drawImage(CR,I0-w/2,hy-h*.45,w,h)}
 if(charge){[[-6,14,'or'],[3,16,c.cf?'fer':'or'],[-1,24,c.ca?'argent':'or'],[7,26,'or'],[-8,27,c.cf?'fer':'or']].forEach(([a,b,k])=>{const im=minerai(k);if(im.width)X.drawImage(im,I0+a-7,hy+b,14,14)})}
 X.restore();
 const dr=I0+d*(84+33),dy=YT-35; // la corde du treuil monte au-dessus de la roue
 corde(X,wx,wy-RR,dr,dy,3.4);
 if(PT.width){const w=PT.width/2,h=PT.height/2;X.save();X.translate(wx,wy);if(d>0)X.scale(-1,1);X.drawImage(PT,-58.3,-30.7,w,h);
  X.save();X.beginPath();X.arc(0,0,9.4,0,7);X.clip();const a0=hy/RR;for(let i=0;i<6;i++){const a=a0+i*Math.PI/3,ca_=Math.cos(a),sa=Math.sin(a);X.beginPath();X.moveTo(ca_*2,sa*2);X.lineTo(ca_*10,sa*10);X.lineWidth=3.8;X.strokeStyle='#150e09';X.stroke();X.lineWidth=2.4;X.strokeStyle='#b0702f';X.stroke()}X.restore(); // les 6 rayons tournent avec le crochet
  if(PS.width)X.drawImage(PS,-58.3,-30.7,w,h);X.restore()}
 if(BU.width){const w=BU.width/2,h=BU.height/2;X.save();X.translate(I0+d*20.7,YT-1-37.6);if(d<0)X.scale(-1,1);X.drawImage(BU,0,0,w,h);X.restore()} // butoir : la face du bloc touche l'avant du chariot arrêté sous le crochet
 if(TR.width){const w=TR.width/2,h=TR.height/2,AR=MI('treuil-bras'),HA=MI('treuil-poignee'),cs=Math.cos(hy*.2);X.save();X.translate(I0+d*84,YT+3-h);if(d<0)X.scale(-1,1);X.drawImage(TR,0,0,w,h);
  if(AR.width){X.save();X.translate(52.35,14.25+1.95);X.scale(1,cs);X.drawImage(AR,0,-1.95,5,18);X.restore()}if(HA.width)X.drawImage(HA,57.45,25.5+16.05*(cs-1),14,7);X.restore()} // la manivelle tourne quand le crochet monte ou descend
 LU.push([I0+d*115,Ce+2+36,90,.85]);{const LA=MI('lanterne');if(LA.width)X.drawImage(LA,I0+d*115-9,Ce+2,18,LA.height/LA.width*18)}
 if(c&&C.width){const[x,y]=cpos(m,c.s),h=50,w=h*C.width/C.height,plein=(c.ch||c.cf||c.ca)&&!(c.ph=='hisse'&&charge)||(c.ph=='attend'&&(m.st||m.sf||m.sa)),sy=plein?0:C.height*.3;
  X.drawImage(C,0,sy,C.width,C.height-sy,x-w/2,y+1-h*(1-sy/C.height),w,h*(1-sy/C.height))}
 // lueurs des lanternes : additives, découpées dans la galerie (elles ne bavent pas sur la terre ni sur l'herbe)
 X.save();tun();X.clip();X.globalCompositeOperation='lighter';for(const[x,y,r,a]of LU){if(x<cam-r||x>cam+vw+r)continue;const f=a*(.88+.07*Math.sin(M.t*7.7+x*.31)+.05*Math.sin(M.t*13.3+x*.17)),g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,176,60,'+.5*f+')');g.addColorStop(.35,'rgba(255,140,40,'+.2*f+')');g.addColorStop(1,'rgba(255,120,30,0)');X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r)}X.restore()};
// surface : l'entrée de la grotte, seule entrée de la mine. Elle est plantée sur le 2e RANG du plateau (le rang du milieu) : dessinée entre l'herbe du milieu et celle de devant (voir herbe()), son pied est caché par l'herbe de devant, comme les arbres, et les décors de devant (buissons, fleurs, champignons) passent devant elle au lieu d'être écrasés.
// GROTTE_Y : hauteur du pied de la grotte (px par rapport à GY ; la v0.33 la posait devant tout, à +7). Plus la valeur est petite (négative), plus elle recule.
const GROTTE_Y=-4;
const GROTTE_H=150,GROTTE_FL=[[.296,.418],[.667,.436]]; // hauteur de la grotte ; position des deux lanternes dans l'image (fractions largeur/hauteur)
const grotte=(X,m)=>{const G=MI('entree-surface'),d=S[m.s].dir;if(G.width){const h=GROTTE_H,w=h*G.width/G.height;X.save();X.translate(m.x,GY+GROTTE_Y);if(d<0)X.scale(-1,1);X.drawImage(G,-w/2,-h,w,h);X.restore()}};
const flammesGrotte=m=>{const d=S[m.s].dir,h=GROTTE_H,w=h*585/384;return GROTTE_FL.map(([fx,fy])=>[m.x+d*(fx-.5)*w,GY+GROTTE_Y-h+fy*h])}; // où brûlent les lanternes (monde), pour la lueur de nuit
// le chariot garé reste devant (rang de devant), dessiné après toute l'herbe
const entree=(X,m)=>{const d=S[m.s].dir;
 {const dehors=un.some(o=>o.hp>0&&o.nd===m&&(o.st=='tire'||o.st=='cretour'));if(!dehors){const k=m.caisse,cs=m.cart||(m.cart={x:null,ang:0,fs:d});dChar(X,cs,m.x+d*CARX,GY+3,d,chNiv(k?k.or+k.fer+k.ag:0),chPal(k),null)}}}; // chariot garé devant la grotte : vide, puis rempli selon ce qui attend dans la caisse ; il part avec le mineur qui le tire
// petits décors (assets/deco/) : [image, hauteur à l'écran]. La largeur suit les proportions de l'image.
// petits décors (assets/deco/) découpés dans ta planche : r1-r4 = rochers moussus, b1 = buisson, b2 = buisson à baies, f1 = fleurs blanches, f2 = fleurs violettes.
// [image, hauteur à l'écran en px]. Le choix, la taille et le sens sont tirés au hasard, mais toujours au même endroit du monde. Une image répétée dans la liste sort plus souvent.
const PRP=[['r1',54],['r2',68],['r3',32],['r4',48],['b1',52],['b2',60],['b1',46],['f1',34],['f2',36],['f1',30],['f2',32],['r3',30]], // près de ta base
 PRG=[['r3',30],['r4',42],['r1',46],['f1',30],['f2',32],['b1',44],['r3',26],['f2',28],['f1',28]], // sur le champ de bataille : plus bas, plus dégagé
 DEC_PAS=92,DEC_CHANCE=.64,DEC_FOND=.45; // une case de DEC_PAS px peut porter un décor (chance DEC_CHANCE) ; DEC_FOND = part des décors plantés au fond du plateau
// champignons décoratifs (assets/deco/m1-m7, découpés dans ton PNG) : [numéro, hauteur à l'écran en px]. Petits : à côté d'un personnage de 50 px.
// Ils poussent toujours AU PIED d'un arbre (forêts et arbres de décor) : CH_VIDE = part des arbres sans champignon, sinon 1 à 3, serrés à moins de CH_R px du tronc, souvent de la même espèce. Même arbre = mêmes champignons au même endroit.
// Quand un arbre de décor tombe (construction), ses champignons disparaissent avec lui. CH_Y : ligne du sol (px au-dessus de GY), au pied du tronc.
const CHAMP7=[[1,18],[2,19],[3,17],[4,15],[5,14],[6,11],[7,13]],CH_VIDE=.3,CH_R=46,CH_Y=-9;
const champis=(cam,vw)=>{const r=[];if(gel())return r; // hiver : plus aucun champignon (ni dessin, ni lueur de nuit)
 for(const L of[DT,nd])for(const n of L){if(n.t=='or'||n.x<cam-90||n.x>cam+vw+90||(n.nosouche&&n.q<=0))continue;const a=hs_(n.x,5);if(a<CH_VIDE)continue;const nb=a<.6?1:a<.85?2:3,k0=Math.floor(hs_(n.x,11)*CHAMP7.length);
 for(let j=0;j<nb;j++){const k=CHAMP7[hs_(n.x,40+j)<.7?k0:Math.floor(hs_(n.x,50+j)*CHAMP7.length)];r.push({x:n.x+(hs_(n.x,20+j)*2-1)*CH_R,y:GY+CH_Y+(hs_(n.x,60+j)-.5)*5,k:k[0],h:k[1]*(.82+hs_(n.x,13+j)*.4),fl:hs_(n.x,17+j)>.5})}}return r};
const sol=(X,cam,vw)=>{const ds=deco('sol')||Spr.img('assets/sol.webp');if(ds.width){ // texture de sol : préparée UNE fois (tuile + son miroir = raccord invisible), puis 1 à 3 dessins par image
  if(SOL==null||SOL.src!==ds){const c=document.createElement('canvas'),w=ds.width,h=ds.height;c.width=w*2;c.height=h;const x=c.getContext('2d');x.drawImage(ds,0,0);x.translate(2*w,0);x.scale(-1,1);x.drawImage(ds,0,0);SOL={src:ds,c,r:2*w/h,rg:PLAT.map(p=>{const q=document.createElement('canvas');q.width=2*w;q.height=CORPS;const z=q.getContext('2d');z.drawImage(c,0,0);z.globalCompositeOperation='source-atop';z.fillStyle='rgba(22,40,12,'+p[2]+')';z.fillRect(0,0,2*w,CORPS);return q})}}
  const hh=(H+8-GY)/(1-34/320),w=hh*SOL.r,y=GY-hh*34/320;for(let x=Math.floor(cam/w)*w;x<cam+vw;x+=w)X.drawImage(SOL.c,x,y,w+.5,hh)}
 nd.filter(n=>n.t=='or').forEach(m=>galerie(X,m,cam,vw));
 rangs(X,cam,vw,2);decors(X,cam,vw,2)};
const devantBat=x=>S.some(b=>Object.values(b.bat).some(h=>Math.abs(x-h.x)<BIMG_W(h.k)*.5+10)||b.mais.some(h=>Math.abs(x-h.x)<BIMG_W(h.v||1)*.5+10)||Math.abs(x-b.bx)<BASE_IMG[b.t].w*KB*.5+10); // un buisson du fond tomberait devant une porte
// PIED DÉCORÉ : buissons, rochers et fleurs plantés devant la base de chaque bâtiment (cachés à moitié par l'herbe du milieu) : le bâtiment a l'air posé dans le décor, pas sur un socle
const PIED_DECO=[['b1',40],['r3',26],['f1',26],['b2',44],['r4',30],['f2',26]],PIED_DECO_Y=-12;
const piedDeco=(X,x,w)=>{const n=Math.max(2,Math.round(w/70));for(let i=0;i<n;i++){const t=n==1?.5:i/(n-1),h=hs_(Math.round(x)+i*7,41),[k,hh]=PIED_DECO[Math.floor(h*PIED_DECO.length)],im=Spr.img('assets/deco/'+k+'.webp');if(!im.width)continue;
  const H=hh*(.8+hs_(Math.round(x)+i,43)*.35),W_=im.width*H/im.height,px=x-w*.46+t*w*.92+(hs_(i+Math.round(x),45)-.5)*14;X.save();X.translate(px,GY+PIED_DECO_Y);if(h>.5)X.scale(-1,1);X.drawImage(im,-W_/2,-H,W_,H);X.restore()}};
const piedsBat=(X,cam,vw)=>S.forEach((b,s)=>{if(SOLO&&s)return;for(const k in b.bat){const h=b.bat[k];if(k=='mare'||k=='ferme')continue;if(h.x<cam-300||h.x>cam+vw+300)continue;piedDeco(X,h.x,BIMG_W(k)*.85)}});
const planFond=(X,cam,vw)=>{rangs(X,cam,vw,2);decors(X,cam,vw,1);piedsBat(X,cam,vw)}; // plan 2 : le rang d'herbe du fond repasse DEVANT le pied des bâtiments, puis les buissons plantés au fond // rang d'herbe du fond + pierres au dernier plan + décors posés au fond ; les arbres sont dessinés ensuite, puis herbe() referme le sol devant eux
// ===== PLATEAU EN PROFONDEUR : le sol n'est plus une simple ligne, c'est une bande d'herbe faite de 3 rangs (fond, milieu, devant). =====
// Les arbres, souches et une partie des décors sont plantés sur le rang du fond : le rang du milieu passe DEVANT leur pied, donc ils sortent de l'herbe au lieu d'être posés dessus.
// PLAT : pour chaque rang [ligne du sol (px au-dessus de GY), échelle de l'herbe, assombrissement]. Le rang 0 est la texture du sol elle-même.
const PLAT=[[-8.7,1,0],[-17,.9,.1],[-26,.78,.22]],FR=22,CORPS=36;
const rangs=(X,cam,vw,i)=>{if(!SOL)return;const hh=(H+8-GY)/(1-34/320),e=hh/320,w0=hh*SOL.r;
 if(i==2){X.fillStyle='#6f6a2c';X.fillRect(cam,GY+PLAT[2][0],vw,PLAT[0][0]-PLAT[2][0]+2)} // fond d'herbe sous les rangs
 if(i==0){for(let x=Math.floor(cam/w0)*w0;x<cam+vw;x+=w0)X.drawImage(SOL.c,0,0,SOL.c.width,CORPS+2,x,GY-hh*34/320,w0+.5,(CORPS+2)*e);return} // rang de devant : on repasse le haut de la texture
 const [L,k]=PLAT[i],w=w0*k,off=i*317,y=GY+L-FR*e*k,bas=GY+PLAT[i-1][0]+3;
 for(let x=Math.floor((cam-off)/w)*w+off;x<cam+vw;x+=w)X.drawImage(SOL.rg[i],x,y,w+.5,bas-y)};
const ombre=(X,x,y,r,a)=>{const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(12,18,6,'+a+')');g.addColorStop(1,'rgba(12,18,6,0)');X.save();X.translate(0,y);X.scale(1,.2);X.translate(0,-y);X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);X.restore()}; // ombre de contact au pied
// décors : fond=2 -> les PIERRES (r1-r4), toujours au dernier plan, entre le fond d'écran et le plateau ; fond=1 -> buissons et fleurs plantés au fond (plus petits, derrière l'herbe du milieu) ; fond=0 -> buissons et fleurs de devant
// ROC_Y : ligne où les pierres sont plantées (px au-dessus de GY ; le rang du milieu cache leur pied, plus la valeur est négative plus elles sont loin) ; ROC_K : leur échelle (plan lointain = plus petites)
const ROC_Y=-15,ROC_K=.72;
// les 4 pierres de ta planche : [nom, hauteur à l'écran en px]. Elles défilent dans un ordre tiré au hasard mais JAMAIS la même que l'une des 2 pierres précédentes (donc jamais deux fois la même côte à côte)
const ROCS=['r1','r2','r3','r4'],ROCH={r1:54,r2:68,r3:32,r4:48},ROC_SEQ=[],ROC_VU=[];
const decorDe=i=>{if(hs_(i,3)>DEC_CHANCE)return null;const x=i*DEC_PAS+hs_(i,27)*DEC_PAS*.85,g=x>S[0].bx+260&&x<S[1].bx-260,Ld=g?PRG:PRP;return{x,g,k:Ld[Math.floor(hs_(i,21)*Ld.length)]}}; // la case i porte-t-elle un décor ? lequel, où ? (même résultat à chaque appel)
const roche=i=>{if(i<0)return ROCS[Math.floor(hs_(i,33)*ROCS.length)];
 while(ROC_SEQ.length<=i){const j=ROC_SEQ.length,d=decorDe(j);let n=null;if(d&&d.k[0][0]=='r'){const o=ROCS.filter(r=>!ROC_VU.slice(-2).includes(r));n=o[Math.floor(hs_(j,33)*o.length)];ROC_VU.push(n)}ROC_SEQ.push(n)}
 return ROC_SEQ[i]};
const decors=(X,cam,vw,fond)=>{for(let i=Math.floor((cam-120)/DEC_PAS);i*DEC_PAS<cam+vw+120;i++){const d=decorDe(i);if(!d)continue;const x=d.x,roc=d.k[0][0]=='r';
  if((roc?2:hs_(i,31)<DEC_FOND?1:0)!=fond)continue;if(fond==1&&devantBat(x))continue;const nom=roc?roche(i):d.k[0],im=Spr.img('assets/deco/'+nom+'.webp');
  if(!im.width)continue;const hh=(roc?ROCH[nom]*(d.g?.88:1):d.k[1])*(.85+hs_(i,23)*.3)*(fond==2?ROC_K:fond?.82:1),w=im.width*hh/im.height,y=fond==2?GY+ROC_Y:fond?GY-14:GY+3;ombre(X,x,y-2,w*.5,.2);X.save();X.translate(x,y);if(hs_(i,25)>.5)X.scale(-1,1);X.drawImage(im,-w/2,-hh,w,hh);X.restore()}};
// herbe() : appelée APRÈS les arbres. Rang du milieu (qui cache le pied des arbres), rang de devant, puis décors et champignons de devant.
const herbe=(X,cam,vw)=>{rangs(X,cam,vw,1);nd.forEach(n=>{if(n.t=='or')grotte(X,n)});rangs(X,cam,vw,0);decors(X,cam,vw,0);
 for(const c of champis(cam,vw)){const im=Spr.img('assets/deco/m'+c.k+'.webp');if(!im.width)continue;const w=im.width*c.h/im.height;ombre(X,c.x,c.y-1,w*.75,.22);X.save();X.translate(c.x,c.y);if(c.fl)X.scale(-1,1);X.drawImage(im,-w/2,-c.h,w,c.h);X.restore()}};
// ===== FEU DE CAMP (assets/feu/, découpés dans ta planche) : foyer fl1-fl4 = flammes, br1-br3 = braises, fu1-fu3 = fumées =====
// Flammes : 3 calques des 4 images, déphasés, qui se fondent l'un dans l'autre (légers décalages et variations de taille) ; elles montent de 0 à 1 pendant l'allumage (F.a).
// Braises : une grappe apparaît toutes les 0,8 à 2,2 s, monte en oscillant et s'efface (~1,8 s). Fumée : une bouffée toutes les 1,5 s (fu1, fu2, fu3 à tour de rôle) qui monte, grossit et dérive avec le vent.
// Halo chaud qui pulse avec les flammes ; la lueur de nuit est ajoutée plus bas (lum).
const FK=.2; // ÉCHELLE UNIQUE du feu : pixels d'écran par pixel d'image, pour le foyer, les flammes, les braises ET la fumée (proportions de la planche conservées). .2 = foyer large d'environ 50 px, comme un villageois ; monte-la pour un feu plus grand
const FS=FK/.48; // les distances (montée des braises et de la fumée, dérive, décalages) suivent la même échelle
const FV={braise:[.8,2.2,1.8],fumee:[1.5,5.5],flammes:3}; // [intervalle min, max, durée de vie] des braises ; [intervalle, durée de vie] de la fumée ; nombre de calques de flammes
const FP=new WeakMap(); // particules de chaque feu (braises et fumée), gérées par feuMaj
const feuMaj=(F,dt)=>{let P=FP.get(F);if(!P){P={br:[],fu:[],tb:.5,tf:.4,nf:0};FP.set(F,P)}const a=F.a||0;
 for(const q of P.br)q.t+=dt;for(const q of P.fu)q.t+=dt;P.br=P.br.filter(q=>q.t<FV.braise[2]);P.fu=P.fu.filter(q=>q.t<FV.fumee[1]);
 if(a>.2){if((P.tb-=dt)<=0){P.tb=FV.braise[0]+Math.random()*(FV.braise[1]-FV.braise[0]);P.br.push({k:1+Math.floor(Math.random()*3),x:(Math.random()-.5)*26,t:0,ph:Math.random()*6.3,fl:Math.random()<.5})}
  if((P.tf-=dt)<=0){P.tf=FV.fumee[0];P.fu.push({k:1+P.nf++%3,t:0,ph:Math.random()*6.3})}}};
const feuCamp=(X,F)=>{const x=F.x,a=F.a||0,t=M.t+x*.37,Fy=GY+3,fo=Spr.img('assets/feu/foyer.webp');if(!fo.width)return;
 const fw=fo.width*FK,fh=fo.height*FK,by=Fy-fh*.46; // by : ligne où naissent les flammes (au milieu des bûches)
 ombre(X,x,Fy-3,fw*.5,.3);
 if(a<.95){if(!FP.foyerOff||FP.foyerOff.w!=fo.width){const q=document.createElement('canvas');q.width=fo.width;q.height=fo.height;const z=q.getContext('2d');z.drawImage(fo,0,0);z.globalCompositeOperation='source-atop';z.fillStyle='rgba(10,6,4,.55)';z.fillRect(0,0,q.width,q.height);q.w=fo.width;FP.foyerOff=q}X.drawImage(FP.foyerOff,x-fw/2,Fy-fh,fw,fh)} // foyer éteint : cendres sombres (le jour)
 X.globalAlpha=a<.95?Math.min(1,a*1.4):1;X.drawImage(fo,x-fw/2,Fy-fh,fw,fh);X.globalAlpha=1;
 if(a>.03){const pu=.9+.1*Math.sin(t*8.3)+.05*Math.sin(t*13.1);
  X.save();X.globalCompositeOperation='lighter';const R=fw*1.5*a*pu,g=X.createRadialGradient(x,by-10*FS,0,x,by-10*FS,R);g.addColorStop(0,'rgba(255,150,50,'+.4*a+')');g.addColorStop(1,'rgba(255,120,30,0)');X.fillStyle=g;X.fillRect(x-R,by-10*FS-R,2*R,2*R);X.restore(); // halo chaud
  const fl=[1,2,3,4].map(i=>Spr.img('assets/feu/fl'+i+'.webp'));if(fl.every(f=>f.width))for(let j=0;j<FV.flammes;j++){const v=t*(1.9+j*.37)+j*1.31,i0=Math.floor(v)%4,fr=v%1,sm=fr*fr*(3-2*fr),dx=Math.sin(t*2.3+j*2.1)*4*FS,sc=(.85+.25*(.5+.5*Math.sin(t*3.1+j*1.9)))*a*(j?.9:1.05), // calque j : image i0 qui se fond vers l'image suivante
    py=Math.sin(t*5.2+[0,Math.PI,Math.PI/2][j%3]),sy=1+.13*py,sx=1-.05*py; // pulsation verticale : les calques sont en opposition de phase (quand l'un s'étire vers le haut, l'autre s'abaisse) ; la largeur compense un peu
   for(const [im,al] of [[fl[i0],1-sm*.9],[fl[(i0+1)%4],sm]]){const w=im.width*FK*sc*sx,h=im.height*FK*sc*sy;X.globalAlpha=Math.min(1,al*(j?.8:1)*Math.min(1,a*2.5));X.drawImage(im,x+dx-w/2,by-h+3*FS,w,h)}}
  X.globalAlpha=1;
  const P=FP.get(F);if(P){for(const q of P.br){const im=Spr.img('assets/feu/br'+q.k+'.webp');if(!im.width)continue;const u=q.t/FV.braise[2],w=im.width*FK*(.8+.2*u),h=im.height*FK*(.8+.2*u);X.globalAlpha=Math.min(1,u*8)*(1-u)*.95;X.save();X.translate(x+(q.x+Math.sin(q.t*3+q.ph)*9)*FS,by-(34+u*58)*FS);if(q.fl)X.scale(-1,1);X.drawImage(im,-w/2,-h/2,w,h);X.restore()} // braises : montent en oscillant et s'effacent
   X.globalAlpha=1}}
 const P=FP.get(F);if(P)for(const q of P.fu){const im=Spr.img('assets/feu/fu'+q.k+'.webp');if(!im.width)continue;const u=q.t/FV.fumee[1],s=.7+.6*u,w=im.width*FK*s,h=im.height*FK*s;X.globalAlpha=.75*(1-u)*Math.min(1,q.t*2.5)*Math.min(1,a*2+.2);X.drawImage(im,x+(q.ph*.8-2+u*u*(30+40*(typeof AIR!='undefined'?AIR.f:0))*(typeof AIR!='undefined'?AIR.dir:-1)+Math.sin(q.t*1.4+q.ph)*6)*FS-w/2,by-(70*Math.max(.5,a)+u*130)*FS-h*.15,w,h)} // fumée : monte, grossit (0,7 -> 1,3), dérive au vent et s'efface
 X.globalAlpha=1};
// chariot à bras du mineur (assets/chariot/, ta planche) : la caisse se remplit (0/3 -> 3/3) et change de palier (or, + fer, + argent) ; la roue peinte est recouverte par une roue qui tourne (angle += déplacement / rayon) ; le timon part de la charnière de la caisse vers la main du mineur (ou repose au sol quand le chariot est garé) ; petit cahot quand il roule.
const CARK=.145,CARE=.32,CARG=62,CARW=.56,CARR=60.5, // CARK : px du monde par px de la planche (UN facteur pour tout le chariot : caisse 25 px de haut, 59 px de large) ; CARE : échelle d'export des images ; CARG : du moyeu au sol ; CARW : la roue qui tourne est un peu plus grande que la roue peinte, qu'elle recouvre ; CARR : rayon de la roue peinte
 CARS={v:['vide',223.5,158.4],o1:['or1',223.5,181.5],o2:['or2',218.5,222.5],o3:['or3',217.5,254.5],f3:['orfer3',221.5,246.5],a3:['orferag3',221.5,249.5]}, // image, puis position du moyeu dans l'image (px de la planche) : la caisse reste immobile quand l'état change
 CARH=[150,4],TIMO={h:[28,122],g:[470,75]},TIMM={h:[28,122],g:[343,91.5]}; // CARH : charnière du timon sur la caisse (depuis le moyeu) ; TIMO : charnière (gauche) et poignée en T (droite) dans l'image du timon posé au sol ; TIMM : même chose pour le timon tenu (sans la poignée en T : il ne reste que le manche, que le poing du mineur recouvre)
const chNiv=t=>t>=CAISSE?3:Math.min(2,Math.floor(t*3/CAISSE+.35)),chPal=k=>k&&k.ag>0?'a3':k&&k.fer>0?'f3':'o3'; // remplissage 0..3 d'après le contenu (3 = plein, à CAISSE minerais) ; palier de la caisse pleine
// cs : état du chariot (x, angle de roue, sens) ; x : centre de la caisse ; gy : sol ; fT : sens (+1 = avant à droite) ; main : [x,y] de la main du mineur, ou null = timon posé au sol
const dChar=(X,cs,x,gy,fT,niv,pal,main,part)=>{const sp=CARS[niv<3?['v','o1','o2'][niv]:pal],im=Spr.img('assets/chariot/'+sp[0]+'.webp'),rw=Spr.img('assets/chariot/roue.webp'),ti=Spr.img('assets/chariot/'+(main?'timon_main':'timon')+'.webp'),TG=main?TIMM:TIMO;if(!im.width||!rw.width||!ti.width)return;
 const now=performance.now()/1000;let dx=cs.dx||0;if(part!=2){const dt=Math.min(.05,now-(cs.tt||now));cs.tt=now;dx=cs.x==null?0:x-cs.x;cs.dx=dx;cs.x=x;if(Math.abs(dx)<40)cs.ang=(cs.ang||0)+dx/(CARR*CARK);if(cs.fs==null)cs.fs=fT;cs.fs+=(fT-cs.fs)*Math.min(1,dt*22)}
 const fc=Math.abs(cs.fs)<.3?.3*fT:cs.fs,sg=Math.sign(fc)||1,K=CARK,bob=Math.abs(dx)>.04?Math.sin(now*26)*.6:0;
 X.save();X.translate(x,gy);if(part!=2){X.fillStyle='rgba(0,0,0,.26)';X.beginPath();X.ellipse(0,1,29*Math.abs(fc)+1,3.4,0,0,7);X.fill();
 X.save();X.scale(fc,1);X.drawImage(im,-sp[1]*K,-(sp[2]+CARG)*K+bob,im.width*K/CARE,im.height*K/CARE); // caisse + minerai (cahot)
 X.translate(0,-CARG*K);X.rotate(cs.ang*sg);const sw=CARW*K/CARE;X.drawImage(rw,-114*CARE*sw,-117*CARE*sw,rw.width*sw,rw.height*sw);X.restore()} // roue qui tourne
 if(part==1){X.restore();return}
 const hx=CARH[0]*K*Math.abs(fc),hy=(CARH[1]-CARG)*K,tx=main?(main[0]-x)*sg:hx+45.5,ty=main?main[1]-gy:-2,vx=tx-hx,vy=ty-hy,L0=Math.hypot(TG.g[0]-TG.h[0],TG.g[1]-TG.h[1])*CARE,ss=Math.min(.5,Math.max(.2,Math.hypot(vx,vy)/L0));
 X.scale(sg,1);X.translate(hx,hy);X.rotate(Math.atan2(vy,vx)-Math.atan2(TG.g[1]-TG.h[1],TG.g[0]-TG.h[0]));X.drawImage(ti,-TG.h[0]*CARE*ss,-TG.h[1]*CARE*ss,ti.width*ss,ti.height*ss); // timon : sa poignée tombe dans la main
 X.restore()};
// le poing par-dessus le manche : le mineur est redessiné (sans rien recalculer) dans un petit disque centré sur sa main proche
const CARPR=3.6,poingTimon=(X,u)=>{const A=ACT.get(u);if(!A||!A.g||!A.cur)return;const rx=u.rx??u.x,ry=u.ry??u.y,fc=Math.abs(A.fs)<.3?.3*(u.face||1):A.fs;let q;try{q=A.g.monde('avbrasG',null,rx,ry,fc)}catch(e){return}if(!q||!isFinite(q[0])||!isFinite(q[1]))return;
 X.save();X.beginPath();X.arc(q[0],q[1],CARPR,0,7);X.clip();const T_=X.getTransform(),dq_=T_.transformPoint(new DOMPoint(q[0],q[1]));Rig.zone={x:dq_.x,y:dq_.y,r:CARPR*Math.hypot(T_.a,T_.b)+3};A.dessine(X,rx,ry,fc,u.al??1);Rig.zone=null;X.restore();};
// le mineur tire (chariot plein) ou ramène (chariot vide) : le chariot suit à CARDC px derrière lui, le timon rejoint sa main
const charrette=(X,u,part)=>{const m=u.nd;if(!m)return;const f=u.face||1,rx=u.rx??u.x,ry=u.ry??u.y,c=u.cgo,cs=m.cart||(m.cart={x:null,ang:0,fs:f});let mx=rx-f*3,my=ry-19;const A=ACT.get(u);if(A&&A.g){try{const q=A.g.monde('avbrasG',null,rx,ry,Math.abs(A.fs)<.3?.3*f:A.fs);if(q&&isFinite(q[0])&&isFinite(q[1])){mx=q[0];my=q[1]}}catch(e){}}
 dChar(X,cs,rx-f*CARDC,ry+1,f,u.st=='tire'?3:0,chPal(c),[mx,my],part)}; // passe 1 : caisse et roue derrière le mineur ; passe 2 : le manche (timon sans poignée en T) le long de son corps ; puis son poing est redessiné par-dessus (poingTimon) : la main est AU-DESSUS du manche
const base=(X,s)=>{const b=S[s],B=BASE_IMG[b.t],im=Spr.img(B.f),w=B.w*KB,h=B.h*KB;X.save();X.translate(b.bx,GY+PIED_BASE);if(s)X.scale(-1,1);if(im.complete&&im.width)X.drawImage(im,-w/2,-h,w,h);X.restore();
 if(b.t>=1)tours(s).forEach(([x,y],k)=>{if(dTour(X,s,k,x,y))return;const w=(ARCH[s]||[])[k]||{},d=b.dir,p=w.ch>0?1-w.ch/TOUR.charge:0,v=w.rel>0?w.rel/.25:0,tg=w.tg&&w.tg.hp>0?w.tg:null,
  ang=tg?Math.max(-.5,Math.min(.9,Math.atan2(tg.y-34-y,Math.abs(tg.x-x))*.8)):0; // p : 0 -> 1 pendant la charge (la corde se tend, la flèche est encochée) ; v : 1 -> 0 juste après le lâcher (la corde vibre) ; le bras se tourne vers la cible
  X.save();X.translate(x,y);X.scale(d,1);X.rotate(ang);X.strokeStyle=O;X.lineWidth=4.5;X.beginPath();X.arc(-4,0,11,-1.15,1.15);X.stroke();X.strokeStyle='#8a5a2b';X.lineWidth=2.5;X.stroke();
  const a=Math.cos(1.15)*11-4,c=Math.sin(1.15)*11,pull=7*Anim.E.io(p)+3*v*Math.sin(v*18);
  if(p>0){X.save();X.translate(a-pull,0);X.scale(.8,.8);fleche(X,22,0,0);X.restore()} // la flèche encochée suit la corde
  X.strokeStyle='#e8e0cf';X.lineWidth=1;X.beginPath();X.moveTo(a,-c);X.lineTo(a-pull,0);X.lineTo(a,c);X.stroke();X.restore()}); // l'arc de chaque tour : la corde se tend pendant la charge, claque au lâcher
 const y=GY+PIED_BASE-h-22;X.fillStyle='#0009';X.fillRect(b.bx-45,y,90,7);X.fillStyle=s?'#ff5d5d':'#4fd18b';X.fillRect(b.bx-45,y,90*Math.max(0,b.hp/b.mx),7);X.fillStyle='#fff';X.font='bold 13px Fredoka,sans-serif';X.textAlign='center';X.lineWidth=3;X.strokeStyle=O;const lb=NOMS[b.t]+(s?' (ennemi)':'');X.strokeText(lb,b.bx,y-6);X.fillText(lb,b.bx,y-6)};
// barricade devant la base : la porte s'ouvre quand les troupes du camp arrivent
const mur=(X,s)=>{if(typeof murDessin=='function')return murDessin(X,s);const m=S[s].mur,x=murx(s),c=m.ch;if(!m.lv&&!c)return;const sc=(c?c.lv:m.lv)==2?1.15:1;
 if(c){if(m.lv)batiment(X,'mur',x,!s,1,1);batiment(X,'mur',x,!s,c.p,sc);return}
 const[w,h]=batiment(X,'mur',x,!s,1,sc);if(!w)return;
 if(m.ouv>.02){X.save();X.translate(x,GY+5);if(!s)X.scale(-1,1);const x0=-w/2+w*.335,x1=-w/2+w*.535,y0=-h*.4,ww=x1-x0,o=m.ouv;X.beginPath();X.moveTo(x0,-h*.035);X.lineTo(x0,y0+ww*.3);X.quadraticCurveTo((x0+x1)/2,y0-ww*.25,x1,y0+ww*.3);X.lineTo(x1,-h*.035);X.closePath();X.save();X.clip();X.fillStyle='#120b06';X.globalAlpha=Math.min(1,o*1.3);X.fillRect(x0,y0-ww,ww,h);X.globalAlpha=1;
  X.fillStyle='#6b431f';X.strokeStyle=O;X.lineWidth=1.4;const v=ww/2*(1-o*.82);X.fillRect(x0,y0-ww,v,h);X.strokeRect(x0,y0-ww,v,h);X.fillRect(x1-v,y0-ww,v,h);X.strokeRect(x1-v,y0-ww,v,h);X.restore();X.restore()}
 if(m.hp<m.mx){X.fillStyle='#0009';X.fillRect(x-24,GY-h-8,48,5);X.fillStyle=s?'#ff5d5d':'#4fd18b';X.fillRect(x-24,GY-h-8,48*Math.max(0,m.hp/m.mx),5)}};
// brouillard de guerre en nuages : un front de nuées sur la zone jamais explorée. Les nuages dérivent avec le vent,
// glissent en parallaxe quand la caméra bouge, et se dissipent à l'approche de tes troupes (bord du front).
const NU=n=>Spr.img('assets/nuages/'+n+'.webp'),NUL=[['n5',.14,150,4,.16,430],['n4',.24,185,7,.4,520],['n6',.34,215,10,.63,470],['bande2',.2,240,5,.9,560]];
// brouillard de guerre : un fond sombre au bord en bulles, couvert de nuages individuels (aucune tuile, aucun angle droit).
// Chaque nuage dérive au vent, glisse en parallaxe avec la caméra et s'efface à l'approche de tes troupes.
const hs_=(a,b)=>Math.abs(Math.sin(a*12.9898+b*78.233)*43758.5453)%1;
const bord=(X,x0,y0,y1,x1,t)=>{const pts=[];for(let i=Math.floor((y0-140)/90);i*90<y1+140;i++){const r=55+hs_(i,1)*70;pts.push([x0+45*Math.sin(i*1.3+t*.3)+40*(hs_(i,2)-.5),i*90+45,r])}
 X.moveTo(x1,y0-200);X.lineTo(x0+40,y0-200);for(const[cx,cy,r]of pts)X.lineTo(cx+r*.25,cy);X.lineTo(x0+40,y1+200);X.lineTo(x1,y1+200);X.closePath();for(const[cx,cy,r]of pts){X.moveTo(cx+r,cy);X.arc(cx,cy,r,0,7)}};
const NIM=['n4','n5','n6'];
const nuees=(X,cam,vw,y0,y1,e)=>{if(e-500>cam+vw)return;const t=M.t,hh=y1-y0,F=NU('front'),fw=F.width?hh*F.width/F.height:hh*.9,fx0=e-fw*.42+Math.sin(t*.23)*12,x0=fx0+fw*.45,x1=cam+vw+2;
 if(x0<x1){X.save();X.beginPath();bord(X,x0,y0,y1,x1,t);const g=X.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#5d4c59');g.addColorStop(1,'#3e3542');X.fillStyle=g;X.fill();X.restore()}
 if(F.width)X.drawImage(F,fx0,y0-10+Math.sin(t*.31)*7,fw,hh+20);
 for(let r=Math.floor((y0-160)/135);r*135<y1+120;r++){const p=.04+.05*((r%4+4)%4),sp=3+((r%3+3)%3)*2.5,D=290,off=cam*p-t*sp; // une rangée tous les 115 px, chacune à sa vitesse
  for(let i=Math.floor((Math.max(cam,e-400)-off-300)/D);i*D+off<cam+vw+300;i++){const h1=hs_(i,r),h2=hs_(r,i+7),im=NU(NIM[Math.floor(h1*NIM.length)]);if(!im.width)continue;
   const x=i*D+off+h2*110,a=Math.max(0,Math.min(.95,(x-(e-260))/320));if(a<=.02)continue;const h=190+h2*90,w=im.width*h/im.height,y=r*135+h1*40+Math.sin(t*.4+i+r)*6;
   X.globalAlpha=a;X.save();X.translate(x,y);if(h1>.5)X.scale(-1,1);X.drawImage(im,-w/2,-h/2,w,h);X.restore()}}X.globalAlpha=1};
const fleche=(X,x,y,r,a=1)=>{X.save();X.translate(x,y);X.rotate(r);X.globalAlpha=a;X.strokeStyle=O;X.lineWidth=3.2;X.beginPath();X.moveTo(-17,0);X.lineTo(1,0);X.stroke();X.strokeStyle='#b98a52';X.lineWidth=1.6;X.stroke();X.fillStyle='#c9ccd1';X.strokeStyle=O;X.lineWidth=1;X.beginPath();X.moveTo(5,0);X.lineTo(-2,-3.2);X.lineTo(-2,3.2);X.closePath();X.fill();X.stroke();X.fillStyle='#e8e0cf';[-3,3].forEach(o=>{X.beginPath();X.moveTo(-18,0);X.lineTo(-22,o);X.lineTo(-14,o*.6);X.lineTo(-12,0);X.closePath();X.fill();X.stroke()});X.restore()};
// ---- personnages : squelettes animés par le moteur (engine/anim.js + jeu/rigs.js) ----
const ACT=new WeakMap();
// lampe à huile du mineur : sombre le jour, elle s'allume avec la nuit (fondu) et dès qu'il est dans la grotte. Chaque personnage dépose sa lampe ici, la lueur est dessinée une fois tout le monde posé.
const LAMPES=[],lampe=(x,y,u,a)=>{const I=Math.max(obsc(),u.y>GY+30?1:0)*a;if(I>.02)LAMPES.push({x,y,I,ph:u.i*1.7})};let LAMP0=[];
const lueur=(X,q,r,a0,a1)=>{const g=X.createRadialGradient(q.x,q.y,0,q.x,q.y,r);g.addColorStop(0,'rgba(255,185,85,'+a0*q.I+')');g.addColorStop(.4,'rgba(255,150,60,'+a1*q.I+')');g.addColorStop(1,'rgba(255,130,40,0)');X.fillStyle=g;X.fillRect(q.x-r,q.y-r,2*r,2*r)},
 fli=q=>1+.07*Math.sin(M.t*13+q.ph)+.05*Math.sin(M.t*7.3+q.ph*2);
// halo : dessiné AVANT les personnages (positions de l'image précédente) : il éclaire la grotte derrière eux sans les délaver
const dHalos=(X,cam,vw)=>{if(!LAMP0.length)return;X.save();X.globalCompositeOperation='lighter';for(const q of LAMP0)if(q.x>cam-90&&q.x<cam+vw+90)lueur(X,q,46*fli(q),.3,.1);X.restore()},
// verre incandescent (petit point lumineux sur la lampe) + léger voile de lumière la nuit, après les personnages
 dLampes=(X,cam,vw)=>{const ob=obsc();X.save();X.globalCompositeOperation='lighter';for(const q of LAMPES){if(q.x<cam-90||q.x>cam+vw+90)continue;const f=fli(q);if(ob>0)lueur(X,q,60*f,.1*ob/Math.max(.01,q.I)*q.I,.05);
  const c=X.createRadialGradient(q.x,q.y,0,q.x,q.y,3.8*f);c.addColorStop(0,'rgba(255,248,200,'+.95*q.I+')');c.addColorStop(.55,'rgba(255,205,90,'+.55*q.I+')');c.addColorStop(1,'rgba(255,160,50,0)');X.fillStyle=c;X.fillRect(q.x-5,q.y-5,10,10)}
  X.restore();LAMP0=LAMPES.slice();LAMPES.length=0};
const perso=u=>PERSOS[u.ty!='vill'?u.ty:u.job=='or'?'min':u.job=='forge'||u.job=='peche'?u.job:'buch'];
// ---- bûcheron : sprites image par image (assets/bucheron/), machine à états : debout (idle / marche / course / hache) <-> accroupi <-> assis ou allongé (dort) ----
const BCH=new WeakMap(),bim=(T,n)=>Spr.img(T.dir+n+'.webp'),BVOIS={D:['K','S'],K:['D','A','T'],A:['K'],T:['K','C'],C:['T'],S:['D']}, // S : assis sur son tabouret (forgeron) // D debout, K accroupi, A assis, T allongé (transition), C couché
 bsuite=(de,vers,G=BVOIS)=>{const q=[[de]],vu={[de]:1};while(q.length){const c=q.shift(),l=c[c.length-1];if(l==vers)return c[1]||de;for(const v of G[l])if(!vu[v]){vu[v]=1;q.push([...c,v])}}return de};
const BPOSE={K:'accroupi',A:'assis',T:'allonge',C:'dort'};
// forgeron assis sur son tabouret : 3 images (assets/forgeron/tabouret_1..3, même cadrage, tabouret calé au même endroit), enchaînées en fondu lent
// TABS = ordre des images, TABD = secondes par image, TABF = durée du fondu
const TABS=[1,2,3,2],TABD=3.2,TABF=.3;
function tabouret(X,T,u,x,y,fc,a,B){B.tb=(B.tb||0)+(mode=='play'&&!fin?M.rdt:0);const ph=B.tb/TABD,i=Math.floor(ph)%TABS.length,f=Math.min(1,(ph%1)*TABD/TABF),ua=u.al??1;
 X.save();X.fillStyle='rgba(0,0,0,.18)';X.beginPath();X.ellipse(x,y+1,22*VH/72,3.5*VH/72,0,0,7);X.globalAlpha=a*ua;X.fill();X.translate(x,y+1);X.scale(fc,1+.012*Math.sin(M.t*1.8+B.ph));
 for(const[k,al]of[[TABS[(i+TABS.length-1)%TABS.length],Math.min(1,2-2*f)],[TABS[i],Math.min(1,2*f)]])if(al>.01){const im=bim(T,'tabouret_'+k);if(!im.width)continue;const w=im.width*T.k,h=im.height*T.k;X.globalAlpha=a*ua*al;X.drawImage(im,-w*.4,-h,w,h)}
 X.restore()}
// bûcheron : debout (repos, marche, coupe, transport, mort) = squelette animé par le moteur, comme le mineur, sur tes nouvelles images ;
// assis / accroupi / couché = tes images, enchaînées en fondu
// ÉCHELLE COMMUNE DES PNJ : un villageois debout mesure ECH_PNJ px de haut (bûcheron 66, mineur 63 : TRAV plus bas). Les poses au repos suivent la même échelle que la marche.
const HUM={bois:{dir:'assets/bucheron/',k:BU.k*66/VH},forge:{dir:'assets/forgeron/',k:VH/218},peche:{dir:'assets/bucheron/',k:BU.k*66/VH},or:{dir:'assets/mineur/',k:MK*63/VH}}, // les deux : mêmes poses, mêmes transitions ; lampe = position de la lampe à huile dans l'image (poses au sol)
 dBuch=(X,u,cam,vw)=>{const T=HUM[u.job],jeu=mode=='play'&&!fin,dt=jeu?M.rdt:mode=='pause'?0:M.rdt;let B=BCH.get(u);if(!B)BCH.set(u,B={n:'D',p:'D',f:1,t:0,fs:u.face||1,ph:Math.random()*6});
 const mort=u.etat=='mort',but=!mort&&u.etat=='tabouret'?'S':!mort&&u.etat=='dort'?(auFeu(u)?'D':'C'):'D'; // au feu de camp : il reste DEBOUT (poses assises en attente, standby), sinon il s'allonge par terre
 if(B.n!=but&&B.f>=1){B.t+=dt;if(B.t>=(but=='D'?BU.releve:BU.chute)){B.p=B.n;B.n=bsuite(B.n,but,T.vois||BVOIS);B.t=0;B.f=0}}else if(B.n==but)B.t=0;
 B.f=Math.min(1,B.f+dt/BU.fondu);const e=B.f*B.f*(3-2*B.f),aN=Math.min(1,2*e),aP=B.f>=1?0:Math.min(1,2-2*e);
 {const e0=u.etat;if(e0=='dort'&&but=='D')u.etat='idle'; // au feu : debout, pas accroupi
 (TRAV[u.job]?dTrav:dsq)(X,u,cam,vw,(B.n=='D'?aN:0)+(B.p=='D'?aP:0));u.etat=e0} // debout : planches ChatGPT (TRAV) si elles existent, sinon le squelette est toujours calculé (pas de saut quand il réapparaît)
 const x=u.rx,y=u.ry;if(x<cam-90||x>cam+vw+90)return;
 B.fs+=(u.face-B.fs)*Math.min(1,dt*10);const fc=Math.abs(B.fs)<.25?.25*(u.face||1):B.fs;
 const pose=(n,a)=>{if(n=='D'||a<=.01)return;if(n=='S')return tabouret(X,T,u,x,y,fc,a,B);const im=bim(T,BPOSE[n]);if(!im.width)return;const w=im.width*T.k,h=im.height*T.k,ua=u.al??1,co=n=='T'||n=='C',
   sy=n=='A'||n=='C'?1+.015*Math.sin(M.t*(n=='C'?1.3:2)+B.ph):1; // respiration lente
  X.save();X.globalAlpha=a*ua;X.fillStyle='rgba(0,0,0,.18)';X.beginPath();X.ellipse(x,y+1,(co?30:20)*VH/72,Math.max(2.6,(co?4.5:3.5)*VH/72),0,0,7);X.fill();
  X.translate(x,y+1);X.scale(fc,sy);X.drawImage(im,-w/2,-h,w,h);X.restore();
  const L=T.lampe&&T.lampe[BPOSE[n]];if(L)lampe(x+fc*(L[0]-im.width/2)*T.k,y+1+sy*(L[1]-im.height)*T.k,u,a*ua)};
 pose(B.p,aP);pose(B.n,aN)};
// ===== ANIMATION FLUIDE (système Haine-Gine) =====
// Les planches ChatGPT (4 à 8 poses par geste) sont complétées par des images intermédiaires (outils-animation/animer.py : 3 à 4 entre chaque pose).
// Le moteur lit ensuite chaque geste avec un RYTHME PAR PHASES : levée lente, coup rapide, arrêt à l'impact, retour. L'impact tombe à 60 % du cycle (le jeu y déclenche dégâts, poussière, son).
// Entre deux gestes différents, l'ancienne image s'efface en fondu (la planche posée disparaît des mains, plus de saut brutal de pose).
const EZO=t=>1-(1-t)*(1-t),EZI=t=>t*t*t,EZIO=t=>t*t*(3-2*t),EZP=[EZO,EZI,EZO,EZIO], // levée freinée, coup qui accélère, arrêt, retour doux
 PH_A=[1.9,.5,.6,1.0], // durées relatives : levée · coup · impact et suite · retour (l'impact tombe donc à (1,9+0,5)/4 = 60 %)
 PH_T=[1.5,.9,.45,1.15]; // archer : bande l'arc plus longtemps, tire à 60 %, relâche
function tlF(w,p,nb){let T=0;for(const v of w)T+=v;let c=Math.max(0,Math.min(.9999,p))*T,i=0;while(i<w.length-1&&c>=w[i]){c-=w[i];i++}return Math.min(nb-1,Math.floor((i+EZP[i%4](Math.min(1,c/w[i])))*nb/w.length))} // phase du cycle (0..1) -> numéro d'image
const FOND={ramasse:.3,leve:.3},FOND0=.14; // durée du fondu (s) quand le geste change
function tlFf(w,p,nb){let T=0;for(const v of w)T+=v;let c=Math.max(0,Math.min(.9999,p))*T,i=0;while(i<w.length-1&&c>=w[i]){c-=w[i];i++}return Math.min(nb-1e-4,(i+EZP[i%4](Math.min(1,c/w[i])))*nb/w.length)} // même chose, mais position entre deux images (pour le fondu enchaîné)
function sprFondu(X,V,im,key,AX,AY,k,f,dt){ // dessine l'image du geste ; l'image du geste précédent s'efface en dessous
 if(!im.width&&V.li){im=V.li;[AX,AY,k,f]=V.lp} // image pas encore chargée : on garde la précédente (jamais de trou)
 if(V.key!==undefined&&key!==V.key&&V.li){V.pi=V.li;V.pp=V.lp;V.fd=V.fdu=Math.max(FOND[key]||0,FOND[V.key]||0,FOND0)}V.key=key;
 if(V.fd>0){V.fd=Math.max(0,V.fd-dt);const P=V.pp;if(V.pi&&V.pi.width){X.save();X.globalAlpha*=V.fd/V.fdu;X.scale(P[3]*P[2],P[2]);X.drawImage(V.pi,-P[0],-P[1]);X.restore()}}
 if(im.width){X.save();X.scale(f*k,k);X.drawImage(im,-AX,-AY);X.restore();V.li=im;V.lp=[AX,AY,k,f]}}
const precharge=(dos,pre,nb)=>{for(const g in nb)for(let i=1;i<=nb[g];i++){const im=Spr.img(dos+pre+'_'+g+'_'+String(i).padStart(2,'0')+'.webp');if(im.decode)im.decode().catch(()=>0)}}; // decode() : l'image est décodée tout de suite, pas au premier dessin // charge toutes les images d'un coup (pas de clignotement au premier geste)
// chantier : il ramasse la planche (levée), la baisse et la pose, puis elle disparaît pendant qu'il frappe à genou
const seqRamasse=(c,nb)=>{const m=nb-1;let s;if(c<.3)s=EZIO(c/.3);else if(c<.4)s=1;else if(c<.78)s=1-EZIO((c-.4)/.38);else s=0;return Math.round(s*m)};
// travailleurs debout (marche, travail, transport) dessinés d'après les planches ChatGPT (assets/travailleurs/<n>_<anim>_NN.webp)
// h = taille à l'écran, ax/ay = point des pieds dans l'image, hi = hauteur du personnage dans l'image, nb = images par geste, nk = poses clés d'origine (marche, porte), pas = pixels parcourus par pose clé de marche, cad = coups par seconde
const AGH=[130,303,274*1.075],
 TRAV={bois:{n:'buch',h:66,ax:147,ay:305,hi:278,nb:{marche:28,coupe:16,porte:28,marteau:16,genou:16,ramasse:13,leve:1,arret:1,arretp:1},nk:{marche:7,porte:7},ag:{marteau:AGH,genou:AGH,ramasse:AGH,leve:AGH},pas:8.2,cad:1.1},or:{n:'mine',h:63,ax:126,ay:305,hi:282,nb:{marche:28,coupe:16,porte:28,arret:1,arretp:1},nk:{marche:7,porte:7},pas:7.4,cad:1.1}},TRV=new WeakMap();
function dTrav(X,u,cam,vw,a){const T=TRAV[u.job],jeu=mode=='play'&&!fin,al=jeu?M.al:1,dt=jeu?M.rdt:mode=='pause'?0:M.rdt;
 const x=u.rx=u.ox==null?u.x:u.ox+(u.x-u.ox)*al,y=u.ry=u.oy==null?u.y:u.oy+(u.y-u.oy)*al;if(a<=.01||x<cam-150||x>cam+vw+150)return;
 let V=TRV.get(u);if(!V){TRV.set(u,V={lx:x,d:0});if(!T.ok){T.ok=1;precharge('assets/travailleurs/',T.n,T.nb)}}const bouge=Math.abs(x-V.lx)>.05;V.d+=Math.abs(x-V.lx);V.lx=x;
 let g=T.nb.arret?'arret':'marche',i=0;const charge=u.port||u.cm&&u.st=='depose'; // arrêt : image debout (pas la 1re du cycle de marche)
 if(u.etat=='frappe'&&u.st=='chantier'&&T.nb.marteau){const c=u.cc||0;g=u.cph=='genou'?'genou':u.cph=='ramasse'?'ramasse':u.cph=='leve'?'leve':'marteau'; // chantier : marteau debout, pose de la planche, marteau à genou, il se relève
  i=g=='ramasse'?seqRamasse(c,T.nb.ramasse):g=='leve'?0:tlF(PH_A,c%1,T.nb[g])}
 else if(u.etat=='frappe'){g=T.nb.coupe?'coupe':'marche';i=tlF(PH_A,(u.at*(u.cad||T.cad))%1,T.nb[g])}
 else if(bouge||u.etat=='marche'||u.etat=='porte'){g=charge&&T.nb.porte?'porte':'marche';i=Math.floor(V.d/(T.pas*T.nk[g]/T.nb[g]))%T.nb[g]} // une image tous les (pas x poses clés / images) px parcourus : les pieds ne glissent pas
 else if(charge&&T.nb.porte)g=T.nb.arretp?'arretp':'porte';
 const im=Spr.img('assets/travailleurs/'+T.n+'_'+g+'_'+String(i+1).padStart(2,'0')+'.webp'),G=T.ag&&T.ag[g],AX=G?G[0]:T.ax,AY=G?G[1]:T.ay,k=T.h/(G?G[2]:T.hi),f=u.face||1;
 X.save();X.globalAlpha=a*(u.al??1);X.fillStyle='rgba(0,0,0,.2)';X.beginPath();X.ellipse(x,y+1,T.h*.3,T.h*.05,0,0,7);X.fill();
 X.translate(x,y+1);sprFondu(X,V,im,g,AX,AY,k,f,dt);X.restore()}
// soldats du joueur : dessinés d'après leur équipement (épée + casque + bouclier = soldat équipé ; arc = archer léger), sinon l'ancien corps animé
const skinJ=u=>u.s||u.skin?u.skin:u.ty=='guer'&&u.arme&&BOSS_SKIN.sold?'sold':u.ty=='fron'&&u.arme&&BOSS_SKIN.archer?'archer':(u.ty=='guer'||u.ty=='fron')&&!u.arme&&BOSS_SKIN.base?'base':null; // base = recrue sans équipement
const dsol=(X,u,cam,vw)=>u.dedans||u.dansA?0:(u._sk=skinJ(u))&&BOSS_SKIN[u._sk]?dBoss(X,u,cam,vw):u.ty=='vill'&&u.job=='forge'&&u.etat!='tabouret'&&u.etat!='dort'&&u.etat!='mort'?dForge(X,u,cam,vw):u.ty=='vill'&&(u.job=='bois'||u.job=='or'||u.job=='forge'||u.job=='peche')?dBuch(X,u,cam,vw):dsq(X,u,cam,vw,1);
const dsq=(X,u,cam,vw,ka)=>{const jeu=mode=='play'&&!fin,al=jeu?M.al:1,dt=jeu?M.rdt:mode=='pause'?0:M.rdt;let A=ACT.get(u);if(!A){ACT.set(u,A=new Acteur(perso(u)));A.fs=u.face}
 const x=u.rx=u.ox==null?u.x:u.ox+(u.x-u.ox)*al,y=u.ry=u.oy==null?u.y:u.oy+(u.y-u.oy)*al,at=u.at+(jeu?al/60:0),mort=u.etat=='mort';
 A.ke=u.boss?1.5:1;A.maj(dt,{x,y,etat:u.etat,pk:u.pk,hp:u.hp,cyc:(at*(u.ty=='vill'?u.cad:TY[u.ty].cad))%1,tm:at,tire:u.st=='tire'||u.st=='cretour'});
 A.fs+=(u.face-A.fs)*Math.min(1,dt*22);const fc=Math.abs(A.fs)<.3?.3*(u.face||1):A.fs; // demi-tour progressif
 if(x<cam-90||x>cam+vw+90||ka<=.01)return;const al2=ka*(mort?Math.max(0,1-Math.max(0,at-.95)/.45):1);
 const ua=u.al??1;X.fillStyle='rgba(0,0,0,'+(.18*ua*ka)+')';X.beginPath();X.ellipse(x,y+1,u.ty=='dino'?26:u.ty=='vill'?13*VH/72:13,u.ty=='dino'?5:u.ty=='vill'?2.8:3.5,0,0,7);X.fill();
 const g=A.g;if(!g)return;const por=u.etat=='porte'&&!mort;
 A.dessine(X,x,y,fc,al2*ua);
 if(u.job=='or'&&u.ty=='vill'&&!mort&&g.ok&&g.d.lamp){const q=g.monde('bassin',g.d.lamp,x,y,fc);lampe(q[0],q[1],u,al2*ua);
  if(u.etat=='frappe'){const cy=(at*u.cad)%1;if(A.cy!=null&&A.cy<.58&&cy>=.58&&al2>.5)for(let i=0;i<7;i++)fx.push({x:x+u.face*(22+Math.random()*4),y:y-2-Math.random()*5,r:1.5+Math.random(),l:.3+Math.random()*.25,a:1,c:i%2?'#ffd36b':'#fff6d0',vx:(Math.random()-.15)*u.face*95,vy:-(35+Math.random()*95),g:330});A.cy=cy}else A.cy=null} // la lampe suit la hanche ; étincelles à l'impact de la pioche (60 % du cycle)
 if(por&&u.job=='bois'&&g!==RIGS.buch.porte){const B=Spr.img('assets/pnj/buche.webp'),q=g.monde('torse',null,x,y,fc);if(B.width){X.save();X.translate(q[0]-fc*4,q[1]+7);X.scale(fc,1);X.rotate(-.1+.05*Math.sin(A.ph*TAU*2));X.drawImage(B,-17,-13,30,25);X.restore()}} // bûche portée sur l'épaule
 if(u.ty=='sham'&&!mort){const a0=g.monde('avbrasD',g.os[g.ix.avbrasD].h,x,y,fc),q=g.monde('avbrasD',null,x,y,fc),an=Math.atan2(q[1]-a0[1],q[0]-a0[0]); // main droite : absente de l'image d'origine, dessinée par le moteur au bout de l'avant-bras
  const hx=q[0]+Math.cos(an)*.6,hy=q[1]+Math.sin(an)*.6;
  if(u.hs>0){const gl=X.createRadialGradient(hx,hy,0,hx,hy,16);gl.addColorStop(0,'#7dffb0aa');gl.addColorStop(1,'#7dffb000');X.fillStyle=gl;X.fillRect(hx-16,hy-16,32,32)}
  X.save();X.globalAlpha=ua;X.translate(hx,hy);X.rotate(an);X.lineJoin=X.lineCap='round';X.strokeStyle='#22140d';X.fillStyle='#93654c';X.lineWidth=.8;
  X.beginPath();X.ellipse(.6,0,2.6,2.1,0,0,7);X.fill();X.stroke(); // paume
  for(const[o,l]of[[-1.3,2.4],[-.2,2.8],[.9,2.6],[1.8,2]]){X.beginPath();X.moveTo(2.4,o);X.lineTo(2.4+l,o*1.15);X.lineWidth=1.9;X.strokeStyle='#22140d';X.stroke();X.lineWidth=1.05;X.strokeStyle='#93654c';X.stroke()} // doigts
  X.beginPath();X.moveTo(.8,-1.8*fc);X.lineTo(2.2,-3.2*fc);X.lineWidth=1.9;X.strokeStyle='#22140d';X.stroke();X.lineWidth=1.05;X.strokeStyle='#93654c';X.stroke();X.restore()} // pouce
};
M.onDraw=(X,cam,vw)=>{const y0=M.y0,y1=M.y1,BJ=Spr.img('assets/fond-jour.webp'),BN=Spr.img('assets/fond-nuit.webp'),ob=obsc();
 // arrière-plan : plan 1 (gauche) + plan 2 (droite) sur toute la largeur du monde, sans répétition ; la nuit, fondu vers les plans nocturnes
 if(BJ.width){const r=BJ.width/BJ.height;let top=Math.min(-70,y0-2),bh=H-top;if(bh*r<vw*1.05){bh=vw*1.05/r;top=H-bh}const bw=bh*r,p=M.W>vw?(bw-vw)/(M.W-vw):0,x=cam-cam*p;
  if(ob<1)X.drawImage(BJ,x,top,bw,bh);if(ob>0&&BN.width){X.globalAlpha=ob;X.drawImage(BN,x,top,bw,bh);X.globalAlpha=1}}else{X.fillStyle='#2a1d3a';X.fillRect(cam,y0,vw,y1-y0)}
 ciel(X,cam,vw,y0);if(typeof orageCiel=='function')orageCiel(X,cam,vw,y0);if(typeof oiseauxFond=='function')oiseauxFond(X,cam,vw,y0); // oiseaux au loin (jeu/oiseaux.js)
 if(y1>H+8){const ro=Spr.img('assets/roche.webp');X.fillStyle='#2e2823';X.fillRect(cam,H,vw,y1-H+2);if(ro.width){if(!ROC){const q=document.createElement('canvas'),w=ro.width,h=ro.height;q.width=w*2;q.height=h;const x=q.getContext('2d');x.drawImage(ro,0,0);x.translate(2*w,0);x.scale(-1,1);x.drawImage(ro,0,0);ROC=q}
   const hs=(H+8-GY)/(1-34/320),w=hs*2*971/320,rh=w*ROC.height/ROC.width;for(let y=H+7,r=0;y<y1;y+=rh-1,r++)for(let x=Math.floor((cam-r*w*.37)/w)*w+r*w*.37-w;x<cam+vw;x+=w)X.drawImage(ROC,x,y,w+.5,rh)}} // roche profonde : même échelle que le sol, rangées décalées
 sol(X,cam,vw);DT.forEach(n=>{if(n.x>cam-300&&n.x<cam+vw+300)arbre(X,n)});nd.forEach(n=>{if(n.t!='or')arbre(X,n)}); // plan 1 : arbres
 (SOLO?[0]:[0,1]).forEach(s=>{const b=S[s];b.mais.forEach(h=>{if(h.rang){X.filter='brightness(.8)';batiment(X,'maison'+(h.v||1),h.x,s,h.done?1:h.p,.92,PIED_RANG);X.filter='none'}});chantiers(b).forEach(h=>{if(!(h.k=='maison'&&h.rang)&&!(h.k=='mare'&&h.done))chantier(X,h,s)})});base(X,0);if(!SOLO)base(X,1);planFond(X,cam,vw);(SOLO?[0]:[0,1]).forEach(s=>{const P=S[s].bat.mare;if(P&&P.done&&P.x>cam-400&&P.x<cam+vw+400){X.save();X.beginPath();X.rect(P.x-400,0,800,GY+2);X.clip();batiment(X,'mare',P.x,s,1,1,PIED_MARE);if(typeof dMare=='function')dMare(X,P);X.restore()}}); // la mare : un plan plus près (devant l'herbe du fond, derrière l'herbe du milieu) ; plan 1 : maisons du 2e rang, bâtiments, bases
 (SOLO?[0]:[0,1]).forEach(s=>champ(X,s));if(typeof epouvantails=='function')epouvantails(X);herbe(X,cam,vw);if(typeof corbeaux=='function')corbeaux(X,cam,vw);nd.forEach(n=>{if(n.t=='or')entree(X,n)});mur(X,0);if(!SOLO)mur(X,1);S.forEach(b=>b.feux.forEach(F=>{if(F.x>cam-150&&F.x<cam+vw+150)feuCamp(X,F)}));if(SOLO)drapeau(X,cam,vw); // plan 2 (herbe qui cache leur pied), puis plan 3 : champ, barricades, feux de camp

 for(const q of pl)fleche(X,q.x,GY-1,q.r,Math.min(1,q.l));
 const brou=!CH.carte;
 dHalos(X,cam,vw);
 [...un].sort((a,b)=>a.y-b.y).forEach(u=>{if((brou&&u.s&&u.x>VIS+20)||(u.al??1)<.02){u.rx=u.x;u.ry=u.y;return}const dm=typeof derriereMur=='function'?derriereMur(u):null;if(dm){X.save();X.beginPath();X.rect(dm[0],dm[1],dm[2]-dm[0],GY+40-dm[1]);X.clip()} // derrière la barricade : visible seulement dans la porte
  const chv=(u.st=='tire'||u.st=='cretour')&&u.job=='or'&&u.hp>0&&(u.rx??u.x)>cam-130&&(u.rx??u.x)<cam+vw+130;if(chv)charrette(X,u,1);if(!(typeof dGrimpe=='function'&&dGrimpe(X,u))&&!(u.ty=='vill'&&u.job=='nour'&&typeof dFermier2=='function'&&dFermier2(X,u,cam,vw)))dsol(X,u,cam,vw);if(u.job=='nour'&&typeof seauFermier=='function')seauFermier(X,u);if(chv){charrette(X,u,2);poingTimon(X,u)}if(u.hp>0&&u.rx>cam-40&&u.rx<cam+vw+40){const h=u.ty=='vill'?VH+4:TY[u.ty].h,by=u.ry-h-(u.etat=='dort'?-22:3);X.fillStyle='#0008';X.fillRect(u.rx-12,by,24,2.6);X.fillStyle=u.som>FAT.lent?'#6fb6ff':'#ff9a3c';X.fillRect(u.rx-12,by,24*u.som,2.6); // barre de sommeil
   if(u.etat=='dort'){const t=(M.t*.6+u.i*.37)%1;X.globalAlpha=1-t;X.fillStyle='#dfeaff';X.font='bold '+(9+t*7)+'px Fredoka,sans-serif';X.fillText('z',u.rx+8+t*10,u.ry-h+30-t*26);X.globalAlpha=1}}if(u.boss&&u.hp>0){const h=TY[u.ty].h*1.5;X.fillStyle='#000a';X.fillRect(u.rx-34,u.ry-h-14,68,7);X.fillStyle='#ff3b3b';X.fillRect(u.rx-34,u.ry-h-14,68*u.hp/u.mx,7);X.font='bold 13px Fredoka,sans-serif';X.textAlign='center';X.lineWidth=3;X.strokeStyle='#1a0d05';const nb=u.skin&&BOSS_SKIN[u.skin]&&BOSS_SKIN[u.skin].n?'👑 '+BOSS_SKIN[u.skin].n:'👑 Chef ennemi';X.strokeText(nb,u.rx,u.ry-h-20);X.fillStyle='#ffd27a';X.fillText(nb,u.rx,u.ry-h-20)}
  else if(u.hp<u.mx&&u.hp>0){const h=u.ty=='vill'?VH+4:TY[u.ty].h;X.fillStyle='#0009';X.fillRect(u.rx-14,u.ry-h-8,28,4);X.fillStyle=u.s?'#ff5d5d':'#4fd18b';X.fillRect(u.rx-14,u.ry-h-8,28*u.hp/u.mx,4)}if(dm)X.restore()});if(typeof murAvant=='function'){murAvant(X,0);if(!SOLO)murAvant(X,1)}if(typeof ventDessin=='function')ventDessin(X,cam,vw);if(typeof eauFermeDessin=='function')eauFermeDessin(X); // archers derrière les pieux / créneaux
 for(const q of pj){if(q.k=='fleche')fleche(X,q.x,q.y,Math.atan2(q.vy,q.vx));else{X.fillStyle='#9a9285';X.strokeStyle=O;X.lineWidth=1.6;X.beginPath();X.arc(q.x,q.y,3.6,0,7);X.fill();X.stroke()}}
 for(const a of fx){X.globalAlpha=(a.a||1)*Math.min(1,a.l/.3);const g=X.createRadialGradient(a.x,a.y,0,a.x,a.y,a.r);g.addColorStop(0,a.c);g.addColorStop(.6,a.c);g.addColorStop(1,'#0000');X.fillStyle=g;X.beginPath();X.arc(a.x,a.y,a.r,0,7);X.fill();X.globalAlpha=1}
 const FB=Spr.img('assets/boule-de-feu.png');for(const m of mt){X.save();X.translate(m.x,m.y);X.rotate(Math.atan2(m.vy,m.vx));if(FB.width)X.drawImage(FB,-60,-20,80,40);X.restore()}
 if(ob>0){X.fillStyle='rgba(10,14,46,'+(.42*ob)+')';X.fillRect(cam,y0,vw,y1-y0);X.globalCompositeOperation='lighter'; // nuit : voile bleu, lueurs des foyers
  const lum=(x,y,r,a)=>{if(x<cam-r||x>cam+vw+r)return;const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,170,70,'+a*ob+')');g.addColorStop(1,'rgba(255,170,70,0)');X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r)};
  champis(cam,vw).forEach(c=>{if(c.k==2){const r=46,g=X.createRadialGradient(c.x,c.y-c.h*.5,0,c.x,c.y-c.h*.5,r);g.addColorStop(0,'rgba(60,190,255,'+.5*ob+')');g.addColorStop(1,'rgba(60,190,255,0)');X.fillStyle=g;X.fillRect(c.x-r,c.y-c.h*.5-r,2*r,2*r)}}); // les champignons bleus brillent la nuit
  nd.forEach(n=>{if(n.t!='or')return;flammesGrotte(n).forEach(([x,y],i)=>{const f=.92+.06*Math.sin(M.t*8.3+i*2.1+n.x)+.03*Math.sin(M.t*14.7+i*5+n.x);lum(x,y,74*f,.3);lum(x,y,26*f,.34)})}); // la nuit, les deux lanternes de la grotte éclairent la roche et l'herbe
  S.forEach((b,i)=>{b.feux.forEach(F=>lum(F.x,GY-26,190*(F.a||0)*(.93+.07*Math.sin(M.t*9+F.x)+.03*Math.sin(M.t*14.3)),.55));if(i&&(SOLO||brou&&b.bx>S[0].exp))return;lum(b.bx,GY-50,190,.3);chantiers(b).forEach(h=>{if(h.done&&h.k!='maison')lum(h.x,GY-30,70,.22)}) /* maisons : lumière des fenêtres seulement si quelqu'un y est (jeu/maisons.js) */});X.globalCompositeOperation='source-over'}

 chaleur(X,cam,vw,y0);meteoDraw(X,cam,vw,y0,y1);if(typeof orageEcran=='function')orageEcran(X,cam,vw,y0,y1);lucioles(X,cam,vw);dLampes(X,cam,vw);
 if(brou){const e=S[0].exp,v=Math.min(VIS,e);if(v<cam+vw){const g=X.createLinearGradient(v-60,0,v+60,0);g.addColorStop(0,'rgba(8,7,14,0)');g.addColorStop(1,'rgba(8,7,14,.5)');X.fillStyle=g;X.fillRect(v-60,y0,Math.max(0,cam+vw-v+60),y1-y0)} // zone déjà explorée mais plus surveillée : grisée, sans les unités ennemies
  nuees(X,cam,vw,y0,y1,e)}
 X.font='bold 18px Fredoka,sans-serif';X.textAlign='center';X.lineWidth=4;X.strokeStyle=O;tx.forEach(a=>{X.globalAlpha=Math.min(1,a.l);if(a.ics){const L=a.ics.map(([n,q])=>{const im=Spr.img('assets/chariot/ic_'+n+'.webp'),h=18,iw=im.width?im.width*h/im.height:h;return[im,'+'+q,X.measureText('+'+q).width,iw,h]}),W=L.reduce((t,q)=>t+q[2]+q[3]+9,-9);let x=a.x-W/2;X.textAlign='left';for(const[im,t,tw,iw,h]of L){X.strokeText(t,x,a.y);X.fillStyle='#ffe08a';X.fillText(t,x,a.y);x+=tw+2;if(im.width)X.drawImage(im,x,a.y-h+3,iw,h);x+=iw+9}X.textAlign='center'}else{X.strokeText(a.t,a.x,a.y);X.fillStyle='#ffe08a';X.fillText(a.t,a.x,a.y)}});X.globalAlpha=1};
// ---- barre d'actions : 3 onglets (villageois, armée, construire) ; la boule de feu n'existe plus en jeu, seulement via le panneau de triche ----
const cout=(o,n,b)=>[o?o+'💰':'',n?n+'🌾':'',b?b+'🪵':''].filter(Boolean).join(' '),coutT=c=>Object.keys(c).map(r=>c[r]+MIN_ICO[r]).join(' ');
let onglet=0;const BTN=[];
const bouton=(tab,act,lib,dis,pr)=>{const b=document.createElement('button');b.onclick=act;$('bar').appendChild(b);BTN.push({b,tab,lib,dis,pr})};
{const tabs=document.createElement('span');tabs.id='tabs';['👷','⚔️','🔨'].forEach((e,i)=>{const b=document.createElement('button');b.textContent=e+L(' '+['Villageois','Armée','Construire'][i],'');b.onclick=()=>{onglet=i;hud()};b.className='tab';tabs.appendChild(b)});$('bar').appendChild(tabs);
 const s=S[0],vl=(e,n,j)=>bouton(0,()=>buy('vill',j),()=>j=='nour'&&!bati(0,'ferme')?L('🔒 '+n+' (Ferme)','🔒'+e):L(`${e} ${n} · 25 💰`,`${e} 25💰`),()=>!peut(0,'vill',j));
 vl('🪓','Bûcheron','bois');vl('⛏','Mineur','or');vl('🌾','Agriculteur','nour');
 ['guer','fron','sham','dino'].forEach(ty=>{const D=TY[ty];bouton(1,()=>buy(ty),()=>!bati(0,D.bat)?L(`🔒 ${D.n} (${BAT[D.bat].n})`,'🔒'+EMO[ty]):L(`${EMO[ty]} ${D.n} · ${cout(D.c,D.nr)}`,`${EMO[ty]} ${cout(D.c,D.nr)}`),()=>!peut(0,ty))});
 if(SOLO)bouton(1,()=>appelSalve(),()=>SV.n<SV.liste.length?(()=>{const r=typeof etatPrets=='function'?etatPrets():{sans:0},g=bonusAppel();return L(`🌫 Appeler la salve ${SV.n+1} maintenant`+(g?` (+${g} 💰)`:'')+(r.sans?` (⚠ ${r.sans} sans arme)`:''),'🌫 Salve'+(r.sans?' ⚠':''))})():L('🌫 Toutes les salves lancées','🌫 ✔'),()=>!!SV.file.length||SV.n>=SV.liste.length);
 if(SOLO){const on=o=>GARN.o==o; // ordres de garnison (mode salves)
  bouton(1,()=>ordre('tenir'),()=>L((on('tenir')?'✔ ':'')+'🚩 Tenir au drapeau',(on('tenir')?'✔':'')+'🚩 Tenir'),()=>0);
  bouton(1,()=>ordre('avancer'),()=>L('⏩ Avancer le drapeau','⏩ Avancer'),()=>{const mx=NUAGE-160;return GARN.x!=null&&(S[0].dir>0?GARN.x>=mx:GARN.x<=mx)});
  bouton(1,()=>ordre('repli'),()=>L((on('repli')?'✔ ':'')+'↩ Repli à la base',(on('repli')?'✔':'')+'↩ Repli'),()=>0)}
 else bouton(1,vague,()=>L('🚩 Envoyer la vague','🚩 Vague'),()=>!un.some(u=>u.s==0&&u.hp>0&&u.ty!='vill'&&u.ty!='sham'&&!u.ordre));
 bouton(2,()=>choixMaison(),()=>L(`🏠 Placer une maison · dès ${COUT_MAISON} 🪵`,`🏠 ${COUT_MAISON}🪵`),()=>s.mais.length>=MAISONS_MAX||s.bois<COUT_MAISON);
 bouton(2,()=>typeof bEpou=='function'&&bEpou(),()=>typeof labelEpou=='function'?labelEpou():'🎃',()=>!(typeof peutEpou=='function'&&peutEpou())); // épouvantail (jeu/oiseaux.js)
 bouton(2,()=>typeof demolir=='function'&&demolir(),()=>typeof labelDem=='function'?labelDem():'🪓',()=>0); // démolir un bâtiment / annuler un chantier (jeu/demolir.js)
 bouton(2,bFeu,()=>L(`🔥 Feu de camp · ${FEU.bois} 🪵`,`🔥 ${FEU.bois}🪵`),()=>s.feux.length>=FEU.max||s.bois<FEU.bois);
 bouton(2,()=>ouvreForge(),()=>bati(0,'forge')?L('⚒️ Ouvrir la forge','⚒️ Forge'):L('🔒 Forge (à construire)','🔒⚒️'),()=>!bati(0,'forge'));
 Object.keys(BAT).forEach(k=>{const B=BAT[k];bouton(2,()=>bBat(k),()=>s.bat[k]?L(`✔ ${B.n}`,'✔'+B.e):s.t<B.req?L(`🔒 ${B.n} (${NOMS[B.req]})`,'🔒'+B.e):L(`${B.e} ${B.n} · ${cout(B.or,0,B.bois)}`,`${B.e} ${cout(B.or,0,B.bois)}`),()=>!!s.bat[k]||s.t<B.req||s.bois<B.bois||s.or<B.or)});
 bouton(2,bMur,()=>{const m=s.mur,R=MUR[m.lv+1];return m.ch?L('🧱 Barricade en chantier…','🧱…'):R?L(`🧱 ${R.n} · ${cout(R.or,0,R.bois)}`,`🧱 ${cout(R.or,0,R.bois)}`):L('🧱 Barricade max','🧱 MAX')},()=>{const m=s.mur,R=MUR[m.lv+1];return!R||!!m.ch||s.bois<R.bois||s.or<R.or});
 bouton(2,bUp,()=>{const c=COUT_UP[s.t];return c?L(`🏰 Améliorer · ${cout(COUT_UP_OR[s.t],0,c)}`,`🏰 ${cout(COUT_UP_OR[s.t],0,c)}`):L('🏰 Niveau max','🏰 MAX')},()=>!COUT_UP[s.t]||s.bois<COUT_UP[s.t]||s.or<COUT_UP_OR[s.t]);
 bouton(-1,boule,()=>s.fc>=1?L('🔥 Boule de feu · PRÊTE','🔥 PRÊT'):L(`🔥 Boule de feu ${Math.floor(s.fc*100)} %`,`🔥 ${Math.floor(s.fc*100)}%`),()=>s.fc<1,()=>s.fc)}
// drapeau de ralliement de la garnison (dessiné au sol) : mât en bois, étoffe rouge qui ondule ; repli = étoffe baissée
function drapeau(X,cam,vw){const x=drapeauX();if(x<cam-60||x>cam+vw+60)return;const y=GY+2,h=92,rep=GARN.o=='repli',t=M.t;
 X.save();X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(x,y,10,2.5,0,0,7);X.fill();
 X.fillStyle='#5a3a1e';X.fillRect(x-2.5,y-h,5,h);X.fillStyle='#d9b26a';X.beginPath();X.arc(x,y-h,4,0,7);X.fill();
 const fy=rep?y-h*.45:y-h+6,w=46,hh=28,d=S[0].dir;X.fillStyle='#a8261c';X.strokeStyle='#3b0d08';X.lineWidth=1.5;X.beginPath();X.moveTo(x,fy);
 for(let i=0;i<=8;i++){const k=i/8;X.lineTo(x+d*w*k,fy+Math.sin(t*5+k*5)*3*k)}for(let i=8;i>=0;i--){const k=i/8;X.lineTo(x+d*w*k,fy+hh+Math.sin(t*5+k*5)*3*k-(rep?0:k*4))}X.closePath();X.fill();X.stroke();
 X.fillStyle='#f3d27a';X.font='bold 15px Fredoka,sans-serif';X.textAlign='center';X.fillText(rep?'↩':'⚔',x+d*w*.45,fy+hh*.68);X.restore()}
function hud(){const s=S[0];dbgMaj();$('g').textContent=Math.floor(s.or);$('w').textContent=Math.floor(s.bois);$('n').textContent=Math.floor(s.nour);$('fe').textContent=Math.floor(s.fer);$('ag').textContent=Math.floor(s.argent);const mt_=bati(0,'forge')||s.fer>0||s.argent>0;$('pfe').hidden=!mt_;$('tr').textContent=NOMS[s.t];if(SOLO){const mm=Math.max(0,Math.ceil(SV.t)),tt=Math.floor(mm/60)+':'+String(mm%60).padStart(2,'0');$('sv').textContent=SV.n+'/'+SV.liste.length+(SV.file.length||SV.enc?' ⚔':SV.n<SV.liste.length?' · '+tt:' ✔')}{const ic=n=>'<img class="mi" src="assets/icones/hud_'+n+'.webp" alt="">',h=ic(nuit()?'lune':'soleil')+(nuit()?' Nuit ':' Jour ')+jourN()+' · '+ic(['printemps','ete','automne','hiver'][saisonI()]||'printemps')+' '+saison().n;if($('hr')._h!==h){$('hr')._h=h;$('hr').innerHTML=h}}$('pp').textContent=pop(0)+'/'+cap(0);$('ng').textContent=un.filter(u=>u.s==0&&u.hp>0&&u.ty!='vill').length;
 [...$('tabs').children].forEach((b,i)=>b.classList.toggle('on',i==onglet));
 for(const q of BTN){const v=q.tab==-1?!!CH.feu:(q.tab<0||q.tab==onglet);q.b.hidden=!v;if(!v)continue;const t=q.lib();if(q.b.textContent!==t)q.b.textContent=t;q.b.disabled=!!q.dis();q.b.style.setProperty('--p',(q.pr?q.pr()*100:0)+'%')}}
setInterval(()=>hud(),150); // appel par le nom : les extensions de hud() (village.js) sont prises en compte
// ===== FORGERON DEHORS : planches HD (assets/forgeron/f_*), comme dans la forge et l'armurerie =====
// il marche marteau sur l'épaule, ou avec la pièce qu'il vient de forger dans les bras (planche choisie selon la pièce : FPORTE)
const FPORTE={epee:'porte_epee',maillet:'marche_marteau',arc:'porte_arc',casque:'porte_casque',bouclier:'porte_bouclier',armure:'porte_armure',hache:'porte_epee',lance:'porte_epee',fronde:'marche_marteau'},
 FDEH={k:VH*1.12/275,pas:8.5}; // taille dehors (le forgeron mesure ~275 px sur ses planches), px de jeu parcourus par image de marche
const forgeAnim=u=>u.port=='arme'?(FPORTE[u.pk]||'porte_epee'):'marche_marteau';
const FPAS=new WeakMap();
function dForge(X,u,cam,vw){const al=mode=='play'&&!fin?M.al:1,x=u.rx=u.ox==null?u.x:u.ox+(u.x-u.ox)*al,y=u.ry=u.oy==null?u.y:u.oy+(u.y-u.oy)*al;if(x<cam-90||x>cam+vw+90)return;let P=FPAS.get(u);if(!P)FPAS.set(u,P={lx:x,d:0});P.d+=Math.abs(x-P.lx);P.lx=x;
 const n=forgeAnim(u),A=FA[n],marche=u.etat=='marche'||u.etat=='porte',i=marche?Math.floor(P.d/FDEH.pas)%A[0]:0,im=faImg(n,i),k=FDEH.k,f=u.face||1;
 X.save();X.globalAlpha=u.al??1;X.fillStyle='rgba(0,0,0,.18)';X.beginPath();X.ellipse(x,y+1,20*VH/72,3.5*VH/72,0,0,7);X.fill();
 if(im.width){X.translate(x,y+1);X.scale(f*k,k);X.drawImage(im,-A[1],-A[2])}X.restore()}

// ===== BOSS AVEC LEUR PROPRE PLANCHE (assets/boss/<skin>_<geste>_NN.webp, dessinés tournés vers la GAUCHE) =====
// n : nom affiché · h : hauteur à l'écran (px de jeu) · ax, ay : milieu des pieds dans les images · nb : images par geste · pas : px parcourus par image de marche
const BOSS_SKIN={
 leg:{h:60,ax:192.5,ay:260,hi:252,nb:{marche:6,attaque:6,touche:3,mort:3},pas:7,fpsMort:5}, // légionnaire d'Osric (niveau 1), pas de nom affiché : soldat anonyme
 arch:{h:60,ax:167,ay:273,hi:251,nb:{marche:6,attaque:6,touche:3,mort:3},pas:7,fpsMort:5}, // archer d'Osric (niveau 1), tire des flèches
 col:{n:'Colosse d\'Osric',h:125,ax:181,ay:293,hi:256,nb:{marche:6,attaque:6,touche:3,mort:3},pas:9,fpsMort:4}, // mini-boss de l'armée d'Osric (niveau 1, puis les niveaux contre Osric)
 sold:{h:64,ax:172,ay:281,hi:275,nb:{marche:24,attaque:16,touche:5,mort:5},nk:8,w:PH_A,pas:5.5,fpsMort:10,droite:1,dos:'assets/armee/'}, // soldat du Val-de-Brume ÉQUIPÉ (casque, bouclier, épée), planche ChatGPT
 archer:{h:62,ax:176,ay:287,hi:273,nb:{marche:24,attaque:16,touche:5,mort:5},nk:8,w:PH_T,pas:5.5,fpsMort:10,droite:1,dos:'assets/armee/'}, // archer du Val-de-Brume (arc, sans armure), planche ChatGPT
 base:{h:62,ax:167,ay:279,hi:274,nb:{marche:24,attaque:16,touche:5,mort:5},nk:8,w:PH_A,pas:5.5,fpsMort:10,droite:1,dos:'assets/armee/'}, // recrue du Val-de-Brume SANS équipement (avant de s'équiper à l'armurerie), planche ChatGPT
 azg:{n:'Azghâlmir, le Héraut du Givre',h:125,ax:170,ay:277,hi:257,nb:{marche:6,attaque:6,touche:3,mort:3},pas:9,fpsMort:4}};
const BOSSV=new WeakMap();
// charge d'avance TOUTES les images des soldats et des ennemis (appelé au départ de chaque salve) : plus de saccade au premier contact
function prechargeArmees(){if(prechargeArmees.ok)return;prechargeArmees.ok=1;const L=[];for(const k in BOSS_SKIN){const B=BOSS_SKIN[k];if(B&&B.nb)for(const g in B.nb)for(let i=1;i<=B.nb[g];i++)L.push((B.dos||'assets/boss/')+k+'_'+g+'_'+String(i).padStart(2,'0')+'.webp')}
 (async()=>{for(const n of L){const im=Spr.img(n);try{if(im.decode)await im.decode()}catch(e){}await new Promise(r=>setTimeout(r,25))}})()} // une image à la fois, étalé sur quelques secondes : aucune saccade
function dBoss(X,u,cam,vw){const sk=u._sk||u.skin,Bk=BOSS_SKIN[sk],jeu=mode=='play'&&!fin,al=jeu?M.al:1,dt=jeu?M.rdt:mode=='pause'?0:M.rdt;
 let x=u.rx=u.ox==null?u.x:u.ox+(u.x-u.ox)*al,y=u.ry=u.oy==null?u.y:u.oy+(u.y-u.oy)*al;if(x<cam-200||x>cam+vw+200)return;
 if(Bk.droite){const n=u._dec??=(dsol.n=(dsol.n||0)+1)%7;x+=(n-3)*13;y+=(n%2?-4:3)} // soldats du joueur : petit décalage (gauche/droite et profondeur) pour qu'un groupe ne se superpose pas
 prechargeArmees();let V=BOSSV.get(u);if(!V){BOSSV.set(u,V={lx:x,d:0,hp:u.hp,tt:0,tm:0});if(Bk.w&&!Bk.ok){Bk.ok=1;precharge(Bk.dos,sk,Bk.nb)}}V.d+=Math.abs(x-V.lx);const bouge=Math.abs(x-V.lx)>.05;V.lx=x;
 if(u.hp<V.hp-.5&&u.hp>0)V.tt=.35;V.hp=u.hp;V.tt=Math.max(0,V.tt-dt); // coup reçu : 0,35 s
 let g='marche',i=0;
 if(u.etat=='mort'||u.hp<=0){g='mort';V.tm+=dt;i=Math.min(Bk.nb.mort-1,Math.floor(V.tm*Bk.fpsMort))}
 else if(V.tt>0){g='touche';i=Math.min(Bk.nb.touche-1,Math.floor((.35-V.tt)/.35*Bk.nb.touche))}
 else if(u.etat=='frappe'){g='attaque';const p=(u.at*TY[u.ty].cad)%1;if(Bk.w){const fi=tlFf(Bk.w,p,Bk.nb.attaque);i=Math.floor(fi);V.fr=fi-i}else i=Math.floor(p*Bk.nb.attaque)} // Bk.w : rythme par phases (levée lente, coup rapide, impact à 60 %, retour)
 else if(bouge||u.etat=='marche'){const nb=Bk.nb.marche;i=Math.floor(V.d/(Bk.pas*(Bk.nk||nb)/nb))%nb}
 const im=Spr.img((Bk.dos||'assets/boss/')+sk+'_'+g+'_'+String(i+1).padStart(2,'0')+'.webp'),k=Bk.h/Bk.hi,f=u.face||(u.s?-1:1);
 X.save();X.globalAlpha=(u.al??1)*(g=='mort'?Math.max(0,Math.min(1,4-V.tm)):1);X.fillStyle='rgba(0,0,0,.25)';X.beginPath();X.ellipse(x,y+1,Bk.h*.32,Bk.h*.05,0,0,7);X.fill();
 X.translate(x,y+1);if(Bk.w){sprFondu(X,V,im,g,Bk.ax,Bk.ay,k,Bk.droite?f:-f,dt);
  // fondu enchaîné entre deux images du tir/coup : l'image suivante apparaît progressivement (plus de saut entre deux poses dessinées)
  if(g=='attaque'&&V.fr>.02&&im.width){const n2=Spr.img((Bk.dos||'assets/boss/')+sk+'_attaque_'+String((i+1)%Bk.nb.attaque+1).padStart(2,'0')+'.webp');if(n2.width){X.save();X.globalAlpha*=V.fr;X.scale((Bk.droite?f:-f)*k,k);X.drawImage(n2,-Bk.ax,-Bk.ay);X.restore()}}}else if(im.width){X.scale((Bk.droite?f:-f)*k,k);X.drawImage(im,-Bk.ax,-Bk.ay)}X.restore()}
