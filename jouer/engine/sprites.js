// ===== MOTEUR AoW – sprites : images ancrées aux pieds, avec retournement/rotation/transparence =====
const Spr={c:{},mc:{},mipOn:1,
 // copie réduite du sprite (1/2, 1/4, 1/8 : chaque niveau tiré du précédent avec un filtre de qualité), faite UNE fois.
 // Quand le sprite est affiché petit (s = pixels d'écran par pixel d'image, ≤ 0.5), on dessine depuis la copie à la bonne taille :
 // le navigateur n'a plus à redécoder l'image à chaque changement d'échelle, et lit beaucoup moins de pixels. Rend [source, rapport].
 mip(n,s){const i=this.img(n);if(!this.mipOn||!(s>0)||s>.5||!i.complete||!i.width)return[i,1];const m=Math.min(3,Math.floor(Math.log2(1/s)));if(m<1)return[i,1];
  const L=this.mc[n]||(this.mc[n]=[i]);for(let j=1;j<=m;j++)if(!L[j]){const p=L[j-1],c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(i.width/2**j));c.height=Math.max(1,Math.ceil(i.height/2**j));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(.5,.5);x.drawImage(p,0,0);L[j]=c}
  return[L[m],2**-m]},
 img(n){return this.c[n]||(this.c[n]=Object.assign(new Image(),{src:n}))},tous(){return Object.values(this.c)},
 // dessine l'image n : pieds en (x,y), échelle k ; ax/ay = point d'ancrage dans l'image (sinon bas-centre)
 dessine(X,n,x,y,k,o={}){const i=this.img(n);if(!i.complete||!i.width)return;const ax=o.ax??i.width/2,ay=o.ay??i.height;X.save();X.translate(x,y);if(o.rot)X.rotate(o.rot);X.scale((o.face||1)*k,k);if(o.a!=null)X.globalAlpha=o.a;X.drawImage(i,-ax,-ay);X.restore()}};
