// ===== AoW – habillage : intro Haine-Gine, chargement, menus, sauvegardes, options, sons, cinématique =====
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const OPT=Object.assign({mus:.35,sfx:.6,clo:.3,q:MOB?1:2,dif:1.1,fs:1},jget('aow_opt',{}));
let cur=-1,nm='',from='main',mute=0,pist='',vg=null,cb=0,cbT=0,mxInit=0; // cb : 1 tant que des ennemis sont là (musique de combat) ; mxInit : première image d'une partie
const setMode=m=>{mode=m;document.body.dataset.m=m};
// ---------- musique : AUCUNE pendant l'intro et le chargement ; menus = écran principal ; cinématique = bande annonce ; partie = musique de combat ----------
const MUS=new Audio(),TIR=new Audio('assets/son/tir-tour.mp3'),COM=new Audio('assets/son/combat.mp3'),CLOCHE=new Audio('assets/son/cloche.mp3');MUS.loop=true;COM.loop=true;COM.preload='auto'; // COM : musique de combat, rejouée en boucle tant qu'il reste des ennemis ; CLOCHE : alarme d'une salve
const PISTES={trailer:'assets/musique-bande-annonce.mp3',menu:'assets/musique-menu.mp3',jeu:['assets/musique.mp3','assets/musique-2.mp3','assets/musique-3.mp3']};let dern='';
const auHasard=()=>{const L=PISTES.jeu.filter(x=>x!=dern);return dern=L[Math.floor(Math.random()*L.length)]}; // en partie : 3 musiques tirées au hasard, jamais deux fois la même de suite
MUS.onended=()=>{if(pist=='jeu'&&!cb){MUS.src=auHasard();MUS.play().catch(()=>{})}};
const AC=new(window.AudioContext||window.webkitAudioContext)();
const route=el=>{if(MOB&&!location.protocol.startsWith('file')){const g=AC.createGain();AC.createMediaElementSource(el).connect(g).connect(AC.destination);return g}return null}; // iOS ignore audio.volume : on passe par WebAudio
vg=route(MUS);const vgc=route(COM),vgb=route(CLOCHE);
// cloche d'alerte : son réglage à elle (Options > Cloche, .3 par défaut ; avant : Effets x 1,2 = 72 %, trop fort) ; sur iOS elle passe par WebAudio comme la musique
const volCloche=()=>{const v=Math.max(0,Math.min(1,OPT.clo));if(vgb)vgb.gain.value=v;else CLOCHE.volume=v};
// volume d'une piste = réglage Musique × niveau de fondu (_k, de 0 à 1)
const mixV=(el,g)=>{const v=Math.max(0,Math.min(1,OPT.mus*(el._k??1)));if(g)g.gain.value=v;else el.volume=v};
function fondu(el,g,to,sec,fin){el._to=to;el._g=g;el._r=Math.abs(to-(el._k??1))/Math.max(.05,sec);el._f=fin}
setInterval(()=>{for(const el of[MUS,COM]){if(el._to==null)continue;const k=el._k??1,d=el._to-k,st=el._r*.05;if(Math.abs(d)<=st){el._k=el._to;el._to=null;mixV(el,el._g);const f=el._f;el._f=null;f&&f()}else{el._k=k+Math.sign(d)*st;mixV(el,el._g)}}},50);
const setTrack=n=>{if(pist==n)return Promise.resolve(1);if(pist=='jeu')mixStop();pist=n;if(n=='jeu')mxInit=1;MUS._k=1;MUS._to=null;MUS.loop=n!='jeu';MUS.src=n=='jeu'?auHasard():PISTES[n];mixV(MUS,vg);return MUS.play().then(()=>1,()=>0)};
const music=()=>{AC.resume?.();if(pist&&MUS.paused&&!cb)MUS.play().catch(()=>{})};
const tmute=()=>{mute=!mute;MUS.muted=COM.muted=CLOCHE.muted=mute;$('mu').textContent=mute?'🔇':'🔊'};
const applyOpt=()=>{M.dprMax=[1,1.5,2][OPT.q]||2;Anim.Rig.ecran=OPT.q==0?12:8;M.resize(); // qualité basse : personnages découpés en cellules plus grandes (plus léger)
 mixV(MUS,vg);mixV(COM,vgc);volCloche();jset('aow_opt',OPT)};
// ---------- ambiance de combat ----------
// Une salve apparaît : la musique d'ambiance s'arrête, la cloche sonne, puis « epic fight » démarre et tourne en boucle TANT QU'IL RESTE DES ENNEMIS.
// Quand le dernier tombe : elle s'éteint en fondu et les musiques normales reprennent (tirage au hasard parmi les 3). Appelé à chaque pas de jeu avec « des ennemis sont-ils là ? ».
function mixer(pres){if(pist!='jeu')return;
 if(mxInit){mxInit=0;if(pres){cb=1;MUS.pause();lanceCombat()}else cb=0;return} // partie reprise avec des ennemis déjà là : directement la musique de combat, sans cloche
 if(pres&&!cb)alerte();else if(!pres&&cb)finCombat()}
function alerte(){cb=1;fondu(MUS,vg,0,.5,()=>{if(cb)MUS.pause()});if(!mute){CLOCHE.currentTime=0;volCloche();CLOCHE.play().catch(()=>{})}clearTimeout(cbT);cbT=setTimeout(lanceCombat,VAGUE_SON.cloche*1000)}
function lanceCombat(){if(!cb)return;COM._k=0;COM._to=null;mixV(COM,vgc);COM.currentTime=0;COM.play().catch(()=>{});fondu(COM,vgc,1,2.5)}
function finCombat(){cb=0;clearTimeout(cbT);fondu(COM,vgc,0,1.8,()=>{if(!cb)COM.pause()});reprendAmbiance()}
function reprendAmbiance(){if(pist!='jeu')return;MUS.src=auHasard();MUS._k=0;mixV(MUS,vg);MUS.play().catch(()=>{});fondu(MUS,vg,1,3)}
function mixStop(){cb=0;clearTimeout(cbT);COM.pause();COM._to=null;CLOCHE.pause();MUS._k=1;MUS._to=null;howStop()}
function mixReset(){const was=cb||MUS.paused;mixStop();if(pist=='jeu'&&was)reprendAmbiance()} // nouvelle partie : plus d'ennemis, retour à l'ambiance
// ---------- hurlement des ennemis : un « bloc invisible » suit le groupe ; le son vient de lui (volume = distance à la caméra, stéréo = de quel côté il est) ----------
const HW={x:0,vu:0,src:null,att:0,buf:null,ch:null};
try{if(typeof HURL_B64!='undefined'){const t=atob(HURL_B64),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);const pr=AC.decodeAudioData(a.buffer,x=>HW.buf=x,()=>{});pr&&pr.catch&&pr.catch(()=>{})}}catch(e){}
const hwChaine=()=>{if(HW.ch)return HW.ch;const f=AC.createBiquadFilter(),g=AC.createGain(),p=AC.createStereoPanner?AC.createStereoPanner():null;f.type='lowpass';f.frequency.value=16000;g.gain.value=0;f.connect(p||g);if(p)p.connect(g);g.connect(AC.destination);return HW.ch={f,g,p}};
function howStop(){const s=HW.src;HW.src=null;HW.vu=0;HW.att=0;if(s){s.onended=null;if(HW.ch)HW.ch.g.gain.setTargetAtTime(0,AC.currentTime,.25);try{s.stop(AC.currentTime+1)}catch(e){}}}
function hurlement(dt,E){if(!VAGUE_SON.hurle||!HW.buf||!E.length||mute||AC.state!='running'){if(HW.src&&(!E.length||mute))howStop();if(!E.length)HW.vu=0;return}
 const c=E.reduce((a,u)=>a+u.x,0)/E.length;HW.x=HW.vu?HW.x+(c-HW.x)*Math.min(1,dt*3):c;HW.vu=1; // le bloc invisible : centre du groupe, il glisse avec lui
 const C=hwChaine();if(!HW.src&&(HW.att-=dt)<=0){const s=AC.createBufferSource();s.buffer=HW.buf;s.connect(C.f);s.onended=()=>{if(HW.src===s){HW.src=null;HW.att=2+Math.random()*3}};HW.src=s;s.start()} // le hurlement se rejoue tant que le groupe est là
 const lx=M.cam+M.vw/2,d=Math.abs(HW.x-lx),g=OPT.sfx*Math.min(1,.55+E.length/10)/(1+Math.pow(d/VAGUE_SON.portee,1.5)),pan=Math.max(-1,Math.min(1,(HW.x-lx)/(M.vw*.55)))*.9,t=AC.currentTime;
 C.g.gain.setTargetAtTime(g,t,.12);if(C.p)C.p.pan.setTargetAtTime(pan,t,.1);C.f.frequency.setTargetAtTime(Math.max(900,16000/(1+d/350)),t,.15)} // plus il est loin, plus le son est faible, étouffé et décalé sur le côté
const fs=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
const goFS=()=>{if((OPT.fs||MOB)&&!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{})};
// ---------- effets sonores : générés par le code (libres de droits). Un MP3 déposé dans a-remplacer/sons/ les remplace ----------
const SF={},lt={};['ui','buy','hit','shoot','heal','boom','evolve','win','lose'].forEach(n=>{const a=new Audio('a-remplacer/sons/'+n+'.mp3');a.oncanplaythrough=()=>a.ok=1;SF[n]=a});
const tone=(f,g,d,ty,v,t0=0)=>{const t=AC.currentTime+t0,o=AC.createOscillator(),e=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+d);e.gain.setValueAtTime(v*OPT.sfx,t);e.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(e).connect(AC.destination);o.start(t);o.stop(t+d)};
const noise=(d,v,fq)=>{const n=AC.sampleRate*d,b=AC.createBuffer(1,n,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),e=AC.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fq;e.gain.setValueAtTime(v*OPT.sfx,AC.currentTime);e.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);s.connect(f).connect(e).connect(AC.destination);s.start()};
const arp=(fr,d,ty,v,st)=>fr.forEach((f,i)=>tone(f,f*1.01,d,ty,v,i*st));
const SY={ui:()=>tone(520,780,.08,'square',.1),buy:()=>tone(300,620,.12,'triangle',.3),hit:()=>{noise(.07,.25,1500);tone(150,60,.1,'sine',.3)},shoot:()=>tone(900,280,.1,'sawtooth',.1),heal:()=>{tone(660,990,.25,'sine',.25);tone(990,1320,.25,'sine',.2,.12)},boom:()=>{noise(.6,.7,500);tone(90,30,.5,'sine',.6)},evolve:()=>arp([392,494,587,784],.25,'triangle',.3,.12),win:()=>arp([523,659,784,1047],.4,'triangle',.3,.18),lose:()=>arp([392,330,262,196],.45,'sawtooth',.15,.22)};
const snd=n=>{if(mute)return;const t=performance.now();if(t-(lt[n]||0)<(n=='hit'||n=='shoot'?70:25))return;lt[n]=t;AC.resume?.();const a=SF[n];if(a&&a.ok){const c=a.cloneNode();c.volume=OPT.sfx;c.play().catch(()=>{})}else SY[n]?.()};
// bruit de l'arc des tours (assets/son/tir-tour.mp3 : la corde se tend, puis claque à TOUR.charge s). Décodé en mémoire (WebAudio) pour démarrer à la milliseconde près, et joué à la vitesse du jeu (×2, ×4) pour que le claquement tombe toujours sur le lâcher de la flèche. Repli : l'élément audio.
let TIRB=null;if(window.fetch)fetch('assets/son/tir-tour.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,ko)=>AC.decodeAudioData(b,ok,ko))).then(b=>{TIRB=b}).catch(()=>{});
const sfxTir=()=>{if(mute)return;AC.resume?.();if(TIRB){const s=AC.createBufferSource(),g=AC.createGain();s.buffer=TIRB;s.playbackRate.value=M.vit||1;g.gain.value=OPT.sfx;s.connect(g);g.connect(AC.destination);s.start();return}const a=TIR.cloneNode();a.volume=OPT.sfx;a.playbackRate=M.vit||1;a.play().catch(()=>{})};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b){snd('ui');if(mode=='play')b.blur()}});
// ---------- sauvegardes : 3 emplacements dans le navigateur ----------
const SL=()=>jget('aow2_slots',[null,null,null]),stamp=()=>new Date().toLocaleDateString('fr-FR'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nu=h=>({...h,u:null});
function snap(){return{v:8,SV,ZC,T,TO,ai,raid,S:S.map(b=>({...b,mais:b.mais.map(nu),bat:Object.fromEntries(Object.entries(b.bat).map(([k,h])=>[k,nu(h)])),mur:{...b.mur,ch:b.mur.ch?nu(b.mur.ch):null}})),nd:nd.map(n=>({...n})),rase:RASE.slice(),
 un:un.filter(u=>u.hp>0).map(u=>{let ch=null;if(u.ch)S.forEach((b,i)=>{const k=b.mais.indexOf(u.ch);if(k>=0)ch=[i,'m',k];else if(b.mur.ch===u.ch)ch=[i,'r',0];else if(b.bat[u.ch.k]===u.ch)ch=[i,'b',u.ch.k]});return{...u,nd:u.nd?nd.indexOf(u.nd):-1,ch,dom:u.dom==='sol'?'sol':u.dom?S[u.s].mais.indexOf(u.dom):-1}})}}
function restore(z){cineStop(1);ARCH=[[],[]];S.forEach((b,i)=>Object.assign(b,{fer:0,argent:0,up:{},feux:[]},z.S[i]));nd=z.nd;decorInit(z.rase||rasesDeBatiments());un=z.un.map(u=>{u.nd=u.nd>=0?nd[u.nd]:null;const c=u.ch;u.ch=c?(c[1]=='m'?S[c[0]].mais[c[2]]:c[1]=='r'?S[c[0]].mur.ch:S[c[0]].bat[c[2]]):null;if(u.ch)u.ch.u=u;u.dom=u.dom==='sol'?'sol':u.dom>=0?S[u.s].mais[u.dom]:null;return u});T=z.T;TO=z.TO||0;if(z.SV)SV=z.SV;ZC=z.ZC||0;if(SOLO){S[1].bx=NUAGE+hw(1);S[1].hp=S[1].mx=1e9}ai=z.ai;raid=z.raid;tx=[];fx=[];mt=[];pj=[];pl=[];fin=0;$('fin').style.display='none';M.vers(S[0].bx-150)}
function saveBattle(){if(cur<0||(mode!='play'&&mode!='pause'))return;const a=SL(),p=a[cur];if(!p)return;p.battle=fin?null:snap();p.best=Math.max(p.best||0,S[0].t);p.last=stamp();jset('aow2_slots',a)}
function reset(){cineStop(1);mixReset();ARCH=[[],[]];for(const k in CH)CH[k]=0;window.POPX=0;S.forEach(b=>Object.assign(b,{hp:2000,mx:2000,t:0,or:100,bois:30,nour:20,fer:0,argent:0,up:{},fc:0,tc:0,arc:0,mais:[],feux:[],bat:{},exp:0,mur:{lv:0,hp:0,mx:0,ouv:0,ch:null}}));un=[];tx=[];fx=[];mt=[];pj=[];pl=[];T=0;TO=0;fin=0;ai=2;raid=45;monde();mk(0,'vill','bois');mk(0,'vill','or');if(!SOLO){mk(1,'vill','bois');mk(1,'vill','or')}salveReset();$('fin').style.display='none';M.vers(S[0].bx-150)}
let gagnee=-1;
function endGame(i){if(cb)finCombat();howStop();cineStop(1);gagnee=-1;if(SOLO&&i&&SV.bossMort){valideZone(ZC);gagnee=ZC} // la zone n'est validée que si le boss est vaincu
 $('ft').textContent=SOLO?(gagnee>=0?'Zone conquise !':i?'Victoire !':'Défaite'):i?'Victoire !':'Défaite';$('fin').style.display='grid';snd(i?'win':'lose');if(cur>=0){const a=SL(),p=a[cur];if(p){p[i?'wins':'losses']++;p.best=Math.max(p.best||0,S[0].t);p.battle=null;p.last=stamp();jset('aow2_slots',a)}}}
setInterval(()=>saveBattle(),8000);addEventListener('beforeunload',saveBattle);document.addEventListener('visibilitychange',()=>{if(document.hidden){saveBattle();if(mode=='play')go('pause')}});
// ---------- cinématique (après « Lancer ») ----------
const CT=['Au commencement, un premier feu fit battre le temps : le Cœur des Âges. Quatre peuples grandirent à sa chaleur.','Puis Tillamor, le Roi-Sans-Âge, arracha le Cœur pour ne jamais vieillir. Il se brisa en quatre Éclats, et depuis, chaque hiver, la nuit dure un peu plus.','Une nuit de Solstice, Osric ouvrit les portes du Val-de-Brume aux Figés. Le village brûla.','Au matin, Bren tenait la torche du chef. Il ne sait pas mener une tribu. __, c’est toi qui vas le guider : suis-le à travers la brume, jusqu’au Roi-Sans-Âge.'];
let cn=0,ctm=0;
function cine(i){setMode('cine');setTrack('trailer');cn=i;ov.hidden=true;const d=$('ci');d.hidden=false;d.style.backgroundImage=`url(a-remplacer/cine-${i+1}.jpg)`;$('ct').textContent=CT[i].replace('__',nm);d.classList.remove('in');void d.offsetWidth;d.classList.add('in');clearTimeout(ctm);ctm=setTimeout(nextCine,7500)}
function nextCine(){cn<CT.length-1?cine(cn+1):endCine()}
function endCine(){clearTimeout(ctm);$('ci').hidden=true;ouvreCarte()} // après la cinématique : la carte
$('ci').onclick=nextCine;
// ---------- menus ----------
const ov=$('ov'),bx=$('bx'),btn=(t,f)=>`<button onclick="${f}">${t}</button>`,home=btn('◀ Retour',"go('main')");
const sel=(a,v)=>a.map(([x,t])=>`<option value="${x}" ${x==v?'selected':''}>${t}</option>`).join('');
const DESC={guer:'Chasseur de la tribu du Nord : solide au corps à corps, il protège les siens.',fron:'À distance, fragile mais il tire vite et fait de bons dégâts.',dino:'Lent et très résistant : de gros dégâts, mais des coups espacés.',sham:'Très fragile : il soigne les alliés proches. Protège-le avec des Thalizem !'};
const carte=(img,n,r,d)=>`<div class="card"><img src="${img}" alt="${n}"><b>${n}</b><small>${r}</small><span>${d}</span></div>`;
const SC={
 main:()=>`<h1>AGE OF WAR</h1><p class="m">Remake édité par <b>${EDIT.nom}</b> (${EDIT.alias}) · moteur Haine-Gine</p>`+btn('▶ Jouer',"go('slots')")+btn('⚙ Options',"go('options')")+btn('Personnages',"go('chars')")+btn('À propos',"go('about')")+(MOB?'':'<small id="hint">Raccourcis : 1-7 recruter · H maison · G forge · R barricade · U améliorer la base · molette pour zoomer · Espace boule de feu · V vague · P pause · flèches ou glisser pour défiler</small>'),
 slots:()=>`<h2>Choisis ton emplacement</h2><div class="cards">`+SL().map((p,i)=>p?`<div class="card"><b>${esc(p.name)}</b><small>🗺 ${((p.prog&&p.prog.fait)||[]).filter(Boolean).length} / 10 zones conquises</small><small>${p.wins} victoire(s) · ${p.losses} défaite(s)</small><small>Dernière partie : ${p.last}</small>${btn('▶ Continuer',`cont(${i})`)}${btn('🗑 Supprimer',`delp(${i})`)}</div>`:`<div class="card"><b>Emplacement ${i+1}</b><small>Vide</small>${btn('➕ Nouveau profil',`newp(${i})`)}</div>`).join('')+`</div>`+home,
 nouveau:()=>`<h2>Nouveau profil</h2><p class="m">Donne un nom à ton chef de tribu</p><input id="nmi" maxlength="14" placeholder="Ton nom" autocomplete="off">`+btn('🚀 Lancer','launch()')+btn('◀ Retour',"go('slots')"),
 options:()=>`<h2>Options</h2><div class="opt"><label>🎵 Musique <input type="range" min="0" max="100" value="${OPT.mus*100}" oninput="OPT.mus=this.value/100;applyOpt()"></label><label>🔊 Effets <input type="range" min="0" max="100" value="${OPT.sfx*100}" oninput="OPT.sfx=this.value/100;applyOpt()"></label><label>🔔 Cloche d’alerte <input type="range" min="0" max="100" value="${OPT.clo*100}" oninput="OPT.clo=this.value/100;applyOpt()"></label><label>🖥 Qualité <select onchange="OPT.q=+this.value;applyOpt()">${sel([[0,'Basse (pixels ×1)'],[1,'Moyenne (×1,5)'],[2,'Haute (jusqu’à 1440p)']],OPT.q)}</select></label><label>⚔️ Difficulté <select onchange="OPT.dif=+this.value;applyOpt()">${sel([[.8,'Facile'],[1.1,'Normal'],[1.5,'Difficile']],OPT.dif)}</select></label>${MOB?'':`<label>⛶ Plein écran au lancement <input type="checkbox" ${OPT.fs?'checked':''} onchange="OPT.fs=this.checked?1:0;applyOpt()"></label>`}</div>`+btn('◀ Retour',"go(from=='pause'?'pause':'main')"),
 pause:()=>`<h2>Pause</h2><p class="m">Partie sauvegardée automatiquement</p>`+btn('▶ Reprendre','play()')+btn('↻ Recommencer','again()')+btn('⚙ Options',"go('options')")+(SOLO?btn('🗺 Abandonner la zone','abandon()'):'')+btn('💾 Sauvegarder et quitter','quit()'),
 chars:()=>`<h2>Personnages</h2><div class="cards">`+['guer','fron','dino','sham'].map(k=>{const D=TY[k];return carte(D.img,D.n,`${D.r} · ${D.c} 💰 ${D.nr} 🌾 · ${BAT[D.bat].n}`,DESC[k])}).join('')+carte(PNJ.bucheron.idle.f,'Bûcheron','Villageois · 25 💰','Coupe les arbres et livre le bois à la base.')+carte(PNJ.mineur.idle.f,'Mineur','Villageois · 25 💰','Descend dans la grotte et remonte l’or. Plus il creuse, plus la galerie s’allonge.')+carte(PNJ.fermier.idle.f,'Agriculteur','Villageois · 25 💰 · Ferme','Cultive le champ et rapporte la nourriture. Il arrive avec une houe ou une pelle, au hasard.')+`</div>`+home,
 about:()=>`<h2>À propos</h2><img src="assets/intro/haine-gine.svg" alt="Haine-Gine" style="height:9rem;object-fit:contain"><p>Jeu édité par <b>${EDIT.nom}</b> (${EDIT.alias}), créateur de contenu sur ${EDIT.plateformes}.</p><p>« ${EDIT.slogan} »</p><p class="m">Inspiré du jeu Flash Age of War. Moteur 2D Haine-Engine. Personnages et décors originaux créés pour ce projet. Version ${EDIT.version}.</p><p class="m"><b>Musiques</b> · « Ale and Anecdotes » par Darren Curtis · « Lands » par Alex-Productions (alexproductionsnocopyright) · « Village Consort » (Medieval Song, No Copyright Music)</p>`+home};
function go(s){if(HW.ch)HW.ch.g.gain.setTargetAtTime(0,AC.currentTime,.05);fermeForge();annulePose();$('carte').hidden=true;if(s=='options')from=mode;if(s=='pause')saveBattle();const p=s=='pause'||(s=='options'&&from=='pause');if(!p)setTrack('menu');setMode(p?'pause':'menu');ov.hidden=false;ov.classList.toggle('pz',p);bx.innerHTML=SC[s]()}
function play(){$('carte').hidden=true;$('tri').hidden=true;annulePose();fermeForge();setMode('play');ov.hidden=true;setTrack('jeu');music()}
function pause(){if(mode=='play')go('pause');else if(mode=='pause')play()}
const finCarte=()=>{saveBattle();ouvreCarte(gagnee);gagnee=-1},abandon=()=>{const a=SL();if(a[cur]){a[cur].battle=null;jset('aow2_slots',a)}ouvreCarte()};
const again=()=>{reset();setMode('play');saveBattle();play()},quit=()=>{saveBattle();go('main')};
function newp(i){cur=i;go('nouveau');$('nmi').focus()}
function launch(){const v=$('nmi').value.trim();if(!v){$('nmi').focus();return}nm=v;const a=SL();a[cur]={name:v,wins:0,losses:0,best:0,last:stamp(),battle:null};jset('aow2_slots',a);goFS();cine(0)}
function cont(i){cur=i;nm=SL()[i].name;goFS();const b=SL()[i].battle;if(b&&b.v==8){restore(b);setMode('play');play()}else ouvreCarte()}
function delp(i){if(confirm('Supprimer ce profil et sa progression ?')){const a=SL();a[i]=null;jset('aow2_slots',a);go('slots')}}
// ---------- triches : Maj+Entrée ----------
const TRI=[['💰 Or +1000',()=>S[0].or+=1000],['🪵 Bois +1000',()=>S[0].bois+=1000],['🌾 Nourriture +1000',()=>S[0].nour+=1000],['📦 Stocks pleins (9999)',()=>{S[0].or=S[0].bois=S[0].nour=S[0].fer=S[0].argent=9999}],['🔩 Fer et argent +200',()=>{S[0].fer+=200;S[0].argent+=200}],['⛏ Galerie au plus profond',()=>{const m=nd.find(n=>n.s==0&&n.t=='or');m.ex=9999}],
 ['🛡 Invincibilité','inv'],['💪 Force ×5','force'],['⚡ Rapidité ×2','vit'],['🔥 Boule de feu illimitée','feu'],['🗺 Carte révélée','carte'],
 ['🔨 Finir les chantiers',()=>chantiers(S[0]).forEach(h=>{if(!h.done)termine(0,h)})],['🏘 Tous les bâtiments',()=>{const s=S[0],o=[s.or,s.bois,s.t];s.or=s.bois=1e6;s.t=5;Object.keys(BAT).forEach(k=>batir(0,k));while(maison(0));s.or=o[0];s.bois=o[1];s.t=o[2];chantiers(s).forEach(h=>{if(!h.done)termine(0,h)})}],
 ['🏰 Base +1 niveau',()=>{const s=S[0],o=[s.or,s.bois];s.or=s.bois=1e6;monte(0);s.or=o[0];s.bois=o[1]}],['🧱 Barricade max',()=>{const m=S[0].mur;m.ch=null;m.lv=2;m.mx=m.hp=MUR[2].hp}],
 ['👥 Population +20',()=>{window.POPX=(window.POPX||0)+20}],['😴 Tout le monde reposé',()=>un.forEach(u=>{if(!u.s)u.som=1})],['❤️ Soigner tout',()=>{un.forEach(u=>{if(!u.s&&u.hp>0)u.hp=u.mx});S[0].hp=S[0].mx}],
 ['☀️ Passer au jour',()=>{TO+=CYC-heure()}],['🌙 Passer à la nuit',()=>{TO+=(JOUR-heure()+CYC)%CYC}],
 ['⚔️ Renfort : 5 Thalizem',()=>{for(let i=0;i<5;i++)mk(0,'guer')}],['🦖 Renfort : 2 Amnalug',()=>{mk(0,'dino');mk(0,'dino')}],['☠️ Tuer les soldats ennemis',()=>un.forEach(u=>{if(u.s&&u.ty!='vill')u.hp=0})],['👑 Tuer le chef et gagner',()=>{if(SOLO){SV.bossMort=1;fin=1;endGame(1)}else S[1].hp=0}],['🌫 Lancer la salve suivante',()=>{SV.t=0}]];
function triche(){const d=$('tri');if(!d.hidden){d.hidden=true;return}if(mode!='play')return;d.innerHTML='<b>🎮 Triches (Maj+Entrée pour fermer)</b>';TRI.forEach(([n,a])=>{const b=document.createElement('button'),t=typeof a=='string';b.textContent=n;if(t&&CH[a])b.className='on';b.onclick=()=>{if(t){CH[a]=CH[a]?0:1;b.classList.toggle('on',!!CH[a])}else a();hud()};d.appendChild(b)});const s=document.createElement('small');s.textContent='Les triches vertes restent actives jusqu’à ce que tu les recliques ou que tu quittes la partie.';d.appendChild(s);d.hidden=false}
$('pz').onclick=pause;$('fsb').onclick=fs;$('mu').onclick=tmute;$('spd').onclick=e=>{M.vit=M.vit==1?2:M.vit==2?4:1;e.target.textContent='×'+M.vit};
document.onfullscreenchange=()=>{if(!document.fullscreenElement&&mode=='play')go('pause')};onblur=()=>{if(mode=='play')go('pause')};
matchMedia('(orientation:portrait)').addEventListener('change',e=>{if(e.matches&&MOB&&mode=='play')go('pause')});
addEventListener('pointerdown',music,{once:true});addEventListener('keydown',music,{once:true});
// n'affiche le jeu (et ne consomme de la batterie) que pendant la partie
{const od=M.onDraw;M.onDraw=(X,c,v)=>{if(mode=='play'||mode=='pause')od(X,c,v)}}
onkeydown=e=>{const k=e.key.toLowerCase();if(e.shiftKey&&k=='enter'&&e.target.tagName!='INPUT'){e.preventDefault();return triche()}if(e.target.tagName=='INPUT'){if(k=='enter'&&$('nmi'))launch();return}
 if(mode=='intro'){if(k==' '||k=='enter'||k=='escape')endIntro();return}
 if(mode=='cine'){if(k==' '||k=='enter')nextCine();if(k=='escape')endCine();return}
 if(k=='escape'&&(PL.on||!$('choix').hidden)){annulePose();return}if(k=='escape'&&!$('forge').hidden){fermeForge();return}if(k=='escape'||k=='p')return pause();if(k=='f')return fs();if(k=='m')return tmute();if(mode!='play')return;
 const A={1:()=>buy('vill','bois'),2:()=>buy('vill','or'),3:()=>buy('vill','nour'),4:()=>buy('guer'),5:()=>buy('fron'),6:()=>buy('sham'),7:()=>buy('dino'),h:choixMaison,g:ouvreForge,u:bUp,r:bMur,v:vague,' ':()=>{e.preventDefault();boule()}};if(A[k]){A[k]();hud()}};
onkeyup=e=>{if(e.key==' '&&mode=='play')e.preventDefault()};
// ---------- chargement (après l'intro) ----------
const ASSETS=[...Object.values(PNJ).flatMap(o=>Object.values(o).map(x=>x.f)),...Object.values(TY).map(t=>t.img).filter(Boolean),...BASE_IMG.map(b=>b.f),'assets/fond-jour.webp','assets/fond-nuit.webp','assets/boule-de-feu.png','assets/sol.webp','assets/roche.webp',...['hutte','barricade','maison1','maison2','tour','ferme','forge','ecurie'].map(n=>'assets/bat/'+n+'.webp'),...['entree-surface','entree-mine','pont','voie','cadre','potence','potence-sangle','treuil','treuil-bras','treuil-poignee','butoir','corde','crochet','lanterne','applique','chariot'].map(n=>'assets/mine/'+n+'.webp'),'assets/or.webp',...['r1','r2','r3','r4','b1','b2','f1','f2'].map(n=>'assets/deco/'+n+'.webp'),...[1,2,3,4,5,6,7].map(i=>'assets/deco/m'+i+'.webp'),...['idle','cours','porte','pret','epaule','leve','balance','coup','accroupi','assis','allonge','dort','idle_corps','idle_poing','idle_bassin','idle_jG','idle_jD','idle_bG','idle_bD','porte_corps'].map(n=>'assets/mineur/'+n+'.webp'),...['idle_corps','idle_hache','leve_corps','leve_hache','frappe_corps','frappe_hache','b2_corps','b2_hache','idle','accroupi','assis','allonge','dort'].map(n=>'assets/bucheron/'+n+'.webp'),...['foyer','fl1','fl2','fl3','fl4','br1','br2','br3','fu1','fu2','fu3'].map(n=>'assets/feu/'+n+'.webp'),...['t1','t2','t3','t4','t5','t6','n1','n2','s1','s2','s3','s4','s5','s6','sn1','sn2'].map(n=>'assets/arbres/'+n+'.webp'),...['front','n4','n5','n6'].map(n=>'assets/nuages/'+n+'.webp'),...['hutte','barricade','maison1','maison2','tour','ferme','forge','ecurie'].map(n=>'assets/bat/'+n+'.webp'),...['assets/chariot/vide.webp','assets/chariot/or1.webp','assets/chariot/or2.webp','assets/chariot/or3.webp','assets/chariot/orfer3.webp','assets/chariot/orferag3.webp','assets/chariot/roue.webp','assets/chariot/timon.webp','assets/chariot/timon_main.webp','assets/chariot/ic_or.webp','assets/chariot/ic_fer.webp','assets/chariot/ic_ag.webp']];
function loading(){setMode('load');$('ld').hidden=false;const A=ASSETS.map(n=>Spr.img(n)),t0=performance.now();applyOpt();
 (function w(){const v=Math.min(A.filter(i=>i.complete).length/A.length,(performance.now()-t0)/2500);$('pbi').style.width=v*100+'%';if(v>=1||performance.now()-t0>10000)fini();else requestAnimationFrame(w)})()}
function fini(){setTrack('menu').then(ok=>{if(ok)versMenu();else{$('tap').hidden=false;$('tap').onclick=()=>{music();versMenu()}}})}
function versMenu(){$('ld').hidden=true;go('main');window.ecranMaj?.();aideInstall()}
// sur téléphone, dans le navigateur (pas encore installé) : petit rappel pour ajouter le jeu à l'écran d'accueil
function aideInstall(){if(!location.protocol.startsWith('http')||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches||navigator.standalone||sessionStorage.aow_ainst)return;
 const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1),and=/Android/i.test(ua);if(!ios&&!and)return;
 if(ios&&!$('plein').hidden)return; // l'écran « Glisse vers le haut » propose déjà l'installation
 sessionStorage.aow_ainst=1;
 $('ainst-t').innerHTML=ios?'Pour jouer en plein écran, installe le jeu sur ton écran d’accueil. <button type="button" id="ainst-voir">Comment ?</button>':'Pour jouer en plein écran : menu <b>⋮</b> puis <b>Installer l’application</b>.';
 if(ios)$('ainst-voir').onclick=()=>{$('ainst').hidden=true;window.guideIOS?.()};
 $('ainst').hidden=false;setTimeout(()=>$('ainst').hidden=true,14000)}
// ---------- intro Haine-Gine : le H naît en maillage, la braise s'allume, le rendu le remplit (sons : souffle, impact, suspens) ----------
// minutage (ms) calé sur les sons : pic du souffle ≈ 1,39 s (braise), frappe de l'impact ≈ 0,39 s après son départ (fin du rendu à 2,15 s), pic du suspens ≈ 1 s (le nom)
const IT={braise:1350,impact:1760,choc:2150,suspens:2500,sortie:6200,fin:6900};let introT=[],introE=null,introOn=0,introS=null,introGo=0;
{const m=$('hgm'),P=X=>[[X,5,X+22,5],[X+22,5,X+22,95],[X+22,95,X,95],[X,95,X,5],[X,35,X+22,35],[X,65,X+22,65],[X,5,X+22,35],[X,35,X+22,65],[X,65,X+22,95]];
 [...P(12),...P(66),[34,50,50,30],[50,30,66,50],[66,50,50,70],[50,70,34,50],[34,50,66,50],[50,30,50,70]].forEach((q,i)=>{const l=document.createElementNS('http://www.w3.org/2000/svg','line');['x1','y1','x2','y2'].forEach((k,j)=>l.setAttribute(k,q[j]));l.setAttribute('pathLength','1');l.style.animationDelay=i*40+'ms';m.appendChild(l)})}
function etincelles(){const c=$('ic'),X=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;const r=$('hg').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height*50/128,P=[],t0=performance.now();let on=1,burst=0;
 (function f(n){if(!on)return;const t=n-t0;X.clearRect(0,0,c.width,c.height);
  if(!burst&&t>IT.braise){burst=1;for(let i=0;i<70;i++){const a=Math.random()*6.283,v=120+Math.random()*420;P.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,g:520,s:1+Math.random()*2.2,l:1,d:.9+Math.random()*.9})}}
  if(t>IT.choc&&t<IT.sortie&&Math.random()<.35)P.push({x:cx+(Math.random()-.5)*r.width*.25,y:cy+(Math.random()-.5)*r.height*.1,vx:(Math.random()-.5)*20,vy:-30-Math.random()*50,g:-6,s:.8+Math.random()*1.6,l:1,d:2.5+Math.random()*2});
  X.globalCompositeOperation='lighter';
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.vy+=p.g/60;p.x+=p.vx/60;p.y+=p.vy/60;p.vx*=.985;p.l-=1/(60*p.d);if(p.l<=0){P.splice(i,1);continue}
   X.globalAlpha=Math.min(1,p.l*1.4);X.fillStyle=p.l>.6?'#ffd08a':'#ff7a2e';X.beginPath();X.arc(p.x,p.y,p.s,0,7);X.fill()}
  X.globalAlpha=1;X.globalCompositeOperation='source-over';requestAnimationFrame(f)})(t0);return()=>{on=0;X.clearRect(0,0,c.width,c.height)}}
const sonIntro=n=>{const a=new Audio('assets/son/intro-'+n+'.mp3');a.preload='auto';return a};
const joue=a=>{if(a&&!mute){a.currentTime=0;a.play().catch(()=>{})}};
function lanceIntro(S){if(introGo)return;introGo=1;$('ilance').hidden=true;$('skip').hidden=false;$('intro').classList.add('go');introE=etincelles();
 const T=(ms,fn)=>introT.push(setTimeout(fn,ms));
 if(S){T(IT.impact,()=>joue(S.i));T(IT.suspens,()=>joue(S.u))}
 T(IT.choc,()=>$('flash').animate([{opacity:0},{opacity:.4,offset:.15},{opacity:0}],{duration:650,fill:'both'}));
 T(IT.sortie,()=>$('intro').animate([{opacity:1},{opacity:0}],{duration:IT.fin-IT.sortie,fill:'forwards'}));
 T(IT.fin,()=>endIntro(1))}
function startIntro(){if(introOn)return;introOn=1;const v=Math.min(1,OPT.sfx*1.5);
 if(!v)return lanceIntro(null);
 const S=introS={s:sonIntro('souffle'),i:sonIntro('impact'),u:sonIntro('suspens')};[S.s,S.i,S.u].forEach(a=>a.volume=v);
 // les navigateurs bloquent le son tant qu'on n'a pas touché la page (NotAllowedError) : dans ce cas on attend une touche avant de lancer l'intro
 const bloque=()=>{if(introGo)return;S.s.pause();$('skip').hidden=true;$('ilance').hidden=false};
 const att=setTimeout(()=>lanceIntro(S),2500); // son trop lent à charger : l'image part quand même
 S.s.play().then(()=>{clearTimeout(att);lanceIntro(S)}).catch(e=>{clearTimeout(att);if(e&&e.name=='NotAllowedError')bloque();else lanceIntro(null)})}
function endIntro(nat){if(mode!='intro')return;
 if(!introGo&&introOn&&!$('ilance').hidden){AC.resume?.();if(introS)joue(introS.s);return lanceIntro(introS)} // première touche : lance l'intro avec le son
 introT.forEach(clearTimeout);introT=[];introE?.();AC.resume?.();
 if(!nat&&introS)[introS.s,introS.i,introS.u].forEach(a=>{const f=setInterval(()=>{a.volume=Math.max(0,a.volume-.08);if(a.volume<=0){a.pause();clearInterval(f)}},40)});
 $('intro').hidden=true;loading()}
$('intro').onclick=()=>endIntro();
setTimeout(startIntro,250);
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
