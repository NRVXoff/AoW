// Les fresques se découvrent à la torche : une petite toile d'ombre au pixel, trouée par la souris (ou, au doigt, par le milieu de l'écran).
(()=>{
const C=5,BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],O=document.createElement('canvas'),X=O.getContext('2d'),calme=matchMedia('(prefers-reduced-motion: reduce)').matches;
O.setAttribute('aria-hidden','true');O.style.cssText='position:fixed;left:0;top:0;z-index:5;pointer-events:none;image-rendering:pixelated';document.body.appendChild(O);
let w=0,h=0,im,px,x=innerWidth*.5,y=innerHeight*.45,tx=x,ty=y,doigt=matchMedia('(pointer:coarse)').matches,der=0;
const taille=()=>{w=O.width=Math.ceil(innerWidth/C);h=O.height=Math.ceil(innerHeight/C);O.style.width=w*C+'px';O.style.height=h*C+'px';im=X.createImageData(w,h);px=new Uint32Array(im.data.buffer);if(doigt){tx=innerWidth/2;ty=innerHeight*.45}der=0};
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;doigt=false;tx=e.clientX;ty=e.clientY},{passive:true});
function image(t){requestAnimationFrame(image);if(document.hidden||t-der<(calme?120:33))return;const d=Math.min(.1,(t-der)/1000);der=t;x+=(tx-x)*Math.min(1,d*9);y+=(ty-y)*Math.min(1,d*9);
 const v=calme?1:1+.03*Math.sin(t*.011)+.02*Math.sin(t*.0061),r=(doigt?Math.max(innerWidth,innerHeight*.8)*.85:Math.max(420,innerWidth*.42))/C*v,cx=x/C,cy=y/C;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=((i-cx)**2+(j-cy)**2)/(r*r),l=q<1?(1-q)*(1-q)*1.25:0,e=11*(1-Math.min(1,l))+BAY[(j&3)*4+(i&3)]/16|0;px[j*w+i]=(e*14<<24)|0x0c0508}
 X.putImageData(im,0,0)}
taille();addEventListener('resize',taille);requestAnimationFrame(image);
})();
