// ===== GUIDE DE LA FERME (v1.12) =====
// Le bouton « ❓ La ferme » de la vue intérieure de la grange rouvre le guide de la ferme. À l'écran, l'arrivée des corbeaux est signalée.
// v1.12 : le panneau à part est remplacé par le guide « ferme » (jeu/guides.js), avec la même bulle que le didacticiel du début
function aideFerme(){if(typeof fermeGrange=='function')fermeGrange();setTimeout(()=>guide('ferme'),120)}
// bouton « ❓ La ferme » dans la vue intérieure de la grange
{const m=montreGI;montreGI=function(){m();if(!GI.t||!GI.d)return;const b=document.createElement('button');b.textContent='❓ La ferme';const r=GI.t.getBoundingClientRect();b.style.cssText=`position:absolute;left:${r.left+r.width/2}px;top:${r.top-2}px;transform:translateX(-50%);z-index:2;cursor:pointer;font:700 13px system-ui,sans-serif;color:#24160b;background:#ffd27a;border:0;border-radius:6px;padding:.1rem .6rem`;
 b.addEventListener('pointerdown',e=>{e.stopPropagation()});b.onclick=e=>{e.stopPropagation();aideFerme()};GI.d.appendChild(b)}}
// des corbeaux se posent sur un champ non protégé : un message au-dessus du champ (au plus toutes les 40 s)
let corbAlerte=0;{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode!='play'||fin||typeof CO=='undefined')return;corbAlerte-=dt;if(corbAlerte>0)return;
 const c=CO.find(c=>!c.s&&c.e=='pose'&&!c.toit);if(!c)return;corbAlerte=40;tx.push({x:c.x,y:GY-120,t:'🐦 Des corbeaux picorent ta récolte ! Plante un épouvantail',l:3.5})}}
