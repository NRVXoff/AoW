// ===== DISCUSSIONS AU FEU DE CAMP (v1.12), façon Les Sims =====
// Dès que 2 PNJ ou plus se reposent autour d'un même feu, ils discutent : chacun son tour, une bulle avec des émoticônes médiévales.
// Seul au feu : aucune bulle. Les bulles apparaissent en « pop », restent un instant, puis s'effacent.
const BUL={vie:2.6,     // durée d'une bulle (s)
 pause:[.5,1.4],        // silence entre deux répliques (s, mini-maxi)
 reponse:.35,           // chance que l'autre réagisse tout de suite par une émotion
taille:17,             // taille des émoticônes (px du monde)
 sujets:[['⚔️','🛡️'],['🍺'],['🍖'],['🐉'],['👑'],['🏰'],['🪓','🌲'],['⛏️','💰'],['🏹','🎯'],['🔥'],['🌾','🥖'],['🐎'],['🧙','✨'],['☠️'],['🌙','💤'],['⚒️'],['🗡️','👀'],['🐗'],['📜'],['🎶'],['💍','❤️'],['🍷'],['🐍','⚔️'],['🌧️'],['❄️'],['🐺','🌙']],
 emotions:['😂','😮','👍','😠','❗','❓','🤔','😴','❤️']};
const BULF=new WeakMap();
const auFeuRepos=(u,F)=>u.ty=='vill'&&!u.s&&u.hp>0&&!u.dedans&&!u.dansA&&(u.al??1)>.5&&(u.etat=='dort'||u.etat=='idle')&&Math.abs(u.x-F.x)<FEU.rayon;
const hasard=a=>a[Math.floor(Math.random()*a.length)];
function bulle(X,x,y,txt,t){const vie=BUL.vie,a=t<.22?t/.22:t>vie-.35?Math.max(0,(vie-t)/.35):1,s=t<.22?.4+.75*(t/.22):t<.32?1.15-.15*((t-.22)/.1):1,
  f=BUL.taille;
 X.save();X.font=`${f}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;const tw=X.measureText(txt).width,W=Math.max(f*1.9,tw+f*.9),H=f*1.55,yb=y-6-H/2-4*Math.sin(t*2.2)*.3;
 X.globalAlpha=a;X.translate(x,yb);X.scale(s,s);
 X.fillStyle='#f6ecd2';X.strokeStyle='#3b2715';X.lineWidth=1.6;X.beginPath();const r=H/2;
 X.moveTo(-W/2+r,-H/2);X.lineTo(W/2-r,-H/2);X.arc(W/2-r,0,r,-Math.PI/2,Math.PI/2);X.lineTo(4,H/2);X.lineTo(-1,H/2+7);X.lineTo(-4,H/2);X.lineTo(-W/2+r,H/2);X.arc(-W/2+r,0,r,Math.PI/2,Math.PI*1.5);X.closePath();X.fill();X.stroke();
 X.fillStyle='#000';X.textAlign='center';X.textBaseline='middle';X.fillText(txt,0,1);X.restore()}
{const od=M.onDraw;M.onDraw=(X,cam,vw)=>{od(X,cam,vw);if(mode!='play'&&mode!='pause')return;
 if(typeof INT!='undefined'&&INT.vue||typeof FI!='undefined'&&FI.vue||typeof AI!='undefined'&&AI.vue||typeof CI!='undefined'&&CI.vue)return;
 const dt=mode=='play'&&!fin?M.rdt:0;
 for(const F of S[0].feux){if(F.x<cam-200||F.x>cam+vw+200)continue;
  const L=un.filter(u=>auFeuRepos(u,F));let C=BULF.get(F);if(!C)BULF.set(F,C={b:[],t:.8,der:null});
  if(L.length<2){C.b=C.b.filter(b=>L.includes(b.u)&&(b.t+=dt)<BUL.vie);C.t=.8;C.der=null;for(const b of C.b)bulle(X,b.u.rx??b.u.x,(b.u.ry??b.u.y)-VH-12,b.txt,b.t);continue} // seul : on laisse finir la bulle en cours, aucune nouvelle
  // la discussion : chacun son tour (jamais deux fois de suite le même)
  if(!C.b.some(b=>!b.rep)&&(C.t-=dt)<=0){const q=L.filter(u=>u!==C.der),u=hasard(q.length?q:L),txt=hasard(BUL.sujets).join('');C.b.push({u,txt,t:0});C.der=u;
   C.t=BUL.pause[0]+Math.random()*(BUL.pause[1]-BUL.pause[0]); // compté une fois la bulle finie
   if(Math.random()<BUL.reponse){const o=hasard(L.filter(w=>w!==u));if(o)C.b.push({u:o,txt:hasard(BUL.emotions),t:-1.1,rep:1})}}
  C.b=C.b.filter(b=>L.includes(b.u)&&(b.t+=dt)<BUL.vie);
  for(const b of C.b)if(b.t>=0)bulle(X,b.u.rx??b.u.x,(b.u.ry??b.u.y)-VH-12,b.txt,b.t)}}}
