// LA ROCHE : une paroi éclairée point par point, et tout ce qu'on y grave.
//   relief     la normale de la pierre vient des images du jeu (…r.webp). Lumière : la même loi que la grotte des cinématiques, I / (1 + (D / 250)^2,4)
//   gravure    le texte est dessiné, puis on calcule pour chaque point sa distance au bord de la lettre (transformée de distance exacte, en temps linéaire).
//              Cette distance est la profondeur du coup de ciseau : une entaille en V, deux versants, une arête au fond. Les ombres portées sont suivies rayon par rayon.
//   braise     au plus profond de l'entaille, la pierre rougeoie quand une flamme s'approche
// Pas de bibliothèque. WebGL 2 ; sans lui, le texte ordinaire de la page reste affiché.
const RocheHG=(()=>{
const VS=`#version 300 es
in vec2 p;uniform vec4 uC;uniform vec2 uE;uniform vec4 uQ;out vec2 w,t;void main(){t=p;w=uQ.xy+p*uQ.zw;vec2 e=(w-uC.xy)*uC.z;gl_Position=vec4(e.x/uE.x*2.-1.,1.-e.y/uE.y*2.,0.,1.);}`;
const LUM=`
uniform vec4 uL[8];uniform vec3 uK[8];uniform int uN;uniform vec3 uA;uniform vec4 uM;uniform vec3 uMc;
float bay(vec2 g){ivec2 q=ivec2(g)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return(float(m[q.y*4+q.x])+.5)/16.;}`;
const FS=`#version 300 es
precision highp float;precision highp int;in vec2 w,t;out vec4 c;
uniform sampler2D uR,uH,uG,uP;uniform vec4 uGr,uPr;uniform vec4 uO;uniform float uT;uniform vec2 uRep;uniform sampler2D uS;uniform vec4 uSr;uniform vec3 uSf;uniform vec4 uCl;${LUM}
// uO : x profondeur maxi (px), y pente du ciseau, z braise, w part de peinture
float prof(vec2 q){vec2 g=(q-uGr.xy)/uGr.zw;if(g.x<=0.||g.y<=0.||g.x>=1.||g.y>=1.)return 0.;return texture(uG,g).r;}
float sil(vec2 q){vec2 g=(q-uSr.xy)/uSr.zw;if(g.x<=0.||g.y<=0.||g.x>=1.||g.y>=1.)return 0.;return textureLod(uS,vec2(uSf.x+(uSf.z<0.?1.-g.x:g.x)*uSf.y,g.y),1.).a;}
void main(){vec2 tt=uRep.x>0.?vec2(fract(w.x/uRep.x),t.y):t;vec4 r=texture(uR,tt);if(r.a<.02)discard;vec3 N=normalize(texture(uH,tt).rgb*2.-1.);float g=bay(gl_FragCoord.xy);
 vec3 a=r.rgb;float pe=0.,or=0.;
 if(uO.w>0.){vec2 q=(w-uPr.xy)/uPr.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.){vec4 p=texture(uP,q);pe=p.a*uO.w;or=pe*smoothstep(.30,.46,p.r-p.b)*smoothstep(.48,.66,p.r)*smoothstep(.02,.14,p.g-p.b);a=mix(a,p.rgb,pe);}}
 vec3 N0=N;float d=0.,z0=0.;vec3 ta=vec3(-1.);
 if(uO.x>0.){d=prof(w);if(d>0.){ // le ciseau : la pente suit la distance au bord, un peu cassée par le grain de la pierre
   float e=1.1;vec2 gr=vec2(prof(w+vec2(e,0.))-prof(w-vec2(e,0.)),prof(w+vec2(0.,e))-prof(w-vec2(0.,e)))/(2.*e);float in_=smoothstep(0.,1.4,d);
   N=normalize(vec3(N.xy*mix(1.,.55,in_)+gr*uO.y*in_,max(.35,N.z)));z0=-uO.y*d;a*=mix(1.,mix(.92,.60,smoothstep(0.,uO.x,d)),in_);a=mix(a,a*vec3(1.05,.97,.88),in_);if(uCl.w>0.){ // la coupe fraîche : chaque versant prend son ton, clair face à la lune, brun à l'ombre
    vec2 gd=gr/max(length(gr),.001);float s_=.5+.5*dot(gd,vec2(-.50,-.866)),gn=clamp(dot(r.rgb,vec3(.4,.4,.2))/.30,.42,1.),y_=clamp((w.y-uGr.y)/uGr.w,0.,1.);s_=clamp(s_+clamp(dot(N0.xy,vec2(-.42,-.72))*.85,-.13,.13)+(gn-.5)*.16,0.,1.);s_=mix(s_,.62,1.-smoothstep(.15,.7,length(gr)));s_=floor(s_*11.+g*.98)/11.;
    ta=s_<.5?mix(vec3(.23,.095,.04),vec3(.70,.37,.13),s_*2.):mix(vec3(.70,.37,.13),uCl.rgb,s_*2.-1.);ta*=mix(.70,1.12,gn)*mix(1.10,.90,y_);ta*=mix(.30,1.,smoothstep(.3,1.9,d));}}
  else{float b=max(prof(w+vec2(1.6,1.6)),prof(w+vec2(-1.6,1.6)));a*=1.+(uCl.w>0.?.55:.16)*step(.2,b);if(uCl.w>0.&&b<=.2){float q_=0.;for(int k=0;k<8;k++){float t_=float(k)*.785;vec2 u_=vec2(cos(t_),sin(t_));q_+=step(.2,prof(w+u_*4.))+step(.2,prof(w+u_*9.));}a*=1.-.42*min(1.,q_/7.);}}} // l'arête vive accroche la lumière
 vec3 P=vec3(w,z0),lu=vec3(0.);float ch=0.;
 for(int i=0;i<uN;i++){vec3 L=uL[i].xyz-P;float D=length(L);vec3 l=L/D;float nl=max(0.,dot(N,l)*.92+.08),I=uL[i].w/(1.+pow(D/250.,2.4));if(I<.004)continue;float o=1.;
  if(z0<-.6||uO.x>0.&&d>0.){float s=0.;vec2 di=l.xy/max(.12,l.z);for(int k=1;k<11;k++){float h=float(k)*(-z0)/10.4;vec2 q=w+di*h;float z=-uO.y*prof(q);s=max(s,smoothstep(0.,2.2,z-(z0+h)));}o=1.-.86*s;}
  if(i==0&&uSr.z>0.){vec2 q=w+(uL[0].xy-w)*.16;float s=0.;for(int k=0;k<6;k++){float a_=float(k)*1.047+g*6.28;s+=sil(q+vec2(cos(a_),sin(a_))*(3.+9.*g));}o*=1.-.62*floor(s/6.*4.+g)/4.;}
  vec3 v=vec3(0.,0.,1.),h=normalize(l+v);float sp=pow(max(0.,dot(N,h)),26.)*.10+or*pow(max(0.,dot(normalize(N+vec3(0.,0.,.3)),h)),14.)*.9;
  lu+=I*o*(nl+sp)*mix(uK[i],uK[i]*vec3(.86,.62,.46),smoothstep(180.,700.,D));ch+=I*exp(-D*D/60000.);}
 if(uM.w>0.){float nl=max(0.,dot(N,uM.xyz)),o=1.;if(d>0.){float s=0.;vec2 di=uM.xy/max(.2,uM.z);for(int k=1;k<11;k++){float h=float(k)*(-z0)/10.4;float z=-uO.y*prof(w+di*h);s=max(s,smoothstep(0.,2.2,z-(z0+h)));}o=1.-.90*s;}lu+=uMc*uM.w*nl*o;}
 lu+=uA*(d>0.?mix(1.,.55,d/uO.x):1.);
 float l=max(max(lu.r,lu.g),.0001),ql=floor(pow(l,.72)*19.+g*.98)/19.;lu*=pow(ql,1./.72)/l;
 vec3 o=a*lu;if(ta.x>=0.)o=ta*(.90+min(vec3(.75),lu*.42));if(uO.z>0.&&d>0.){float f=smoothstep(.40,.92,d/uO.x),n=.5+.5*sin(uT*1.7+w.x*.045+sin(w.y*.09+uT)*2.);f*=f;o=mix(o,vec3(1.,.40,.07)*(.60+.40*n)+vec3(0.,.38,.26)*pow(f,3.)*n,min(1.,f*uO.z*(.62+.38*min(1.,ch))));o+=vec3(.55,.16,.02)*smoothstep(0.,.7,d/uO.x)*uO.z*.30;}
 o=o/(1.+max(0.,max(o.r,o.g)-.75)*.55);c=vec4(o*r.a,r.a);}`;
const FI=`#version 300 es
precision highp float;precision highp int;in vec2 w,t;out vec4 c;uniform sampler2D uR;uniform vec4 uU;uniform vec4 uTe;${LUM}
void main(){vec4 a=texture(uR,uU.xy+t*uU.zw);if(a.a<.02)discard;vec3 lu=uA;for(int i=0;i<uN;i++){vec3 L=uL[i].xyz-vec3(w,uTe.w);float D=length(L);lu+=uL[i].w/(1.+pow(D/250.,2.4))*uK[i]*.72;}if(uM.w>0.)lu+=uMc*uM.w*.55;lu*=uTe.rgb;float m=max(lu.r,lu.g);lu=mix(lu,vec3(dot(lu,vec3(.36,.52,.12))),.34)/(1.+max(0.,m-.7)*.62);
 vec3 o=a.rgb*mix(lu,vec3(1.),uTe.r>5.?1.:0.);o=o/(1.+max(0.,max(o.r,o.g)-.85)*.5);c=vec4(o,a.a);}`;
// une lettre du titre : couleur et relief viennent d'un atlas (gen/v3/titre.py). Le bleu du relief porte la matière :
//   0 à 0,45 poli (l'or, le fer) ; 0,62 feuillage, il bouge au vent ; 0,78 à 1 lueur propre (cristal, braise). uF.x = 1 : on ne dessine que son ombre
const FL=`#version 300 es
precision highp float;precision highp int;in vec2 w,t;out vec4 c;uniform sampler2D uR,uH;uniform vec4 uU,uF;uniform vec2 uPas;${LUM}
float ha(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 v=uU.xy+t*uU.zw;float T=uF.y;
 if(uF.x>.5){float a=textureLod(uR,v,uF.w).a;c=vec4(vec3(.012,.008,.02)*a*uF.z,a*uF.z);return;}
 vec4 d=texture(uH,v);float fe=step(.55,d.b)*step(d.b,.70);
 if(fe>0.){v+=vec2(sin(T*2.1+w.y*.045+w.x*.02)+.5*sin(T*4.7+w.x*.09),.5*sin(T*2.9+w.x*.06))*uPas*1.7;d.rg=texture(uH,v).rg;}
 vec4 a=texture(uR,v);if(a.a<.02)discard;vec3 k=a.rgb/a.a;vec2 q=d.rg*2.-1.;vec3 N=normalize(vec3(q,sqrt(max(.05,1.-dot(q,q)))));
 float gl=d.b<.5?d.b/.45:0.,em=d.b>.72?clamp((d.b-.76)/.22,0.,1.):0.;vec3 lu=vec3(0.),sp=vec3(0.),V=vec3(0.,0.,1.);
 for(int i=0;i<uN;i++){vec3 L=uL[i].xyz-vec3(w,18.);float D=length(L);vec3 l=L/D;float I=uL[i].w/(1.+pow(D/250.,2.4));lu+=I*uK[i]*(.22+.95*max(0.,dot(N,l)));sp+=I*uK[i]*pow(max(0.,dot(N,normalize(l+V))),14.+44.*gl)*(.10+1.7*gl);}
 float ml=max(0.,dot(N,uM.xyz));lu+=uMc*uM.w*(.30+.75*ml);sp+=uMc*uM.w*pow(max(0.,dot(N,normalize(uM.xyz+V))),18.+50.*gl)*(.08+.9*gl);
 vec3 o=k*(.60+min(vec3(1.1),lu*.50));o+=sp*mix(vec3(.8),k*1.4,gl);
 // le reflet qui traverse le métal
 float b=fract((w.x-w.y*.55)*.00105-T*.085);b=smoothstep(0.,.022,b)*smoothstep(.075,.030,b);o+=gl*gl*b*vec3(1.,.86,.52)*(.35+.9*max(0.,dot(N,normalize(vec3(-.35,-.55,.75)))));
 // la braise respire, les cristaux scintillent
 float chaud=step(k.b,k.r);o+=em*k*mix(.30+.22*sin(T*1.3+w.x*.05),.42+.34*sin(T*1.9+w.x*.045+w.y*.03),chaud);
 vec2 g=floor(w/7.);float r=ha(g),e=fract(T*.35+r*9.);vec2 f=abs(fract(w/7.)-.5);float et=step(.965,r)*smoothstep(.10,.0,min(f.x,f.y))*smoothstep(.5,.1,max(f.x,f.y))*sin(e*3.14)*step(e,.45)*2.2;o+=et*(em*(1.-chaud)+gl*step(.7,gl))*vec3(1.,.97,.86);
 float bz=bay(gl_FragCoord.xy);o=floor(pow(o,vec3(.8))*26.+bz*.95)/26.;o=pow(o,vec3(1.25));o=o/(1.+max(0.,max(o.r,o.g)-.9)*.45);c=vec4(o,1.)*a.a*uF.z;}`;
function paroi(cv,op={}){const G=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!G)return null;
 const prog=f=>{const p=G.createProgram();for(const[t,s]of[[G.VERTEX_SHADER,VS],[G.FRAGMENT_SHADER,f]]){const q=G.createShader(t);G.shaderSource(q,s);G.compileShader(q);if(!G.getShaderParameter(q,G.COMPILE_STATUS))throw G.getShaderInfoLog(q);G.attachShader(p,q)}G.linkProgram(p);const u={};for(let i=0,n=G.getProgramParameter(p,G.ACTIVE_UNIFORMS);i<n;i++){const a=G.getActiveUniform(p,i);u[a.name.replace('[0]','')]=G.getUniformLocation(p,a.name)}return{p,u}};
 let M,I,A;try{M=prog(FS);I=prog(FI);A=prog(FL)}catch(e){console.warn('roche',e);return null}
 const b=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,b);G.bufferData(G.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),G.STATIC_DRAW);for(const q of[M,I,A]){const a=G.getAttribLocation(q.p,'p');G.enableVertexAttribArray(a);G.vertexAttribPointer(a,2,G.FLOAT,false,0,0)}
 G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE_MINUS_SRC_ALPHA);
 const tex=(d,o={})=>{const t=o.t||G.createTexture();G.bindTexture(G.TEXTURE_2D,t);G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!o.pre);if(o.f)G.texImage2D(G.TEXTURE_2D,0,G.R16F,o.w,o.h,0,G.RED,G.FLOAT,d);else G.texImage2D(G.TEXTURE_2D,0,G.RGBA,G.RGBA,G.UNSIGNED_BYTE,d);for(const[k,v]of[[G.TEXTURE_WRAP_S,o.rep?G.REPEAT:G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_MIN_FILTER,o.f||o.vif?G.LINEAR:G.LINEAR_MIPMAP_LINEAR]])G.texParameteri(G.TEXTURE_2D,k,v);if(!o.f&&!o.vif)G.generateMipmap(G.TEXTURE_2D);return t};
 const vide=tex(new ImageData(1,1),{vif:1});
 const R={G,tex,L:[],amb:[.02,.022,.033],lune:null,cam:{x:0,y:0,z:1},t:0};
 R.taille=(w,h,d)=>{cv.width=Math.round(w*d);cv.height=Math.round(h*d);R.d=d;G.viewport(0,0,cv.width,cv.height)};
 R.image=u=>charge(u).then(i=>tex(i,{pre:0}));R.sprite=u=>charge(u).then(i=>tex(i,{pre:1}));
 const commun=(q,x,y,w,h)=>{G.useProgram(q.p);G.uniform4f(q.u.uC,R.cam.x,R.cam.y,R.cam.z*R.d,0);G.uniform2f(q.u.uE,cv.width,cv.height);G.uniform4f(q.u.uQ,x,y,w,h);const L=R.L.slice(0,8);G.uniform1i(q.u.uN,L.length);if(L.length){G.uniform4fv(q.u.uL,L.flatMap(l=>[l.x,l.y,l.z||120,l.i]));G.uniform3fv(q.u.uK,L.flatMap(l=>l.c||FLAMME))}G.uniform3fv(q.u.uA,R.amb);const m=R.lune;G.uniform4f(q.u.uM,...(m?m.d:[0,0,1]),m?m.i:0);G.uniform3fv(q.u.uMc,m?m.c:[0,0,0])};
 const lie=(i,t)=>{G.activeTexture(G.TEXTURE0+i);G.bindTexture(G.TEXTURE_2D,t||vide)};
 R.efface=()=>{G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT)};
 // o : {r, h : images ; x, y, w, h_ ; rep ; grave : {t, x, y, w, h, m} ; peint : {t, x, y, w, h, a} ; braise ; ombre : {t, x, y, w, h}}
 R.mur=o=>{commun(M,o.x,o.y,o.w,o.h_);lie(0,o.r);lie(1,o.h);const g=o.grave,p=o.peint,s=o.ombre;lie(2,g&&g.t);lie(3,p&&p.t);lie(4,s&&s.t);const u=M.u;G.uniform1i(u.uR,0);G.uniform1i(u.uH,1);G.uniform1i(u.uG,2);G.uniform1i(u.uP,3);G.uniform1i(u.uS,4);G.uniform4f(u.uGr,...(g?[g.x,g.y,g.w,g.h]:[0,0,1,1]));G.uniform4f(u.uPr,...(p?[p.x,p.y,p.w,p.h]:[0,0,1,1]));G.uniform4f(u.uSr,...(s?[s.x,s.y,s.w,s.h]:[0,0,0,0]));G.uniform4f(u.uCl,...(o.coupe||[0,0,0,0]));G.uniform3f(u.uSf,...(s&&s.uv||[0,1,1]));G.uniform4f(u.uO,g?g.m:0,o.pente||.95,o.braise||0,p?p.a??1:0);G.uniform1f(u.uT,R.t);G.uniform2f(u.uRep,o.rep||0,0);G.drawArrays(G.TRIANGLE_STRIP,0,4)};
 // une image posée devant la paroi. uv : la case ; te : teinte (r > 5 : pleine lumière) ; prof : distance à la paroi
 R.pose=(t,x,y,w,h,uv=[0,0,1,1],te=[1,1,1],prof=30)=>{commun(I,x,y,w,h);lie(0,t);G.uniform1i(I.u.uR,0);G.uniform4f(I.u.uU,...uv);G.uniform4f(I.u.uTe,...te,prof);G.drawArrays(G.TRIANGLE_STRIP,0,4)};
 // o : {r, h : les deux atlas ; x, y, w, h_ ; uv ; pas : un pixel de l'atlas ; ombre, flou, a}
 R.lettre=o=>{commun(A,o.x,o.y,o.w,o.h_);lie(0,o.r);lie(1,o.h);const u=A.u;G.uniform1i(u.uR,0);G.uniform1i(u.uH,1);G.uniform4f(u.uU,...o.uv);G.uniform4f(u.uF,o.ombre?1:0,R.t,o.a??1,o.flou||0);G.uniform2f(u.uPas,...o.pas);G.drawArrays(G.TRIANGLE_STRIP,0,4)};
 R.net=u=>charge(u).then(i=>{const t=tex(i,{pre:0,vif:1});G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,G.NEAREST);G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.NEAREST);return t});
 R.grave=(f,w,h,m,q=2,l)=>{const g=entaille(f,w,h,m,q,l);return{t:tex(g.d,{f:1,w:g.w,h:g.h}),w,h,m:g.m,x:0,y:0}};
 return R}
const FLAMME=[1.55,1.02,.50],charge=u=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>(i.decode?i.decode():Promise.resolve()).then(()=>ok(i),()=>ok(i));i.onerror=ko;i.src=u});
// distance exacte au bord (Felzenszwalb et Huttenlocher, 2012), avec l'appoint du bord lissé. q : finesse
function entaille(dessin,w,h,m,q=1,lisse){const W=Math.ceil(w*q),H=Math.ceil(h*q),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.scale(q,q);g.fillStyle=g.strokeStyle='#000';dessin(g,w,h);const p=g.getImageData(0,0,W,H).data,N=W*H,F=new Float32Array(N),INF=1e9;for(let i=0;i<N;i++)F[i]=p[i*4+3]>127?INF:0;
 const n=Math.max(W,H),f=new Float32Array(n),v=new Int32Array(n),z=new Float32Array(n+1),ligne=(o,pas,L)=>{for(let i=0;i<L;i++)f[i]=F[o+i*pas];let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let i=1;i<L;i++){let s;do{const r=v[k];s=(f[i]+i*i-f[r]-r*r)/(2*i-2*r)}while(s<=z[k]&&--k>-1);k++;v[k]=i;z[k]=s;z[k+1]=INF}k=0;for(let i=0;i<L;i++){while(z[k+1]<i)k++;F[o+i*pas]=(i-v[k])**2+f[v[k]]}};
 for(let x=0;x<W;x++)ligne(x,W,H);for(let y=0;y<H;y++)ligne(y*W,1,W);let mx=0;for(let i=0;i<N;i++){let d=0;if(F[i]>0){d=Math.max(0,Math.sqrt(F[i])-1+p[i*4+3]/255*.5)/q;if(m)d=Math.min(d,m)}F[i]=d;if(d>mx)mx=d}
 const flou=(o,pas,L,T)=>{let a=F[o];for(let i=0;i<L;i++){const b=F[o+i*pas],c=F[o+Math.min(L-1,i+1)*pas];T[i]=(a+2*b+c)/4;a=b}for(let i=0;i<L;i++)F[o+i*pas]=F[o+i*pas]>0?T[i]:0},T=new Float32Array(n);for(let k=0;k<(lisse??3*q);k++){for(let y=0;y<H;y++)flou(y*W,1,W,T);for(let x=0;x<W;x++)flou(x,W,H,T)}
 return{d:F,w:W,h:H,m:mx||1}}
// le losange des Telemghir, à graver : étoile à quatre pointes et son cœur
const losange=(g,x,y,r)=>{const e=(a,b)=>{g.beginPath();for(let i=0;i<4;i++){const q=i*Math.PI/2,u=[Math.sin(q)*a*.62,-Math.cos(q)*a],s=[Math.sin(q+Math.PI/4)*b*.62,-Math.cos(q+Math.PI/4)*b];i?g.lineTo(x+u[0],y+u[1]):g.moveTo(x+u[0],y+u[1]);g.lineTo(x+s[0],y+s[1])}g.closePath()};e(r,r*.52);g.fill();g.globalCompositeOperation='destination-out';e(r*.74,r*.40);g.fill();g.globalCompositeOperation='source-over';e(r*.46,r*.25);g.fill()};
return{paroi,entaille,losange,charge,FLAMME}})();
