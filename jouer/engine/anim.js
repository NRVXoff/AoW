// ===== HAINE-GINE – animation squelettale 2D =====
// Un personnage = UNE image (aplatie) + un squelette posé dessus (os = articulations).
// Le moteur découpe l'image en maillage, attache chaque point aux os proches (poids), puis déforme l'image
// en temps réel selon la pose : les membres bougent réellement, sans découpe visible.
// Par-dessus : cinématique inverse (pieds plantés), ressorts (inertie), réaction aux coups, fondu/morphing entre images.
const Anim=(()=>{
 const PI=Math.PI,TAU=PI*2,lerp=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{a%=TAU;return a>PI?a-TAU:a<-PI?a+TAU:a},fr=x=>x-Math.floor(x);
 // courbes d'accélération / décélération
 const E={lin:t=>t,in:t=>t*t,out:t=>1-(1-t)*(1-t),io:t=>t<.5?2*t*t:1-2*(1-t)*(1-t),in3:t=>t*t*t,out3:t=>1-(1-t)**3,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2};
 // piste de clés [[instant, valeur, courbe pour ARRIVER à cette clé], ...]
 const piste=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return lerp(a[1],b[1],(E[b[2]]||E.io)((t-a[0])/(b[0]-a[0])))}return k[k.length-1][1]};
 const dseg=(px,py,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],l=vx*vx+vy*vy,t=l?cl(((px-a[0])*vx+(py-a[1])*vy)/l,0,1):0,qx=a[0]+vx*t,qy=a[1]+vy*t;return[Math.hypot(px-qx,py-qy),qx,qy]};

 class Rig{
  static nq=0;static nt=0;static ecran=8;static tolE=0;
  // d = {img, anc:[x,y] (point au sol dans l'image), k (échelle écran), cell, os:[[nom,parent,[tête],[bout],z,rayon,forme?],...], sol:[os dont le bout touche le sol], mou:{os:facteur}}
  constructor(d){this.d=d;this.img=Spr.img(d.img);this.ix={};this.os=d.os.map((o,i)=>{this.ix[o[0]]=i;const h=o[2],t=o[3];return{n:o[0],p:o[1]==null?-1:this.ix[o[1]],h,t,z:o[4]||0,r:o[5]||0,s:o[6]||[h,t],a0:Math.atan2(t[1]-h[1],t[0]-h[0]),l:Math.hypot(t[0]-h[0],t[1]-h[1])}});
   this.n=this.os.length;this.exc=d.exclu?this.os.map(o=>d.exclu.includes(o.n)):null;this.M=new Float32Array(this.n*6);this.L={};this.k=d.k||1;this.anc=d.anc;this.ok=0;this.tol=.45/this.k;
   this.sol=(d.sol||[]).map(n=>this.ix[n]);this.sol0=Math.max(...this.sol.map(i=>this.os[i].t[1]),-1e9);
   this.om=this.os.map(o=>(d.mou||{})[o.n]||1);
   this.cal=(d.calques||[]).map(c=>({im:Spr.img(c.img),nm:c.img,b:this.ix[c.os],z:c.z||1,dx:c.dx||0,dy:c.dy||0}))} // dx, dy : décalage du calque dans l'espace de l'image (pour réutiliser une pièce découpée dans une autre pose) // calques : images de même taille que l'image principale, portées RIGIDES par un os (ex. la hache, sans déformation) ; z<0 derrière le corps
  pose(){return{r:new Float32Array(this.n),x:0,y:0,plante:0}}
  pret(){if(this.ok)return 1;const im=this.img;if(!im.complete||!im.width)return 0;this.niv(this.d.cell||12);return this.ok=1}
  // construit le maillage et les poids (une seule fois par image)
  maille(c){const im=this.img,w=im.width,h=im.height,nx=Math.ceil(w/c),ny=Math.ceil(h/c),os=this.os;let A=null;
   if(this.A0!==undefined)A=this.A0;else try{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);A=x.getImageData(0,0,w,h).data}catch(e){A=null}this.A0=A; // sans accès aux pixels (fichier local) : maillage complet, poids par distance
   const al=(x,y)=>A?A[((cl(y|0,0,h-1))*w+cl(x|0,0,w-1))*4+3]:255,nv=(nx+1)*(ny+1);
   this.vx=new Float32Array(nv);this.vy=new Float32Array(nv);this.vb=new Int8Array(nv*3);this.vw=new Float32Array(nv*3);this.px=new Float32Array(nv);this.py=new Float32Array(nv);
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const v=j*(nx+1)+i,x=Math.min(i*c,w),y=Math.min(j*c,h);this.vx[v]=x;this.vy[v]=y;
    const W=os.map((o,b)=>{if(this.exc&&this.exc[b])return[b,0];let d=1e9,qx=0,qy=0; // exc : os sans influence sur le maillage (leurs pièces sont des calques rigides)
     for(let s=0;s<o.s.length-1;s++){const r=dseg(x,y,o.s[s],o.s[s+1]);if(r[0]<d){d=r[0];qx=r[1];qy=r[2]}}
     d=Math.max(0,d-o.r);if(A&&d>4){let vide=0;for(let s=1;s<10;s++)if(al(lerp(x,qx,s/10),lerp(y,qy,s/10))<24)vide++;d=d*(1+.3*vide)+2.5*vide} // un vide entre le point et l'os : ce n'est pas son membre
     return[b,1/(d+3)**4]}).sort((a,b)=>b[1]-a[1]).slice(0,3);
    let s=0;W.forEach(q=>{if(q[1]<W[0][1]*.04)q[1]=0;s+=q[1]});W.forEach((q,m)=>{this.vb[v*3+m]=q[0];this.vw[v*3+m]=q[1]/s})}
   const C=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const sx=i*c,sy=j*c,sw=Math.min(c,w-sx),sh=Math.min(c,h-sy);let plein=!A;if(A)for(let y=sy;y<sy+sh&&!plein;y+=2)for(let x=sx;x<sx+sw;x+=2)if(al(x,y)>8){plein=1;break}
    if(!plein)continue;const i0=j*(nx+1)+i,i1=i0+1,i2=i0+nx+1,i3=i2+1,zs={};[i0,i1,i2,i3].forEach(v=>{for(let m=0;m<3;m++){const b=this.vb[v*3+m];zs[b]=(zs[b]||0)+this.vw[v*3+m]}});
    const bm=+Object.keys(zs).sort((a,b)=>zs[b]-zs[a])[0];C.push({i0,i1,i2,i3,sx,sy,sw,sh,z:os[bm].z})}
   this.C=C.sort((a,b)=>a.z-b.z);this.L[c]={vx:this.vx,vy:this.vy,vb:this.vb,vw:this.vw,px:this.px,py:this.py,C:this.C}}
  // niveau de détail : un maillage par taille de cellule (construit une fois), on active celui qui convient
  niv(c){const L=this.L[c];if(!L)return this.maille(c);this.vx=L.vx;this.vy=L.vy;this.vb=L.vb;this.vw=L.vw;this.px=L.px;this.py=L.py;this.C=L.C}
  // taille de cellule selon la taille à l'écran (s = pixels d'écran par pixel d'image) : une cellule ne descend pas sous Rig.ecran pixels d'écran ; jamais plus fin que le réglage du personnage
  lod(s){const c0=this.d.cell||12,T=Rig.ecran;if(Rig.legacy||!T)return c0;let c=c0;while(c*2*s<=T&&c<c0*16)c*=2;return c}
  // cinématique directe : matrice de chaque os (espace image -> espace image posé)
  fk(P){const M=this.M,os=this.os;for(let b=0;b<this.n;b++){const o=os[b],c=Math.cos(P.r[b]),s=Math.sin(P.r[b]),hx=o.h[0],hy=o.h[1],re=hx-c*hx+s*hy,rf=hy-s*hx-c*hy,k=b*6;
    if(o.p<0){M[k]=c;M[k+1]=s;M[k+2]=-s;M[k+3]=c;M[k+4]=re+P.x;M[k+5]=rf+P.y}
    else{const q=o.p*6,a=M[q],b_=M[q+1],c_=M[q+2],d=M[q+3];M[k]=a*c+c_*s;M[k+1]=b_*c+d*s;M[k+2]=-a*s+c_*c;M[k+3]=-b_*s+d*c;M[k+4]=a*re+c_*rf+M[q+4];M[k+5]=b_*re+d*rf+M[q+5]}}
   if(P.plante&&this.sol.length){let my=-1e9;for(const i of this.sol){const y=this.pt(i,this.os[i].t)[1];if(y>my)my=y}const dy=(this.sol0-my)*P.plante;for(let b=0;b<this.n;b++)M[b*6+5]+=dy}} // le pied le plus bas reste au sol
  pt(b,p){const M=this.M,k=b*6;return[M[k]*p[0]+M[k+2]*p[1]+M[k+4],M[k+1]*p[0]+M[k+3]*p[1]+M[k+5]]}
  cumul(P,b){let s=0;while(b>=0){s+=P.r[b];b=this.os[b].p}return s}
  // cinématique inverse à 2 os (hanche-genou-cheville) : place la cheville en (tx,ty), pied à l'angle 'ap' ; sens = côté de pliure du genou
  ik(P,n1,n2,n3,tx,ty,ap=0,sens=1){const i1=this.ix[n1],i2=this.ix[n2],i3=this.ix[n3];if(i1==null||i2==null)return;const o1=this.os[i1],o2=this.os[i2];P.r[i1]=P.r[i2]=0;if(i3!=null)P.r[i3]=0;this.fk({r:P.r,x:P.x,y:P.y,plante:0});
   const par=o1.p,H=par<0?[o1.h[0]+P.x,o1.h[1]+P.y]:this.pt(par,o1.h),Rp=par<0?0:this.cumul(P,par),fin=i3!=null?this.os[i3].h:o2.t,l1=Math.hypot(o2.h[0]-o1.h[0],o2.h[1]-o1.h[1]),l2=Math.hypot(fin[0]-o2.h[0],fin[1]-o2.h[1]);
   const dx=tx-H[0],dy=ty-H[1],d=cl(Math.hypot(dx,dy),Math.abs(l1-l2)+.5,l1+l2-.5),al=Math.atan2(dy,dx),be=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),a1=al-sens*be,kx=H[0]+l1*Math.cos(a1),ky=H[1]+l1*Math.sin(a1),a2=Math.atan2(H[1]+d*Math.sin(al)-ky,H[0]+d*Math.cos(al)-kx);
   const b1=Math.atan2(o2.h[1]-o1.h[1],o2.h[0]-o1.h[0]),b2=Math.atan2(fin[1]-o2.h[1],fin[0]-o2.h[0]);P.r[i1]=wrap(a1-b1-Rp);P.r[i2]=wrap(a2-b2-Rp-P.r[i1]);if(i3!=null)P.r[i3]=wrap(ap-Rp-P.r[i1]-P.r[i2])}
  // déforme le maillage (mélange linéaire des os) puis dessine l'image morceau par morceau
  // déformation du maillage : px,py = position écran (image) de chaque sommet
  warp(P){this.fk(P);const M=this.M,vb=this.vb,vw=this.vw,px=this.px,py=this.py,n=px.length;
   for(let v=0;v<n;v++){const X0=this.vx[v],Y0=this.vy[v];let sx=0,sy=0;for(let m=0;m<3;m++){const w=vw[v*3+m];if(!w)continue;const k=vb[v*3+m]*6;sx+=w*(M[k]*X0+M[k+2]*Y0+M[k+4]);sy+=w*(M[k+1]*X0+M[k+3]*Y0+M[k+5])}px[v]=sx;py[v]=sy}}
  // rectangle [x,y,w,h] en pixels du canevas que le personnage occupe (sommets déformés + calques + marge)
  bbDev(X,P,x,y,face,ke){if(!this.pret())return null;this.warp(P);const px=this.px,py=this.py;let a0=1e9,b0=1e9,a1=-1e9,b1=-1e9;
   for(let v=0;v<px.length;v++){if(px[v]<a0)a0=px[v];if(px[v]>a1)a1=px[v];if(py[v]<b0)b0=py[v];if(py[v]>b1)b1=py[v]}
   const M=this.M;for(const c of this.cal){if(!c.im.width)continue;const kk=c.b*6;for(const[qx,qy]of[[c.dx,c.dy],[c.dx+c.im.width,c.dy],[c.dx,c.dy+c.im.height],[c.dx+c.im.width,c.dy+c.im.height]]){const ix=M[kk]*qx+M[kk+2]*qy+M[kk+4],iy=M[kk+1]*qx+M[kk+3]*qy+M[kk+5];if(ix<a0)a0=ix;if(ix>a1)a1=ix;if(iy<b0)b0=iy;if(iy>b1)b1=iy}}
   const k=this.k*ke,T=X.getTransform().translate(x,y).scale(face*k,k).translate(-this.anc[0],-this.anc[1]),m=14;let d0=1e9,e0=1e9,d1=-1e9,e1=-1e9;
   for(const[qx,qy]of[[a0-m,b0-m],[a1+m,b0-m],[a0-m,b1+m],[a1+m,b1+m]]){const p=T.transformPoint(new DOMPoint(qx,qy));if(p.x<d0)d0=p.x;if(p.x>d1)d1=p.x;if(p.y<e0)e0=p.y;if(p.y>e1)e1=p.y}
   const C=X.canvas,r0=Math.max(0,Math.floor(d0)-2),s0=Math.max(0,Math.floor(e0)-2),r1=Math.min(C.width,Math.ceil(d1)+2),s1=Math.min(C.height,Math.ceil(e1)+2);if(r1<=r0||s1<=s0)return null;return[r0,s0,r1-r0,s1-s0]}
  dessine(X,P,x,y,face=1,a=1,ke=1){if(!this.pret())return;{const T=X.getTransform();this.sc=Math.sqrt(Math.abs(T.a*T.d-T.b*T.c))*this.k*ke;this.niv(this.lod(this.sc))}
   if(a<.995&&!Rig.dans){const C=X.canvas;let o=Rig.off;if(!o)o=Rig.off=document.createElement('canvas');if(o.width!=C.width||o.height!=C.height){o.width=C.width;o.height=C.height} // transparence : dessiné d'abord opaque hors écran, puis posé d'un bloc (pas de coutures entre les morceaux du maillage)
    const R=(Rig.legacy||Rig.nobb)?null:this.bbDev(X,P,x,y,face,ke); // ne traite que le rectangle de l'écran où le personnage se trouve (au lieu de tout le canevas)
    const ox=o.getContext('2d');ox.setTransform(1,0,0,1,0,0);if(R)ox.clearRect(R[0],R[1],R[2],R[3]);else ox.clearRect(0,0,o.width,o.height);ox.setTransform(X.getTransform());Rig.dans=1;this.dessine(ox,P,x,y,face,1,ke);Rig.dans=0;X.save();X.setTransform(1,0,0,1,0,0);X.globalAlpha*=a;if(R)X.drawImage(o,R[0],R[1],R[2],R[3],R[0],R[1],R[2],R[3]);else X.drawImage(o,0,0);X.restore();return}
   this.warp(P);const M=this.M,px=this.px,py=this.py,n=px.length;
   // zone de poing (Rig.zone, en pixels écran) : les morceaux qui n'y touchent pas ne sont pas dessinés (le résultat est le même, la zone est découpée de toute façon)
   const ms=(Rig.legacy||Rig.nomip)?[this.img,1]:Spr.mip(this.d.img,this.sc),im=ms[0],r=ms[1],k=this.k*ke;X.save();X.translate(x,y);X.scale(face*k,k);X.translate(-this.anc[0],-this.anc[1]);if(a<1)X.globalAlpha*=a;const B=X.getTransform(),o=.8,
    aff=(a_,b_,c_,d_,e_,f_)=>X.setTransform(B.a*a_+B.c*b_,B.b*a_+B.d*b_,B.a*c_+B.c*d_,B.b*c_+B.d*d_,B.a*e_+B.c*f_+B.e,B.b*e_+B.d*f_+B.f),
    tri=(x0,y0,x1,y1,x2,y2)=>{const cx=(x0+x1+x2)/3,cy=(y0+y1+y2)/3,g=(x,y)=>{const dx=x-cx,dy=y-cy,l=Math.hypot(dx,dy)||1;return[x+dx/l*.9,y+dy/l*.9]},p=g(x0,y0),q=g(x1,y1),r=g(x2,y2);X.setTransform(B);X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(q[0],q[1]);X.lineTo(r[0],r[1]);X.closePath();X.clip()};
   const cal=z=>{for(const c of this.cal)if((c.z<0)==(z<0)&&c.im.width){const k=c.b*6;X.save();aff(M[k],M[k+1],M[k+2],M[k+3],M[k+4],M[k+5]);{const q=(Rig.legacy||Rig.nomip)?[c.im,1]:Spr.mip(c.nm,this.sc);if(q[1]==1)X.drawImage(q[0],c.dx,c.dy);else X.drawImage(q[0],c.dx,c.dy,c.im.width,c.im.height)}X.restore()}};cal(-1);
   let zb=null;if(Rig.zone&&!Rig.legacy&&!Rig.nozone){const Iv=B.inverse(),Z=Rig.zone,q=[[Z.x-Z.r,Z.y-Z.r],[Z.x+Z.r,Z.y-Z.r],[Z.x-Z.r,Z.y+Z.r],[Z.x+Z.r,Z.y+Z.r]].map(([u,v])=>Iv.transformPoint(new DOMPoint(u,v)));zb=[Math.min(...q.map(p=>p.x))-6,Math.min(...q.map(p=>p.y))-6,Math.max(...q.map(p=>p.x))+6,Math.max(...q.map(p=>p.y))+6]}
   for(const c of this.C){const x0=px[c.i0],y0=py[c.i0],x1=px[c.i1],y1=py[c.i1],x2=px[c.i2],y2=py[c.i2],x3=px[c.i3],y3=py[c.i3],sw=c.sw,sh=c.sh,sx=c.sx,sy=c.sy;
    if(zb&&(Math.max(x0,x1,x2,x3)<zb[0]||Math.min(x0,x1,x2,x3)>zb[2]||Math.max(y0,y1,y2,y3)<zb[1]||Math.min(y0,y1,y2,y3)>zb[3]))continue;
    const er=Math.abs(x3-(x1+x2-x0))+Math.abs(y3-(y1+y2-y0));
    if(er<this.tol*6||(!Rig.legacy&&er*this.sc<Rig.tolE)){Rig.nq++; // tolE : écart toléré en pixels d'écran (une cellule de quelques pixels n'a pas besoin d'être découpée en triangles)
      // morceau (quasi) rigide : un seul dessin, avec un léger recouvrement qui grandit avec la déformation
     const a_=(x1-x0+x3-x2)/(2*sw),b_=(y1-y0+y3-y2)/(2*sw),c_=(x2-x0+x3-x1)/(2*sh),d_=(y2-y0+y3-y1)/(2*sh),mx=(x0+x1+x2+x3)/4,my=(y0+y1+y2+y3)/4,ux=sx+sw/2,uy=sy+sh/2,o=.8+er*.3;
     aff(a_,b_,c_,d_,mx-a_*ux-c_*uy,my-b_*ux-d_*uy);X.drawImage(im,(sx-o)*r,(sy-o)*r,(sw+2*o)*r,(sh+2*o)*r,sx-o,sy-o,sw+2*o,sh+2*o);continue}
    const a_=(x1-x0)/sw,b_=(y1-y0)/sw,c_=(x2-x0)/sh,d_=(y2-y0)/sh;
    {Rig.nt++;X.save();tri(x0,y0,x1,y1,x2,y2);aff(a_,b_,c_,d_,x0-a_*sx-c_*sy,y0-b_*sx-d_*sy);X.drawImage(im,(sx-1)*r,(sy-1)*r,(sw+2)*r,(sh+2)*r,sx-1,sy-1,sw+2,sh+2);X.restore();
     const e_=(x3-x2)/sw,f_=(y3-y2)/sw,g_=(x3-x1)/sh,h_=(y3-y1)/sh;X.save();tri(x1,y1,x3,y3,x2,y2);aff(e_,f_,g_,h_,x3-e_*(sx+sw)-g_*(sy+sh),y3-f_*(sx+sw)-h_*(sy+sh));X.drawImage(im,(sx-1)*r,(sy-1)*r,(sw+2)*r,(sh+2)*r,sx-1,sy-1,sw+2,sh+2);X.restore()}}
   cal(1);X.restore()}
  // point d'un os (coordonnées image) -> coordonnées monde, après le dernier dessin/fk
  monde(n,p,x,y,face=1){const b=this.ix[n],q=this.pt(b,p||this.os[b].t);return[x+face*this.k*(q[0]-this.anc[0]),y+this.k*(q[1]-this.anc[1])]}}

 // pose de 'vers' qui reproduit l'orientation de chaque os de 'de' (morphing entre deux images du même personnage)
 const accorde=(gd,Pd,gv,out)=>{const Rd=[],Rv=[];gd.os.forEach((o,b)=>Rd[b]=Pd.r[b]+(o.p<0?0:Rd[o.p]));gv.os.forEach((o,b)=>{const j=gd.ix[o.n],pr=o.p<0?0:Rv[o.p];Rv[b]=j==null?pr:wrap(gd.os[j].a0+Rd[j]-o.a0);out.r[b]=cl(wrap(Rv[b]-pr),-2.8,2.8)});out.x=Pd.x;out.y=Pd.y;return out};

 // Acteur : suit en douceur la pose cible calculée par le personnage (ressort par os = inertie), gère le changement d'image et la réaction aux coups
 class Acteur{
  constructor(P){this.P=P;this.t=Math.random()*9;this.te=0;this.etat='';this.ph=Math.random();this.w=0;this.rec=0;this.rv=0;this.g=null;this.cur=null;this.vel=null;this.prev=null;this.fade=1;this.lx=null;this.vit=0;this.pv=null;this.tmp=null}
  coup(f=1){this.rv+=10*f}
  maj(dt,c){dt=Math.min(dt,.05);this.t+=dt;if(c.etat!=this.etat){this.avant=this.etat;this.etat=c.etat;this.te=0}else this.te+=dt;
   const d=this.lx==null?0:Math.hypot(c.x-this.lx,c.y-this.ly);this.lx=c.x;this.ly=c.y;this.d=d<60?d:0;if(dt>0)this.vit=lerp(this.vit,this.d/dt,Math.min(1,dt*10));
   if(this.pv!=null&&c.hp<this.pv-.5&&c.hp>0)this.coup(Math.min(1.6,.6+(this.pv-c.hp)/25));this.pv=c.hp;
   for(let i=0;i<4;i++){this.rv+=(-260*this.rec-17*this.rv)*dt/4;this.rec+=this.rv*dt/4} // ressort de recul (sous-amorti : aller-retour)
   const T=this.P.pose(this,c,dt),g=this.P.skins[T.skin];if(!g.pret())return;
   if(g!==this.g){if(this.g&&this.cur){this.prev={g:this.g,P:this.cur};this.fade=0;const m=accorde(this.g,this.cur,g,g.pose());for(let b=0;b<g.n;b++)m.r[b]=lerp(T.pose.r[b],m.r[b],.35);m.x=T.pose.x;m.y=T.pose.y;this.cur=m}else{this.cur=g.pose();this.cur.r.set(T.pose.r);this.cur.x=T.pose.x;this.cur.y=T.pose.y}
    this.g=g;this.vel={r:new Float32Array(g.n),x:0,y:0};this.tmp=g.pose()}
   this.suit(g,this.cur,this.vel,T.pose,T.w||30,dt);this.cur.plante=T.pose.plante;
   if(this.prev){this.fade+=dt/((this.P.Q&&this.P.Q.fondu)||.15);if(this.fade>=1)this.prev=null}}
  // ressort amorti critique, solution exacte : stable quel que soit le nombre d'images par seconde
  suit(g,P,V,T,w,dt){const f=(x,v,c,o)=>{const d=x-c,e=Math.exp(-o*dt),q=(v+o*d)*dt;return[c+(d+q)*e,(v-o*q)*e]};
   for(let b=0;b<g.n;b++){const r=f(P.r[b],V.r[b],T.r[b],w*g.om[b]);P.r[b]=r[0];V.r[b]=r[1]}
   let r=f(P.x,V.x,T.x,w*1.4);P.x=r[0];V.x=r[1];r=f(P.y,V.y,T.y,w*1.4);P.y=r[0];V.y=r[1]}
  dessine(X,x,y,face,a=1){const g=this.g;if(!g||!this.cur)return;if(this.prev)this.prev.g.dessine(X,this.prev.P,x,y,face,a*Math.min(1,2-this.fade*2),this.ke||1);
   const P=this.tmp,R=this.P.recul||{};P.r.set(this.cur.r);P.x=this.cur.x;P.y=this.cur.y;P.plante=this.cur.plante;for(const n in R){const i=g.ix[n];if(i!=null)P.r[i]+=R[n]*this.rec}
   g.dessine(X,P,x,y,face,a*(this.prev?E.io(this.fade):1),this.ke||1)}}
 return{Rig,Acteur,E,piste,lerp,cl,wrap,fr,accorde,PI,TAU}})();
