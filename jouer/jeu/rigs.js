// ===== SQUELETTES ET MOUVEMENTS DES PERSONNAGES (données du jeu, le calcul est dans engine/anim.js) =====
// Un os = [nom, parent, [tête x,y], [bout x,y], profondeur z, rayon, forme facultative] – coordonnées en pixels DANS l'image.
// Pour ajouter un personnage : son image, ses os, puis PERSOS.xxx=humain({...}) ; tous les mouvements ci-dessous sont réutilisés.
const {Rig,Acteur,E,piste,lerp:mix,cl:borne,fr:frac,TAU}=Anim;
const jambe=(s,z,h,g,c,p,r=6)=>[['cuisse'+s,'bassin',h,g,z,r],['tibia'+s,'cuisse'+s,g,c,z,r],['pied'+s,'tibia'+s,c,p,z,4]];
const KV=VH/220; // même hauteur que le bûcheron image par image (VH dans donnees.js)
const MK=VH/238,MN=n=>'assets/mineur/'+n+'.webp',MJ=(s,z,h,g,c,p,r=8)=>[['cuisse'+s,'bassin',h,g,z,r],['tibia'+s,'cuisse'+s,g,c,z,r-1],['pied'+s,'tibia'+s,c,p,z,r+4]]; // mineur : UNE échelle pour toutes ses poses (debout = 238 px d'image -> VH px), jambes épaisses
const FERK=VH/247,FN=n=>'assets/fermier/'+n+'.webp',FJ=(s,z,h,g,c,p,r=12)=>[['cuisse'+s,'bassin',h,g,z,r],['tibia'+s,'cuisse'+s,g,c,z,r-1],['pied'+s,'tibia'+s,c,p,z,r-2]]; // fermier : UNE échelle pour toutes ses poses (debout = 247 px d'image -> VH px)
const RIGS={
 bucheron:{idle:new Rig({img:'assets/pnj/bucheron-idle.webp',anc:[56,220],k:KV,mou:{cheveux:.35,tete:.7},os:[
   ['bassin',null,[50,128],[50,112],5,10,[[34,120],[68,120],[62,142],[40,142]]],['torse','bassin',[52,112],[60,50],5,16],['tete','torse',[60,50],[70,10],6,15],['cheveux','tete',[46,26],[14,40],6,6],
   ['brasG','torse',[24,62],[13,95],8,5],['avbrasG','brasG',[13,95],[18,126],8,7],['brasD','torse',[74,66],[79,98],7,3],['avbrasD','brasD',[79,98],[88,122],7,4],['outil','avbrasD',[88,122],[128,108],7,6],
   ...jambe('G',3,[38,135],[23,165],[16,198],[10,216]),...jambe('D',2,[62,135],[76,165],[70,198],[100,214])]}),
  leve:new Rig({img:'assets/pnj/bucheron-leve.webp',anc:[70,228],k:KV,mou:{tete:.7},os:[
   ['bassin',null,[58,140],[60,124],5,10,[[45,132],[82,132],[78,155],[50,155]]],['torse','bassin',[60,124],[78,82],5,16],['tete','torse',[80,80],[92,42],6,15],
   ['brasG','torse',[52,72],[40,38],8,6],['avbrasG','brasG',[40,38],[57,10],8,5],['outil','avbrasG',[57,10],[112,22],9,5,[[28,12],[112,14],[110,30]]],
   ['brasD','torse',[84,94],[97,120],7,4],['avbrasD','brasD',[97,120],[118,130],7,5],
   ...jambe('G',3,[45,150],[27,180],[18,205],[8,222]),...jambe('D',2,[72,150],[100,178],[95,205],[125,222])]})},
 // bûcheron (nouvelles images, assets/bucheron/) : repos/marche = idle, coupe = leve, transport = b2 (bûches sur l'épaule)
 buch:{idle:new Rig({img:'assets/bucheron/idle_corps.webp',calques:[{img:'assets/bucheron/idle_hache.webp',os:'outil'}],anc:[62,225],k:BU.k,cell:6,mou:{cheveux:.35,tete:.7},os:[
   ['bassin',null,[62,135],[62,115],5,10,[[38,120],[90,120],[86,148],[40,148]]],['torse','bassin',[62,115],[72,62],5,18],['tete','torse',[74,60],[82,15],6,16],['cheveux','tete',[58,22],[46,30],6,6],
   ['brasG','torse',[35,72],[20,105],8,7],['avbrasG','brasG',[20,105],[25,138],8,7],['outil','avbrasG',[25,138],[85,165],9,1],
   ['brasD','torse',[92,72],[100,108],7,5],['avbrasD','brasD',[100,108],[103,133],7,5],
   ...jambe('G',3,[48,145],[38,175],[32,205],[18,222]),...jambe('D',2,[72,145],[80,175],[84,205],[105,222])]}),
  leve:new Rig({img:'assets/bucheron/leve_corps.webp',calques:[{img:'assets/bucheron/leve_hache.webp',os:'outil'}],anc:[88,240],k:BU.k,cell:6,mou:{tete:.7},os:[
   ['bassin',null,[88,160],[88,145],5,10,[[62,150],[115,150],[110,172],[66,172]]],['torse','bassin',[88,145],[102,90],5,18],['tete','torse',[105,90],[115,55],6,15],
   ['brasG','torse',[82,95],[72,62],8,7],['avbrasG','brasG',[72,62],[100,32],8,6],['outil','avbrasG',[100,32],[35,22],9,1],
   ['brasD','torse',[130,85],[140,55],7,6],['avbrasD','brasD',[140,55],[125,30],7,5],
   ...jambe('G',3,[75,162],[42,192],[22,215],[5,236]),...jambe('D',2,[108,162],[125,192],[125,218],[148,236])]}),
  coup:new Rig({img:'assets/bucheron/frappe_corps.webp',calques:[{img:'assets/bucheron/frappe_hache.webp',os:'outil'}],anc:[155,193],k:BU.k,cell:6,mou:{cheveux:.35,tete:.7},os:[
   ['bassin',null,[155,122],[160,100],5,12,[[130,105],[185,105],[185,135],[135,135]]],['torse','bassin',[160,100],[180,55],5,22],['tete','torse',[188,52],[205,15],6,16],
   ['brasD','torse',[160,68],[200,92],7,8],['avbrasD','brasD',[200,92],[226,100],7,8],['brasG','torse',[175,72],[205,90],8,8],['avbrasG','brasG',[205,90],[232,100],8,8],['outil','avbrasG',[232,100],[300,95],9,1],
   ...jambe('G',3,[145,128],[115,152],[95,175],[78,190]),...jambe('D',2,[175,128],[200,142],[215,165],[238,188])]}),
  porte:new Rig({img:'assets/bucheron/b2_corps.webp',calques:[{img:'assets/bucheron/b2_hache.webp',os:'outil'}],anc:[122,227],k:BU.k,cell:6,mou:{cheveux:.35,tete:.7},os:[
   ['bassin',null,[122,128],[122,110],5,10,[[100,112],[150,112],[148,138],[102,138]]],['torse','bassin',[122,110],[138,62],5,18],['tete','torse',[142,60],[150,15],6,14],
   ['charge','torse',[110,72],[205,70],7,15,[[70,72],[120,62],[205,55],[205,88],[150,95]]],
   ['brasG','torse',[95,72],[85,105],8,7],['avbrasG','brasG',[85,105],[85,138],8,7],['outil','avbrasG',[85,138],[135,165],9,1],
   ['brasD','torse',[148,75],[160,92],7,5],['avbrasD','brasD',[160,92],[172,96],7,6],
   ...jambe('G',3,[112,132],[100,165],[84,195],[70,212]),...jambe('D',2,[135,132],[150,165],[160,200],[185,224])]})},
 // mineur (planche transparente, assets/mineur/) : 7 poses squelettées, animées comme le bûcheron (os qui déforment l'image, poses enchaînées en fondu)
 min:{
  idle:new Rig({img:MN('idle_corps'),anc:[75,233],k:MK,cell:6,mou:{tete:.7},lamp:[74,137],
   // jambes en pièces RIGIDES (découpées dans ton image idle : corps sans jambes + pantalon et botte de chaque jambe) : elles tournent autour de la hanche sans déformer le maillage -> plus de pantalon déchiré, foulée large possible ; derrière le corps, la jambe loin d'abord
   exclu:['cuisseG','tibiaG','piedG','cuisseD','tibiaD','piedD','jupeG','jupeD'],calques:[{img:MN('idle_poing'),os:'avbrasG',z:1},{img:MN('idle_bassin'),os:'bassin',z:-1},{img:MN('idle_bD'),os:'piedD',z:-1},{img:MN('idle_jD'),os:'jupeD',z:-1},{img:MN('idle_bG'),os:'piedG',z:-1},{img:MN('idle_jG'),os:'jupeG',z:-1}],os:[
   ['bassin',null,[76,150],[76,128],5,10,[[74,130],[108,130],[110,158],[76,158]]],['torse','bassin',[76,128],[82,70],5,24],['tete','torse',[84,74],[88,14],6,30],
   ['outil','torse',[16,116],[38,46],4,12,[[14,118],[40,44],[8,66],[44,38]]],
   ['brasG','torse',[62,82],[42,114],8,13],['avbrasG','brasG',[42,114],[44,160],8,14,[[42,114],[44,160],[52,157]]],['brasD','torse',[92,90],[100,114],7,9],['avbrasD','brasD',[100,114],[120,148],7,12],
   ['jupeG','bassin',[64,148],[60,178],3,0],['jupeD','bassin',[92,148],[94,178],2,0], // pantalons : tournent d'une fraction de la cuisse (Q.jupe), pour que les bottes bougent dessous
   ...MJ('G',3,[64,148],[60,178],[54,204],[78,228]),...MJ('D',2,[92,148],[94,178],[99,204],[128,226])]}),
  porte:new Rig({img:MN('porte_corps'),anc:[97,198],k:MK,cell:6,mou:{tete:.7},lamp:[50,115],dy:-29,repos:{G:[56,169,0],D:[100,169,0]},
   // jambes : les pièces rigides découpées dans l'image idle (même pantalon, mêmes bottes), posées sur les hanches de cette pose ; le corps est remonté de 29 px (dy) pour que les jambes soient tendues comme debout
   exclu:['cuisseG','tibiaG','piedG','cuisseD','tibiaD','piedD','jupeG','jupeD'],calques:[{img:MN('idle_bassin'),os:'bassin',z:-1,dx:1,dy:-13},{img:MN('idle_bD'),os:'piedD',z:-1,dx:1,dy:-6},{img:MN('idle_jD'),os:'jupeD',z:-1,dx:1,dy:-13},{img:MN('idle_bG'),os:'piedG',z:-1,dx:1,dy:-6},{img:MN('idle_jG'),os:'jupeG',z:-1,dx:1,dy:-13}],os:[
   ['bassin',null,[72,140],[72,116],5,12,[[42,120],[104,120],[108,152],[44,152]]],['torse','bassin',[72,116],[80,62],5,24],['tete','torse',[98,58],[102,12],6,22],
   ['outil','torse',[16,112],[40,40],4,12,[[14,112],[44,34],[8,50],[48,26]]],['charge','torse',[100,78],[150,74],7.5,26,[[96,62],[160,56],[170,92],[100,100]]],
   ['brasG','torse',[62,70],[86,100],8,13],['avbrasG','brasG',[86,100],[136,108],8,13],['brasD','torse',[80,66],[110,90],7,11],['avbrasD','brasD',[110,90],[150,90],7,12],
   ['jupeG','bassin',[65,142],[61,172],3,0],['jupeD','bassin',[93,142],[95,172],2,0],
   ...MJ('G',3,[65,142],[61,172],[55,198],[79,222]),...MJ('D',2,[93,142],[95,172],[100,198],[129,220])]}),
  pret:new Rig({img:MN('pret'),anc:[93,216],k:MK,cell:6,mou:{tete:.7},lamp:[42,134],os:[
   ['bassin',null,[88,140],[88,115],5,12,[[55,118],[120,118],[125,152],[58,152]]],['torse','bassin',[88,115],[80,60],5,26],['tete','torse',[105,66],[115,10],6,28],
   ['brasG','torse',[60,86],[50,118],8,13],['avbrasG','brasG',[50,118],[78,150],8,14],['brasD','torse',[98,88],[105,108],7,10],['avbrasD','brasD',[105,108],[124,128],7,12],
   ['outil','avbrasG',[60,146],[152,112],9,10,[[60,146],[152,112],[134,88],[152,112],[148,140],[142,172]]],
   ...MJ('G',3,[82,148],[48,172],[34,192],[64,210]),...MJ('D',2,[104,150],[112,184],[118,202],[152,212])]}),
  epaule:new Rig({img:MN('epaule'),anc:[87,221],k:MK,cell:6,mou:{tete:.7},lamp:[56,131],os:[
   ['bassin',null,[88,148],[88,128],5,12,[[56,130],[118,130],[122,160],[58,160]]],['torse','bassin',[88,128],[92,78],5,24],['tete','torse',[100,76],[102,12],6,28],
   ['brasG','torse',[95,80],[78,66],8,13],['avbrasG','brasG',[78,66],[62,28],8,13],['brasD','torse',[100,82],[96,60],7,9],['avbrasD','brasD',[96,60],[75,30],7,9],
   ['outil','avbrasG',[90,12],[48,20],9,10,[[90,12],[48,20],[10,50],[14,62]]],
   ...MJ('G',3,[75,150],[55,172],[42,194],[62,214]),...MJ('D',2,[96,150],[110,182],[112,200],[150,214])]}),
  leve:new Rig({img:MN('leve'),anc:[90,238],k:MK,cell:6,mou:{tete:.7},lamp:[54,143],os:[
   ['bassin',null,[90,155],[90,132],5,12,[[58,135],[122,135],[126,168],[60,168]]],['torse','bassin',[90,132],[92,82],5,22],['tete','torse',[108,86],[106,36],6,22],
   ['brasG','torse',[78,90],[64,62],8,13],['avbrasG','brasG',[64,62],[82,22],8,13],['brasD','torse',[112,80],[128,56],7,11],['avbrasD','brasD',[128,56],[100,14],7,11],
   ['outil','avbrasG',[100,20],[38,22],9,10,[[100,20],[38,26],[10,50],[24,78]]],
   ...MJ('G',3,[85,150],[60,185],[35,212],[58,230]),...MJ('D',2,[102,150],[110,190],[114,215],[150,232])]}),
  balance:new Rig({img:MN('balance'),anc:[125,209],k:MK,cell:6,mou:{tete:.7},lamp:[62,119],os:[
   ['bassin',null,[100,140],[100,125],5,12,[[68,125],[135,125],[140,160],[70,160]]],['torse','bassin',[100,125],[110,70],5,26],['tete','torse',[130,75],[150,12],6,28],
   ['brasG','torse',[95,78],[118,108],8,13],['avbrasG','brasG',[118,108],[152,140],8,14],['brasD','torse',[112,80],[128,104],7,10],['avbrasD','brasD',[128,104],[160,134],7,11],
   ['outil','avbrasG',[140,142],[208,135],9,10,[[140,142],[208,135],[200,102],[208,135],[214,150],[200,172]]],
   ...MJ('G',3,[95,140],[65,162],[45,185],[65,205]),...MJ('D',2,[125,145],[135,175],[150,195],[195,205])]}),
  coup:new Rig({img:MN('coup'),anc:[100,186],k:MK,cell:6,mou:{tete:.7},lamp:[42,98],os:[
   ['bassin',null,[62,138],[62,115],5,12,[[40,118],[90,118],[95,150],[42,150]]],['torse','bassin',[62,115],[92,52],5,28],['tete','torse',[112,66],[128,10],6,28],
   ['brasG','torse',[100,62],[145,92],8,13],['avbrasG','brasG',[145,92],[118,122],8,14],['brasD','torse',[112,70],[130,100],7,11],['avbrasD','brasD',[130,100],[150,128],7,12],
   ['outil','avbrasG',[112,128],[205,138],9,10,[[112,128],[205,138],[200,92],[212,138],[200,172]]],
   ...MJ('G',3,[60,125],[40,150],[22,170],[40,184]),...MJ('D',2,[90,130],[115,155],[125,172],[160,184])]})},
 // fermier (nouvelles images, assets/fermier/) : repos/marche = idle, houe sur l'épaule = leve, coup de houe = coup, gerbe dans les bras = porte
 fermier:{idle:new Rig({img:FN('idle'),anc:[80,243],k:FERK,cell:6,mou:{tete:.7},os:[
   ['bassin',null,[72,152],[75,130],5,10,[[42,134],[105,134],[108,170],[48,172]]],['torse','bassin',[75,130],[88,64],5,24],['tete','torse',[92,68],[106,12],6,30],
   ['outil','torse',[8,172],[45,34],4,5,[[8,172],[45,34],[14,42]]],
   ['brasG','torse',[52,88],[44,120],8,14],['avbrasG','brasG',[44,120],[50,165],8,14],['brasD','torse',[112,90],[126,120],7,9],['avbrasD','brasD',[126,120],[133,152],7,11],
   ...FJ('G',3,[62,158],[54,188],[48,214],[70,238]),...FJ('D',2,[92,158],[112,188],[108,214],[142,238])]}),
  leve:new Rig({img:FN('leve'),anc:[80,243],k:FERK,cell:6,mou:{tete:.7},os:[
   ['bassin',null,[85,155],[85,133],5,10,[[52,140],[118,140],[120,175],[58,178]]],['torse','bassin',[85,133],[100,62],5,26],['tete','torse',[105,66],[120,10],6,32],
   ['outil','torse',[16,58],[182,108],4,5,[[16,58],[22,20],[100,60],[182,108]]],
   ['brasG','torse',[78,68],[66,100],8,15],['avbrasG','brasG',[66,100],[88,50],8,15],['brasD','torse',[128,86],[152,118],7,10],['avbrasD','brasD',[152,118],[160,94],7,12],
   ...FJ('G',3,[75,165],[52,192],[28,212],[40,238]),...FJ('D',2,[105,165],[127,195],[122,212],[152,236])]}),
  coup:new Rig({img:FN('coup'),anc:[92,213],k:FERK,cell:6,mou:{tete:.7},os:[
   ['bassin',null,[85,130],[92,110],5,12,[[60,108],[125,108],[128,145],[66,148]]],['torse','bassin',[92,110],[130,70],5,26],['tete','torse',[136,72],[152,18],6,30],
   ['brasG','torse',[115,92],[135,118],8,13],['avbrasG','brasG',[135,118],[150,142],8,13],['outil','avbrasG',[105,125],[238,200],9,6,[[105,125],[225,170],[238,200]]],
   ...FJ('G',3,[75,138],[50,162],[26,184],[46,208]),...FJ('D',2,[110,142],[135,168],[125,190],[165,208])]}),
  porte:new Rig({img:FN('porte'),anc:[85,222],k:FERK,cell:6,mou:{tete:.7},os:[
   ['bassin',null,[85,135],[85,115],5,10,[[60,118],[120,118],[122,150],[65,152]]],['torse','bassin',[85,115],[95,62],5,24],['tete','torse',[100,64],[112,15],6,28],
   ['charge','torse',[110,100],[175,85],6,25,[[70,115],[130,50],[210,55],[210,100],[150,125],[130,165],[80,165]]],
   ['brasG','torse',[85,85],[92,118],8,14],['avbrasG','brasG',[92,118],[138,112],8,14],['brasD','torse',[100,90],[120,115],7,9],['avbrasD','brasD',[120,115],[148,115],7,10],
   ...FJ('G',3,[75,140],[52,168],[25,190],[40,216]),...FJ('D',2,[100,140],[118,170],[118,195],[160,214])]})},
 guer:{idle:new Rig({img:'assets/pnj/bucheron-idle.webp',anc:[118,240],k:76/240,cell:14,mou:{cheveux:.35,tete:.7},os:[
   ['bassin',null,[120,128],[125,110],5,14,[[105,112],[150,105],[150,135],[100,140]]],['torse','bassin',[125,110],[162,55],5,18],['tete','torse',[165,52],[180,10],6,16],['cheveux','tete',[160,25],[125,12],6,5],
   ['brasG','torse',[128,45],[86,45],4,8],['avbrasG','brasG',[86,45],[57,90],4,7],['brasD','torse',[172,78],[181,102],8,5],['avbrasD','brasD',[181,102],[212,107],8,5],['outil','avbrasD',[212,107],[240,62],8,6,[[200,130],[240,62]]],
   ['cuisseG','bassin',[100,148],[62,172],3,10],['tibiaG','cuisseG',[62,172],[25,195],3,7],['piedG','tibiaG',[25,195],[8,232],3,5],
   ['cuisseD','bassin',[138,140],[180,152],6,10],['tibiaD','cuisseD',[180,152],[128,190],6,8],['piedD','tibiaD',[128,190],[128,228],6,5]]})},
 fron:{idle:new Rig({img:'assets/pnj/bucheron-idle.webp',anc:[85,236],k:84/240,cell:14,mou:{tete:.7},os:[
   ['bassin',null,[78,130],[78,112],5,10,[[58,125],[100,125],[92,150],[66,150]]],['torse','bassin',[78,112],[80,68],5,18],['tete','torse',[80,62],[76,22],6,15],
   ['brasG','torse',[52,64],[15,82],7,6],['avbrasG','brasG',[15,82],[62,68],7,5],['brasD','torse',[105,62],[140,58],8,6],['avbrasD','brasD',[140,58],[168,48],8,5],['outil','avbrasD',[168,48],[168,10],8,4,[[175,68],[168,30],[146,8],[168,30],[172,4]]],
   ...jambe('G',3,[55,140],[40,172],[25,205],[10,230]),...jambe('D',2,[100,140],[125,172],[135,205],[160,228])]})},
 sham:{idle:new Rig({img:'assets/gorun.png',anc:[80,246],k:88/250,cell:14,mou:{cheveux:.4,cape:.3,tete:.7},os:[
   ['bassin',null,[85,165],[88,145],5,14,[[65,160],[108,160],[100,185],[72,185]]],['torse','bassin',[88,145],[95,92],5,18],['tete','torse',[95,90],[100,45],6,14],['cheveux','tete',[85,45],[70,22],6,6],['cape','torse',[42,115],[15,165],2,8],
   ['brasG','torse',[68,95],[45,88],7,6],['outil','brasG',[40,82],[38,5],8,5,[[35,240],[38,5]]],['brasD','torse',[112,100],[125,115],7,5],['avbrasD','brasD',[125,115],[142,108],7,5],
   ...jambe('G',3,[65,180],[45,203],[32,228],[28,242]),...jambe('D',4,[105,180],[120,200],[122,218],[142,232])]})},
 dino:{idle:new Rig({img:'assets/rex.png',anc:[150,266],k:104/270,cell:14,sol:['piedG','piedD'],mou:{queue1:.5,queue2:.3,tete:.6,cavTete:.5,lance:.5,bras:.5},os:[
   ['corps',null,[165,140],[205,128],5,22],['cou','corps',[222,122],[245,78],6,14],['tete','cou',[245,78],[290,66],7,14],['queue1','corps',[122,135],[65,115],4,8],['queue2','queue1',[65,115],[5,108],4,4],
   ['cuisseG','corps',[150,160],[135,195],8,12],['tibiaG','cuisseG',[135,195],[110,218],8,7],['piedG','tibiaG',[110,218],[122,262],8,6],
   ['cuisseD','corps',[183,165],[172,192],2,8],['tibiaD','cuisseD',[172,192],[195,212],2,6],['piedD','tibiaD',[195,212],[195,238],2,5],['bras','corps',[215,160],[255,190],6,6],
   ['cav','corps',[162,112],[170,62],9,12],['cavTete','cav',[170,60],[176,25],10,12],['lance','cav',[150,62],[128,48],9,4,[[150,62],[128,48],[108,85],[128,48],[155,8]]]]})}};

// ---------- mouvements réutilisables ----------
const pas=(u,Q)=>{ // trajectoire d'un pied sur un cycle : appui (le pied recule au sol) puis vol (il passe devant en se levant)
 if(u<Q.duty){const s=u/Q.duty;return[Q.L*(.5-s),s>.8?-(s-.8)*5*Q.lift*.25:0,s<.2?-.3*(1-s*5):s>.75?(s-.75)*4*.35:0]}
 const s=(u-Q.duty)/(1-Q.duty);return[Q.L*(-.5+E.io(s)),-Q.lift*(.25+.75*Math.sin(Math.PI*s)),mix(.35,-.3,s)]};
const jambes=(g,P,A,Q,w)=>{const bx=g.os[0].h[0];[['G',.5],['D',0]].forEach(([s,o])=>{const i=g.ix['pied'+s];if(i==null)return;const c=g.os[i].h,R=((g.d.repos)||Q.repos||{})[s],x0=R?R[0]:c[0],y0=R?R[1]:c[1],r0=R?R[2]:0,
  f=pas(frac(A.ph+o),Q),cx=mix(x0,bx+(x0-bx)*Q.ecart+(Q.dec||0),w);g.ik(P,'cuisse'+s,'tibia'+s,'pied'+s,cx+f[0]*w,y0+f[1]*w,r0+f[2]*w,Q.genou||1);const j=g.ix['jupe'+s],ci=g.ix['cuisse'+s];if(j!=null)P.r[j]=P.r[ci]*(Q.jupe??.5)})};
// chute : le corps bascule en arrière autour du bassin, genoux qui lâchent, puis reste au sol
const chute=(g,P,s,t,Q)=>{const a=E.in(borne((t-.12)/.5,0,1)),b=E.out(borne(t/.14,0,1)),r=g.os[0].n;s(r,-.14*b-(Q.tombe||1.42)*a);P.y+=(Q.bas||70)*a+3*b;P.x-=14*a;
 s('torse',-.2*b+.1*a);s('tete',-.3*b+.45*a);const ba=Q.brasChute??1;s('brasG',(-.5*b-.7*a)*ba);s('brasD',(-.3*b-.5*a)*ba);s('avbrasG',-.4*a*ba);s('cuisseG',-.1*a-.3*b*(1-a));s('tibiaG',.05*a+.5*b*(1-a));s('cuisseD',-.16*a-.4*b*(1-a));s('tibiaD',.1*a+.6*b*(1-a));s('cheveux',.5*b)};

// personnage humanoïde : Q = réglages (foulée, cadence, attaque...). Tout est paramétrable.
const humain=Q=>({skins:Q.skins,recul:Q.recul||{torse:-.5,tete:-.4,brasG:.6,brasD:.35,avbrasG:.3,cheveux:.9,cape:.6,outil:.3},Q,
 pose(A,c,dt){const et=c.etat=='frappe'&&Q.etapes?Q.etapes.reduce((a,e)=>c.cyc>=e[0]?e:a,Q.etapes[0]):null, // et : poses enchaînées pendant le geste (mineur : plusieurs images de la planche)
  tr=!et&&c.etat=='frappe'&&Q.skins.leve,cp=tr&&Q.skins.coup&&c.cyc>.55&&c.cyc<.86,pk=!tr&&!et&&c.etat=='porte'&&Q.skins.porte,sk=et?et[1]:cp?'coup':tr?'leve':pk?(c.pk&&Q.skins['porte_'+c.pk]?'porte_'+c.pk:'porte'):'idle',g=Q.skins[sk],P=g.pose(),s=(n,v)=>{const i=g.ix[n];if(i!=null)P.r[i]+=v},t=A.t,mv=c.etat=='marche'||c.etat=='porte';P.y+=g.d.dy||0;
  A.w=mix(A.w,mv?1:0,Math.min(1,dt*(mv?10:7)));if(mv)A.ph+=A.d/(Q.L/Q.duty*g.k);
  if(c.etat=='mort'){chute(g,P,s,c.tm,Q);return{skin:sk,pose:P,w:24}}
  const w=A.w,a=TAU*A.ph,r=1-w,por=c.etat=='porte'&&!pk?w:0,ti=(c.tire&&Q.tire)||pk?1:0; // ti : bras quasi figés quand ils tiennent quelque chose (timon, minerai)
  // repos : respiration, léger transfert de poids, pieds plantés
  P.y+=r*(1.3*Math.sin(1.9*t)+(Q.reposY||0));P.x+=r*1.6*Math.sin(.8*t);s('torse',r*.022*Math.sin(1.9*t+1));s('tete',r*.03*Math.sin(1.1*t));s('brasG',r*.035*Math.sin(1.9*t+.5));s('brasD',r*.02*Math.sin(1.9*t));s('cheveux',.06*Math.sin(1.5*t));s('cape',.05*Math.sin(1.2*t));
  // course / marche : le bassin monte et descend selon l'appui, le buste accompagne, les bras s'opposent aux jambes
  P.y+=w*(Q.acc+Q.bob*Math.cos(2*a-(Q.duty<.5?TAU*Q.duty:0)));s('torse',w*(Q.lean-por*.14+.035*Math.cos(2*a)));s('tete',w*(-Q.lean*.6+.03*Math.cos(2*a+1)));
  s('brasG',-w*Q.bras*Math.cos(a)*(1-por)*(1-.85*ti)-por*Q.portG[0]);s('avbrasG',w*Q.coude*(-1-.35*Math.cos(a))*(1-por)*(1-.85*ti)-por*Q.portG[1]);s('brasD',w*Q.bras*Q.brasD*Math.cos(a)*(1-ti));s('outil',w*.06*Math.sin(2*a));s('cheveux',w*(.3+.12*Math.sin(2*a)));s('cape',w*(.25+.1*Math.sin(2*a+1)));
  if(c.tire&&Q.tire){for(const n in Q.tire.os)s(n,Q.tire.os[n]*w);P.x+=(Q.tire.x||0)*w} // tire une charrette : buste penché, bras tendu vers le timon
  if(c.etat=='dort'){const k=E.io(borne(A.te/.7,0,1)),b=Math.sin(1.3*t);P.y+=k*((Q.dodo||30)+1.5*b);s('torse',k*(.42+.03*b));s('tete',k*.5);s('brasG',k*.15);s('brasD',k*.1);s('outil',k*.12)} // sommeil : accroupi, tête qui tombe, respiration lente
  let W=30;
  if(c.etat=='frappe'){const k=c.cyc,F=cp?Q.coup:Q.frappe;for(const n in F.os)s(n,piste(F.os[n],k));P.x+=piste(F.x,k);P.y+=piste(F.y,k);if(k>F.vif[0]&&k<F.vif[1])W=75} // frappe en phases : anticipation, élan, impact, accompagnement, retour
  if(c.etat=='soigne'&&Q.soin){const k=E.out(borne(A.te/.3,0,1)),p=Math.sin(9*A.te);for(const n in Q.soin)s(n,Q.soin[n]*k*(1+.08*p));P.y+=-4*k+1.5*p*k}
  jambes(g,P,A,Q,w);return{skin:sk,pose:P,w:W}}});

const K=(a,b,c)=>[[0,0],[.36,a,'out'],[.47,a*1.08,'io'],[.6,b,'in3'],[.7,b*.82,'out'],[1,0,'io']]; // anticipation -> impact (à 60 % du cycle) -> retour
const TRAVAIL={vif:[.45,.72],x:[[0,0],[.36,-5,'out'],[.6,10,'in3'],[.72,8],[1,0]],y:[[0,0],[.36,-2,'out'],[.6,8,'in3'],[.72,6],[1,0]],
 os:{torse:K(-.17,.4),brasG:K(-.3,1.0),avbrasG:K(-.2,.05),outil:K(-.25,-.3),tete:K(.1,-.22),brasD:K(-.3,.45),avbrasD:K(-.1,.3)}};
const HOUE={...TRAVAIL,os:{torse:K(-.2,.78),brasG:K(-.12,.22),brasD:K(-.12,.22),outil:K(-.08,.12),tete:K(.1,-.5)}}; // outil tenu à deux mains : c'est le buste qui plonge
// bûcheron : levée (image leve) -> élan -> l'image du coup prend le relais en fondu pendant le geste rapide (image frappe), puis retour
const HACHE={...TRAVAIL,os:{torse:K(-.18,.3),brasG:K(-.3,.7),avbrasG:K(-.15,.3),outil:K(-.25,.5),tete:K(.12,-.15),brasD:K(-.3,.7),avbrasD:K(-.15,.3)}},
 COUP={vif:[.55,.75],x:[[0,0],[.55,-4],[.62,3,'out'],[.75,1],[1,0]],y:[[0,0],[.62,2,'out'],[1,0]],os:{torse:K(0,.07),tete:K(0,-.06),brasG:K(0,.1),avbrasG:K(0,.06),outil:K(0,-.08),brasD:K(0,.1)}};
const VILL={L:66,duty:.38,lift:17,acc:8,bob:3,lean:.13,bras:.32,brasD:.35,coude:.55,ecart:.6,portG:[.25,.9],frappe:TRAVAIL,bas:44};
const PERSOS={
 bucheron:humain({...VILL,skins:RIGS.bucheron}),
 buch:humain({...VILL,bras:.14,coude:.25,skins:RIGS.buch,frappe:HACHE,coup:COUP,fondu:.09}),
 min:humain({...VILL,L:72,duty:.42,lift:13,acc:1.5,bob:4,lean:.1,bras:.2,brasD:.3,coude:.35,ecart:1,jupe:.35,skins:RIGS.min,fondu:.07,bas:40,brasChute:.3,
  // coup de pioche : 5 images de ta planche enchaînées (prêt -> épaule -> levée -> balancé -> impact), l'impact tombe à 60 % du cycle (le jeu y place la poussière)
  etapes:[[0,'pret'],[.13,'epaule'],[.3,'leve'],[.5,'balance'],[.56,'coup'],[.8,'pret']],frappe:{vif:[.46,.7],x:[[0,0]],y:[[0,0]],os:{}},
  tire:{os:{torse:.12,tete:-.07,brasG:.1,avbrasG:-.2,brasD:.1,avbrasD:.1},x:2}}), // traction : buste penché, le gros bras (G = côté caméra) pend le long du corps, avant-bras légèrement fléchi, son poing serre le manche du timon ; le balancement de marche est presque supprimé (ti)
 fermier:humain({...VILL,bras:.1,brasD:.6,coude:.15,skins:RIGS.fermier,frappe:HACHE,coup:COUP,fondu:.09}),
 guer:humain({skins:RIGS.guer,L:84,duty:.4,lift:26,acc:14,bob:4,lean:.04,bras:.3,brasD:.4,coude:.1,ecart:.75,dec:6,portG:[0,0],reposY:14,bas:44,dodo:18,
  repos:{G:[92,226,-1.75],D:[152,224,-1.4]},
  frappe:{vif:[.47,.72],x:[[0,0],[.36,-7,'out'],[.6,13,'in3'],[.72,10],[1,0]],y:[[0,0],[.36,3,'out'],[.6,7,'in3'],[1,0]],
   os:{torse:K(-.2,.3),brasD:K(-.95,.5),avbrasD:K(-.45,.3),outil:K(-.5,.75),tete:K(.1,-.14),brasG:K(.3,-.45)}}}),
 fron:humain({skins:RIGS.fron,L:52,duty:.5,lift:14,acc:5,bob:2,lean:.02,bras:.06,brasD:.5,coude:.05,ecart:.6,portG:[0,0],bas:48,
  frappe:{vif:[.55,.75],x:[[0,0],[.4,-5,'out'],[.6,-6],[.66,4,'out'],[1,0]],y:[[0,0],[.4,2],[.66,-1],[1,0]],
   os:{torse:[[0,0],[.4,-.13,'out'],[.6,-.15],[.66,.1,'out'],[1,0]],brasG:[[0,0],[.4,-.12,'out'],[.6,-.14],[.66,.25,'out'],[1,0]],avbrasG:[[0,0],[.4,.1],[.6,.12],[.66,-.55,'out'],[1,0]],
    brasD:[[0,0],[.4,-.08],[.6,-.1],[.64,.12,'out'],[.7,-.07],[.78,.04],[1,0]],outil:[[0,0],[.6,0],[.64,.22,'out'],[.7,-.14],[.78,.08],[.86,-.03],[1,0]],tete:[[0,0],[.4,.08],[.66,-.06],[1,0]]}}}),
 sham:humain({skins:RIGS.sham,L:40,duty:.52,lift:9,acc:3,bob:1.5,lean:.05,bras:.05,brasD:.6,coude:0,ecart:.75,portG:[0,0],bas:40,tombe:1.25,
  soin:{brasD:-.85,avbrasD:-.5,torse:-.1,tete:-.16,brasG:-.12,cape:.3},frappe:{vif:[2,2],x:[[0,0]],y:[[0,0]],os:{}}}),
 dino:{skins:RIGS.dino,recul:{cou:-.22,tete:-.15,cav:-.28,cavTete:-.2,queue1:.12,corps:-.03},
  pose(A,c,dt){const g=RIGS.dino.idle,P=g.pose(),s=(n,v)=>P.r[g.ix[n]]+=v,t=A.t,mv=c.etat=='marche';A.w=mix(A.w,mv?1:0,Math.min(1,dt*7));if(mv)A.ph+=A.d/62;const w=A.w,a=TAU*A.ph,r=1-w;P.plante=1;
   if(c.etat=='mort'){const q=E.in(borne((c.tm-.1)/.55,0,1)),b=E.out(borne(c.tm/.15,0,1));s('corps',.1*b-.25*q);P.plante=1-q;P.y+=58*q;s('cou',-.3*b+.75*q);s('tete',.3*q);s('queue1',.25*q);s('queue2',.2*q);s('cuisseG',.5*q);s('tibiaG',-.9*q);s('cuisseD',.3*q);s('tibiaD',-.5*q);s('cav',-.5*q);s('cavTete',-.3*q);return{skin:'idle',pose:P,w:22}}
   if(c.etat=='dort'){const k=E.io(borne(A.te/.9,0,1)),b=Math.sin(1.1*t);s('cuisseG',.45*k);s('tibiaG',-.8*k);s('piedG',.35*k);s('cuisseD',.3*k);s('tibiaD',-.5*k);s('cou',k*(.55+.03*b));s('tete',.25*k);s('queue1',.2*k);s('queue2',.15*k);s('cav',.3*k);s('cavTete',.4*k)}
   // repos : respiration, queue qui balance, cavalier qui se tient
   s('corps',r*.012*Math.sin(1.6*t));s('cou',.03*Math.sin(1.3*t));s('tete',.03*Math.sin(1.3*t-.8));s('queue1',.05*Math.sin(1.1*t));s('queue2',.09*Math.sin(1.1*t-1));s('bras',.06*Math.sin(2.2*t));s('cav',.015*Math.sin(1.6*t+1));s('piedD',r*.25);s('tibiaD',-r*.3);
   // marche : les pattes alternent, le corps tangue, le cou et la queue compensent avec retard
   s('cuisseG',w*.42*Math.sin(a));s('tibiaG',-w*.3*Math.sin(a+.9));s('piedG',w*.3*Math.sin(a+1.9));s('cuisseD',-w*.42*Math.sin(a));s('tibiaD',w*(.3*Math.sin(a+.9)-.18));s('piedD',-w*.3*Math.sin(a+1.9));
   s('corps',w*.035*Math.sin(2*a));s('cou',-w*.07*Math.cos(2*a));s('tete',w*.08*Math.cos(2*a+.9));s('queue1',w*.1*Math.sin(a+1));s('queue2',w*.16*Math.sin(a));s('bras',w*.15*Math.sin(2*a));s('cav',w*.06*Math.sin(2*a+2));s('cavTete',-w*.07*Math.sin(2*a+2.6));s('lance',w*.08*Math.sin(2*a+3));
   let W=26;if(c.etat=='frappe'){const k=c.cyc;s('cou',piste(K(-.3,.48),k));s('tete',piste(K(-.24,.3),k));s('corps',piste(K(-.07,.1),k));s('queue1',piste(K(-.1,.25),k));s('queue2',piste(K(-.1,.2),k));s('cav',piste(K(-.14,.2),k));s('cavTete',piste(K(.1,-.15),k));s('lance',piste(K(-.3,.5),k));s('bras',piste(K(-.2,.3),k));P.x+=piste(K(-8,16),k);if(k>.47&&k<.72)W=70}
   return{skin:'idle',pose:P,w:W}}}};
// ---------- forgeron et pêcheur (v1.12) : le corps du bûcheron, avec un marteau (forgeron) ou les mains libres pour la canne à pêche (pêcheur, la canne est dessinée par jeu/village.js) ----------
{const clone=(sk,f)=>Object.fromEntries(Object.entries(sk).map(([k,r])=>[k,new Rig({...r.d,calques:(r.d.calques||[]).map(c=>({...c,img:f(c.img)})).filter(c=>c.img)})]));
 RIGS.peche=clone(RIGS.buch,()=>null);
 // ---- forgeron (planche de Rayan, assets/forgeron/) : marteau sur l'épaule = repos et marche, marteau levé = leve, coup sur l'enclume = coup, pièce livrée dans les mains = porte_<arme> ----
 const FOK=VH/218,FG=n=>'assets/forgeron/'+n+'.webp',FF=(s,z,h,g,c,p,r=12)=>[['cuisse'+s,'bassin',h,g,z,r],['tibia'+s,'cuisse'+s,g,c,z,r-1],['pied'+s,'tibia'+s,c,p,z,r-2]];
 // forgeron HD (planche de Rayan, assets/forgeron/) : un squelette simple par pose. n = image, bx = centre du corps (px image), H = hauteur de l'image, hy = hauteur des hanches (fraction de H), fx = écart des pieds
 const FQ=(n,bx,H,hy=.64,fx=0,kk=FOK)=>new Rig({img:FG(n),anc:[bx,H-3],k:kk,cell:6,mou:{tete:.7},os:[
   ['bassin',null,[bx,H*hy+10],[bx+2,H*hy-14],5,12,[[bx-36,H*hy-16],[bx+36,H*hy-16],[bx+38,H*hy+16],[bx-34,H*hy+18]]],['torse','bassin',[bx+2,H*hy-14],[bx+8,H*.32],5,36],['tete','torse',[bx+14,H*.3],[bx+14,H*.04],6,30],
   ...FF('G',3,[bx-16,H*hy+8],[bx-30-fx*.5,H*.8],[bx-44-fx,H*.92],[bx-22-fx,H*.97]),...FF('D',2,[bx+14,H*hy+8],[bx+26+fx*.5,H*.8],[bx+38+fx,H*.92],[bx+64+fx,H*.97])]});
 RIGS.forge={idle:FQ('idle',91,229),leve:FQ('leve',104,234,.62),coup:FQ('coup',92,188,.6,10),elan:FQ('elan',96,218,.62,6),retour:FQ('retour',96,217,.62,6),
  porte:FQ('porte_epee',80,198),porte_epee:FQ('porte_epee',80,198),porte_maillet:FQ('porte_maillet',78,204),porte_marteau:FQ('porte_marteau',83,201),porte_arc:FQ('porte_arc',68,203),porte_casque:FQ('porte_casque',64,207),porte_bouclier:FQ('porte_bouclier',68,203)};
 // coup de marteau sur l'enclume : 14 images de ChatGPT (assets/forgeron/f_frappe_01..14), toutes calées sur les pieds (ancre 138,321).
 // FRAP_K : ces images sont dessinées plus grand que la planche (corps de 268 px au lieu de 202) : on les ramène à la même taille que les autres poses
 const FRAP_K=FOK*202/268;for(let i=1;i<=14;i++)RIGS.forge['f'+i]=FQ('f_frappe_'+String(i).padStart(2,'0'),138.5,324,.62,0,FRAP_K);
 RIGS.forge.porte_hache=RIGS.forge.porte_epee;RIGS.forge.porte_lance=RIGS.forge.porte_epee;RIGS.forge.porte_fronde=RIGS.forge.porte_marteau;
 // forgeron : le coup est une vraie animation image par image (4 images de ta planche), sans déformer le corps, et sans fondu (sinon on voit deux forgerons superposés)
 // FRAPPE_F = [début du geste (0..1), image] ; l'étincelle part à 0,6 (jeu/village.js)
 // FRAPPE_F = [début (0..1 du geste), image] : 8 images pour lever et abattre, l'image 9 (impact) tombe à 0,6 (étincelles), puis 5 images de retour
 const FRAPPE_F=Array.from({length:14},(_,i)=>[i<8?i*.6/8:.6+(i-8)*.4/6,'f'+(i+1)]),FIXE={vif:[.5,.6],x:[[0,0]],y:[[0,0]],os:{}};
 PERSOS.forge=humain({...VILL,bras:0,brasD:0,coude:0,skins:RIGS.forge,etapes:FRAPPE_F,frappe:FIXE,coup:FIXE,fondu:.001});PERSOS.peche=humain({...VILL,bras:.14,coude:.25,skins:RIGS.peche,frappe:HACHE,coup:COUP,fondu:.09})}
// ---------- soldats (provisoire, v1.12) : en attendant leur propre squelette, Mennadir et Hadlathen prennent le corps animé du bûcheron (même DA que les mineurs et bûcherons) ----------
// Mennadir : hache en main. Hadlathen : mains libres (la pierre de fronde est lancée par le jeu).
PERSOS.guer=humain({...VILL,bras:.14,coude:.25,skins:RIGS.buch,frappe:HACHE,coup:COUP,fondu:.09});
PERSOS.fron=humain({...VILL,bras:.14,coude:.25,skins:RIGS.peche,frappe:HACHE,coup:COUP,fondu:.09});
