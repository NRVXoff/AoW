// ===== GUIDE DE LA FERME (v1.12) =====
// Un panneau qui explique l'agriculture : il s'ouvre tout seul la première fois que la ferme est construite,
// puis on le rouvre avec le bouton « ❓ La ferme » de la vue intérieure de la grange. À l'écran, l'arrivée des corbeaux est signalée.
const AIDEF=[
 ['🧑‍🌾','Les agriculteurs','Ils labourent, sèment et récoltent les champs des deux côtés de la ferme. Recrute-les dans l’onglet Villageois.'],
 ['💧','L’eau','Une parcelle sèche pousse lentement. Le fermier va remplir son seau à l’abreuvoir de l’éolienne pour l’arroser. Quand il pleut, tout le champ est arrosé d’un coup.'],
 ['🌾','Les récoltes','Le blé (le foin) est rangé dans la grange. Les légumes vont au grenier. Sans grenier, ils restent dans la grange et pourrissent : construis vite un grenier.'],
 ['🐦','Les corbeaux','Ils viennent picorer les cultures presque mûres et les font reculer. Un fermier qui passe à côté les chasse. Plante un épouvantail de chaque côté (onglet Construire) : les corbeaux iront juste se poser sur le toit de la grange.'],
 ['❄️','L’hiver','Rien ne pousse. Les agriculteurs restent à l’abri dans la grange jusqu’au printemps.'],
 ['🌙','La nuit','Les agriculteurs dorment dans la grange, sur le foin. Le chiffre au-dessus de la grange indique combien sont dedans.']];
function aideFerme(){if(document.getElementById('aideF'))return;const d=document.createElement('div');d.id='aideF';
 d.style.cssText='position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:#0008';
 d.innerHTML=`<div style="max-width:min(620px,92vw);max-height:88vh;overflow:auto;padding:1rem 1.2rem;border:.9rem solid transparent;border-image:url(assets/ui/bouton.webp) 48 stretch;background:#24160bf4;background-clip:padding-box;color:#ffe9c4;font:500 15px Fredoka,system-ui,sans-serif;zoom:var(--ui,1)">
 <h2 style="margin:.1rem 0 .7rem;font-size:22px;text-align:center;color:#ffd27a">🌾 La ferme, comment ça marche</h2>
 ${AIDEF.map(([e,t,x])=>`<div style="display:flex;gap:.7rem;margin:.55rem 0;align-items:flex-start"><span style="font-size:26px;line-height:1">${e}</span><div><b style="color:#ffd27a">${t}</b><br>${x}</div></div>`).join('')}
 <div style="text-align:center;margin-top:.8rem"><button id="aideFok" style="padding:.45rem 1.6rem;font:700 16px Fredoka,system-ui,sans-serif;color:#24160b;background:#ffd27a;border:0;border-radius:8px;cursor:pointer">Compris</button></div></div>`;
 document.body.appendChild(d);const ferme=()=>{d.remove();snd('ui')};d.querySelector('#aideFok').onclick=ferme;d.addEventListener('pointerdown',e=>{if(e.target===d)ferme()});
 const k=e=>{if(e.key=='Escape'||e.key=='Enter'){e.stopImmediatePropagation();e.preventDefault();ferme();removeEventListener('keydown',k,true)}};addEventListener('keydown',k,true);jset('aow_aide_ferme',1)}
// première ferme terminée : le guide s'ouvre une fois
setInterval(()=>{if(mode=='play'&&!fin&&bati(0,'ferme')&&!jget('aow_aide_ferme',0)&&!window.TUTO&&!(typeof GI!='undefined'&&GI.on))aideFerme()},1000);
// bouton « ❓ La ferme » dans la vue intérieure de la grange
{const m=montreGI;montreGI=function(){m();if(!GI.t||!GI.d)return;const b=document.createElement('button');b.textContent='❓ La ferme';const r=GI.t.getBoundingClientRect();b.style.cssText=`position:absolute;left:${r.left+r.width/2}px;top:${r.top-2}px;transform:translateX(-50%);z-index:2;cursor:pointer;font:700 13px system-ui,sans-serif;color:#24160b;background:#ffd27a;border:0;border-radius:6px;padding:.1rem .6rem`;
 b.addEventListener('pointerdown',e=>{e.stopPropagation()});b.onclick=e=>{e.stopPropagation();aideFerme()};GI.d.appendChild(b)}}
// des corbeaux se posent sur un champ non protégé : un message au-dessus du champ (au plus toutes les 40 s)
let corbAlerte=0;{const ou=M.onUpdate;M.onUpdate=dt=>{ou(dt);if(mode!='play'||fin||typeof CO=='undefined')return;corbAlerte-=dt;if(corbAlerte>0)return;
 const c=CO.find(c=>!c.s&&c.e=='pose'&&!c.toit);if(!c)return;corbAlerte=40;tx.push({x:c.x,y:GY-120,t:'🐦 Des corbeaux picorent ta récolte ! Plante un épouvantail',l:3.5})}}
