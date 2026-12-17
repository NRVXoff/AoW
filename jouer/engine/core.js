// ===== HAINE-GINE – cœur : boucle à pas fixe, caméra qui défile, entrées (souris/tactile/clavier) =====
class Moteur{
 constructor(cv,{W=4000,H=540}={}){this.cv=cv;this.X=cv.getContext('2d');this.W=W;this.H=H;this.cam=0;this.pcam=0;this.z=.7;this.zmin=.3;this.zmax=1.6;this.sol=340;this.al=1;this.rdt=0;this.t=0;this.vit=1;this.keys={};this.onUpdate=()=>{};this.onDraw=()=>{};this.onCam=()=>{};this.tel=40;
  this.resize();addEventListener('resize',()=>this.resize());
  // un doigt (ou la souris) : glisser = défiler, toucher sans glisser = action. DEUX doigts : écarter / pincer = zoom (centré entre les doigts), et on défile en même temps.
  let dx=null,d0=0,mv=0,pz=null;const P=new Map();this.onClic=()=>0;this.souris=null;
  const pinc=()=>{const[a,b]=[...P.values()],r=cv.getBoundingClientRect();return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,fx:((a.x+b.x)/2-r.left)/r.width}};
  cv.addEventListener('pointerdown',e=>{P.set(e.pointerId,{x:e.clientX,y:e.clientY});cv.setPointerCapture(e.pointerId);if(P.size==2){pz=pinc();mv=1;dx=null}else if(P.size==1){dx=d0=e.clientX;mv=0}});
  cv.addEventListener('pointermove',e=>{this.souris=this.monde(e);if(P.has(e.pointerId))P.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pz&&P.size>=2){const n=pinc();this.onCam();const wx=this.cam+pz.fx*this.vw;this.zoom(this.z*n.d/pz.d,pz.fx);this.cam=wx-n.fx*this.vw;this.clamp();this.pcam=this.cam;pz=n;return}
   if(dx!=null){if(Math.abs(e.clientX-d0)>6)mv=1;if(!mv)return;this.onCam();this.cam-=(e.clientX-dx)/this.k*(this.cv.width/this.cv.clientWidth);dx=e.clientX;this.clamp();this.pcam=this.cam}});
  const leve=e=>{const ok=P.has(e.pointerId);P.delete(e.pointerId);if(!ok)return;if(P.size<2)pz=null;if(P.size==1){dx=[...P.values()][0].x;return} // il reste un doigt : il continue de faire défiler (pas d'action)
   if(e.type=='pointerup'&&dx!=null&&!mv)this.onClic(...this.monde(e));dx=null};
  cv.addEventListener('pointerup',leve);cv.addEventListener('pointercancel',leve); // un clic sans glisser = action dans le monde
  cv.addEventListener('pointerleave',()=>this.souris=null);
  cv.addEventListener('wheel',e=>{e.preventDefault();this.onCam();const r=cv.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width;this.zoom(this.z*Math.exp(-e.deltaY*.0012),fx)},{passive:false}); // molette : zoom centré sur le curseur
  addEventListener('keydown',e=>this.keys[e.key]=1);addEventListener('keyup',e=>this.keys[e.key]=0);
  let l=performance.now(),acc=0;let nErr=0;const err=e=>{if(nErr++<20)console.error('Haine-Gine',e)}; // v1.12 : une erreur dans une image ne fige plus tout le jeu (avant, la boucle s'arrêtait pour de bon)
  const f=n=>{requestAnimationFrame(f);const d=Math.min(.1,(n-l)/1000)*this.vit;acc+=d;l=n;while(acc>=1/60){try{this.maj(1/60)}catch(e){err(e)}acc-=1/60}this.al=acc*60;this.rdt=d;try{this.rendre()}catch(e){err(e)}};requestAnimationFrame(f)}
 resize(){const d=Math.min(this.dprMax||2,devicePixelRatio||1),r=this.cv.getBoundingClientRect();this.cv.width=Math.round(r.width*d);this.cv.height=Math.round(r.height*d);this.k0=this.cv.height/this.H;this.k=this.k0*this.z;this.vw=this.cv.width/this.k;this.y0=-this.sol*(1-this.z)/this.z;this.y1=this.y0+this.cv.height/this.k;this.clamp()}
 zoom(z,fx=.5){z=Math.max(this.zmin,Math.min(this.zmax,z));const wx=this.cam+fx*this.vw;this.z=z;this.k=this.k0*z;this.vw=this.cv.width/this.k;this.y0=-this.sol*(1-z)/z;this.y1=this.y0+this.cv.height/this.k;this.cam=wx-fx*this.vw;this.clamp();this.pcam=this.cam} // le sol reste à la même hauteur d'écran
 monde(e){const r=this.cv.getBoundingClientRect(),sx=(e.clientX-r.left)*this.cv.width/r.width/this.k,sy=(e.clientY-r.top)*this.cv.height/r.height/this.k;return[this.cam+sx,(this.y0||0)+sy]} // écran -> monde
 clamp(){this.cam=this.vw>=this.W?(this.W-this.vw)/2:Math.max(0,Math.min(this.W-this.vw,this.cam));if(Math.abs(this.cam-this.pcam)>this.tel)this.pcam=this.cam}
 cadre(x,z){z=Math.max(this.zmin,Math.min(this.zmax,z));this.z=z;this.k=this.k0*z;this.vw=this.cv.width/this.k;this.y0=-this.sol*(1-z)/z;this.y1=this.y0+this.cv.height/this.k;this.cam=x-this.vw/2;this.clamp()} // plan de caméra : centre x et zoom, mouvement toujours interpolé (fluide)
 vers(x){this.cam=x-this.vw/2;this.clamp();this.pcam=this.cam} // centre la caméra sur x
 maj(dt){this.t+=dt;this.pcam=this.cam;if(this.keys.ArrowLeft||this.keys.ArrowRight)this.onCam();if(this.keys.ArrowLeft)this.cam-=600*dt;if(this.keys.ArrowRight)this.cam+=600*dt;this.clamp();this.onUpdate(dt)}
 rendre(){const X=this.X,c=this.pcam+(this.cam-this.pcam)*this.al;X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,this.cv.width,this.cv.height);X.setTransform(this.k,0,0,this.k,-c*this.k,-this.y0*this.k);this.onDraw(X,c,this.vw)} // affichage interpolé entre deux pas de simulation : mouvement fluide à 60, 120 ou 144 Hz
}
