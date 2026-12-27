/* Fabriqué par tools/serveur.js : ne pas modifier ici. */
function creerCarte(zone){
/* adresse de la communauté du jeu ; vide : le bouton des Réglages reste caché */
const COMMUNAUTE='';
/* adresse du serveur de jeu à plusieurs (wss://…) ; vide : le jeu reste en solo et rien n'apparaît dans les Réglages */
const SERVEUR='';
/* ================= Réglages et données ================= */
const W=48,H=48,SPAWN=[24,24],NPC={x:26,y:22,npc:true,name:'Marchande',feuille:'shop'},FORGE={x:22,y:22,npc:true,name:'Forgeron',feuille:'forge'},PNJ=[NPC,FORGE],WY=-.4,FOG=0x0a0d18;
const TITRES="'Jersey 15','JetBrains Mono',ui-monospace,monospace";   // interface et chiffres ; le décor garde FONT, à chasse fixe
const FONT="'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace";
const T={GRASS:0,TALL:1,TREE:2,WATER:3,PATH:4,FLOWER:5,WALL:6,FLOOR:7,HOUSE:8};
/* on traverse les arbres (choix de Flow) ; seul le bord de la carte reste fermé, voir blocked */
const solidP=t=>t===T.WALL||t===T.HOUSE,solidM=t=>solidP(t)||t===T.WATER;
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const cheb=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
const rnd=(a,b)=>a+Math.random()*(b-a);

/* Bestiaire original. Les noms se changent ici. fam : façon de bouger et de réagir (bond, vol, bipede, quadru, colosse) ;
   ecl : couleurs des éclats ; niv : niveau indiqué ; les clés gelee, spore, croc et rune sont gardées pour les parties déjà commencées. */
const MOBS={
  bulbille:{name:'Bulbille',el:'terre',race:'plante',gab:'petit',niv:1,fam:'bond',col:'#c9a2ff',ecl:['#d9c2ff','#a97be8','#8fe07a'],hp:18,atk:4,def:0,xp:8,spd:.9,aggr:false,top:1.25,loot:[['gelee',.6],['potion',.12],['c_gelee',.02]],zen:[1,4]},
  moussu:{name:'Moussu',el:'terre',race:'plante',gab:'moyen',niv:3,fam:'quadru',col:'#7fc46a',ecl:['#7fc46a','#8a8f86','#4f7a45'],hp:34,atk:7,def:2,xp:15,spd:1.1,aggr:false,top:1.05,loot:[['spore',.6],['potion',.15],['c_fongus',.02]],zen:[3,8]},
  glandin:{name:'Glandin',el:'terre',race:'plante',gab:'petit',niv:7,fam:'bipede',col:'#e09a4a',ecl:['#e09a4a','#8a5a30','#c9d06a'],hp:78,atk:14,def:3,xp:40,spd:.7,aggr:false,top:1.4,loot:[['fer',0.05],['gland',.6],['potion',.15],['c_glandin',.02]],zen:[6,14]},
  feuillard:{name:'Feuillard',el:'feu',race:'bete',gab:'moyen',niv:9,fam:'quadru',col:'#ff7a3c',ecl:['#ff7a3c','#ffb04a','#c8402c'],hp:96,atk:18,def:3,xp:58,spd:.36,aggr:true,top:1.4,loot:[['fer',0.08],['ecaille',0.06],['croc',.55],['potion',.2],['c_loup',.02]],zen:[8,18]},
  lanternin:{name:'Lanternin',el:'vent',race:'esprit',gab:'petit',niv:13,fam:'vol',col:'#6ff0d8',ecl:['#6ff0d8','#d8fff6','#3aa8c8'],hp:120,atk:24,def:3,xp:95,spd:.7,aggr:false,top:2.1,loot:[['ecaille',0.1],['lueur',.6],['potion',.2],['c_lanternin',.02]],zen:[12,24]},
  crapaud:{name:'Cloche-crapaud',el:'eau',race:'bete',gab:'moyen',niv:16,fam:'bond',col:'#b8d84a',ecl:['#b8d84a','#7a9a3a','#ffe08a'],hp:190,atk:31,def:6,xp:140,spd:.8,aggr:true,top:1.3,loot:[['ecaille',0.1],['fer',0.06],['nenuphar',.55],['potion',.25],['c_crapaud',.02]],zen:[16,32]},
  givrelin:{name:'Givrelin',el:'eau',race:'bete',gab:'petit',niv:21,fam:'quadru',col:'#9fe4ff',ecl:['#ffffff','#9fe4ff','#5fb4e8'],hp:260,atk:40,def:10,xp:210,spd:.7,aggr:false,top:1.2,loot:[['fer',0.12],['pic',.6],['potion',.25],['c_givrelin',.02]],zen:[22,40]},
  cerf:{name:'Cerf de givre',el:'eau',race:'bete',gab:'grand',niv:25,fam:'quadru',col:'#c8dcff',ecl:['#c8dcff','#8fa8e8','#ffffff'],hp:360,atk:52,def:10,xp:320,spd:.34,aggr:true,top:2.3,loot:[['fer',0.12],['ecaille',0.12],['bois',.55],['potion',.3],['c_cerf',.02]],zen:[30,60]},
  golem:{name:'Colosse de runes',el:'neutre',race:'mineral',gab:'grand',niv:12,fam:'colosse',col:'#c79bff',ecl:['#7d68b5','#57488a','#a594d6'],hp:620,atk:30,def:6,xp:420,spd:.7,aggr:true,boss:true,top:3.5,loot:[['fer',1],['ecaille',1],['rune',1],['potion',1],['c_golem',.2]],zen:[80,140]},
  aieul:{name:'Aïeul des cimes',el:'spectre',race:'esprit',gab:'grand',niv:32,fam:'quadru',taille:1.75,col:'#7fd0ff',ecl:['#dff6ff','#7fd0ff','#8a7bff'],hp:2600,atk:78,def:14,xp:2400,spd:.5,aggr:true,boss:true,top:4,loot:[['fer',1],['ecaille',1],['bois',1],['rune',1],['potion',1],['c_aieul',.2]],zen:[250,420]},
  braisard:{name:'Braisard',el:'feu',race:'bete',gab:'moyen',niv:34,fam:'quadru',col:'#ff8a4a',ecl:['#ff8a4a','#5a4a44','#ffd08a'],hp:520,atk:68,def:14,xp:440,spd:.4,aggr:true,top:1.3,loot:[['fer',.13],['tison',.55],['potion',.3],['c_braisard',.02]],zen:[45,85]},
  veilleur:{name:'Veilleur creux',el:'ombre',race:'mineral',gab:'grand',niv:38,fam:'bipede',col:'#a8a0b8',ecl:['#8a8494','#4a4454','#ff5a48'],hp:680,atk:86,def:24,xp:540,spd:.62,aggr:false,top:2.35,loot:[['fer',.2],['ecaille',.12],['plaque',.55],['potion',.3],['c_veilleur',.02]],zen:[55,100]},
  corbeau:{name:'Corvencre',el:'vent',race:'bete',gab:'moyen',niv:42,fam:'vol',col:'#8a7ab8',ecl:['#2c2640','#5a4c80','#c8b8f0'],hp:760,atk:106,def:14,xp:630,spd:.38,aggr:true,top:1.9,loot:[['ecaille',.16],['plume',.55],['potion',.3],['c_corbeau',.02]],zen:[65,120]},
  scribe:{name:'Effaceur',el:'mort',race:'esprit',gab:'grand',niv:46,fam:'bipede',col:'#d8c8b0',ecl:['#e8dcc4','#3a3044','#c8303c'],hp:1020,atk:122,def:18,xp:760,spd:.6,aggr:true,top:2.45,loot:[['fer',.16],['ecaille',.16],['page',.55],['potion',.35],['c_scribe',.02]],zen:[80,150]},
  ozmar:{name:'Ozmar',el:'ombre',race:'esprit',gab:'grand',niv:50,fam:'roi',col:'#ff4a50',ecl:['#1c1424','#5a1020','#ff4a50'],hp:6400,atk:110,def:22,xp:5200,spd:.5,aggr:true,boss:true,roi:true,aide:'veilleur',top:3.9,loot:[['fer',1],['ecaille',1],['rune',1],['page',1],['potion',1],['c_ozmar',.2]],zen:[900,1500]}
};
const ITEMS={
  potion:{name:'Potion',ch:'!',col:'#ff5d5d'},
  gelee:{name:'Sève douce',ch:'%',col:'#c9a2ff',val:4},
  spore:{name:'Mousse tiède',ch:'%',col:'#7fc46a',val:7},
  croc:{name:'Feuille d\'automne',ch:'%',col:'#ff7a3c',val:15},
  rune:{name:'Rune ancienne',ch:'%',col:'#c79bff',val:120},
  zen:{name:'Éclats',ch:'$',col:'#ffc857'},
  gland:{name:'Gland poli',ch:'%',col:'#e09a4a',val:12},lueur:{name:'Lueur en bocal',ch:'%',col:'#6ff0d8',val:24},nenuphar:{name:'Fleur de mare',ch:'%',col:'#b8d84a',val:32},pic:{name:'Pic de givre',ch:'%',col:'#9fe4ff',val:42},bois:{name:'Bois de cristal',ch:'%',col:'#c8dcff',val:60},
  tison:{name:'Tison dormant',ch:'%',col:'#ff8a4a',val:76},plaque:{name:'Plaque creuse',ch:'%',col:'#a8a0b8',val:88},plume:{name:'Plume d\'encre',ch:'%',col:'#8a7ab8',val:100},page:{name:'Page effacée',ch:'%',col:'#e8dcc4',val:116},
  fer:{name:'Fer stellaire',ch:'%',col:'#a8c4ff',val:60},ecaille:{name:'Écaille de lune',ch:'%',col:'#e8d8ff',val:60},
  /* cartes : à insérer dans une pièce de l'emplacement empl. b : bonus ; contre : dégâts en plus (%) ; res : dégâts reçus en moins (%) */
  c_gelee:{name:'Carte Bulbille',ch:'▪',col:'#ffe08a',card:true,empl:'armure',fx:'+80 PV',b:{hp:80}},
  c_fongus:{name:'Carte Moussu',ch:'▪',col:'#ffe08a',card:true,empl:'bouclier',fx:'-20 % de dégâts reçus des bêtes',res:{bete:20}},
  c_glandin:{name:'Carte Glandin',ch:'▪',col:'#ffe08a',card:true,empl:'arme',fx:'+20 % contre les petits',contre:{petit:20}},
  c_loup:{name:'Carte Feuillard',ch:'▪',col:'#ffe08a',card:true,empl:'pieds',fx:'+4 AGI, +5 d\'esquive',b:{AGI:4,esq:5}},
  c_lanternin:{name:'Carte Lanternin',ch:'▪',col:'#ffe08a',card:true,empl:'tete',fx:'+3 INT, +30 PM',b:{INT:3,sp:30}},
  c_crapaud:{name:'Carte Cloche-crapaud',ch:'▪',col:'#ffe08a',card:true,empl:'arme',fx:'+20 % contre le feu',contre:{feu:20}},
  c_givrelin:{name:'Carte Givrelin',ch:'▪',col:'#ffe08a',card:true,empl:'cape',fx:'-30 % de dégâts reçus de l\'eau',res:{eau:30}},
  c_cerf:{name:'Carte Cerf de givre',ch:'▪',col:'#ffe08a',card:true,empl:'acc',fx:'+4 DEX, +4 CHA',b:{DEX:4,CHA:4}},
  c_golem:{name:'Carte Colosse',ch:'▪',col:'#ffe08a',card:true,empl:'arme',fx:'+20 % contre les grands',contre:{grand:20}},
  c_aieul:{name:'Carte Aïeul',ch:'▪',col:'#ffe08a',card:true,empl:'arme',fx:'+30 % contre les gardiens',contre:{boss:30}},
  c_braisard:{name:'Carte Braisard',ch:'▪',col:'#ffe08a',card:true,empl:'cape',fx:'-30 % de dégâts reçus du feu',res:{feu:30}},
  c_veilleur:{name:'Carte Veilleur creux',ch:'▪',col:'#ffe08a',card:true,empl:'bouclier',fx:'-20 % de dégâts reçus de l\'ombre',res:{ombre:20}},
  c_corbeau:{name:'Carte Corvencre',ch:'▪',col:'#ffe08a',card:true,empl:'pieds',fx:'+6 AGI, +8 d\'esquive',b:{AGI:6,esq:8}},
  c_scribe:{name:'Carte Effaceur',ch:'▪',col:'#ffe08a',card:true,empl:'arme',fx:'+20 % contre les esprits',contre:{esprit:20}},
  c_ozmar:{name:'Carte Ozmar',ch:'▪',col:'#ffe08a',card:true,empl:'armure',fx:'+400 PV, +4 à FOR et INT',b:{hp:400,FOR:4,INT:4}}
};
/* pv, pm : croissance par niveau ; base : première classe dont elle hérite. Les noms se changent ici (et dans EQUIP, LOOKS, COMP). */
const JOBS={
  Sourcier:{range:4,col:'#ffeec2',glyph:'+',pv:.45,pm:5,desc:'Lumière et eau vive. Se soigne, bénit, brûle les ombres.'},
  Larron:{range:1,col:'#b49aff',glyph:'›',pv:.5,pm:2,desc:'Deux dagues, du poison, et l\'art de disparaître.'},
  Colporteur:{range:1,col:'#ffb86a',glyph:'$',pv:.8,pm:3,desc:'Hache et charrette. Frappe à coups de pièces, gagne plus d\'argent.'},
  Auroral:{base:'Sourcier',range:4,col:'#fff6e0',glyph:'☼',pv:.75,pm:8,desc:'Le grand soin. Sanctuaires, boucliers et pluies d\'aurore.'},
  'Ascète':{base:'Sourcier',range:1,col:'#ffc14d',glyph:'☯',pv:1.2,pm:4.7,desc:'Combat à mains nues. Rafales de coups et souffle du dragon.'},
  Ombrelame:{base:'Larron',range:1,col:'#8f7aff',glyph:'∦',pv:1.1,pm:4,desc:'Griffes et venin. Huit coups en un éclair.'},
  'Détrousseur':{base:'Larron',range:1,col:'#d88a9a',glyph:'¿',pv:.85,pm:5,desc:'Frappe dans le dos, aveugle, vole tout ce qui brille.'},
  Forgefeu:{base:'Colporteur',range:1,col:'#ff7a3c',glyph:'⚒',pv:1.2,pm:4,desc:'Marteau brûlant qui assomme. Meilleur que personne à la forge.'},
  Distilleur:{base:'Colporteur',range:1,col:'#a8e05a',glyph:'⚗',pv:.9,pm:4,desc:'Fioles d\'acide, feu grégeois et plante vorace.'},
  Novice:{range:1,col:'#ffc857',pv:0,pm:1},
  'Épéiste':{range:1,col:'#ff9a4c',glyph:'†',pv:.7,pm:2,desc:'Corps à corps. Frappe lourde, encaisse bien.'},
  Mage:{range:4,col:'#5ee6ff',glyph:'*',pv:.3,pm:6,desc:'À distance. Dégâts selon INT, sorts selon DEX, fragile.'},
  Archer:{range:5,col:'#8dffb0',glyph:'}',pv:.5,pm:2,desc:'Longue portée. Dégâts selon DEX, cadence selon AGI.'},
  Briselame:{base:'Épéiste',range:1,col:'#ff6a4c',glyph:'‡',pv:1.5,pm:3,desc:'Lame lourde et rapide. Écrase les groupes et les géants.'},
  Gardelune:{base:'Épéiste',range:1,col:'#fff0a8',glyph:'†',pv:1.1,pm:4.7,desc:'Bouclier et lumière sacrée. Pare, protège, juge.'},
  Tempestaire:{base:'Mage',range:4,col:'#8aa8ff',glyph:'*',pv:.55,pm:9,desc:'Sorts immenses et lents. Glace, foudre et astres.'},
  Runiste:{base:'Mage',range:4,col:'#c79bff',glyph:'§',pv:.75,pm:7,desc:'Runes et éléments. Imprègne son arme, sorts en écho.'},
  Veilleur:{base:'Archer',range:5,col:'#c8e86a',glyph:'}',pv:.85,pm:4,desc:'Rapace de chasse et pièges de givre.'},
  Chantevent:{base:'Archer',range:5,col:'#ff9ad8',glyph:'♪',pv:.75,pm:6,desc:'Salves en rythme et hymnes qui accélèrent tout.'}
};
/* ================= Difficulté : tous les réglages sont ici =================
   Le bestiaire garde ses valeurs de base ; la dureté monte du niveau 1 au niveau 9, puis reste au maximum. */
const DUR={
  pv:[1.15,1.9],atk:[1.3,1.65],          // monstres : multiplicateurs au niveau 1, puis à partir du niveau 9
  boss:{pv:2.6,atk:1.7,colere:7,annonce:1.3,force:2.2,rage:.35,renforts:.5},   // colère : un grand coup annoncé au sol, toutes les 7 secondes
  /* le roi démon : temps entre deux grands coups selon la phase, force d'un coup, temps pour s'écarter */
  roi:{colere:[5.2,4.4,3.4],force:1.6,phases:[.66,.33]},
  /* les grands gardiens de 50 à 99, à deux ou trois colères */
  grand:{colere:[6.2,5,4],force:1.7},
  xp:[1,1.9],metier:1.5,                 // expérience demandée par niveau, au début puis à partir du niveau 12
  mort:.05,mortNiv:5,                    // part du niveau perdue à la mort, à partir du niveau 5, jamais un niveau entier
  /* hordes : au niveau 1, puis à partir du niveau 9. nombre de monstres par carte, taille d'une bande ; puis pour chaque monstre ordinaire :
     vie, attaque, expérience, butin. Les gardiens et les boss ne changent pas. cadence : le héros frappe plus vite (gardien : leur vie en plus, pour qu'ils tiennent autant) */
  horde:{nombre:[1.3,2.3],bande:[2,6],pv:[.8,.42],atk:[.85,.5],xp:[.8,.38],butin:[.8,.42],retour:14,cadence:.72,gardien:1.35},
  potion:.35,potionT:2.5,prix:l=>Math.round(15+l*1.5)};   // potion : part des PV rendue, attente entre deux, prix selon le niveau
const palier=(v,n,max)=>v[0]+(v[1]-v[0])*clamp((n-1)/(max-1),0,1);
/* une créature écrite en valeurs de base devient prête à combattre */
function reglerMob(d){const B=d.boss,h=k=>palier(DUR.horde[k],d.niv,9);d.hp=Math.round(d.hp*(B?DUR.boss.pv*DUR.horde.gardien:palier(DUR.pv,d.niv,9)*h('pv')));d.atk=Math.round(d.atk*(B?DUR.boss.atk:palier(DUR.atk,d.niv,9)*h('atk')));
  if(!B){d.xp=Math.max(3,Math.round(d.xp*h('xp')));d.zen=d.zen.map(n=>Math.max(1,Math.round(n*h('butin'))));d.loot=d.loot.map(([k,p])=>[k,p*h('butin')]);if(d.niv>=7)d.bande=true}

  d.esq=Math.round(d.niv*1.3);d.prec=Math.round(d.niv*1.35+3);d.mdf=d.race==='esprit'?30:d.race==='mineral'?5:12;d.jx=Math.max(3,Math.round(d.xp*.75))}
for(const k in MOBS)reglerMob(MOBS[k]);

/* ================= Carte (graine fixe) ================= */
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const map=new Uint8Array(W*H),hash=new Float32Array(W*H),LAKES=[],HOUSES=[];
/* Le monde : quatre cartes reliées par des passages, chacune avec son niveau, ses monstres et ses couleurs.
   mobs : zones d'apparition ; passages : case de départ, carte d'arrivée, case d'arrivée ; theme : couleurs et végétation. */
const MONDE={
  clairval:{nom:'Clairval',niv:'1 à 5',graine:20261223,repos:[24,24],marchande:[26,22],forgeron:[22,22],lacs:[[31,31,5],[10,37,5],[15,39,3],[40,6,3]],cascades:[[39,3,3],[9,32,2]],fleurs:{c:['#ff1a20','#ffe9cc'],s:11.65},maisons:[[18,19],[29,19],[18,28]],
    mobs:[{type:'bulbille',x0:15,y0:14,x1:33,y1:33,n:14},{type:'bulbille',x0:18,y0:33,x1:40,y1:44,n:6},{type:'moussu',x0:2,y0:4,x1:15,y1:27,n:8},{type:'moussu',x0:33,y0:10,x1:45,y1:26,n:6},{type:'golem',x0:21,y0:5,x1:27,y1:8,n:1}],
    passages:[{x:45,y:24,vers:'rousse',a:[4,24]},{x:2,y:24,vers:'marais',a:[43,20]},{x:24,y:4,vers:'cimes',a:[24,43]}],
    theme:{sol:[.38,.5,.17],chemin:[.11,.25,.3],brins:['#0d2b17','#2b9e45','#57bd5c'],haut:1,voile:[1,1,1],pins:.32,feuille:[.3,.12,.55,.34],vif:[.07,.78],eau:[.6,.4,.07]}},
  rousse:{nom:'Combe rousse',niv:'6 à 11',graine:4107,repos:[7,24],lacs:[[34,12,4],[22,38,3]],cascades:[[33,7,3]],fleurs:{c:['#ffa416','#fff0d0'],s:4.2},maisons:[],clairieres:[[7,24,5],[24,22,6],[38,34,6],[14,10,5],[36,18,4]],pierres:[[37,33],[39,36],[35,35],[40,32]],
    mobs:[{type:'glandin',x0:14,y0:14,x1:33,y1:32,n:12},{type:'glandin',x0:6,y0:4,x1:22,y1:15,n:6},{type:'feuillard',x0:29,y0:26,x1:45,y1:44,n:8},{type:'feuillard',x0:28,y0:8,x1:44,y1:22,n:4}],
    passages:[{x:2,y:24,vers:'clairval',a:[43,24]},{x:38,y:45,vers:'marais',a:[10,6]},{x:45,y:18,vers:'ambre',a:[6,26]}],
    theme:{sol:[.08,.45,.16],chemin:[.075,.42,.42],brins:['#2e1608','#b5602a','#e2a24a'],haut:.85,voile:[1.35,.95,.8],pins:.08,feuille:[.02,.1,.75,.42],vif:[.13,.03],sapin:[.05,.62,.26],eau:[.6,.35,.07],feuilles:'#ff9a4a'}},
  marais:{nom:'Marais des lueurs',niv:'12 à 18',graine:9931,repos:[40,20],lacs:[[12,14,5],[20,26,5],[32,34,6],[12,38,5],[30,10,4],[40,28,3],[24,16,3]],cascades:[[31,27,3]],fleurs:{c:['#a45cff','#d8f4ea'],s:2.9},maisons:[],clairieres:[[40,20,4],[26,22,3],[10,6,3]],champis:1,
    mobs:[{type:'lanternin',x0:20,y0:6,x1:44,y1:26,n:12},{type:'lanternin',x0:4,y0:4,x1:18,y1:22,n:5},{type:'crapaud',x0:4,y0:22,x1:26,y1:44,n:8},{type:'crapaud',x0:26,y0:28,x1:44,y1:44,n:5}],
    passages:[{x:45,y:20,vers:'clairval',a:[4,24]},{x:10,y:3,vers:'rousse',a:[38,42]},{x:2,y:30,vers:'port',a:[41,24]}],
    theme:{sol:[.46,.4,.11],chemin:[.13,.24,.33],brins:['#06211f','#1f7a68','#58c49a'],haut:1.35,voile:[.6,1.35,1.2],pins:.12,feuille:[.42,.12,.4,.22],vif:[.75,.55],eau:[.5,.6,.08],feuilles:'#7affd8'}},
  cimes:{nom:'Cimes de givre',niv:'20 à 30',graine:777,repos:[24,40],lacs:[[13,30,4],[36,24,5]],cascades:[[35,18,3]],fleurs:{c:['#5aa8ff','#ffffff'],s:5.1,seuil:.95},maisons:[],clairieres:[[24,40,5],[24,26,6],[24,10,8],[10,16,4],[38,36,4]],pierres:[[17,8],[31,8],[17,14],[31,14],[20,5],[28,5]],glace:1,dense:.6,
    mobs:[{type:'givrelin',x0:6,y0:22,x1:42,y1:40,n:14},{type:'cerf',x0:4,y0:10,x1:18,y1:26,n:5},{type:'cerf',x0:30,y0:10,x1:44,y1:26,n:5},{type:'aieul',x0:21,y0:8,x1:27,y1:12,n:1}],
    passages:[{x:24,y:45,vers:'clairval',a:[24,12]},{x:45,y:34,vers:'neige',a:[6,26]}],
    theme:{sol:[.58,.25,.42],chemin:[.6,.2,.62],brins:['#3a5570','#9fc4dc','#eef8ff'],haut:.55,voile:[1.1,1.3,1.8],pins:.92,feuille:[.5,.08,.25,.6],vif:[.55,.6],eau:[.55,.5,.12],feuilles:'#ffffff'}}
};
const ZONES=[],PASSAGES=[],MURS=new Set();   // MURS : cases fermées sans que rien n'y soit dessiné par la carte
let ZONE='clairval';
function genVillage(){
  const r=mulberry(20261223);
  for(let i=0;i<W*H;i++){hash[i]=r();const x=i%W,y=(i/W)|0,v=r();
    map[i]=v<.03?T.FLOWER:v<.2?T.TALL:T.GRASS;
    const town=x>15&&x<33&&y>15&&y<33;
    if(x<16&&y<29&&r()<.2)map[i]=T.TREE; else if(r()<(town?.008:.03))map[i]=T.TREE;
    if(x===0||y===0||x===W-1||y===H-1)map[i]=T.TREE;}
  for(const [cx,cy,rad] of LAKES)for(let y=cy-rad;y<=cy+rad;y++)for(let x=cx-rad;x<=cx+rad;x++){if(x<1||y<1||x>=W-1||y>=H-1)continue;if(Math.hypot(x-cx,y-cy)<rad-r()*1.2)map[x+y*W]=T.WATER}
  for(const [cx,cy,rad] of LAKES)for(let a=3.3;a<6.1;a+=.2){const x=Math.round(cx+Math.cos(a)*(rad+1.3)),y=Math.round(cy+Math.sin(a)*(rad+1.3));if(x>0&&y>0&&x<W-1&&y<H-1&&map[x+y*W]!==T.WATER&&r()<.42)map[x+y*W]=T.TREE}
  for(let y=3;y<=11;y++)for(let x=18;x<=30;x++){const edge=x===18||x===30||y===3||y===11;map[x+y*W]=edge?(r()<.12?T.FLOOR:T.WALL):T.FLOOR}
  for(const [x,y] of [[21,5],[27,5],[21,9],[27,9]])map[x+y*W]=T.WALL;
  for(let x=23;x<=25;x++)map[x+11*W]=T.FLOOR;
  for(let y=12;y<=44;y++)map[24+y*W]=T.PATH;
  for(let x=2;x<=45;x++)map[x+24*W]=T.PATH;
  for(let y=21;y<=27;y++)for(let x=21;x<=27;x++)map[x+y*W]=T.PATH;
  for(const [hx,hy] of [[18,19],[29,19],[18,28]])for(let y=hy;y<hy+2;y++)for(let x=hx;x<hx+2;x++)map[x+y*W]=T.HOUSE;
}
/* cartes sauvages : clairières reliées par des sentiers sinueux, bosquets serrés entre elles, lacs, pierres dressées */
function genSauvage(z){const r=mulberry(z.graine),s=z.graine%97,dense=(x,y)=>Math.sin(x*.33+s)*Math.cos(y*.29+s*1.7)+Math.sin((x+y)*.19+s*.6)*.8;
  for(let i=0;i<W*H;i++){hash[i]=r();const x=i%W,y=(i/W)|0,v=r(),d=dense(x,y);map[i]=v<.03?T.FLOWER:v<.24?T.TALL:T.GRASS;if(r()<((d>.55?.3:d>0?.1:.03)*(z.dense||1)))map[i]=T.TREE}
  for(const [cx,cy,rad] of z.lacs)for(let y=cy-rad;y<=cy+rad;y++)for(let x=cx-rad;x<=cx+rad;x++)if(x>0&&y>0&&x<W-1&&y<H-1&&Math.hypot(x-cx,y-cy)<rad-r()*1.2)map[x+y*W]=T.WATER;
  const vide=(cx,cy,rad,t)=>{for(let y=Math.floor(cy-rad);y<=cy+rad;y++)for(let x=Math.floor(cx-rad);x<=cx+rad;x++){if(x<1||y<1||x>=W-1||y>=H-1||Math.hypot(x-cx,y-cy)>rad)continue;const k=x+y*W;if(t!==undefined)map[k]=t;else if(map[k]===T.TREE)map[k]=r()<.3?T.TALL:T.GRASS}};
  for(const [x,y,n] of z.clairieres)vide(x,y,n);
  const pts=[...z.passages.map(p=>[p.x,p.y]),...z.clairieres.map(c=>[c[0],c[1]])],fait=[pts.shift()];
  while(pts.length){let b=0,bd=1e9,de=null;pts.forEach((p,i)=>{for(const q of fait){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<bd){bd=d;b=i;de=q}}});const p=pts.splice(b,1)[0],n=Math.ceil(bd*2.5),ph=r()*6;for(let i=0;i<=n;i++){const u=i/n,o=Math.sin(u*Math.PI)*Math.sin(u*5+ph)*2.2,nx=-(p[1]-de[1])/(bd||1),ny=(p[0]-de[0])/(bd||1);vide(de[0]+(p[0]-de[0])*u+nx*o,de[1]+(p[1]-de[1])*u+ny*o,.95,T.PATH)}fait.push(p)}
  for(const [x,y] of z.pierres||[])map[x+y*W]=T.WALL;
  for(let i=0;i<W;i++)for(const k of [i,i+(H-1)*W,i*W,i*W+W-1])map[k]=T.TREE}
/* relief : hauteur par case, puis par sommet */
const tileH=(x,y)=>{if(x<0||y<0||x>=W||y>=H)return .4;const t=map[x+y*W];if(t===T.WATER)return -1;if(t===T.PATH||t===T.FLOOR||t===T.WALL||t===T.HOUSE)return 0;return .1+.55*((Math.sin(x*.45)+Math.cos(y*.38)+Math.sin((x+y)*.21))/6+.5)};
const hv=new Float32Array((W+1)*(H+1));
/* sentiers : des cascades et des coins de chasse vers le chemin le plus proche. Le tracé évite l'eau et serpente un peu ; il ne change que l'aspect et le relief, tout y reste praticable. */
function tracerSentiers(z){
  const s=(z.graine||7)%89,pas=(x,y)=>{const t=map[x+y*W];return x>1&&y>1&&x<W-2&&y<H-2&&t!==T.WATER&&t!==T.HOUSE&&t!==T.WALL},prix=(x,y)=>1+2.4*(.5+.5*Math.sin(x*.8+s)*Math.cos(y*.7-s))+(map[x+y*W]===T.TREE?1.5:0);
  const buts=[...(z.cascades||[]).map(c=>[c[0]+(c[2]>>1),c[1]+5]),...z.mobs.map(m=>[(m.x0+m.x1)>>1,(m.y0+m.y1)>>1])];
  for(const [bx,by] of buts){let d0=null;for(let q=0;q<9&&!d0;q++)for(let y=by-q;y<=by+q&&!d0;y++)for(let x=bx-q;x<=bx+q;x++)if(pas(x,y)){d0=[x,y];break}
    if(!d0)continue;const D=new Float32Array(W*H).fill(1e9),V=new Int32Array(W*H).fill(-1),O=[d0[0]+d0[1]*W];D[O[0]]=0;let fin=-1;
    while(O.length){let b=0;for(let i=1;i<O.length;i++)if(D[O[i]]<D[O[b]])b=i;const i=O.splice(b,1)[0],x=i%W,y=(i/W)|0;if(map[i]===T.PATH){fin=i;break}
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy,k=X+Y*W;if(!pas(X,Y))continue;const c=D[i]+prix(X,Y);if(c<D[k]){if(D[k]===1e9)O.push(k);D[k]=c;V[k]=i}}}
    for(let i=fin;i>=0;i=V[i])if(map[i]!==T.FLOOR)map[i]=T.PATH}}
/* prépare une carte : cases, relief, apparitions, passages. Rien d'affiché ici : un serveur pourra s'en servir tel quel. */
function preparerCarte(id){const z=MONDE[id];ZONE=id;const vers=(a,b)=>{a.length=0;a.push(...b)};vers(LAKES,z.lacs);vers(HOUSES,z.maisons);vers(ZONES,z.mobs);vers(PASSAGES,z.passages);
  MURS.clear();if(z.plan)z.plan();else if(id==='clairval')genVillage();else genSauvage(z);SPAWN[0]=z.repos[0];SPAWN[1]=z.repos[1];NPC.x=z.marchande?z.marchande[0]:-99;NPC.y=z.marchande?z.marchande[1]:-99;FORGE.x=z.forgeron?z.forgeron[0]:-99;FORGE.y=z.forgeron?z.forgeron[1]:-99;if(z.gens)placerGens(z);else PNJ.length=2;if(z.lave)fermerLave();
  for(const [x0,y0,l] of z.cascades||[]){for(let y=y0-1;y<=y0;y++)for(let x=x0-3;x<x0+l+3;x++)map[x+y*W]=T.HOUSE;for(let y=y0+1;y<=y0+3;y++)for(let x=x0-1;x<=x0+l;x++)map[x+y*W]=T.WATER}   // cascade : le rocher est fermé, un bassin à son pied
  if(z.apres)z.apres();if(z.poses)fermerPoses(z);   // champs, vergers, ponts, moulins : voir 02f-plaines.js
  if(!z.plan&&!z.civil)tracerSentiers(z);
  for(const p of PASSAGES)for(let y=p.y-1;y<=p.y+1;y++)for(let x=p.x-1;x<=p.x+1;x++)if(x>0&&y>0&&x<W-1&&y<H-1&&map[x+y*W]!==T.WALL)map[x+y*W]=T.PATH;
  for(let j=0;j<=H;j++)for(let i=0;i<=W;i++)hv[i+j*(W+1)]=(tileH(i-1,j-1)+tileH(i,j-1)+tileH(i-1,j)+tileH(i,j))/4;
  // un quai reste plat jusqu'à son bord
  if(z.quai)for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(map[x+y*W]===T.FLOOR)for(const k of [0,1,W+1,W+2])hv[x+y*(W+1)+k]=0};
function groundY(x,z){const i=clamp(Math.floor(x),0,W-1),j=clamp(Math.floor(z),0,H-1),fx=clamp(x-i,0,1),fz=clamp(z-j,0,1),k=i+j*(W+1);
  return (hv[k]*(1-fx)+hv[k+1]*fx)*(1-fz)+(hv[k+W+1]*(1-fx)+hv[k+W+2]*fx)*fz}

preparerCarte('clairval');

/* ================= Les villes : plans, habitants, marchands, demandes =================
   Des lieux sûrs, sans monstre. Tous les noms et les textes sont ici, provisoires. Rien d'affiché dans ce fichier : le serveur s'en sert aussi.
   enclos : partie ouverte [x0,y0,x1,y1] ; rues : rectangles, d = dalles, c = chemin ; bati : x, y, largeur, profondeur, hauteur, n = enseigne ;
   objets : [genre, x, y] (voir decorVille) ; gens : x, y, metier = ce que la personne propose, tour = promenade. */
MONDE.port={nom:'Port-Brume',niv:'',ville:true,graine:3301,repos:[29,23],lacs:[],maisons:[],mobs:[],quai:true,
  passages:[{x:44,y:24,vers:'marais',a:[4,30]}],
  theme:{sol:[.3,.24,.2],chemin:[.1,.2,.34],dalle:[.57,.12,.46],brins:['#1c3a30','#4c8a66','#8fb48a'],haut:.7,voile:[.85,1.05,1.2],pins:.7,feuille:[.36,.1,.35,.3],vif:[.1,.12],eau:[.55,.5,.2],large:[.11,.29,.37]},
  enclos:[8,20,40,33],rues:[[8,20,40,33,'d'],[37,23,45,25,'c'],[12,34,14,40,'d'],[23,34,25,41,'d'],[33,34,35,39,'d']],eau:[[0,34,47,47]],
  bati:[{x:8,y:17,w:5,d:3,h:3.4,n:'CORDERIE'},{x:14,y:17,w:6,d:3,h:3,n:'CANTINE DU QUAI',four:1},{x:21,y:17,w:5,d:3,h:4.2,n:'CAPITAINERIE'},{x:27,y:17,w:6,d:3,h:3.2,n:'CURIOSITÉS'},{x:34,y:17,w:5,d:3,h:3.8,n:'AUBERGE'},{x:8,y:23,w:3,d:3,h:2.2},{x:37,y:27,w:3,d:2,h:2}],
  objets:[['phare',38,31],['etal',16,24,'#c85a4a'],['etal',20,24,'#4a7ac8'],['caisses',12,27],['caisses',32,31],['tonneaux',27,31],['tonneaux',9,31],['filet',18,30],['filet',30,30],['lampe',15,28],['lampe',22,28],['lampe',29,28],['lampe',35,25],['ancre',26,26],['bateau',18.6,37.2,1],['bateau',29.4,38,-1],['bateau',8.8,37.6,1],['puits',34,22]],
  gens:[
    {id:'maelle',nom:'Maëlle',role:'Cuisinière',x:18,y:21,metier:'cuisine',dit:'Ici, on ne part pas au marais le ventre vide. Assieds-toi, je m\'occupe du reste.',look:{s:1,c1:'#c8584a',c2:'#efe6d2',c3:'#ffe6b0',chev:'#6a3a20',coupe:'queue',peau:'#e8b896',pant:'#5a4a40',robe:2}},
    {id:'corbin',nom:'Corbin',role:'Collectionneur',x:32,y:21,metier:'curieux',dit:'Chaque jour, une nouvelle envie. Aujourd\'hui, je paie très cher pour une seule chose.',look:{s:0,c1:'#3c4a6a',c2:'#8a6a3c',c3:'#ffd98a',chev:'#2a2024',coupe:'court',peau:'#b97a50',pant:'#2c3040',cape:'#2c3650',tete:{chapeau:'plume',c1:'#3c4a6a',c2:'#2c3650',c3:'#ffd98a'}}},
    {id:'yvane',nom:'Yvane',role:'Capitaine',x:24,y:32,metier:'voyage',dit:'Mon bateau va partout. Enfin, partout où tu as déjà mis les pieds.',look:{s:1,c1:'#2f4a6a',c2:'#e8e0cc',c3:'#ffd35a',chev:'#d8d2c4',coupe:'long',peau:'#8a5534',pant:'#e0d8c4',cape:'#8c2830',tete:{chapeau:'plume',c1:'#22344c',c2:'#22344c',c3:'#ffd35a'}}},
    {id:'anselme',nom:'Anselme',role:'Vieux pêcheur',x:13,y:32,dit:'La brume mange les bateaux, petit. Les crapauds, eux, mangent tout le reste.',look:{s:0,c1:'#d8b03c',c2:'#7a6a34',c3:'#fff0c4',chev:'#d8d2c4',coupe:'ras',peau:'#e0a880',pant:'#4a5a6a',barbe:1}},
    {id:'ondine',nom:'Ondine',role:'Gardienne du phare',x:36,y:30,dit:'Quand le phare s\'éteint, plus personne ne rentre. Je ne dors jamais très bien.',look:{s:1,c1:'#4a7a8a',c2:'#d8e4e8',c3:'#ffe9a0',chev:'#1e1a22',coupe:'long',peau:'#f0c4a4',pant:'#3a5a68',robe:1}},
    {id:'titouan',nom:'Titouan',role:'Mousse',x:28,y:27,tour:[[28,27],[34,27],[34,29],[24,29],[24,27]],dit:'Un jour, j\'aurai mon bateau. Et une épée. Et un bateau avec une épée dessus.',look:{s:0,c1:'#5a8a6a',c2:'#3a5a48',c3:'#e8e0cc',chev:'#a5532a',coupe:'meches',peau:'#fbdcc4',pant:'#4a4460',tete:{chapeau:'bandana',c1:'#c8483c',c2:'#c8483c',c3:'#ffe6b0'}}}
  ]};
MONDE.ambre={nom:'Hautambre',niv:'',ville:true,graine:5120,repos:[24,26],marchande:[20,15],forgeron:[33,16],lacs:[],maisons:[],mobs:[],rempart:true,
  passages:[{x:3,y:26,vers:'rousse',a:[43,18]}],
  theme:{sol:[.1,.36,.2],chemin:[.09,.34,.46],dalle:[.095,.34,.46],brins:['#3a2a10','#a8883a','#d8b86a'],haut:.6,voile:[1.15,1,.85],pins:.1,feuille:[.06,.1,.65,.42],vif:[.13,.03],sapin:[.08,.5,.26],eau:[.55,.4,.12],feuilles:'#e8a04a'},
  enclos:[7,13,41,39],rues:[[7,13,41,39,'c'],[14,14,34,31,'d'],[3,25,8,27,'c']],eau:[],
  bati:[{x:19,y:9,w:11,d:4,h:6.4,n:'PALAIS D\'AMBRE',palais:1},{x:7,y:10,w:5,d:3,h:4.2,n:'GUILDE'},{x:13,y:10,w:5,d:3,h:3.4,n:'BAZAR'},{x:31,y:10,w:5,d:3,h:3.4,n:'FORGE',four:1},{x:37,y:10,w:5,d:3,h:4.4,n:'ARMURERIE'},{x:7,y:18,w:4,d:3,h:3.2,n:'RELAIS'},{x:38,y:19,w:4,d:3,h:3.4,n:'CHAPEAUX'},{x:9,y:34,w:5,d:3,h:2.6},{x:18,y:35,w:4,d:3,h:2.4},{x:28,y:35,w:4,d:3,h:2.4},{x:36,y:34,w:5,d:3,h:2.6}],
  objets:[['fontaine',24,22],['etal',16,19,'#c8843c'],['etal',30,20,'#8a2c3c'],['tente',15,24],['lampe',18,17],['lampe',30,17],['lampe',18,29],['lampe',30,29],['lampe',11,24],['lampe',11,29],['arbre',14,14],['arbre',34,14],['arbre',14,31],['arbre',34,31],['banc',21,26],['banc',27,26],['tonneaux',36,16],['caisses',12,22],['caisses',37,24],['banniere',22,13],['banniere',27,13],['puits',37,30]],
  gens:[
    {id:'brune',nom:'Brunehaut',role:'Armurière',x:37,y:15,metier:'armurerie',dit:'Mes pièces ne traînent pas par terre. Elles se commandent, elles se paient, elles se méritent.',look:{s:1,c1:'#7a2c2c',c2:'#4a2018',c3:'#ffd27a',chev:'#c0502c',coupe:'queue',peau:'#f0c4a4',pant:'#3a3040',metal:'#c8d0e0',plastron:1,epaules:1}},
    {id:'sibylle',nom:'Sibylle',role:'Cartomancienne',x:16,y:26,metier:'tirage',dit:'Trois cartes contre une. Le hasard choisit, moi je ne fais que retourner.',look:{s:1,c1:'#5a3a88',c2:'#2c1c4a',c3:'#ffe9a8',chev:'#1e1a22',coupe:'long',peau:'#8a5534',pant:'#2c1c4a',robe:1,etoiles:1,cape:'#3a2468',tete:{capuche:'#4a2f78'}}},
    {id:'fanchon',nom:'Fanchon',role:'Chapelière',x:36,y:20,metier:'chapeaux',dit:'Une tête nue, c\'est une phrase sans majuscule. Essaie-moi ça.',look:{s:1,c1:'#c87a9a',c2:'#6a3a58',c3:'#fff0c4',chev:'#e8c465',coupe:'court',peau:'#fbdcc4',pant:'#5a4058',robe:2,tete:{chapeau:'plume',c1:'#8a3c68',c2:'#6a2c50',c3:'#fff0c4'}}},
    {id:'odilon',nom:'Odilon',role:'Cocher',x:10,y:22,metier:'voyage',dit:'Une place libre, des chevaux reposés. Dis-moi seulement où.',look:{s:0,c1:'#6a5a3c',c2:'#3c3424',c3:'#e8d8a8',chev:'#8a8a94',coupe:'court',peau:'#dca57c',pant:'#3c3a40',cape:'#4a3c28',barbe:1,tete:{chapeau:'paille'}}},
    {id:'alienor',nom:'Aliénor',role:'Intendante du palais',x:26,y:14,dit:'La Reine ne reçoit plus. Moi, je lis, je signe, et je cherche des gens qui reviennent vivants.',look:{s:1,c1:'#e8dcc0',c2:'#b8843c',c3:'#ffd35a',chev:'#3a2028',coupe:'queue',peau:'#b97a50',pant:'#8a6a3c',robe:1,cape:'#a86a2c'}},
    {id:'roland',nom:'Roland',role:'Garde',x:22,y:14,dit:'Rien à signaler. Et rien à signaler, c\'est la meilleure des nouvelles.',look:{s:0,c1:'#b8742c',c2:'#5a3418',c3:'#ffe08a',chev:'#4a2c1c',coupe:'court',peau:'#e8b896',pant:'#4a4050',metal:'#cfd6f2',plastron:1,epaules:1,jambes:1,cape:'#8a4a1c'}},
    {id:'lubin',nom:'Lubin',role:'Crieur public',x:21,y:30,tour:[[21,30],[29,30],[29,33],[16,33],[16,30]],dit:'Oyez ! Le roi démon a encore éteint une étoile ! Oyez ! Le pain est à moitié prix !',look:{s:0,c1:'#4a7a5c',c2:'#e8dcc0',c3:'#ffd35a',chev:'#a5532a',coupe:'court',peau:'#5c3724',pant:'#3a5a48',tete:{chapeau:'beret',c1:'#4a7a5c',c2:'#2c4a38',c3:'#ffd35a'}}}
  ]};
MONDE.neige={nom:'Blancsoir',niv:'',ville:true,graine:8088,repos:[17,22],lacs:[[24.5,29,2]],maisons:[],mobs:[],glace:1,sansPics:true,
  passages:[{x:3,y:26,vers:'cimes',a:[43,34]}],
  theme:{sol:[.58,.25,.62],chemin:[.59,.16,.72],dalle:[.59,.14,.54],brins:['#4a6480','#a8c8dc','#f2f8ff'],haut:.4,voile:[1.05,1.2,1.55],pins:1,feuille:[.5,.08,.25,.6],vif:[.55,.6],eau:[.5,.5,.2],large:[.12,.34,.38],feuilles:'#ffffff'},
  enclos:[9,15,39,36],rues:[[11,16,37,19,'c'],[14,20,34,32,'c'],[3,25,14,27,'c'],[20,25,28,32,'d']],eau:[[22,27,26,30]],
  bati:[{x:10,y:12,w:5,d:3,h:2.6,n:'AUBERGE',four:1},{x:16,y:12,w:6,d:3,h:2.8,n:'HERBES ET ÉLIXIRS',four:1},{x:26,y:12,w:6,d:3,h:2.8,n:'FORGE FROIDE',four:1},{x:33,y:12,w:5,d:3,h:2.6,n:'TRAPPEURS'},{x:9,y:19,w:4,d:3,h:2.4,four:1},{x:35,y:21,w:4,d:3,h:2.4,four:1},{x:10,y:31,w:4,d:3,h:2.2},{x:34,y:31,w:4,d:3,h:2.2,four:1}],
  objets:[['feu',30,23],['rochers',21,26],['rochers',27,26],['rochers',21,31],['rochers',27,31],['lampe',19,20],['lampe',29,20],['lampe',15,23],['lampe',33,29],['lampe',18,31],['buches',24,16],['buches',33,17],['traineau',12,29],['bonhomme',31,31],['banc',31,25],['arbre',14,17],['arbre',37,17],['arbre',16,33],['arbre',32,34]],
  gens:[
    {id:'eglantine',nom:'Églantine',role:'Herboriste',x:21,y:16,metier:'elixirs',dit:'Le froid garde les plantes honnêtes. Celles-ci ne mentent jamais sur leur effet.',look:{s:1,c1:'#4a8a6a',c2:'#e8f0e0',c3:'#c8f0a8',chev:'#e0e4ec',coupe:'long',peau:'#f0c4a4',pant:'#3a6a54',robe:1,cape:'#d8e4e0'}},
    {id:'halvard',nom:'Halvard',role:'Maître de la forge froide',x:29,y:16,metier:'froid',dit:'Ici, rien ne casse. Je frappe lentement, je fais payer cher, et le métal me dit merci.',look:{s:0,c1:'#3c5a7a',c2:'#22344c',c3:'#bfe4ff',chev:'#c8d4e8',coupe:'long',peau:'#e8b896',pant:'#2c3a50',metal:'#dfe8ff',epaules:4,barbe:1}},
    {id:'sven',nom:'Sven',role:'Conducteur de traîneau',x:13,y:27,metier:'voyage',dit:'Mes chiens connaissent la route. Moi, je tiens les rênes pour faire joli.',look:{s:0,c1:'#8a5a34',c2:'#5a3a24',c3:'#f0e8d8',chev:'#8a4a24',coupe:'court',peau:'#fbdcc4',pant:'#4a4a58',cape:'#e0dccc',tete:{capuche:'#7a5030'}}},
    {id:'ylva',nom:'Ylva',role:'Chasseuse',x:33,y:25,dit:'La montagne ne fait pas de bruit avant de te tomber dessus. Les cerfs non plus.',look:{s:1,c1:'#7a8a9a',c2:'#4a5464',c3:'#ffffff',chev:'#e8dcc0',coupe:'queue',peau:'#8a5534',pant:'#3a4454',epaules:4,cape:'#c8d0dc',carquois:1}},
    {id:'eskil',nom:'Eskil',role:'Ancien du bourg',x:29,y:25,dit:'J\'ai vu passer le roi démon, il y a longtemps. Il n\'a pas regardé en bas. C\'est comme ça qu\'on survit.',look:{s:0,c1:'#6a4a5a',c2:'#3c2c38',c3:'#e8d8c8',chev:'#f0f0f0',coupe:'ras',peau:'#dca57c',pant:'#3c3440',robe:1,barbe:1}},
    {id:'pim',nom:'Pim',role:'Petite main de l\'auberge',x:22,y:21,tour:[[22,21],[28,21],[28,19],[18,19],[18,21]],dit:'Tu savais qu\'on peut se baigner dehors ? C\'est chaud. Reste un peu dans le bassin, tu verras.',look:{s:1,c1:'#c8483c',c2:'#f0e8d8',c3:'#ffffff',chev:'#8a2c20',coupe:'court',peau:'#b97a50',pant:'#4a5a7a',tete:{capuche:'#d85a4a'}}}
  ]};
const VILLES=['port','ambre','neige'],GENS={};
for(const v of VILLES){MONDE[v].plan=()=>planVille(MONDE[v]);for(const n of MONDE[v].gens)GENS[n.id]=Object.assign(n,{ville:v})}
const estVille=()=>!!MONDE[ZONE].ville;
/* cases d'une ville : dehors une forêt fermée, dedans les rues, les bâtiments et les objets qui gênent le passage */
const LARGE={etal:[2,1],bateau:[0,0],fontaine:[3,3],phare:[2,2],tente:[2,1],banniere:[0,0],banc:[2,1],traineau:[2,1],filet:[2,1]};
function planVille(z){const r=mulberry(z.graine),[x0,y0,x1,y1]=z.enclos,rect=(x,y,X,Y,f)=>{for(let j=y;j<=Y;j++)for(let i=x;i<=X;i++)f(i+j*W,i,j)};
  for(let i=0;i<W*H;i++){hash[i]=r();const x=i%W,y=(i/W)|0,v=r(),q=r(),dans=x>=x0&&x<=x1&&y>=y0&&y<=y1;map[i]=v<.03?T.FLOWER:v<.18?T.TALL:T.GRASS;if(!dans){MURS.add(i);if(q<.34)map[i]=T.TREE}}
  if(z.rempart)rect(x0-2,y0-5,x1+2,y1+2,(k,i,j)=>{if(i<x0||i>x1||j>y1)map[k]=T.HOUSE});
  for(const [a,b,c,d] of z.eau)rect(a,b,c,d,k=>{map[k]=T.WATER});
  for(const [a,b,c,d,t] of z.rues)rect(a,b,c,d,k=>{if(z.quai||map[k]!==T.WATER)map[k]=t==='d'?T.FLOOR:T.PATH;MURS.delete(k)});
  for(const b of z.bati)rect(b.x,b.y,b.x+b.w-1,b.y+b.d-1,k=>{map[k]=T.HOUSE;MURS.add(k)});
  for(const [g,x,y] of z.objets){const [w,h]=LARGE[g]||[1,1],ox=g==='fontaine'?1:0;rect(x-ox,y-ox,x-ox+w-1,y-ox+h-1,k=>MURS.add(k))}}
/* les habitants, placés en même temps que la carte */
function placerGens(z){PNJ.length=2;for(const n of z.gens||[])PNJ.push({x:n.x,y:n.y,rx:n.x,ry:n.y,npc:true,name:n.nom,feuille:'gens',g:n,i:0})}

/* ================= Ce que proposent les marchands particuliers ================= */
/* cuisine de Port-Brume : un seul plat à la fois, dix minutes. prend : butin demandé */
const PLATS=[
  {nom:'Soupe de mare',b:{VIT:6,hp:120},prix:80,prend:['nenuphar',2],ico:'fiole',col:'#b8d84a'},
  {nom:'Brochette du quai',b:{FOR:6,atk:15},prix:80,prend:['croc',3],ico:'flamme',col:'#ff8a5a'},
  {nom:'Tarte aux lueurs',b:{INT:6,mag:15},prix:80,prend:['lueur',2],ico:'etoile',col:'#6ff0d8'},
  {nom:'Friture des gabiers',b:{DEX:6,AGI:4},prix:80,prend:['gland',3],ico:'mire',col:'#e0b46a'}];
/* élixirs de Blancsoir : un seul à la fois, dix minutes. res : dégâts reçus en moins, par élément ou par race */
const ELIXIRS=[
  {nom:'Élixir de braise',dit:'-30 % de dégâts reçus de l\'eau',res:{eau:30},prix:220,prend:['pic',2],col:'#ff8a5a'},
  {nom:'Élixir d\'écorce',dit:'-25 % de dégâts reçus des bêtes',res:{bete:25},prix:220,prend:['bois',1],col:'#a8c878'},
  {nom:'Élixir de lucidité',dit:'+60 PM, +8 % de critique',b:{sp:60,crit:8},prix:260,prend:['pic',3],col:'#8fd8ff'}];
const DUREE_PLAT=600,actif=(k,L)=>P.effets[k]&&P.effets[k].t>0?L[P.effets[k].v-1]:null,plat=()=>actif('repas',PLATS),elixir=()=>actif('elixir',ELIXIRS);
const bonusVille=k=>{const a=plat(),b=elixir();return (a&&a.b[k]||0)+(b&&b.b&&b.b[k]||0)},resVille=k=>{const b=elixir();return b&&b.res&&b.res[k]||0};
const peutPrendre=o=>P.zen>=o.prix&&(P.mats[o.prend[0]]||0)>=o.prend[1];
function consommer(k,L,i){const o=L[i];if(!o||!peutPrendre(o))return false;P.zen-=o.prix;P.mats[o.prend[0]]-=o.prend[1];P.effets[k]={t:DUREE_PLAT,v:i+1};return true}
/* le Collectionneur : un butin par jour, payé trois fois son prix, vingt pièces au plus */
const CURIEUX=['gland','croc','lueur','nenuphar','pic','bois'],leJour=()=>Math.floor(Date.now()/864e5);
const envie=()=>CURIEUX[(leJour()*5+2)%CURIEUX.length],resteEnvie=()=>20-(P.curieux&&P.curieux.j===leJour()?P.curieux.n:0);
function vendreCurieux(){const k=envie(),n=Math.min(P.mats[k]||0,resteEnvie());if(n<1)return 0;const g=n*ITEMS[k].val*3;P.mats[k]-=n;P.zen+=g;P.curieux={j:leJour(),n:20-resteEnvie()+n};return g}
/* la Cartomancienne : trois cartes contre une autre, jamais celle d'un gardien */
function tirerCarte(L){if(L.length!==3||P.zen<200)return null;const C=P.cards.slice();for(const k of L){const i=C.indexOf(k);if(i<0)return null;C.splice(i,1)}
  const tas=Object.keys(ITEMS).filter(k=>ITEMS[k].card&&!ITEMS[k].eq&&!Object.values(MOBS).some(d=>d.boss&&d.loot.some(l=>l[0]===k))&&!L.includes(k)),c=tas[(Math.random()*tas.length)|0];P.zen-=200;P.cards=C;P.cards.push(c);return c}
/* l'Armurière : les pièces que seuls les monstres puissants laissent tomber, sur commande */
const prixCommande=q=>q.empl==='arme'?9000:q.empl==='armure'?7500:4000,commandes=()=>Object.values(EQUIP).filter(q=>q.pris&&!q.prix&&q.pris.some(k=>['crapaud','cerf','golem','aieul'].includes(k))&&permis(q.id,P.job)&&['arme','armure','tete','bouclier','cape'].includes(q.empl)&&!P.inv.includes(q.id));
const peutCommander=q=>P.lvl>=20&&P.zen>=prixCommande(q)&&(P.mats.rune||0)>=1;
/* la Forge froide : la pièce ne casse jamais, contre quatre fois les frais et deux minerais */
const fraisFroid=id=>FRAIS[rang(id)]*4+100,peutFroid=id=>forgeable(id)&&amelio(id)<10&&(P.mats[minerai(id)]||0)>=2&&P.zen>=fraisFroid(id);
function forgerFroid(id,h){if(!P.inv.includes(id)||!peutFroid(id))return null;const o=objet(id);P.mats[minerai(id)]-=2;P.zen-=fraisFroid(id);if((h===undefined?Math.random():h)<CHANCE[rang(id)][o.r]+nc('maitre')*.01){o.r++;return 'ok'}return 'rate'}
/* voyages : seulement vers les villes déjà visitées */
const prixVoyage=()=>30+P.lvl*4,destinations=()=>['clairval',...VILLES].filter(v=>v!==ZONE&&(v==='clairval'||(P.vues||[]).includes(v)));

/* ================= Demandes des habitants =================
   qui : la personne qui demande ; faire : tue, donne (butin rapporté), gardien, ou parle (à quelqu'un d'une autre ville, qui paie). Même barème que l'histoire. */
const AIDES={
  lances:{qui:'roland',nom:'Des lances pour la garde',niv:8,faire:['donne','gland',10],xp:.5,offre:'Les Glandins taillent mieux le bois que nos menuisiers. Rapporte-moi dix glands polis, on en fera des pointes.',fin:'Solides. Et ronds. Une pointe ronde, pourquoi pas.'},
  route:{qui:'alienor',nom:'Les chemins de la Combe',niv:9,faire:['tue','feuillard',10],xp:.5,offre:'Nos messagers n\'arrivent plus. Dix Feuillards de moins, et la route respirera.',fin:'Un messager est passé ce matin. Il courait encore, mais il est passé.'},
  automne:{qui:'fanchon',nom:'Couleurs d\'automne',niv:10,faire:['donne','croc',8],xp:.4,piece:'c-automne',offre:'Il me faut huit feuilles d\'automne pour finir une cape. Des belles, pas des mâchées.',fin:'Oh, ces rouges ! Tiens, la cape est pour toi. J\'en ferai une autre.'},
  soupe:{qui:'maelle',nom:'La soupe du quai',niv:13,faire:['donne','nenuphar',6],xp:.45,don:4,offre:'Pour ma soupe, il me faut six fleurs de mare. Les Cloche-crapauds dorment dessus, bien sûr.',fin:'Elles sentent la vase. Parfait. Tiens, des potions pour la route.'},
  phare:{qui:'ondine',nom:'Le phare éteint',niv:14,faire:['donne','lueur',8],xp:.5,piece:'c-cire',offre:'La lampe du phare meurt. Huit lueurs en bocal, et elle tiendra tout l\'hiver.',fin:'Regarde, on voit jusqu\'au large. Prends ce ciré, il a appartenu à mon père.'},
  filets:{qui:'anselme',nom:'Filets percés',niv:16,faire:['tue','crapaud',12],xp:.5,offre:'Douze Cloche-crapauds dans mes filets, chaque nuit. Va leur expliquer, avec les mains.',fin:'Cette nuit, j\'ai pêché du poisson. Du vrai. J\'en ai presque pleuré.'},
  lettre:{qui:'corbin',nom:'Une lettre pour Hautambre',niv:15,faire:['parle','sibylle'],xp:.4,offre:'Porte ce pli à Sibylle, la Cartomancienne de Hautambre. Ne le lis pas. Elle le saurait.',fin:'Tu ne l\'as pas lu, je le vois. Tu as failli, je le vois aussi. Tiens, pour ta peine.'},
  tarot:{qui:'sibylle',nom:'Ce que disent les cartes',niv:18,faire:['gardien','golem'],xp:.6,offre:'Trois fois j\'ai tiré le Colosse. Fais-le tomber, qu\'il sorte enfin de mon jeu.',fin:'La carte est blanche, maintenant. Je n\'avais jamais vu ça.'},
  nord:{qui:'alienor',nom:'Un message au nord',niv:20,faire:['parle','halvard'],xp:.45,apres:'route',offre:'Il y a un bourg dans les Cimes, Blancsoir. Dis à Halvard que la Reine se souvient de lui.',fin:'Elle se souvient ? Après trente ans. Assieds-toi près du feu, tu l\'as mérité.'},
  piste:{qui:'ylva',nom:'La piste blanche',niv:22,faire:['tue','givrelin',14],xp:.5,offre:'Les Givrelins effacent mes traces. Quatorze de moins et je retrouverai mon chemin.',fin:'J\'ai vu mes pas de la veille, ce matin. Ça ne m\'était pas arrivé depuis l\'automne.'},
  tisane:{qui:'eglantine',nom:'Tisane de givre',niv:23,faire:['donne','pic',10],xp:.45,piece:'b-laine',offre:'Dix pics de givre, encore froids. Pour une tisane. Oui, chaude. Ne pose pas de question.',fin:'Bois. Et garde cette écharpe, tu as les lèvres bleues.'},
  caillou:{qui:'pim',nom:'Un cadeau pour Titouan',niv:24,faire:['parle','titouan'],xp:.35,piece:'x-boussole',offre:'Mon ami Titouan est mousse à Port-Brume. Tu lui donnes ce caillou qui brille ? C\'est très important.',fin:'Pim s\'en est souvenu ! Tiens, prends ma boussole. Moi, je sais toujours où je suis : au port.'},
  bois:{qui:'halvard',nom:'Du bois qui ne brûle pas',niv:26,faire:['donne','bois',8],xp:.5,piece:'t-blanche',offre:'La forge froide se nourrit de bois de cristal. Huit morceaux. Les Cerfs ne les donnent pas volontiers.',fin:'Écoute-le chanter. Voilà une capuche de chez nous, elle arrête le vent et presque les coups.'},
  charge:{qui:'eskil',nom:'Ceux qui chargent',niv:28,faire:['tue','cerf',14],xp:.55,offre:'Les Cerfs de givre descendent jusqu\'aux maisons. Quatorze, et ils remonteront.',fin:'Le silence, cette nuit. J\'avais oublié à quoi ça ressemble.'},
  braises:{qui:'maelle',nom:'Un feu qui tient',niv:35,faire:['donne','tison',10],xp:.5,don:6,offre:'Mon fourneau s\'éteint chaque nuit. On raconte que les tisons de la Lande dorment des années. Dix, et je cuisine jusqu\'au printemps.',fin:'Il ronronne, tu entends ? Le premier bol est pour toi. Le deuxième aussi.'},
  noms:{qui:'roland',nom:'Des noms sur le mur',niv:39,faire:['donne','plaque',10],xp:.55,piece:'s-creux',offre:'Mon frère est parti vers le nord avec sa compagnie. Rapporte-moi dix plaques. Même vides, je veux les accrocher.',fin:'Je reconnais les rivets. Prends ce bouclier, c\'était le sien. Il aurait aimé qu\'il serve encore.'},
  messages:{qui:'corbin',nom:'Lire l\'ennemi',niv:43,faire:['donne','plume',12],xp:.55,offre:'Une plume de Corvencre garde l\'encre de tout ce qu\'elle a porté. Douze plumes, et je lis le courrier du roi démon.',fin:'Il écrit mal. Et il a peur. Ça, je ne m\'y attendais pas.'},
  pages:{qui:'alienor',nom:'Ce qui reste à lire',niv:47,faire:['donne','page',12],xp:.6,apres:'nord',piece:'x-sceau',offre:'Chaque page effacée était un lieu, ou quelqu\'un. Rapporte-m\'en douze. Nous avons des scribes, nous aussi.',fin:'On lit encore un mot, ici. « Demain ». Garde mon sceau, il ouvre plus de portes qu\'une épée.'}};
const demandeFinie=id=>(P.demandes||{})[id]===-1,demandePrise=id=>(P.demandes||{})[id]>=0,butDemande=q=>q.faire[0]==='tue'||q.faire[0]==='donne'?q.faire[2]:1;
const faitDemande=id=>{const q=AIDES[id];return q.faire[0]==='donne'?Math.min(P.mats[q.faire[1]]||0,q.faire[2]):P.demandes[id]||0};
/* ce qu'une personne peut proposer, attendre, ou payer */
const offresDe=n=>Object.keys(AIDES).filter(id=>AIDES[id].qui===n&&!demandePrise(id)&&!demandeFinie(id)&&(!AIDES[id].apres||demandeFinie(AIDES[id].apres)));
const enCoursDe=n=>Object.keys(AIDES).filter(id=>demandePrise(id)&&(AIDES[id].faire[0]==='parle'?AIDES[id].faire[1]===n||AIDES[id].qui===n:AIDES[id].qui===n));
const payable=(id,n)=>{const q=AIDES[id];return demandePrise(id)&&(q.faire[0]==='parle'?q.faire[1]===n:q.qui===n&&faitDemande(id)>=butDemande(q))};
const signeDe=n=>P.essai?'':n==='voies'?(epreuveFinie()?'?':!P.epreuve&&etapes().length?'!':''):enCoursDe(n).some(id=>payable(id,n))?'?':offresDe(n).some(id=>P.lvl>=AIDES[id].niv-3)?'!':'';

/* ================= Les terres du roi démon : cartes et accès, sans affichage =================
   Au nord des Cimes : la Lande de cendre, puis la Marche noire, puis la salle du trône.
   garde : un passage reste fermé tant que son gardien n'est pas battu, ou sous un niveau donné. Noms provisoires, à changer ici. */
MONDE.cimes.passages.push({x:37,y:3,vers:'cendres',a:[24,42]});
MONDE.cendres={nom:'Lande de cendre',niv:'33 à 40',graine:6613,repos:[24,40],lacs:[[12,26,4],[35,30,5],[30,13,4],[9,9,3],[40,42,3]],maisons:[],clairieres:[[24,40,5],[21,25,6],[38,18,4],[12,16,5],[24,8,5],[9,37,4]],pierres:[],lave:1,terres:'cendres',
  mobs:[{type:'braisard',x0:6,y0:24,x1:42,y1:42,n:13},{type:'braisard',x0:28,y0:14,x1:44,y1:26,n:4},{type:'veilleur',x0:5,y0:5,x1:24,y1:22,n:8},{type:'veilleur',x0:24,y0:4,x1:42,y1:16,n:4}],
  passages:[{x:24,y:45,vers:'cimes',a:[37,6]},{x:24,y:3,vers:'noire',a:[24,42]}],
  theme:{sol:[.035,.2,.27],chemin:[.075,.24,.5],brins:['#2a1a14','#7a5a48','#c09a78'],haut:.26,voile:[1.5,.85,.7],pins:0,feuille:[.05,.05,.1,.15],vif:[.05,.05],eau:[.04,.8,.12],large:[.62,.13,.012],vive:1,feuilles:'#b0a59c'}};
MONDE.noire={nom:'Marche noire',niv:'41 à 48',graine:3308,repos:[24,40],lacs:[[10,31,4],[38,27,4],[14,12,4],[36,9,3]],maisons:[],clairieres:[[24,40,5],[24,28,6],[11,21,5],[38,17,5],[24,10,7],[39,38,4],[10,40,4]],pierres:[],terres:'noire',
  mobs:[{type:'corbeau',x0:5,y0:22,x1:43,y1:42,n:13},{type:'corbeau',x0:30,y0:10,x1:44,y1:24,n:4},{type:'scribe',x0:5,y0:6,x1:22,y1:24,n:7},{type:'scribe',x0:18,y0:7,x1:42,y1:19,n:6}],
  passages:[{x:24,y:45,vers:'cendres',a:[24,6]},{x:24,y:3,vers:'arene',a:[24,38],garde:{niv:45}}],
  theme:{sol:[.72,.24,.25],chemin:[.7,.14,.48],brins:['#1a1428','#4e4070','#9484bc'],haut:.42,voile:[1.35,.85,1.15],pins:0,feuille:[.7,.1,.1,.12],vif:[.95,.95],eau:[.72,.5,.06],large:[.09,.05,.17],feuilles:'#d8d0e4'}};
/* la salle du trône : une allée bordée de piliers, l'estrade au fond */
const ARENE={x0:14,x1:34,y0:22,y1:42};
MONDE.arene={nom:'Le trône d\'encre',niv:'50',graine:50,repos:[24,38],lacs:[],maisons:[],mobs:[{type:'ozmar',x0:24,y0:25,x1:24,y1:26,n:1}],passages:[{x:24,y:41,vers:'noire',a:[24,6]}],terres:'arene',salle:1,
  theme:{sol:[.66,.09,.2],chemin:[.97,.45,.26],brins:['#0a0c16','#1a2038','#2a3458'],haut:.4,voile:[1.3,.5,.7],pins:0,feuille:[.6,.1,.2,.2],vif:[.1,.1],eau:[.65,.5,.05]},
  plan(){for(let i=0;i<W*H;i++){hash[i]=((i*37)%101)/300;const x=i%W,y=(i/W)|0;map[i]=T.FLOOR;if(x<ARENE.x0||x>ARENE.x1||y<ARENE.y0||y>ARENE.y1)MURS.add(i);else if((x===ARENE.x0||x===ARENE.x1)&&(y-ARENE.y0)%4===2)MURS.add(i)}}};
/* la lave ne se traverse pas */
const fermerLave=()=>{for(let i=0;i<W*H;i++)if(map[i]===T.WATER)MURS.add(i)};
/* pourquoi ce passage est fermé ; rien s'il est ouvert */
function passageFerme(p){const g=p.garde;if(!g||P.essai)return '';
  if(g.boss&&!(P.ange&&P.ange.vaincus||[]).includes(g.boss))return 'Bats : '+MOBS[g.boss].name;
  return g.niv&&P.lvl<g.niv?'Niveau '+g.niv+' demandé':''}

/* ================= Les profondeurs : quatre cartes de chasse, du niveau 50 au niveau 99 =================
   Une sous chaque ville, la dernière au bord de la Marche noire. Aucune n'est fermée : seuls leurs monstres arrêtent.
   Données seulement, sans affichage : le serveur s'en sert aussi. Noms et textes provisoires, à changer ici. */
Object.assign(MOBS,{
  nacrier:{name:'Nacrier',el:'eau',race:'bete',gab:'moyen',niv:52,fam:'quadru',col:'#9ac8c8',ecl:['#dfe8e4','#7aa8b0','#c89aa8'],hp:970,atk:117,def:26,xp:1000,spd:.75,aggr:false,top:1.7,loot:[['fer',.18],['nacre',.55],['potion',.35],['c_nacrier',.02]],zen:[95,170]},
  voilune:{name:'Voilune',el:'vent',race:'esprit',gab:'moyen',niv:58,fam:'vol',col:'#a8c0f0',ecl:['#dce8ff','#8aa4dc','#b8f0e8'],hp:1120,atk:130,def:14,xp:1180,spd:.55,aggr:true,top:2.4,loot:[['ecaille',.18],['voile',.55],['potion',.35],['c_voilune',.02]],zen:[105,190]},
  scarambre:{name:'Scarambre',el:'terre',race:'bete',gab:'moyen',niv:64,fam:'quadru',col:'#d89a48',ecl:['#d89a48','#5a3c20','#f0cc88'],hp:1410,atk:144,def:31,xp:1400,spd:.5,aggr:true,top:1.5,loot:[['fer',.2],['resine',.55],['potion',.35],['c_scarambre',.02]],zen:[120,210]},
  gisant:{name:'Gisant doré',el:'mort',race:'esprit',gab:'grand',niv:71,fam:'bipede',col:'#d8c08a',ecl:['#d8c08a','#6a5a44','#8ad0b0'],hp:1760,atk:162,def:22,xp:1650,spd:.62,aggr:true,top:2.4,loot:[['fer',.16],['ecaille',.18],['masque',.55],['potion',.4],['c_gisant',.02]],zen:[140,240]},
  lynx:{name:'Lynx d\'écho',el:'eau',race:'bete',gab:'moyen',niv:77,fam:'quadru',col:'#b8d0e8',ecl:['#e4f0fa','#8aa8c8','#b8d0e8'],hp:2010,atk:177,def:20,xp:1880,spd:.34,aggr:true,top:1.8,loot:[['ecaille',.2],['griffe',.55],['potion',.4],['c_lynx',.02]],zen:[155,265]},
  harfang:{name:'Harfang de verre',el:'spectre',race:'esprit',gab:'grand',niv:84,fam:'vol',col:'#c8dcec',ecl:['#f0f8ff','#98b8d4','#d8e4f0'],hp:2340,atk:197,def:19,xp:2130,spd:.42,aggr:true,top:2.5,loot:[['ecaille',.22],['verre',.55],['potion',.4],['c_harfang',.02]],zen:[170,290]},
  rature:{name:'Rature',el:'ombre',race:'esprit',gab:'moyen',niv:90,fam:'quadru',col:'#7a7288',ecl:['#2a2634','#5a5268','#b84a48'],hp:2660,atk:214,def:22,xp:2380,spd:.4,aggr:true,top:1.7,loot:[['fer',.22],['encre',.55],['potion',.45],['c_rature',.02]],zen:[190,320]},
  vergeure:{name:'Garde-page',el:'sacre',race:'mineral',gab:'grand',niv:96,fam:'bipede',col:'#e0d8c4',ecl:['#efe8d8','#b0a488','#b84a48'],hp:3200,atk:233,def:34,xp:2700,spd:.6,aggr:true,top:2.6,loot:[['fer',.22],['ecaille',.22],['velin',.55],['potion',.45],['c_vergeure',.02]],zen:[210,350]}
});
for(const k of ['nacrier','voilune','scarambre','gisant','lynx','harfang','rature','vergeure'])reglerMob(MOBS[k]);
{const o=(name,col,val)=>({name,ch:'%',col,val}),c=(name,empl,fx,x)=>Object.assign({name:'Carte '+name,ch:'▪',col:'#ffe08a',card:true,empl,fx},x);
Object.assign(ITEMS,{
  nacre:o('Éclat de nacre','#c8dcd8',134),voile:o('Voile de lune','#b8ccf4',150),resine:o('Larme d\'ambre','#e0a050',168),masque:o('Masque funéraire','#d8c08a',188),
  griffe:o('Griffe d\'écho','#b8d0e8',206),verre:o('Plume de verre','#dcecf8',226),encre:o('Encre vive','#7a7288',246),velin:o('Vélin intact','#efe8d8',270),
  c_nacrier:c('Nacrier','armure','+400 PV, +3 VIT',{b:{hp:400,VIT:3}}),
  c_voilune:c('Voilune','tete','+5 INT, +60 PM',{b:{INT:5,sp:60}}),
  c_scarambre:c('Scarambre','bouclier','-25 % de dégâts reçus des bêtes',{res:{bete:25}}),
  c_gisant:c('Gisant doré','cape','-30 % de dégâts reçus des morts',{res:{mort:30}}),
  c_lynx:c('Lynx d\'écho','pieds','+6 AGI, +5 de critique',{b:{AGI:6,crit:5}}),
  c_harfang:c('Harfang de verre','acc','+5 DEX, +5 CHA',{b:{DEX:5,CHA:5}}),
  c_rature:c('Rature','arme','+25 % contre les ombres',{contre:{ombre:25}}),
  c_vergeure:c('Garde-page','acc','+5 FOR, +5 INT',{b:{FOR:5,INT:5}})
})}
MONDE.port.passages.push({x:9,y:28,vers:'noyees',a:[24,42]});
MONDE.noyees={nom:'Grottes noyées',niv:'50 à 61',graine:5050,repos:[24,39],lacs:[[11,28,5],[36,31,5],[25,18,4],[10,11,4],[39,12,4],[40,41,3]],maisons:[],clairieres:[[24,39,5],[23,28,6],[13,19,5],[36,20,5],[24,9,6],[9,39,4]],pierres:[],terres:'noyees',
  mobs:[{type:'nacrier',x0:6,y0:22,x1:42,y1:42,n:13},{type:'nacrier',x0:28,y0:14,x1:44,y1:26,n:3},{type:'voilune',x0:5,y0:5,x1:24,y1:22,n:8},{type:'voilune',x0:24,y0:4,x1:42,y1:17,n:5}],
  passages:[{x:24,y:45,vers:'port',a:[13,29]}],
  theme:{sol:[.54,.2,.26],chemin:[.55,.14,.44],brins:['#122a30','#3a6a70','#7aa8a4'],haut:.3,voile:[.75,1.1,1.2],pins:0,feuille:[.5,.1,.1,.14],vif:[.5,.5],eau:[.5,.5,.16],large:[.07,.26,.3],feuilles:'#a8d0cc'}};
MONDE.ambre.passages.push({x:24,y:37,vers:'ambrees',a:[24,42]});
MONDE.ambrees={nom:'Catacombes d\'ambre',niv:'62 à 74',graine:6262,repos:[24,39],lacs:[[12,30,3],[37,25,3],[14,12,3]],maisons:[],clairieres:[[24,39,5],[24,29,5],[11,22,5],[37,17,5],[24,10,7],[38,37,5],[10,39,4]],pierres:[],terres:'ambrees',
  mobs:[{type:'scarambre',x0:5,y0:22,x1:43,y1:42,n:14},{type:'scarambre',x0:30,y0:12,x1:44,y1:24,n:3},{type:'gisant',x0:5,y0:5,x1:22,y1:23,n:7},{type:'gisant',x0:20,y0:5,x1:42,y1:18,n:6}],
  passages:[{x:24,y:45,vers:'ambre',a:[24,32]}],
  theme:{sol:[.08,.26,.26],chemin:[.095,.26,.46],brins:['#2a1e10','#7a5c34','#b89864'],haut:.2,voile:[1.25,.98,.7],pins:0,feuille:[.09,.1,.1,.14],vif:[.1,.1],eau:[.09,.6,.12],large:[.36,.2,.05]}};
MONDE.neige.passages.push({x:38,y:27,vers:'glacier',a:[24,42]});
MONDE.glacier={nom:'Glacier des échos',niv:'75 à 87',graine:7577,repos:[24,39],lacs:[[13,31,4],[36,28,4],[12,12,4],[37,10,3]],maisons:[],clairieres:[[24,39,5],[24,26,6],[10,21,5],[38,18,5],[24,10,6],[39,38,5],[9,40,4]],pierres:[],terres:'glacier',
  mobs:[{type:'lynx',x0:5,y0:22,x1:43,y1:42,n:14},{type:'lynx',x0:30,y0:12,x1:44,y1:25,n:3},{type:'harfang',x0:5,y0:5,x1:22,y1:23,n:7},{type:'harfang',x0:20,y0:5,x1:42,y1:18,n:6}],
  passages:[{x:24,y:45,vers:'neige',a:[34,27]}],
  theme:{sol:[.57,.2,.56],chemin:[.58,.14,.68],brins:['#4a6078','#9ab4c8','#e4eef6'],haut:.24,voile:[.95,1.1,1.4],pins:0,feuille:[.56,.1,.4,.2],vif:[.56,.56],eau:[.56,.4,.3],large:[.16,.3,.4],feuilles:'#ffffff'}};
MONDE.noire.passages.push({x:3,y:26,vers:'envers',a:[24,42]});
MONDE.envers={nom:'L\'Envers',niv:'88 à 99',graine:9909,repos:[24,39],lacs:[[11,29,4],[37,30,4],[13,11,3],[36,11,4]],maisons:[],clairieres:[[24,39,5],[24,27,6],[10,20,5],[38,21,5],[24,10,7],[40,39,4],[9,39,5]],pierres:[],terres:'envers',
  mobs:[{type:'rature',x0:5,y0:22,x1:43,y1:42,n:14},{type:'rature',x0:30,y0:12,x1:44,y1:25,n:3},{type:'vergeure',x0:5,y0:5,x1:22,y1:23,n:7},{type:'vergeure',x0:20,y0:5,x1:42,y1:18,n:6}],
  passages:[{x:24,y:45,vers:'noire',a:[6,26]}],
  theme:{sol:[.105,.3,.5],chemin:[.11,.3,.64],brins:['#4a4450','#8a8078','#d8ccb4'],haut:.2,voile:[1.3,1.12,.85],pins:0,feuille:[.1,.05,.5,.2],vif:[.1,.1],eau:[.7,.2,.05],large:[.06,.05,.09],feuilles:'#efe8d8'}};

/* le point de retour : une ville. La mort y ramène, comme son cristal quand on le touche. */
const PORTS_RETOUR=['clairval',...VILLES];
/* sur place dans une partie d'essai, à plusieurs, et devant le roi démon */
const retourVille=()=>!P.essai&&!distant&&!MONDE[ZONE].salle;
const retour=()=>PORTS_RETOUR.includes(P.retour)?P.retour:'clairval';

/* ================= Les quatre grands gardiens, un au fond de chaque carte de 50 à 99 =================
   suite : leurs grands coups, une liste par colère (voir COUPS dans 07a-vie-monstres.js). aide : qui ils appellent.
   Données seulement : le serveur s'en sert aussi. Noms et textes provisoires. */
Object.assign(MOBS,{
  murenor:{name:'Murénor',el:'eau',race:'bete',gab:'grand',niv:62,fam:'quadru',taille:1.5,col:'#6ac8c0',ecl:['#2c5a68','#6ac8c0','#e8c8d0'],hp:7800,atk:136,def:24,xp:8000,spd:.5,aggr:true,boss:true,aide:'voilune',suite:[['maree','lame','pluie'],['couronne','maree','pluie','lame']],
    top:4.3,loot:[['fer',1],['ecaille',1],['nacre',1],['voile',1],['potion',1],['potion',1],['c_murenor',.25]],zen:[1400,2200]},
  serambre:{name:'Sérambre',el:'terre',race:'bete',gab:'grand',niv:75,fam:'quadru',taille:1.55,col:'#e8a040',ecl:['#e8a040','#5a3c20','#ffe0a0'],hp:11500,atk:172,def:32,xp:11000,spd:.48,aggr:true,boss:true,aide:'scarambre',suite:[['dard','pluie','dard'],['dard','couronne','pluie','croix']],
    top:4.2,loot:[['fer',1],['ecaille',1],['resine',1],['masque',1],['potion',1],['potion',1],['c_serambre',.25]],zen:[1800,2800]},
  tonnegivre:{name:'Tonnegivre',el:'eau',race:'bete',gab:'grand',niv:88,fam:'quadru',taille:1.5,col:'#a8d0ec',ecl:['#dceaf6','#8aa8c8','#6a5a58'],hp:16500,atk:206,def:34,xp:14500,spd:.55,aggr:true,boss:true,aide:'lynx',suite:[['eclats','dard','lame'],['eclats','maree','croix','eclats']],
    top:4.6,loot:[['fer',1],['fer',1],['ecaille',1],['griffe',1],['verre',1],['potion',1],['potion',1],['c_tonnegivre',.25]],zen:[2200,3400]},
  relieur:{name:'Le Relieur',el:'ombre',race:'esprit',gab:'grand',niv:99,fam:'bipede',taille:1.45,col:'#d8503c',ecl:['#efe8d8','#2a2634','#c8483c'],hp:22500,atk:240,def:32,xp:19000,spd:.5,aggr:true,boss:true,aide:'rature',suite:[['pages','croix','lame'],['pages','eclats','pluie','dard'],['pages','couronne','croix','pages','maree']],
    top:4.7,loot:[['fer',1],['fer',1],['ecaille',1],['ecaille',1],['encre',1],['velin',1],['potion',1],['potion',1],['c_relieur',.25]],zen:[3000,4600]}
});
for(const k of ['murenor','serambre','tonnegivre','relieur'])reglerMob(MOBS[k]);
MOBS.ozmar.suite=[['lame','croix','lame','pluie'],['croix','couronne','lame','pluie'],['pluie','croix','couronne','lame','croix','pluie']];
{const c=(name,empl,fx,x)=>Object.assign({name:'Carte '+name,ch:'▪',col:'#ffe08a',card:true,empl,fx},x);
Object.assign(ITEMS,{
  c_murenor:c('Murénor','armure','+900 PV, +8 VIT',{b:{hp:900,VIT:8}}),
  c_serambre:c('Sérambre','arme','+12 de critique, +6 DEX',{b:{crit:12,DEX:6}}),
  c_tonnegivre:c('Tonnegivre','bouclier','+15 de défense, +600 PV',{b:{def:15,hp:600}}),
  c_relieur:c('Le Relieur','tete','+8 FOR, +8 INT, +8 AGI',{b:{FOR:8,INT:8,AGI:8}})
})}
/* au fond de la carte, dans la clairière du nord */
for(const [z,k] of [['noyees','murenor'],['ambrees','serambre'],['glacier','tonnegivre'],['envers','relieur']])MONDE[z].mobs.push({type:k,x0:22,y0:8,x1:26,y1:11,n:1});

/* ================= Les plaines de Clairval : huit cartes autour du village =================
   Première région du grand monde (plan complet : /mnt/project-files/monde/monde.md). Les cartes se touchent par leurs bords : voir RELIE.
   Données seulement, sans affichage : le serveur s'en sert aussi. Noms et textes provisoires, à changer ici.
   poses : objets du décor [genre, x, y], leur emprise est fermée ; apres : retouche du plan avant les sentiers. */
Object.assign(MOBS,{
  aigrelin:{name:'Aigrelin',el:'vent',race:'plante',gab:'petit',niv:5,fam:'vol',col:'#e8ecd0',ecl:['#f6f4e4','#c8d8a0','#ffe9a0'],hp:54,atk:10,def:2,xp:26,spd:.65,aggr:false,top:1.9,loot:[['aigrette',.6],['potion',.15],['c_aigrelin',.02]],zen:[4,11]},
  sanglepi:{name:'Sanglépi',el:'terre',race:'bete',gab:'moyen',niv:10,fam:'quadru',col:'#d8a850',ecl:['#e8c878','#8a5c34','#f4e0a0'],hp:108,atk:19,def:4,xp:66,spd:.42,aggr:true,top:1.45,loot:[['fer',.08],['epi',.55],['potion',.2],['c_sanglepi',.02]],zen:[9,20]},
  epouvantin:{name:'Épouvantin',el:'ombre',race:'plante',gab:'grand',niv:12,fam:'bipede',col:'#c8a878',ecl:['#e0c078','#6a4a5a','#ff9a4a'],hp:122,atk:22,def:4,xp:84,spd:.6,aggr:true,top:2.3,loot:[['ecaille',.08],['chiffon',.55],['potion',.2],['c_epouvantin',.02]],zen:[11,23]}
});
for(const k of ['aigrelin','sanglepi','epouvantin'])reglerMob(MOBS[k]);
{const o=(name,col,val)=>({name,ch:'%',col,val}),c=(name,empl,fx,x)=>Object.assign({name:'Carte '+name,ch:'▪',col:'#ffe08a',card:true,empl,fx},x);
Object.assign(ITEMS,{
  aigrette:o('Duvet d\'aigrette','#eef0d8',9),epi:o('Épi doré','#e8c060',17),chiffon:o('Chiffon rapiécé','#b88a78',22),
  c_aigrelin:c('Aigrelin','cape','+8 d\'esquive',{b:{esq:8}}),
  c_sanglepi:c('Sanglépi','arme','+15 % contre les moyens',{contre:{moyen:15}}),
  c_epouvantin:c('Épouvantin','tete','+3 VIT, +3 de défense',{b:{VIT:3,def:3}})
})}
/* emprise au sol des objets : largeur, profondeur ; rien : on passe au travers */
const EMPRISES={moulin:[3,3],meule:[2,2],menhir:[1,1],charrette:[3,2],puits:[1,1],colonne:[1,1]};
function fermerPoses(z){for(const [g,x,y] of z.poses||[]){const e=EMPRISES[g];if(e)for(let j=0;j<e[1];j++)for(let i=0;i<e[0];i++)map[x+i+(y+j)*W]=T.HOUSE}}
/* outils de plan : un champ d'herbes hautes, un verger en rangs, un pont sur l'eau */
const champ=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=x+y*W;if(map[k]===T.GRASS||map[k]===T.TREE||map[k]===T.FLOWER)map[k]=T.TALL}};
const verger=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=x+y*W;if(map[k]===T.PATH||map[k]===T.WATER)continue;map[k]=(x-x0)%3===0&&(y-y0)%3===0?T.TREE:T.GRASS}};
const riviere=(x0,x1,f,r)=>{const L=[];for(let x=x0;x<=x1;x+=2)L.push([x,Math.round(f(x)),r]);return L};
{const vert=(o)=>Object.assign({sol:[.3,.46,.18],chemin:[.105,.32,.36],brins:['#1c3414','#5c9a3c','#a4c464'],haut:.9,voile:[1.05,1,.92],pins:.08,feuille:[.27,.1,.48,.33],vif:[.12,.09],eau:[.57,.4,.08]},o);
Object.assign(MONDE,{
  pl_o:{nom:'Prés aux aigrettes',niv:'3 à 8',graine:3107,repos:[24,24],lacs:[[36,37,4],[11,10,3]],maisons:[],clairieres:[[24,24,6],[12,34,5],[35,12,5],[13,18,4]],dense:.45,fleurs:{c:['#fbfbf0','#ffe48a'],s:2.3,seuil:.5},
    mobs:[{type:'moussu',x0:26,y0:5,x1:43,y1:22,n:8},{type:'aigrelin',x0:4,y0:14,x1:24,y1:42,n:8},{type:'aigrelin',x0:26,y0:26,x1:43,y1:43,n:4}],
    poses:[['charrette',29,20],['meule',14,31],['puits',20,20],['barriere',27,28,34,28],['barriere',8,38,15,38]],
    theme:vert({brins:['#24401c','#6aa84a','#c8dc8c'],haut:1})},
  pl_e:{nom:'Champs dorés',niv:'4 à 8',graine:5211,repos:[24,24],lacs:[[38,8,3]],maisons:[],clairieres:[[24,24,6],[36,34,6],[12,12,5],[11,36,4]],dense:.28,fleurs:{c:['#d83a28','#ffe0a0'],s:6.4,seuil:.95},
    mobs:[{type:'aigrelin',x0:5,y0:5,x1:22,y1:22,n:7},{type:'glandin',x0:27,y0:26,x1:43,y1:43,n:7},{type:'moussu',x0:5,y0:28,x1:21,y1:43,n:5}],
    poses:[['meule',34,31],['meule',38,35],['meule',10,10],['meule',14,14],['meule',30,17],['meule',9,34],['charrette',18,28],['epouvantail',36,20],['epouvantail',14,20],['barriere',28,28,34,28],['barriere',6,24,6,33],['barriere',38,13,44,13]],
    apres(){champ(27,5,43,21);champ(5,5,21,21);champ(28,29,43,43);champ(5,30,20,43)},
    theme:vert({sol:[.125,.42,.24],brins:['#5a3e12','#c0923a','#ecd088'],haut:1.5,feuille:[.2,.08,.5,.34],voile:[1.2,1,.8]})},
  pl_s:{nom:'Rives du Serpentin',niv:'5 à 9',graine:8123,repos:[24,20],lacs:riviere(1,47,x=>32+Math.sin(x*.24+.6)*4,3),maisons:[],clairieres:[[24,20,6],[12,14,5],[37,14,5],[24,40,5],[38,42,4],[10,42,4]],dense:.7,fleurs:{c:['#6a9cff','#f0f4ff'],s:3.4,seuil:.8},
    mobs:[{type:'aigrelin',x0:5,y0:6,x1:22,y1:24,n:8},{type:'glandin',x0:26,y0:6,x1:43,y1:24,n:7},{type:'glandin',x0:5,y0:38,x1:43,y1:44,n:5}],
    poses:[['pont',23,24,38],['barque',33,33],['barque',9,33],['barriere',28,17,34,17],['charrette',16,12]],
    apres(){for(let y=24;y<=38;y++)for(let x=23;x<=25;x++)if(map[x+y*W]===T.WATER||x===24)map[x+y*W]=T.PATH},
    theme:vert({brins:['#12301c','#3c9050','#8cc478'],haut:1.15,voile:[.95,1.05,1.05],eau:[.56,.45,.1]})},
  pl_so:{nom:'Vergers perdus',niv:'7 à 11',graine:6451,repos:[24,24],lacs:[[39,10,4],[8,42,3]],maisons:[],clairieres:[[24,24,5],[12,12,4],[36,36,5],[34,20,4],[12,34,4]],dense:.3,fleurs:{c:['#f4a8c4','#fff0f4'],s:7.7,seuil:.75},
    mobs:[{type:'glandin',x0:5,y0:5,x1:22,y1:22,n:8},{type:'sanglepi',x0:26,y0:26,x1:43,y1:43,n:7},{type:'sanglepi',x0:5,y0:28,x1:20,y1:43,n:4}],
    poses:[['charrette',29,29],['caisses',21,20],['caisses',33,33],['puits',28,20],['barriere',6,24,18,24],['barriere',30,24,42,24]],
    apres(){verger(6,6,20,21);verger(28,27,42,42);verger(6,29,18,40)},
    theme:vert({feuille:[.93,.05,.5,.62],vif:[.98,.92],brins:['#20381c','#5a9448','#b4cc80'],feuilles:'#ffc4d8',voile:[1.12,.98,1.02]})},
  pl_se:{nom:'Moulins d\'Avelle',niv:'8 à 12',graine:9277,repos:[24,24],lacs:[[10,11,3]],maisons:[],clairieres:[[24,24,6],[13,34,6],[35,12,6],[36,36,6]],dense:.3,fleurs:{c:['#ffd23c','#fff4c8'],s:9.1,seuil:.85},
    mobs:[{type:'sanglepi',x0:26,y0:5,x1:43,y1:22,n:7},{type:'sanglepi',x0:26,y0:27,x1:43,y1:43,n:5},{type:'glandin',x0:5,y0:16,x1:21,y1:43,n:7}],
    poses:[['moulin',12,30],['moulin',34,8],['moulin',35,32],['meule',17,35],['meule',39,14],['meule',31,38],['charrette',29,20],['barriere',8,38,18,38],['barriere',31,17,40,17],['epouvantail',40,38]],
    apres(){champ(27,5,43,19);champ(6,18,20,43);champ(28,28,43,43)},
    theme:vert({sol:[.17,.42,.22],brins:['#4a4014','#a8a040','#e4dc8c'],haut:1.25,voile:[1.12,1.02,.86]})},
  pl_n:{nom:'Vieille chaussée',niv:'9 à 13',graine:4483,repos:[24,30],lacs:[[10,36,4],[38,12,3]],maisons:[],clairieres:[[24,30,5],[24,16,5],[11,14,5],[37,33,5]],dense:.8,fleurs:{c:['#b48cff','#f0e8ff'],s:1.7,seuil:.9},
    pierres:[[18,14],[30,14],[18,20],[31,19],[9,12],[13,12],[9,16],[36,31]],
    mobs:[{type:'sanglepi',x0:5,y0:22,x1:21,y1:43,n:6},{type:'epouvantin',x0:27,y0:18,x1:43,y1:43,n:7},{type:'feuillard',x0:5,y0:5,x1:21,y1:20,n:6}],
    poses:[['colonne',21,8],['colonne',27,8],['colonne',21,14],['colonne',27,14],['colonne',21,20],['colonne',27,20],['colonne',21,34],['colonne',27,34],['colonne',21,40],['colonne',27,40],['fut',30,25],['fut',16,32]],
    apres(){for(let y=2;y<=45;y++)for(let x=23;x<=25;x++)map[x+y*W]=(x*31+y*17)%11<2?T.GRASS:T.FLOOR},
    theme:vert({sol:[.27,.3,.19],dalle:[.1,.1,.38],brins:['#22301c','#5e7c4c','#a0b080'],haut:.8,voile:[1,1.02,1.05],feuille:[.24,.08,.36,.3]})},
  pl_no:{nom:'Bois clair',niv:'10 à 14',graine:7013,repos:[24,24],lacs:[[36,12,4],[9,30,3]],cascades:[[35,7,3]],maisons:[],clairieres:[[24,24,5],[12,12,5],[36,34,5],[13,38,4]],dense:1.7,fleurs:{c:['#e8f0ff','#b8d4ff'],s:4.8,seuil:.85},
    mobs:[{type:'feuillard',x0:5,y0:5,x1:22,y1:22,n:7},{type:'feuillard',x0:26,y0:26,x1:43,y1:43,n:6},{type:'lanternin',x0:5,y0:28,x1:21,y1:43,n:6}],
    poses:[['buches',20,20],['buches',32,31],['charrette',27,20]],
    theme:vert({sol:[.24,.36,.19],bouleaux:1,feuille:[.19,.07,.5,.46],vif:[.14,.16],brins:['#26381c','#6e9850','#b8cc88'],feuilles:'#f0dc84',haut:.8,voile:[1.02,1.06,.98]})},
  pl_ne:{nom:'Colline aux menhirs',niv:'10 à 14',graine:2659,repos:[24,31],lacs:[[10,38,4]],maisons:[],clairieres:[[24,15,8],[24,31,5],[11,24,4],[38,33,5],[39,12,4]],dense:.45,fleurs:{c:['#a878e0','#e4d0ff'],s:5.9,seuil:.6},
    mobs:[{type:'epouvantin',x0:5,y0:5,x1:43,y1:20,n:9},{type:'sanglepi',x0:27,y0:25,x1:43,y1:43,n:6},{type:'epouvantin',x0:5,y0:26,x1:20,y1:43,n:4}],
    poses:[...Array.from({length:10},(_,i)=>['menhir',Math.round(24+Math.cos(i*.628+.31)*6),Math.round(15+Math.sin(i*.628+.31)*6)]),['autel',24,15],['menhir',12,22],['menhir',39,31],['menhir',36,36],['menhir',9,12]],
    theme:vert({sol:[.33,.28,.19],brins:['#1e3024','#56805c','#a49cc0'],haut:.75,voile:[1,.98,1.14],feuille:[.36,.08,.3,.28],pins:.4})}
})}
/* les bords qui se touchent : [ouest, est] puis [nord, sud]. Une entrée peut fixer ses cases quand une carte d'avant a déjà ses portes. */
const RELIE={
  ouestEst:[['pl_no','pl_n'],['pl_n','pl_ne'],['pl_o','clairval'],['clairval','pl_e'],['pl_so','pl_s'],['pl_s','pl_se'],['marais','pl_o'],['pl_e','rousse']],
  nordSud:[['pl_no','pl_o'],['pl_n','clairval'],['pl_ne','pl_e'],['pl_o','pl_so'],['clairval','pl_s'],['pl_e','pl_se'],['cimes','pl_n']]};
const PORTES={marais:{e:[45,20],ae:[43,20]},rousse:{o:[2,24],ao:[4,24]},clairval:{n:[24,4],an:[24,12]}};
{const porte=(id,c)=>(PORTES[id]||{})[c]||{e:[45,24],o:[2,24],n:[24,3],s:[24,45],ae:[43,24],ao:[4,24],an:[24,5],as:[24,43]}[c],
  oter=(a,b)=>{MONDE[a].passages=(MONDE[a].passages||[]).filter(p=>p.vers!==b)},
  relier=(a,b,ca,cb)=>{oter(a,b);oter(b,a);const [x,y]=porte(a,ca),[u,v]=porte(b,cb);MONDE[a].passages.push({x,y,vers:b,a:porte(b,'a'+cb).slice()});MONDE[b].passages.push({x:u,y:v,vers:a,a:porte(a,'a'+ca).slice()})};
  /* les anciens raccourcis : ces cartes ne se touchent plus */
  for(const [a,b] of [['clairval','rousse'],['clairval','marais'],['clairval','cimes'],['rousse','marais']]){oter(a,b);oter(b,a)}
  for(const [a,b] of RELIE.ouestEst)relier(a,b,'e','o');for(const [a,b] of RELIE.nordSud)relier(a,b,'s','n')}
/* place de chaque carte sur la carte du monde : colonne, ligne. Les trous seront remplis par les prochaines régions. */
const PLACES_MONDE={arene:[8,0],envers:[7,1],noire:[8,1],cendres:[8,2],cimes:[8,3],neige:[9,3],glacier:[10,3],pl_no:[7,5],pl_n:[8,5],pl_ne:[9,5],noyees:[4,6],port:[5,6],marais:[6,6],pl_o:[7,6],clairval:[8,6],pl_e:[9,6],rousse:[10,6],ambre:[11,6],pl_so:[7,7],pl_s:[8,7],pl_se:[9,7],ambrees:[11,7]};
const DONJONS=['noyees','ambrees','glacier','envers'];

/* ================= État du jeu ================= */
let P={x:SPAWN[0],y:SPAWN[1],rx:SPAWN[0],ry:SPAWN[1],lvl:1,xp:0,pts:48,job:'Novice',haut:false,voie:null,epreuve:null,
  st:{FOR:1,AGI:1,VIT:1,INT:1,DEX:1,CHA:1},jl:1,jx:0,acquis:0,objets:{},inc:null,hp:1,sp:1,pot:3,zen:0,mats:{},cards:[],eq:{},inv:[],comp:{},barre:[null,null,null,null],cds:{},effets:{},
  vx:0,vz:0,libre:false,tenu:false,roule:0,rouleA:0,lx:-1,ly:-1,
  path:null,target:null,pend:false,moveT:0,atkT:0,repT:0,hurtT:9,dead:0,flash:0,face:0,swing:0,swingD:.3,swingBig:false,walk:0,mv:0,cheer:0,hurtA:0,ripT:0};
const mobs=[],drops=[],floats=[],parts=[],logs=[],ripples=[];
let ward=false,marker=null,shake=0,paused=false,dirtyHud=true,joy=null,AC=null,mute=false,dprCap=3,dayK=.6;
const perf={on:false,n:0,sum:0,max:0,fps:0,worst:0};             // mesure de fluidité, sur une seconde
function fx(x,y,col,maxR,life){vague(x+.5,y+.5,maxR,col,(life||.5)*1.7);light(x,y,col,maxR*1.6+1.4,1.3,(life||.5)*1.4)}
function sfx(f,d,type,vol,to){if(mute||!AC)return;try{son.ton(f,d,type,vol,to)}catch(e){}}   // voir 10b-son.js
function buzz(ms){if(fantome)return;try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}
/* zoom : distance de la caméra, continue. v = valeur du moment, cible = valeur voulue ; de près, les lettres grandissent aussi (voir grille) */
const ZOOMS=[['Proche',6.5],['Normal',11],['Éloigné',21]];
const zoom={v:11,cible:11,MIN:4.4,MAX:21,
  vers(z){this.cible=clamp(z,this.MIN,this.MAX);clearTimeout(this.tard);this.tard=setTimeout(()=>{try{localStorage.setItem('glyphe-zoom',this.cible.toFixed(2))}catch(e){}},500)},
  lire(){let z=11;try{z=+localStorage.getItem('glyphe-zoom')||11}catch(e){}this.v=this.cible=clamp(z,this.MIN,this.MAX)},
  rang(){let b=0;ZOOMS.forEach((z,i)=>{if(Math.abs(Math.log(this.cible/z[1]))<Math.abs(Math.log(this.cible/ZOOMS[b][1])))b=i});return b},
  maj(dt){if(this.v===this.cible)return;this.v+=(this.cible-this.v)*Math.min(1,dt*14);if(Math.abs(this.v-this.cible)<.01)this.v=this.cible;grille()}};

const stat=k=>P.st[k]+bonus(k)+(k==='AGI'?effet('aile'):k==='FOR'||k==='INT'||k==='DEX'?effet('beni'):0)+bon(k)+(k==='AGI'?nc('vent'):k==='DEX'?nc('oeil'):0);
const maxHp=()=>{const l=P.lvl;return Math.round((35+l*5+JOBS[P.job].pv*l*(l+1)/2)*(1+stat('VIT')/100)*(1+nc('endurance')*.04+nc('foi')*.03+nc('refrain')*.03+nc('portefaix')*.03+bon('pv'))*(P.haut?1+PARCOURS.vie:1)+stat('VIT')*2+bonus('hp'))};
const maxSp=()=>Math.round((12+P.lvl*JOBS[P.job].pm)*(1+stat('INT')/100)*(1+nc('esprit')*.04+nc('priere')*.05)*(P.haut?1+PARCOURS.vie:1)+bonus('sp'));
const defense=()=>bonus('def')+nc('cuir'),critique=()=>(1+stat('CHA')*.3+bonus('crit')+effet('crit')+nc('flot')+bon('crit'))/100,forceCrit=()=>1.4+nc('cible')*.12,portee=()=>JOBS[P.job].range+(metier()==='Archer'?Math.floor(nc('oeil')/4):Math.floor(nc('canonlong')/5));
const need=l=>Math.round(18*Math.pow(l,1.7)*palier(DUR.xp,l,12)*(P.haut?PARCOURS.xp:1));
const atkDelay=()=>Math.max(.22,DUR.horde.cadence*DELAI[typeArme()]*(1-(stat('AGI')*4+stat('DEX'))/1000)*(1-effet('vite'))*(1-bon('vit')));
const baseDmg=()=>(mage()?magie()*(1+nc('litanie')*.02):forceStat()+forceArme())*(1+effet('force')+effet('grav')+effet('mortel'));
let civil=null;   // prologue en cours (src/11c-prologue.js)
const inWater=()=>map[P.x+P.y*W]===T.WATER;

function say(t){if(film||fantome)return;logs.push(t);if(logs.length>3)logs.shift();$('log').innerHTML=logs.map(l=>'<div>'+l+'</div>').join('')}
function float(x,y,text,col,big,h){floats.push({x,y,h:h||1.8,text,col,t:0,big})}
function burst(x,y,chars,col,n){for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(.6,2.4);parts.push({x,y,h:rnd(.5,1.1),vx:Math.cos(a)*s,vy:Math.sin(a)*s,vh:rnd(1.5,4.5),ch:chars[(Math.random()*chars.length)|0],col,t:0,life:rnd(.4,.8)})}}
function ripple(x,z){ripples.push({x,z,age:0});if(ripples.length>8)ripples.shift()}

/* --- tenues : chacune fournit une pièce par emplacement. c1 tissu principal, c2 second tissu, c3 liseré, cuir, metal, cape, cheveux, pantalon --- */
const TENUES={
  Novice:[
    {nom:'Voyageur',mot:'Tunique ocre, sacoche et foulard.',c1:'#e0a83e',c2:'#8a5a34',c3:'#fff0c4',cuir:'#6b4527',metal:'#c9cfe6',cape:null,chev:'#7a4a2a',pant:'#5f6ab8',coupe:'court',foulard:'#c8483c',sacoche:1,arme:'dague'},
    {nom:'Apprenti',mot:'Gilet bleu nuit et capuche baissée.',c1:'#3d5aa8',c2:'#2a3560',c3:'#9fd0ff',cuir:'#4a3424',metal:'#c9cfe6',cape:null,chev:'#d9b25a',pant:'#7c7f94',coupe:'meches',capucheB:'#2f4684',sacoche:1,arme:'dague'},
    {nom:'Vagabond',mot:'Manteau rapiécé et chapeau de paille.',c1:'#6f7a4e',c2:'#4b4a38',c3:'#d8c58a',cuir:'#5a4128',metal:'#b9b29a',cape:'#5a5a40',chev:'#2c2430',pant:'#4a4258',coupe:'court',chapeau:'paille',arme:'dague'}],
  'Épéiste':[
    {nom:'Garde de fer',mot:'Plastron, épaulières et bouclier rond.',c1:'#c9622c',c2:'#7c3420',c3:'#ffd27a',cuir:'#5a3a24',metal:'#cfd6f2',cape:'#3f55b8',chev:'#a5532a',pant:'#4c5078',coupe:'court',plastron:1,epaules:1,jambes:1,bouclier:'rond',arme:'epee'},
    {nom:'Lion royal',mot:'Armure dorée, cape pourpre et grand écu.',c1:'#8c1f3a',c2:'#5a1428',c3:'#ffe08a',cuir:'#4a2c1c',metal:'#f0c25a',cape:'#a3203f',chev:'#e8c465',pant:'#3a2a44',coupe:'long',plastron:2,epaules:2,jambes:1,casque:'couronne',bouclier:'ecu',arme:'large'},
    {nom:'Lame runique',mot:'Acier noir, heaume cornu, runes de feu.',c1:'#2c2f45',c2:'#1d1f30',c3:'#ff8a3c',cuir:'#2a2230',metal:'#5b6488',cape:'#26283c',chev:'#d8dcf0',pant:'#23253a',coupe:'long',plastron:2,epaules:3,jambes:1,casque:'cornes',runes:'#ff7a2c',arme:'runique'}],
  Mage:[
    {nom:'Azur',mot:'Robe bleue, grand chapeau et bâton de cristal.',c1:'#2f86c4',c2:'#1f4f94',c3:'#bdf3ff',cuir:'#5a4030',metal:'#cfd6f2',cape:'#2a4fb8',chev:'#e9e2d0',pant:'#28407c',coupe:'long',robe:1,chapeau:'mage',arme:'baton',lueur:'#5ee6ff'},
    {nom:'Braise',mot:'Robe rouge sombre, capuche et braises flottantes.',c1:'#a8322c',c2:'#5c1a24',c3:'#ffc14d',cuir:'#4a2a20',metal:'#e0a24a',cape:'#6a1c28',chev:'#3a2028',pant:'#401820',coupe:'court',robe:1,capuche:'#8c2830',arme:'croissant',lueur:'#ff8a3c',orbes:3},
    {nom:'Étoile',mot:'Robe violette constellée et auréole de cristal.',c1:'#6a4fc0',c2:'#3a2a78',c3:'#ffe9a8',cuir:'#3a2c50',metal:'#e6dcff',cape:'#4a3a98',chev:'#cfc4ff',pant:'#2c2258',coupe:'queue',robe:1,aureole:1,etoiles:1,arme:'astral',lueur:'#d9a8ff',orbes:2}],
  Archer:[
    {nom:'Forêt',mot:'Capuchon vert, cuir et carquois.',c1:'#3f9460',c2:'#27583c',c3:'#d6f2b0',cuir:'#7a4e2c',metal:'#c9cfe6',cape:'#2c6a46',chev:'#b8743a',pant:'#5a4a34',coupe:'court',capuche:'#2f7a4e',epaules:4,carquois:1,arme:'arc'},
    {nom:'Faucon',mot:'Veste fauve, plume au chapeau, arc à double courbe.',c1:'#c08a44',c2:'#6a4428',c3:'#fff0c4',cuir:'#5c3820',metal:'#e0b860',cape:null,chev:'#4a2c1c',pant:'#3f4a5c',coupe:'queue',chapeau:'plume',epaules:4,carquois:1,arme:'courbe'},
    {nom:'Lune',mot:'Tenue argentée, longue écharpe et arc de lumière.',c1:'#7f8fb8',c2:'#3c4668',c3:'#e9f4ff',cuir:'#39405c',metal:'#dfe8ff',cape:'#4c5a8c',chev:'#eef2ff',pant:'#2c3450',coupe:'long',foulard:'#9fd0ff',epaules:1,carquois:1,arme:'lune',lueur:'#bfe4ff'}],
  Sourcier:[
    {nom:'Source',c1:'#f0ead8',c2:'#5aa8a0',c3:'#ffd98a',cuir:'#7a5a3c',metal:'#e8dcc0',cape:'#5aa8a0',chev:'#d8b070',pant:'#4a6a78',coupe:'long',robe:1,chapeau:'mitre',arme:'sceptre',lueur:'#ffe9a0'},
    {nom:'Vitrail',c1:'#2f5a8c',c2:'#e8e0cc',c3:'#ffcf5a',cuir:'#5a4030',metal:'#f0d080',cape:'#e8e0cc',chev:'#d8b070',pant:'#28406c',coupe:'long',robe:2,arme:'soleil',lueur:'#ffd35a',etoiles:1},
    {nom:'Aube',c1:'#fff2dc',c2:'#e89a7a',c3:'#ffe08a',cuir:'#8a6040',metal:'#ffe9b8',cape:'#f0a888',chev:'#d8b070',pant:'#c87a60',coupe:'long',robe:1,arme:'soleil',lueur:'#ffb87a',etoiles:1}],
  Larron:[
    {nom:'Ruelle',c1:'#5a4a7a',c2:'#33284a',c3:'#c8b0ff',cuir:'#3c2c3a',metal:'#b8bcd0',cape:null,chev:'#2c2430',pant:'#3a3448',coupe:'court',chapeau:'bandana',foulard:'#8a3c5a',epaules:4,arme:'jumelles'},
    {nom:'Vipère',c1:'#2f5a4a',c2:'#1c3630',c3:'#a8f07a',cuir:'#2c3a2c',metal:'#a8c8a0',cape:'#24483c',chev:'#2c2430',pant:'#26342c',coupe:'court',epaules:4,arme:'jumelles',lueur:'#9aff6a'},
    {nom:'Minuit',c1:'#1c1c30',c2:'#11111f',c3:'#8f7aff',cuir:'#1c1826',metal:'#6a6a90',cape:'#1a1a30',chev:'#2c2430',pant:'#181828',coupe:'court',epaules:3,arme:'griffes',lueur:'#a58aff'}],
  Colporteur:[
    {nom:'Foire',c1:'#c8803c',c2:'#7a4424',c3:'#ffe6b0',cuir:'#5c3c24',metal:'#d0c8b8',cape:null,chev:'#8a4a24',pant:'#4a5a6a',coupe:'court',chapeau:'beret',sacoche:1,hotte:'#8a5a34',arme:'hache'},
    {nom:'Comptoir',c1:'#8a2c3c',c2:'#e0c890',c3:'#ffd35a',cuir:'#5a3420',metal:'#f0c25a',cape:null,chev:'#8a4a24',pant:'#3a3048',coupe:'court',hotte:'#a8703c',epaules:4,arme:'hache'},
    {nom:'Convoi',c1:'#4a5a70',c2:'#2c3448',c3:'#ffb04a',cuir:'#4a3424',metal:'#a8b4cc',cape:null,chev:'#8a4a24',pant:'#2c3040',coupe:'court',hotte:'#5a4a3c',plastron:1,epaules:1,arme:'marteau',lueur:'#ff8a3c'}],
  Marchande:[{nom:'Marchande',c1:'#3f9a6a',c2:'#e8dcc0',c3:'#ffe08a',cuir:'#7a5230',metal:'#e0b860',cape:null,chev:'#c0602c',pant:'#2c5a48',coupe:'queue',robe:2,chapeau:'paille',sacoche:1,arme:null}]
};
const ARME_COL={dague:'#ffe6a8',epee:'#ff9a4c',large:'#ffd35a',runique:'#ff6a2c',jumelles:'#c8b0ff',griffes:'#a58aff',hache:'#ffd9a0',marteau:'#ff9a4c',poings:'#ffd35a'};

/* ================= Équipement : règles et données, sans affichage ================= */
/* Tous les noms se changent ici. b : bonus ; v : apparence, lue par habiller() ; prix : en vente chez la Marchande ; pris : monstres qui la laissent tomber. */
const EMPL={tete:'Tête',milieu:'Yeux',bouche:'Visage',armure:'Armure',arme:'Arme',bouclier:'Bouclier',cape:'Cape',pieds:'Chaussures',acc1:'Accessoire',acc2:'Accessoire'};
const BONUS={atk:'Attaque',mag:'Magie',def:'Défense',hp:'PV',sp:'PM',FOR:'FOR',AGI:'AGI',VIT:'VIT',INT:'INT',crit:'Critique',prec:'Précision',esq:'Esquive',DEX:'DEX',CHA:'CHA'};
const EQUIP={};
const piece=(id,empl,nom,b,v,o)=>{EQUIP[id]=Object.assign({id,empl,nom,b,v},o||{})};
(function(){const S=(j,i)=>TENUES[j][i],tete=o=>{const v=Object.assign({},o);delete v.chev;delete v.coupe;return v},E='Épéiste';
  // têtes
  piece('t-paille','tete','Chapeau de paille',{hp:15},tete(S('Novice',2)),{prix:60});
  piece('t-mage','tete','Chapeau d\'azur',{INT:2,sp:10},tete(S('Mage',0)),{prix:180});
  piece('t-capuche','tete','Capuche verte',{AGI:2},tete(S('Archer',0)),{prix:180});
  piece('t-plume','tete','Feutre à plume',{AGI:1,crit:4},tete(S('Archer',1)),{prix:320});
  piece('t-braise','tete','Capuche de braise',{INT:3,mag:8},tete(S('Mage',1)),{pris:['crapaud']});
  piece('t-couronne','tete','Couronne du lion',{VIT:2,hp:40},tete(S(E,1)),{prix:900});
  piece('t-cornes','tete','Heaume cornu',{def:4,FOR:2},tete(S(E,2)),{pris:['golem','aieul','cerf','givrelin']});
  piece('t-aureole','tete','Auréole d\'étoile',{INT:4,sp:25},tete(S('Mage',2)),{pris:['golem','aieul','cerf','givrelin']});
  // yeux et bas du visage
  piece('m-lunettes','milieu','Lunettes d\'érudit',{INT:1},{verre:'#9fe8ff',metal:'#e0b860'},{prix:90});
  piece('m-bandeau','milieu','Bandeau à gemme',{sp:10,FOR:1},{bandeau:'#c8302c',gemme:'#7affc8'},{prix:140});
  piece('m-masque','milieu','Masque d\'ombre',{crit:5},{masque:'#3a3358'},{pris:['feuillard']});
  piece('b-foulard','bouche','Foulard rouge',{def:1},{foulard:'#d8402f'},{prix:50});
  piece('b-lune','bouche','Écharpe de lune',{AGI:2},{foulard:'#9fd0ff'},{prix:380});
  piece('b-barbe','bouche','Barbe d\'ancien',{VIT:2},{barbe:'#d8d2c4'},{pris:['moussu']});
  piece('b-brin','bouche','Brin de blé',{hp:10},{brin:1},{pris:['bulbille']});
  // armures
  piece('a-voyageur','armure','Tunique de voyageur',{def:1},S('Novice',0));
  piece('a-apprenti','armure','Gilet d\'apprenti',{def:2,sp:5},S('Novice',1),{prix:80});
  piece('a-vagabond','armure','Manteau rapiécé',{def:2,hp:15},S('Novice',2),{pris:['glandin','moussu']});
  piece('a-fer','armure','Plastron de fer',{def:5},S(E,0),{pour:[E],prix:250});
  piece('a-lion','armure','Armure du lion',{def:8,hp:40},S(E,1),{pour:[E],prix:1200});
  piece('a-rune','armure','Armure runique',{def:10,FOR:3},S(E,2),{pour:[E],pris:['golem','aieul','cerf','givrelin']});
  piece('a-azur','armure','Robe d\'azur',{def:2,sp:20},S('Mage',0),{pour:['Mage'],prix:250});
  piece('a-braise','armure','Robe de braise',{def:3,mag:12},S('Mage',1),{pour:['Mage'],prix:1100});
  piece('a-etoile','armure','Robe d\'étoile',{def:4,INT:4,sp:30},S('Mage',2),{pour:['Mage'],pris:['golem','aieul','cerf','givrelin']});
  piece('a-foret','armure','Veste de forêt',{def:3,AGI:1},S('Archer',0),{pour:['Archer'],prix:250});
  piece('a-faucon','armure','Veste du faucon',{def:4,crit:4},S('Archer',1),{pour:['Archer'],prix:1100});
  piece('a-lune','armure','Tenue de lune',{def:5,AGI:4},S('Archer',2),{pour:['Archer'],pris:['golem','aieul','cerf','givrelin']});
  // tenues des classes supérieures, reçues au changement de classe
  const T=(b,o)=>Object.assign({},b,o);
  piece('a-brise','armure','Harnais de Briselame',{def:9,FOR:2},T(S(E,2),{c1:'#7a1c1c',c2:'#3a1014',c3:'#ffb04a',metal:'#a8504a',pant:'#2c1a20',runes:'#ff5a2c'}),{pour:['Briselame']});
  piece('a-garde','armure','Cuirasse de Gardelune',{def:11,VIT:2},T(S(E,1),{c1:'#e8ecff',c2:'#8fa4d8',c3:'#ffe9a0',metal:'#e6ecff',pant:'#5a6a98',runes:'#fff0a8'}),{pour:['Gardelune']});
  piece('a-tempete','armure','Robe de Tempestaire',{def:4,mag:14,sp:40},T(S('Mage',2),{c1:'#2440a8',c2:'#101c50',c3:'#bfe8ff',lueur:'#8fd8ff',pant:'#101c50'}),{pour:['Tempestaire']});
  piece('a-runes','armure','Robe de Runiste',{def:5,INT:3,sp:30},T(S('Mage',1),{c1:'#6a2c98',c2:'#34124e',c3:'#ffd0ff',lueur:'#e08aff',etoiles:1,pant:'#34124e'}),{pour:['Runiste']});
  piece('a-veille','armure','Veste de Veilleur',{def:6,DEX:3},T(S('Archer',1),{c1:'#6a7a2c',c2:'#34401c',c3:'#e8f0a0',cuir:'#4a3418',pant:'#38341c',epaules:3,metal:'#c8b070'}),{pour:['Veilleur']});
  piece('a-chant','armure','Habit de Chantevent',{def:5,AGI:2,DEX:2},T(S('Archer',2),{c1:'#c83c8a',c2:'#5a1c5c',c3:'#ffe9a8',cuir:'#4c2440',pant:'#3c1c48'}),{pour:['Chantevent']});
  // armes
  piece('w-dague','arme','Dague de voyage',{atk:14},S('Novice',0),{pour:['Novice'],nw:1,prix:30});
  piece('w-epee','arme','Épée de fer',{atk:25},S(E,0),{pour:[E],nw:1,prix:60});
  piece('w-lion','arme','Lame du lion',{atk:72},S(E,1),{pour:[E],prix:1000,nw:3});
  piece('w-rune','arme','Lame runique',{atk:110,FOR:2},S(E,2),{pour:[E],pris:['golem','aieul','cerf','givrelin'],nw:4,el:'feu'});
  piece('w-baton','arme','Bâton de cristal',{mag:14},S('Mage',0),{pour:['Mage'],nw:1,prix:60});
  piece('w-croissant','arme','Bâton de braise',{mag:45},S('Mage',1),{pour:['Mage'],prix:1000,nw:3});
  piece('w-astral','arme','Bâton astral',{mag:80,INT:2},S('Mage',2),{pour:['Mage'],pris:['golem','aieul','cerf','givrelin'],nw:4});
  piece('w-arc','arme','Arc de chasse',{atk:22},S('Archer',0),{pour:['Archer'],nw:1,prix:60});
  piece('w-faucon','arme','Arc du faucon',{atk:62,crit:3},S('Archer',1),{pour:['Archer'],prix:1000,nw:3});
  piece('w-lune','arme','Arc de lune',{atk:98,AGI:2},S('Archer',2),{pour:['Archer'],pris:['golem','aieul','cerf','givrelin'],nw:4,el:'sacre'});
  // Sourcier, Larron, Colporteur et leurs classes supérieures
  piece('a-source','armure','Robe de source',{def:2,sp:20},S('Sourcier',0),{pour:['Sourcier'],prix:250});
  piece('a-vitrail','armure','Robe de vitrail',{def:4,mag:10},S('Sourcier',1),{pour:['Sourcier'],prix:1100});
  piece('a-aube','armure','Robe d\'aube',{def:5,INT:4,sp:30},S('Sourcier',2),{pour:['Sourcier'],pris:['golem','aieul','cerf','givrelin']});
  piece('w-sceptre','arme','Sceptre de source',{mag:13},S('Sourcier',0),{pour:['Sourcier'],prix:60,nw:1});
  piece('w-soleil','arme','Masse solaire',{mag:42},S('Sourcier',1),{pour:['Sourcier'],prix:1000,nw:3});
  piece('w-aube','arme','Sceptre d\'aube',{mag:76,INT:2},S('Sourcier',2),{pour:['Sourcier'],pris:['golem','aieul','cerf','givrelin'],nw:4,el:'sacre'});
  piece('a-ruelle','armure','Gilet des ruelles',{def:3,AGI:1},S('Larron',0),{pour:['Larron'],prix:250});
  piece('a-vipere','armure','Cuir de vipère',{def:4,AGI:2,esq:5},S('Larron',1),{pour:['Larron'],prix:1100});
  piece('a-minuit','armure','Tenue de minuit',{def:5,AGI:4,crit:4},S('Larron',2),{pour:['Larron'],pris:['golem','aieul','cerf','givrelin']});
  piece('w-jumelles','arme','Dagues jumelles',{atk:20},S('Larron',0),{pour:['Larron'],prix:60,nw:1});
  piece('w-vipere','arme','Crocs de vipère',{atk:58,AGI:1},S('Larron',1),{pour:['Larron'],prix:1000,nw:3});
  piece('w-minuit','arme','Griffes de minuit',{atk:92,crit:4},S('Larron',2),{pour:['Larron'],pris:['golem','aieul','cerf','givrelin'],nw:4,el:'ombre'});
  piece('a-foire','armure','Veste de foire',{def:4,hp:15},S('Colporteur',0),{pour:['Colporteur'],prix:250});
  piece('a-comptoir','armure','Habit de comptoir',{def:6,CHA:3},S('Colporteur',1),{pour:['Colporteur'],prix:1100});
  piece('a-convoi','armure','Harnais de convoi',{def:9,FOR:3},S('Colporteur',2),{pour:['Colporteur'],pris:['golem','aieul','cerf','givrelin']});
  piece('w-hache','arme','Hachette',{atk:28},S('Colporteur',0),{pour:['Colporteur'],prix:60,nw:1});
  piece('w-comptoir','arme','Hache dorée',{atk:76},S('Colporteur',1),{pour:['Colporteur'],prix:1000,nw:3});
  piece('w-convoi','arme','Marteau de convoi',{atk:116,FOR:2},S('Colporteur',2),{pour:['Colporteur'],pris:['golem','aieul','cerf','givrelin'],nw:4,el:'feu'});
  piece('t-source','tete','Couronne de source',{INT:2,sp:10},tete(S('Sourcier',0)),{prix:180});
  piece('t-bandana','tete','Bandana',{AGI:2},tete(S('Larron',0)),{prix:180});
  piece('t-beret','tete','Béret de foire',{CHA:2},tete(S('Colporteur',0)),{prix:180});
  piece('w-poings','arme','Poings bénis',{atk:55},T(S('Sourcier',1),{arme:'poings'}),{pour:['Ascète'],nw:3});
  piece('w-soleils','arme','Poings du soleil',{atk:96,crit:5},T(S('Sourcier',2),{arme:'poings'}),{pour:['Ascète'],nw:4,el:'sacre',pris:['golem','aieul','cerf','givrelin']});
  piece('a-auror','armure','Chasuble d\'Auroral',{def:5,mag:12,sp:50},T(S('Sourcier',2),{c1:'#ffffff',c2:'#ffb84a',c3:'#ffe9a0',cape:'#ffd98a',lueur:'#fff0a8',pant:'#e0a850'}),{pour:['Auroral']});
  piece('a-ascete','armure','Tenue d\'Ascète',{def:7,FOR:3},T(S('Larron',0),{c1:'#f0a030',c2:'#8a2c1c',c3:'#fff0c4',cuir:'#6a3c20',pant:'#8a2c1c',foulard:null,epaules:4,metal:'#ffd98a'}),{pour:['Ascète']});
  piece('a-ombre','armure','Habit d\'Ombrelame',{def:6,AGI:3},T(S('Larron',2),{c1:'#2c2060',c2:'#140f30',c3:'#8f7aff',pant:'#1a1440',metal:'#7a70b0'}),{pour:['Ombrelame']});
  piece('a-detrou','armure','Manteau de Détrousseur',{def:6,AGI:2,CHA:2},T(S('Larron',1),{c1:'#a03c54',c2:'#4a1c2c',c3:'#ffd0b0',cuir:'#4a2c24',pant:'#3a2430',cape:'#6a2438'}),{pour:['Détrousseur']});
  piece('a-forge','armure','Tablier de Forgefeu',{def:10,FOR:2},T(S('Colporteur',2),{c1:'#b8401c',c2:'#4a2018',c3:'#ffb04a',metal:'#c87a4a',pant:'#3a2420',hotte:null,runes:'#ff7a2c',plastron:2}),{pour:['Forgefeu']});
  piece('a-distil','armure','Blouse de Distilleur',{def:6,INT:2,DEX:3},T(S('Colporteur',1),{c1:'#5a8a3c',c2:'#e8e4c8',c3:'#d8ff8a',pant:'#3c4a30',metal:'#c8d8a0',hotte:'#6a7a4c'}),{pour:['Distilleur']});
  // boucliers, capes, chaussures
  piece('s-rond','bouclier','Bouclier rond',{def:3},S(E,0),{pour:[E,'Novice','Sourcier','Colporteur'],prix:150});
  piece('s-ecu','bouclier','Écu du lion',{def:6,VIT:1},S(E,1),{pour:[E],prix:800});
  piece('c-bleue','cape','Cape bleue',{def:1},S(E,0),{prix:120});
  piece('c-pourpre','cape','Cape pourpre',{def:2,hp:25},S(E,1),{prix:600});
  piece('c-rune','cape','Cape runique',{def:3,FOR:2},S(E,2),{pris:['cerf','golem','aieul']});
  piece('c-foret','cape','Cape de forêt',{AGI:2},S('Archer',0),{prix:300});
  piece('c-etoile','cape','Cape d\'étoile',{INT:2,sp:15},S('Mage',2),{pris:['lanternin','aieul']});
  piece('p-voyageur','pieds','Bottes de voyage',{def:1},S('Novice',0));
  piece('p-greves','pieds','Grèves de fer',{def:3},S(E,0),{pour:[E],prix:220});
  piece('p-lion','pieds','Grèves du lion',{def:5,VIT:1},S(E,1),{pour:[E],prix:750});
  piece('p-azur','pieds','Bottes d\'azur',{def:1,sp:10},S('Mage',0),{prix:160});
  piece('p-faucon','pieds','Bottes du faucon',{def:2,AGI:2},S('Archer',1),{prix:420});
  // accessoires
  piece('x-sacoche','acc','Sacoche',{hp:10},Object.assign({},S('Novice',0),{sacoche:1}));
  piece('x-carquois','acc','Carquois plein',{atk:5},Object.assign({},S('Archer',0),{carquois:1}),{pour:['Archer'],prix:200});
  for(const [k,n,e,c,p] of [['feu','Carquois de braise','feu','#ff7a3c',450],['eau','Carquois de givre','eau','#6fb4ff',450],['vent','Carquois d\'orage','vent','#9fe86a',450]])piece('x-c'+k,'acc',n,{atk:3},Object.assign({},S('Archer',0),{carquois:1,c3:c,c1:c}),{pour:['Archer'],prix:p,el:e});
  piece('x-pendentif','acc','Pendentif de rosée',{sp:15},{pendentif:'#5ee6ff',metal:'#e0b860'},{prix:260});
  piece('x-brassard','acc','Brassard de meute',{FOR:2},{brassard:'#c8302c',c3:'#ffe08a'},{pris:['feuillard']});
  piece('x-orbes','acc','Braises fidèles',{mag:12},{orbes:3,lueur:'#ff8a3c'},{pour:['Mage','Sourcier'],prix:700});
  // chez Fanchon, la Chapelière de Hautambre (cout), ou offertes par les habitants
  const cha=(c1,c2,c3,o)=>Object.assign({c1,c2,c3,cuir:c2,metal:'#e0b860'},o);
  piece('t-corbeau','tete','Feutre de corbeau',{AGI:3,crit:3},cha('#23242e','#15161e','#c8483c',{chapeau:'plume'}),{cout:1500});
  piece('t-minuit','tete','Chapeau de minuit',{INT:4,sp:20},cha('#2c2450','#1a1634','#ffd35a',{chapeau:'mage'}),{cout:1800});
  piece('t-ivoire','tete','Mitre d\'ivoire',{INT:2,VIT:3},cha('#efe6d2','#b8843c','#ffd35a',{chapeau:'mitre'}),{cout:1800});
  piece('t-argent','tete','Couronne d\'argent',{FOR:3,VIT:3},cha('#dfe6f4','#8a94ac','#bfe4ff',{casque:'couronne',metal:'#dfe6f4'}),{cout:2200});
  piece('c-ivoire','cape','Cape d\'ivoire',{def:3,esq:5},cha('#efe6d2','#b8843c','#ffd35a',{cape:'#efe6d2',plastron:1}),{cout:1600});
  piece('c-corbeau','cape','Cape de corbeau',{def:3,atk:10,mag:10},cha('#23242e','#15161e','#c8483c',{cape:'#23242e',plastron:1}),{cout:1600});
  piece('c-automne','cape','Cape d\'automne',{def:2,AGI:2},cha('#b8502c','#6a2c1c','#ffc14d',{cape:'#b8502c',plastron:1}));
  piece('c-cire','cape','Ciré du large',{def:3,VIT:2},cha('#d8b03c','#7a6a34','#fff0c4',{cape:'#d8b03c',plastron:1}));
  // terres du roi démon
  piece('t-encre','tete','Chaperon d\'encre',{INT:4,AGI:3,sp:30},cha('#3a3050','#241c34','#c8303c',{capuche:'#3a3050'}),{pris:['scribe','corbeau']});
  piece('m-vide','milieu','Bandeau sans regard',{prec:10,crit:4},{bandeau:'#c8303c'},{pris:['scribe']});
  piece('s-creux','bouclier','Bouclier du frère',{def:8,VIT:3},cha('#6a6478','#3a3444','#c8483c',{bouclier:'ecu',metal:'#8a8498'}));
  piece('c-cendre','cape','Cape de cendre',{def:4,VIT:3,hp:80},cha('#6a5c54','#3a302c','#ff7a2c',{cape:'#5c504a',plastron:1}),{pris:['braisard','veilleur']});
  piece('p-braise','pieds','Bottes de braise',{def:5,AGI:3},cha('#4a3430','#2c201e','#ff7a2c',{cuir:'#3c2c28',metal:'#c8622c',jambes:1}),{pris:['braisard','veilleur']});
  piece('x-tison','acc','Cœur de tison',{atk:14,mag:14},{pendentif:'#ff6a2c',metal:'#5a4a44'},{pris:['braisard']});
  piece('x-plume','acc','Ailes d\'encre',{AGI:4,esq:6},{ailes:'#3a3058'},{pris:['corbeau']});
  piece('x-sceau','acc','Sceau de la Reine',{FOR:3,INT:3,VIT:3},{brassard:'#a83c2c',c3:'#ffd35a'});
  piece('t-ozmar','tete','Cornes d\'Ozmar',{def:7,FOR:5,INT:5,hp:120},cha('#241826','#180e1e','#ff2a30',{casque:'cornes',metal:'#3a2838'}),{pris:['ozmar']});
  piece('c-ozmar','cape','Manteau du roi démon',{def:6,atk:20,mag:20,hp:120},cha('#5a1020','#2a0a14','#ff3a44',{cape:'#6a1424',metal:'#8a7088',plastron:1}),{pris:['ozmar']});
  // les plaines de Clairval
  piece('x-aigrette','acc','Pompon d\'aigrette',{esq:4,hp:10},{pendentif:'#f4f2dc',metal:'#8aa05a'},{pris:['aigrelin']});
  piece('c-moisson','cape','Cape de moisson',{def:2,VIT:1,hp:25},cha('#c89a48','#6a4a28','#f4e0a0',{cape:'#c89a48',plastron:1}),{pris:['sanglepi']});
  piece('t-epouvantail','tete','Chapeau d\'épouvantail',{def:2,DEX:2},cha('#8a6a48','#4a3428','#ff9a4a',{chapeau:'mage'}),{pris:['epouvantin']});
  // les profondeurs, du niveau 50 au niveau 99
  piece('s-nacre','bouclier','Valve de nacre',{def:12,VIT:4,hp:150},cha('#c8dcd8','#6a9aa0','#e8c8d0',{bouclier:'rond',metal:'#dfe8e4'}),{pris:['nacrier']});
  piece('c-lune','cape','Voile de lune',{def:5,INT:5,AGI:4},cha('#a8bce8','#5a70a8','#dce8ff',{cape:'#a8bce8',plastron:1}),{pris:['voilune']});
  piece('p-ambre','pieds','Jambières d\'ambre',{def:8,VIT:4,FOR:3},cha('#6a4a28','#3a2816','#e0a050',{cuir:'#4a3420',metal:'#d8953c',jambes:1}),{pris:['scarambre']});
  piece('m-gisant','milieu','Bandeau du gisant',{prec:14,crit:6,DEX:3},{bandeau:'#d8c08a'},{pris:['gisant']});
  piece('t-gisant','tete','Couronne du gisant',{def:8,VIT:5,INT:4},cha('#d8c08a','#6a5a44','#8ad0b0',{casque:'couronne',metal:'#d8c08a'}),{pris:['gisant']});
  piece('x-echo','acc','Collier d\'écho',{atk:26,mag:26,AGI:3},{pendentif:'#b8dcf4',metal:'#8aa8c8'},{pris:['lynx']});
  piece('p-echo','pieds','Bottes d\'écho',{def:7,AGI:7,esq:6},cha('#b8d0e8','#5a7898','#e4f0fa',{cuir:'#7a98b8',metal:'#dcecf8',jambes:1}),{pris:['lynx']});
  piece('x-verre','acc','Ailes de verre',{AGI:5,DEX:5,esq:6},{ailes:'#c8dcec'},{pris:['harfang']});
  piece('c-rature','cape','Cape raturée',{def:7,atk:28,mag:28},cha('#2e2a38','#1c1824','#b84a48',{cape:'#2e2a38',plastron:1}),{pris:['rature']});
  piece('t-page','tete','Heaume de vélin',{def:10,FOR:5,INT:5,hp:200},cha('#efe8d8','#b0a488','#b84a48',{casque:'cornes',metal:'#efe8d8'}),{pris:['vergeure']});
  piece('s-page','bouclier','Pavois de vélin',{def:15,VIT:5,hp:250},cha('#efe8d8','#b0a488','#b84a48',{bouclier:'ecu',metal:'#e0d8c4'}),{pris:['vergeure']});
  piece('b-laine','bouche','Écharpe de laine',{VIT:1,hp:40},{foulard:'#d8e4e8'});
  piece('t-blanche','tete','Capuche des neiges',{def:3,VIT:3},cha('#e8eef4','#a8b8c8','#ffffff',{capuche:'#dfe8f0'}));
  piece('x-boussole','acc','Boussole de mousse',{DEX:3,CHA:3},{pendentif:'#ffd35a',metal:'#e0b860'});
  piece('x-ailes','acc','Ailes de plume',{AGI:3,crit:2},{ailes:'#f4f0ff'},{pris:['golem','aieul','cerf','givrelin']});
})();
for(const k in EQUIP)ITEMS['e:'+k]={name:EQUIP[k].nom,ch:'¤',col:'#ffe08a',card:true,eq:k};   // au sol, une pièce brille comme une carte
const DEPART={Novice:{armure:'a-voyageur',arme:'w-dague',pieds:'p-voyageur',acc1:'x-sacoche'},'Épéiste':{armure:'a-fer',arme:'w-epee',bouclier:'s-rond'},Mage:{armure:'a-azur',arme:'w-baton',tete:'t-mage'},Archer:{armure:'a-foret',arme:'w-arc',tete:'t-capuche',acc2:'x-carquois'},Briselame:{armure:'a-brise'},Gardelune:{armure:'a-garde'},Tempestaire:{armure:'a-tempete'},Runiste:{armure:'a-runes'},Veilleur:{armure:'a-veille'},Chantevent:{armure:'a-chant'},Sourcier:{armure:'a-source',arme:'w-sceptre',tete:'t-source'},Larron:{armure:'a-ruelle',arme:'w-jumelles',tete:'t-bandana'},Colporteur:{armure:'a-foire',arme:'w-hache',tete:'t-beret'},Auroral:{armure:'a-auror'},'Ascète':{armure:'a-ascete',arme:'w-poings'},Ombrelame:{armure:'a-ombre'},'Détrousseur':{armure:'a-detrou'},Forgefeu:{armure:'a-forge'},Distilleur:{armure:'a-distil'}};
const permis=(id,job)=>!EQUIP[id].pour||EQUIP[id].pour.includes(job)||EQUIP[id].pour.includes(JOBS[job].base)||EQUIP[id].pour.includes(JOBS[job].haute);
const vaEn=(id,k)=>EQUIP[id].empl===(k.startsWith('acc')?'acc':k);
/* P.inv contient tout ce que possède le personnage, y compris ce qu'il porte ; P.eq dit ce qui est porté, et où. */
function doter(job){for(const [k,id] of Object.entries(DEPART[job])){if(!P.inv.includes(id))P.inv.push(id);if(P.haut&&!JOBS[job].haute&&P.eq[k]&&permis(P.eq[k],job))continue;P.eq[k]=id}for(const k in P.eq)if(P.eq[k]&&!permis(P.eq[k],job))P.eq[k]=null}
function porter(k,id){if(id&&(!P.inv.includes(id)||!permis(id,P.job)||!vaEn(id,k)))return false;if(id&&k.startsWith('acc')){const o=k==='acc1'?'acc2':'acc1';if(P.eq[o]===id)P.eq[o]=null}P.eq[k]=id||null;return true}
const bonus=k=>{let s=bonusVille(k)+bonusFam(k);for(const e in P.eq){const id=P.eq[e],q=id&&EQUIP[id];if(!q)continue;if(q.b[k])s+=q.b[k];if(k==='def'&&q.empl!=='arme')s+=defPlus(amelio(id));for(const c of cartes(id)){const b=ITEMS[c].b;if(b&&b[k])s+=b[k]}}return s};
const ditBonus=b=>Object.entries(b).map(([k,v])=>BONUS[k]+' +'+v).join(', ');

/* ================= Compétences : règles et données, sans affichage ================= */
/* 1 point par niveau de métier, comme dans Ragnarok. Noms PROVISOIRES : ils se changent ici et nulle part ailleurs.
   type a = active, p = passive ; max : niveau maximal ; req : niveaux demandés ailleurs ; pm, cd : coût et attente selon le niveau n ; dit : effet au niveau n. */
const pc=v=>Math.round(v*100)+' %';
/* soin selon le niveau et l'INT, règle de Ragnarok : (niveau + INT) / 8 × puissance */
const soinDe=k=>Math.round((P.lvl+stat('INT'))/8*k*(1+nc('meditation')*.04));
const COMP={
  soin:{nom:'Soin',signe:'+',classe:'Novice',type:'a',max:5,soi:true,pm:n=>4+n,cd:()=>4,val:n=>.15+n*.07,dit:n=>'Rend '+pc(.15+n*.07)+' des PV'},
  endurance:{nom:'Endurance',signe:'♥',classe:'Novice',type:'p',max:5,dit:n=>'+'+n*4+' % de PV'},
  // Épéiste
  frappe:{nom:'Frappe',signe:'†',classe:'Épéiste',type:'a',max:10,portee:1,pm:n=>5+n,cd:()=>3,val:n=>2+n*.2,dit:n=>'Un coup à '+pc(2+n*.2)+' des dégâts'},
  tourbillon:{nom:'Tourbillon',signe:'@',classe:'Épéiste',type:'a',max:10,portee:1,req:{frappe:3},pm:n=>8+n,cd:()=>5,val:n=>1.2+n*.15,dit:n=>'Tous les monstres autour : '+pc(1.2+n*.15)},
  onde:{nom:'Onde de choc',signe:'≡',classe:'Épéiste',type:'a',max:10,portee:5,req:{tourbillon:3},pm:n=>12+n,cd:()=>7,val:n=>1.5+n*.2,dit:n=>'Une ligne de 6 cases : '+pc(1.5+n*.2)},
  cri:{nom:'Cri de guerre',signe:'!',classe:'Épéiste',type:'a',max:5,soi:true,req:{lame:3},pm:n=>10+n*2,cd:()=>25,val:n=>.08+n*.06,dit:n=>'+'+pc(.08+n*.06)+' de dégâts pendant 12 s'},
  lame:{nom:'Maîtrise de la lame',signe:'/',classe:'Épéiste',type:'p',max:10,dit:n=>'+'+n*4+' d\'attaque'},
  cuir:{nom:'Peau de fer',signe:'#',classe:'Épéiste',type:'p',max:10,dit:n=>'+'+n+' de défense'},
  souffle:{nom:'Second souffle',signe:'~',classe:'Épéiste',type:'p',max:5,req:{cuir:3},dit:n=>'Rend '+(n*.4).toFixed(1).replace('.',',')+' % des PV par seconde, même en combat'},
  // Mage
  givre:{mag:true,el:'eau',inc:n=>.5+n*.05,nom:'Givre',signe:'*',classe:'Mage',type:'a',max:10,portee:6,pm:n=>8+n,cd:()=>2.5,val:n=>.8+n*.12,dit:n=>'3 éclats à '+pc(.8+n*.12)+', ralentit'},
  brasier:{mag:true,el:'feu',inc:n=>.9+n*.05,nom:'Brasier',signe:'^',classe:'Mage',type:'a',max:10,portee:6,req:{givre:3},pm:n=>12+n*2,cd:()=>5,val:n=>1.6+n*.22,dit:n=>'Explosion sur 2 cases : '+pc(1.6+n*.22)},
  foudre:{mag:true,el:'vent',inc:n=>1.1+n*.06,nom:'Foudre',signe:'Z',classe:'Mage',type:'a',max:10,portee:6,req:{brasier:3},pm:n=>16+n*2,cd:()=>7,val:n=>1.5+n*.2,nb:n=>2+Math.floor(n/2),dit:n=>(2+Math.floor(n/2))+' monstres frappés à '+pc(1.5+n*.2)},
  voile:{nom:'Voile de cristal',signe:'◊',classe:'Mage',type:'a',max:5,soi:true,req:{esprit:3},pm:n=>14+n*3,cd:()=>20,val:n=>.1+n*.06,dit:n=>'Absorbe '+pc(.1+n*.06)+' des PV max'},
  savoir:{nom:'Savoir ancien',signe:'§',classe:'Mage',type:'p',max:10,dit:n=>'+'+n*3+' de magie'},
  esprit:{nom:'Esprit clair',signe:'○',classe:'Mage',type:'p',max:10,dit:n=>'+'+n*4+' % de PM, récupération plus rapide'},
  elan:{nom:'Incantation vive',signe:'»',classe:'Mage',type:'p',max:5,req:{savoir:3},dit:n=>'-'+n*5+' % de temps d\'incantation'},
  // Archer
  double:{nom:'Double tir',signe:'‹',classe:'Archer',type:'a',max:10,portee:6,pm:n=>5+n,cd:()=>2,val:n=>1+n*.09,dit:n=>'2 flèches à '+pc(1+n*.09)},
  pluie:{nom:'Pluie de flèches',signe:'⁞',classe:'Archer',type:'a',max:10,portee:6,req:{double:3},pm:n=>10+n*2,cd:()=>6,val:n=>.5+n*.07,dit:n=>'4 vagues sur 2 cases à '+pc(.5+n*.07)},
  percant:{nom:'Trait perçant',signe:'→',classe:'Archer',type:'a',max:10,portee:7,req:{pluie:3},pm:n=>12+n,cd:()=>6,val:n=>2+n*.25,dit:n=>'Traverse tout sur 8 cases : '+pc(2+n*.25)},
  regard:{nom:'Concentration',signe:'¤',classe:'Archer',type:'a',max:5,soi:true,req:{oeil:3},pm:n=>10+n*2,cd:()=>25,val:n=>8+n*5,dit:n=>'+'+(8+n*5)+' % de critiques pendant 12 s'},
  oeil:{nom:'Œil de rapace',signe:'•',classe:'Archer',type:'p',max:10,dit:n=>'+'+n+' DEX, +'+Math.floor(n/4)+' de portée'},
  vent:{nom:'Pied léger',signe:'≈',classe:'Archer',type:'p',max:10,dit:n=>'+'+n+' AGI'},
  cible:{nom:'Point faible',signe:'×',classe:'Archer',type:'p',max:5,req:{oeil:3},dit:n=>'Critiques : +'+n*12+' % de dégâts'},
  // Briselame
  fauche:{nom:'Fauchage',signe:'∩',classe:'Briselame',type:'a',max:10,portee:2,req:{tourbillon:5},pm:n=>12+n,cd:()=>4,val:n=>1.8+n*.28,dit:n=>'Balaie l\'avant à '+pc(1.8+n*.28)+' et repousse'},
  estoc:{nom:'Triple estoc',signe:'⋔',classe:'Briselame',type:'a',max:10,portee:2,req:{frappe:5},pm:()=>9,cd:()=>2.5,val:n=>1+n*.1,dit:n=>pc(1+n*.1)+' par coup : 1 coup sur un petit, 2 sur un moyen, 3 sur un grand'},
  frenesie:{nom:'Frénésie',signe:'»',classe:'Briselame',type:'a',max:10,soi:true,req:{cri:1},pm:n=>14+n*2,cd:()=>5,val:()=>.3,duree:n=>20+n*10,dit:n=>'Attaque 30 % plus vite pendant '+(20+n*10)+' s'},
  riposte:{nom:'Riposte',signe:'↺',classe:'Briselame',type:'p',max:10,dit:n=>n*4+' % de chances de rendre un coup reçu'},
  poigne:{nom:'Poigne de géant',signe:'Π',classe:'Briselame',type:'p',max:10,dit:n=>'+'+n*5+' % contre les grands'},
  // Gardelune
  jet:{nom:'Bouclier volant',signe:'◉',classe:'Gardelune',type:'a',max:10,portee:6,ecu:true,req:{cuir:3},pm:()=>12,cd:()=>2.5,val:n=>1.3+n*.27,dit:n=>'Lance ton bouclier à '+pc(1.3+n*.27)+'. Demande un bouclier'},
  croix:{nom:'Croix d\'argent',signe:'✚',classe:'Gardelune',type:'a',max:10,el:'sacre',portee:2,req:{frappe:5},pm:n=>11+n,cd:()=>3,val:n=>1+n*.35,dit:n=>'2 coups sacrés, '+pc(1+n*.35)+' en tout'},
  jugement:{nom:'Jugement',signe:'☩',classe:'Gardelune',type:'a',max:10,el:'sacre',soi:true,inc:()=>1.2,req:{croix:5,foi:3},pm:n=>30+n*4,cd:()=>8,val:n=>1.4+n*.4,dit:n=>'Lumière sacrée sur 3 cases à '+pc(1.4+n*.4)+', coûte 10 % de tes PV'},
  parade:{nom:'Parade',signe:'▣',classe:'Gardelune',type:'p',max:10,dit:n=>n*3+' % de chances de bloquer un coup, avec un bouclier'},
  foi:{nom:'Ferveur',signe:'✧',classe:'Gardelune',type:'p',max:10,dit:n=>'+'+n*3+' % de PV, résiste mieux à l\'ombre'},
  // Tempestaire
  blizzard:{nom:'Tempête blanche',signe:'❄',classe:'Tempestaire',type:'a',max:10,mag:true,el:'eau',portee:7,inc:n=>2.2+n*.12,req:{givre:5},pm:n=>40+n*4,cd:()=>8,val:n=>.3+n*.09,dit:n=>'8 vagues de glace à '+pc(.3+n*.09)+', peut geler'},
  orage:{nom:'Colère du ciel',signe:'ϟ',classe:'Tempestaire',type:'a',max:10,mag:true,el:'vent',portee:7,inc:n=>2.2+n*.1,req:{foudre:5},pm:n=>38+n*4,cd:()=>8,val:n=>.6+n*.17,dit:n=>'4 décharges sur 3 cases à '+pc(.6+n*.17)},
  astres:{nom:'Chute d\'astres',signe:'☄',classe:'Tempestaire',type:'a',max:10,mag:true,el:'feu',portee:7,inc:n=>2.4+n*.1,req:{brasier:5},pm:n=>36+n*4,cd:()=>9,val:()=>1.6,nb:n=>2+Math.floor(n/2),dit:n=>(2+Math.floor(n/2))+' météores à '+pc(1.6)},
  canal:{nom:'Canalisation',signe:'⌁',classe:'Tempestaire',type:'p',max:10,dit:n=>'-'+n*4+' % de temps d\'incantation'},
  moisson:{nom:'Moisson d\'âmes',signe:'∴',classe:'Tempestaire',type:'p',max:10,dit:n=>'Rend '+n*3+' PM à chaque monstre vaincu'},
  // Runiste
  pic:{nom:'Dent de pierre',signe:'▲',classe:'Runiste',type:'a',max:10,mag:true,el:'terre',portee:6,inc:n=>.6+n*.06,req:{givre:3},pm:n=>12+n*2,cd:()=>2.5,val:()=>.95,nb:n=>1+Math.floor(n/2),dit:n=>'Pointes de terre : '+(1+Math.floor(n/2))+' × '+pc(.95)},
  neant:{nom:'Éclats du néant',signe:'◌',classe:'Runiste',type:'a',max:10,mag:true,el:'spectre',portee:7,inc:()=>.4,req:{savoir:5},pm:n=>12+n*2,cd:()=>2,val:()=>.9,nb:n=>1+Math.floor(n/2),dit:n=>'Éclats spectraux : '+(1+Math.floor(n/2))+' × '+pc(.9)},
  sceau:{nom:'Sceau élémentaire',signe:'⌘',classe:'Runiste',type:'a',max:5,soi:true,pm:n=>20+n*2,cd:()=>3,val:n=>.03+n*.03,duree:n=>30+n*30,dit:n=>'Donne à tes attaques simples l\'élément qui blesse ta cible, '+(30+n*30)+' s, +'+pc(.03+n*.03)},
  echo:{nom:'Écho runique',signe:'∞',classe:'Runiste',type:'p',max:10,req:{givre:5},dit:n=>n*3+' % de chances qu\'une attaque lance Givre'},
  bestiaire:{nom:'Bestiaire',signe:'¶',classe:'Runiste',type:'p',max:10,dit:n=>'+'+n*4+' % contre les bêtes'},
  // Veilleur
  rapace:{nom:'Assaut du rapace',signe:'v',classe:'Veilleur',type:'a',max:5,brut:true,portee:8,req:{oeil:5},pm:n=>10+n*4,cd:()=>4,val:()=>.55,nb:n=>n+1,dit:n=>(n+1)+' passages à '+pc(.55)+', ignorent la défense'},
  mine:{nom:'Mine de givre',signe:'¤',classe:'Veilleur',type:'a',max:5,el:'eau',soi:true,req:{pluie:3},pm:()=>12,cd:()=>4,val:n=>1.2+n*.3,dit:n=>'Posée au sol : gèle et blesse à '+pc(1.2+n*.3)+' autour d\'elle'},
  ancre:{nom:'Trait d\'ancrage',signe:'⊥',classe:'Veilleur',type:'a',max:5,portee:7,req:{double:5},pm:()=>14,cd:()=>6,val:n=>1.5+n*.25,dit:n=>pc(1.5+n*.25)+' et cloue sur place '+(1.5+n*.5)+' s'},
  compagnon:{nom:'Œil du compagnon',signe:'ʌ',classe:'Veilleur',type:'p',max:10,req:{rapace:1},dit:n=>'Le rapace attaque seul : '+n*2+' % + CHA/3'},
  traque:{nom:'Traque',signe:'⋮',classe:'Veilleur',type:'p',max:10,dit:n=>'+'+n*4+' % contre les bêtes et les plantes'},
  // Chantevent
  salve:{nom:'Salve en rythme',signe:'≣',classe:'Chantevent',type:'a',max:10,portee:7,req:{double:5},pm:n=>12+n,cd:()=>4,val:n=>.24+n*.055,dit:n=>'9 flèches à '+pc(.24+n*.055)},
  hymne:{nom:'Hymne d\'élan',signe:'♫',classe:'Chantevent',type:'a',max:10,soi:true,pm:n=>20+n*2,cd:()=>10,val:n=>.1+n*.02,dit:n=>'Attaque et recharge '+pc(.1+n*.02)+' plus vite, 40 s'},
  dissonance:{nom:'Dissonance',signe:'♯',classe:'Chantevent',type:'a',max:5,brut:true,soi:true,req:{hymne:3},pm:n=>16+n*2,cd:()=>7,val:n=>.35+n*.1,dit:n=>'5 ondes autour de toi à '+pc(.35+n*.1)+', ignorent la défense'},
  archet:{nom:'Archet d\'acier',signe:'♩',classe:'Chantevent',type:'p',max:10,dit:n=>'+'+n*4+' d\'attaque'},
  refrain:{nom:'Refrain',signe:'♡',classe:'Chantevent',type:'p',max:10,dit:n=>'+'+n*3+' % de PV, récupération plus rapide'},
  // Sourcier
  lueur:{nom:'Lueur',signe:'✦',classe:'Sourcier',type:'a',max:10,mag:true,el:'sacre',portee:5,inc:()=>.4,pm:n=>6+n,cd:()=>2,val:n=>1.2+n*.18,dit:n=>'Éclat sacré à '+pc(1.2+n*.18)},
  eauvive:{nom:'Eau vive',signe:'♥',classe:'Sourcier',type:'a',max:10,soi:true,allie:true,pm:n=>10+n*3,cd:()=>2,val:n=>4+n*8,dit:n=>'Rend '+soinDe(4+n*8)+' PV, selon ton niveau et ton INT'},
  benediction:{nom:'Bénédiction',signe:'☼',classe:'Sourcier',type:'a',max:10,soi:true,allie:true,req:{eauvive:3},pm:n=>24+n*4,cd:()=>4,val:n=>n,duree:n=>60+n*18,dit:n=>'FOR, INT et DEX +'+n+' pendant '+(60+n*18)+' s'},
  aile:{nom:'Pas d\'aurore',signe:'»',classe:'Sourcier',type:'a',max:10,soi:true,allie:true,req:{eauvive:3},pm:n=>15+n*3,cd:()=>4,val:n=>2+n,duree:n=>60+n*18,dit:n=>'AGI +'+(2+n)+' et marche plus rapide pendant '+(60+n*18)+' s'},
  egard:{nom:'Main protectrice',signe:'▢',classe:'Sourcier',type:'p',max:10,dit:n=>'Bloque '+n*2+' dégâts de plus à chaque coup'},
  clarte:{nom:'Clarté',signe:'○',classe:'Sourcier',type:'p',max:10,dit:n=>'+'+n*3+' de magie'},
  priere:{nom:'Prière',signe:'≈',classe:'Sourcier',type:'p',max:5,req:{clarte:3},dit:n=>'+'+n*5+' % de PM, récupération plus rapide'},
  // Larron
  venin:{nom:'Dard venimeux',signe:'¡',classe:'Larron',type:'a',max:10,el:'poison',portee:1,pm:n=>6+n,cd:()=>2.5,val:n=>1.5+n*.16,dit:n=>pc(1.5+n*.16)+' et empoisonne 8 s'},
  eventail:{nom:'Lames en éventail',signe:'⋔',classe:'Larron',type:'a',max:10,portee:4,req:{venin:3},pm:n=>9+n,cd:()=>4,val:n=>1+n*.14,dit:n=>'Des couteaux sur 4 cases devant toi à '+pc(1+n*.14)},
  larcin:{nom:'Larcin',signe:'¤',classe:'Larron',type:'a',max:10,portee:1,pm:()=>10,cd:()=>1.5,val:n=>.15+n*.05,dit:n=>pc(.15+n*.05)+' de chances de voler un objet, une fois par monstre'},
  cache:{nom:'Pas dans l\'ombre',signe:'◐',classe:'Larron',type:'a',max:10,soi:true,req:{larcin:3},pm:()=>12,cd:()=>10,val:n=>1.4+n*.08,duree:n=>4+n,dit:n=>'Invisible '+(4+n)+' s. Ton attaque suivante fait '+pc(1.4+n*.08)},
  jumeau:{nom:'Double coup',signe:'‖',classe:'Larron',type:'p',max:10,dit:n=>n*5+' % de chances de frapper deux fois'},
  leste:{nom:'Pas leste',signe:'≈',classe:'Larron',type:'p',max:10,dit:n=>'+'+n*3+' d\'esquive'},
  chance:{nom:'Bonne étoile',signe:'✧',classe:'Larron',type:'p',max:5,req:{larcin:3},dit:n=>'+'+n*10+' % de chances de butin'},
  // Colporteur
  obole:{nom:'Pluie de pièces',signe:'$',classe:'Colporteur',type:'a',max:10,portee:1,frais:n=>n*4,pm:()=>5,cd:()=>2.5,val:n=>1.5+n*.4,dit:n=>pc(1.5+n*.4)+', coûte '+n*4+' $'},
  charrette:{nom:'Coup de charrette',signe:'⊞',classe:'Colporteur',type:'a',max:10,portee:1,req:{obole:3},pm:n=>10+n,cd:()=>4,val:n=>1.3+n*.17,dit:n=>'Écrase tout autour à '+pc(1.3+n*.17)+' et repousse'},
  ferraille:{nom:'Sac de ferraille',signe:'⁂',classe:'Colporteur',type:'a',max:10,portee:5,req:{obole:3},pm:n=>8+n,cd:()=>4,val:n=>1.1+n*.16,dit:n=>'Lancé à 5 cases, éclate sur 1 case à '+pc(1.1+n*.16)},
  boniment:{nom:'Boniment',signe:'!',classe:'Colporteur',type:'a',max:5,soi:true,pm:n=>10+n*2,cd:()=>20,val:n=>.06+n*.04,duree:()=>60,dit:n=>'+'+pc(.06+n*.04)+' de dégâts pendant 60 s'},
  marge:{nom:'Marge',signe:'%',classe:'Colporteur',type:'p',max:10,dit:n=>'Achète '+n*2+' % moins cher, vend '+n*2+' % plus cher'},
  portefaix:{nom:'Dos solide',signe:'Π',classe:'Colporteur',type:'p',max:10,dit:n=>'+'+n*3+' % de PV'},
  flair:{nom:'Flair',signe:'¢',classe:'Colporteur',type:'p',max:5,req:{marge:3},dit:n=>'+'+n*20+' % d\'argent ramassé'},
  // Auroral
  aurore:{nom:'Pluie d\'aurore',signe:'☀',classe:'Auroral',type:'a',max:10,mag:true,el:'sacre',portee:7,inc:n=>2+n*.1,req:{lueur:5},pm:n=>36+n*4,cd:()=>8,val:n=>.35+n*.09,dit:n=>'8 vagues sacrées sur 3 cases à '+pc(.35+n*.09)},
  sanctuaire:{nom:'Sanctuaire',signe:'⊕',classe:'Auroral',type:'a',max:10,mag:true,el:'sacre',soi:true,allie:true,inc:()=>.8,req:{eauvive:5},pm:n=>20+n*3,cd:()=>12,val:n=>.03+n*.006,dit:n=>'12 s au sol : rend '+pc(.03+n*.006)+' des PV par seconde et brûle les monstres'},
  egide:{nom:'Égide',signe:'◊',classe:'Auroral',type:'a',max:10,soi:true,allie:true,req:{benediction:3},pm:n=>20+n*3,cd:()=>14,val:n=>.1+n*.035,dit:n=>'Absorbe '+pc(.1+n*.035)+' des PV max'},
  meditation:{nom:'Méditation',signe:'◯',classe:'Auroral',type:'p',max:10,dit:n=>'Soins +'+n*4+' %, PM récupérés plus vite'},
  litanie:{nom:'Litanie',signe:'¶',classe:'Auroral',type:'p',max:10,dit:n=>'+'+n*2+' % de magie'},
  // Ascète
  rafale:{nom:'Rafale de poings',signe:'⁝',classe:'Ascète',type:'a',max:10,portee:1,pm:n=>8+n,cd:()=>2.2,val:n=>.5+n*.09,dit:n=>'5 coups à '+pc(.5+n*.09)},
  dragon:{nom:'Souffle du dragon',signe:'∿',classe:'Ascète',type:'a',max:10,portee:6,req:{rafale:3},pm:n=>14+n,cd:()=>4.5,val:n=>.6+n*.12,dit:n=>'5 sphères d\'énergie à '+pc(.6+n*.12)},
  paume:{nom:'Paume céleste',signe:'✺',classe:'Ascète',type:'a',max:10,brut:true,portee:1,inc:()=>1,req:{dragon:5},pm:()=>30,cd:()=>15,val:n=>4+n*.7,dit:n=>pc(4+n*.7)+', ignore la défense, plus fort avec les PM restants, qu\'elle brûle'},
  poingsfer:{nom:'Poings de fer',signe:'■',classe:'Ascète',type:'p',max:10,dit:n=>'+'+n*5+' d\'attaque'},
  flot:{nom:'Corps fluide',signe:'≋',classe:'Ascète',type:'p',max:10,dit:n=>'+'+n*2+' d\'esquive, +'+n+' % de critiques'},
  // Ombrelame
  danse:{nom:'Danse des lames',signe:'※',classe:'Ombrelame',type:'a',max:10,portee:1,req:{venin:5},pm:n=>14+n*2,cd:()=>3,val:n=>.4+n*.075,dit:n=>'8 coups à '+pc(.4+n*.075)+', peut assommer'},
  griffe:{nom:'Griffes d\'ombre',signe:'∠',classe:'Ombrelame',type:'a',max:10,portee:5,discret:true,req:{cache:3},pm:n=>8+n,cd:()=>2.5,val:n=>1+n*.16,dit:n=>'Sortent du sol jusqu\'à 5 cases à '+pc(1+n*.16)+', sans te révéler'},
  nuee:{nom:'Nuée toxique',signe:'☁',classe:'Ombrelame',type:'a',max:10,el:'poison',portee:5,req:{venin:5},pm:n=>16+n*2,cd:()=>9,val:n=>.25+n*.05,dit:n=>'Un nuage de 8 s : '+pc(.25+n*.05)+' toutes les demi-secondes'},
  crocs:{nom:'Maîtrise des griffes',signe:'∧',classe:'Ombrelame',type:'p',max:10,dit:n=>'+'+n*4+' d\'attaque'},
  toxines:{nom:'Toxines',signe:'☣',classe:'Ombrelame',type:'p',max:10,dit:n=>n*3+' % de chances d\'empoisonner à chaque coup'},
  // Détrousseur
  traitrise:{nom:'Coup dans le dos',signe:'↷',classe:'Détrousseur',type:'a',max:10,portee:5,pm:n=>12+n,cd:()=>4,val:n=>2.6+n*.42,dit:n=>'Surgit derrière la cible et frappe à '+pc(2.6+n*.42)},
  croche:{nom:'Croc-en-jambe',signe:'⊥',classe:'Détrousseur',type:'a',max:5,portee:1,req:{traitrise:3},pm:()=>14,cd:()=>7,val:n=>1.2+n*.2,dit:n=>pc(1.2+n*.2)+', à terre '+(1+n*.4).toFixed(1).replace('.',',')+' s, et reçoit '+n*6+' % de dégâts en plus 10 s'},
  fumee:{nom:'Bombe fumigène',signe:'●',classe:'Détrousseur',type:'a',max:5,soi:true,req:{cache:3},pm:n=>18+n*2,cd:()=>12,val:n=>1.2+n*.3,dit:n=>'Tout autour à '+pc(1.2+n*.3)+', étourdit 1,5 s et te cache 4 s'},
  maindor:{nom:'Main d\'or',signe:'¥',classe:'Détrousseur',type:'p',max:10,req:{larcin:5},dit:n=>n*2+' % de chances de voler à chaque coup'},
  finelame:{nom:'Fine lame',signe:'†',classe:'Détrousseur',type:'p',max:10,dit:n=>'+'+n*4+' d\'attaque'},
  // Forgefeu
  enclume:{nom:'Coup d\'enclume',signe:'▼',classe:'Forgefeu',type:'a',max:10,portee:2,req:{charrette:5},pm:n=>12+n,cd:()=>4.5,val:n=>1.3+n*.22,dit:n=>'Fait trembler 2 cases à '+pc(1.3+n*.22)+', assomme'},
  fievre:{nom:'Fièvre du métal',signe:'»',classe:'Forgefeu',type:'a',max:10,soi:true,allie:true,pm:n=>20+n*2,cd:()=>5,val:()=>.3,duree:n=>30+n*15,dit:n=>'Attaque 30 % plus vite pendant '+(30+n*15)+' s'},
  trempe:{nom:'Trempe ardente',signe:'^',classe:'Forgefeu',type:'a',max:10,soi:true,req:{fievre:3},pm:n=>18+n*2,cd:()=>5,val:n=>.08+n*.02,duree:n=>30+n*12,dit:n=>'Arme de feu et +'+pc(.08+n*.02)+' de dégâts pendant '+(30+n*12)+' s'},
  metal:{nom:'Science du métal',signe:'#',classe:'Forgefeu',type:'p',max:10,dit:n=>'+'+n*4+' d\'attaque, +'+n*2+' de précision'},
  maitre:{nom:'Maître forgeron',signe:'▲',classe:'Forgefeu',type:'p',max:10,dit:n=>'+'+n+' % de réussite à la forge'},
  // Distilleur
  acide:{nom:'Fiole d\'acide',signe:'⌄',classe:'Distilleur',type:'a',max:10,brut:true,portee:6,req:{ferraille:5},pm:n=>14+n,cd:()=>2.8,val:n=>1.3+n*.26,dit:n=>pc(1.3+n*.26)+', ignore la défense'},
  gregeois:{nom:'Feu grégeois',signe:'♨',classe:'Distilleur',type:'a',max:10,el:'feu',portee:6,req:{acide:3},pm:n=>18+n*2,cd:()=>8,val:n=>.4+n*.07,dit:n=>'Un brasier de 6 s : '+pc(.4+n*.07)+' toutes les demi-secondes'},
  vorace:{nom:'Graine vorace',signe:'Ψ',classe:'Distilleur',type:'a',max:5,el:'terre',soi:true,pm:n=>20+n*2,cd:()=>14,val:n=>.7+n*.15,dit:n=>'Une plante crache pendant 20 s sur les monstres proches à '+pc(.7+n*.15)},
  elixir:{nom:'Élixirs',signe:'!',classe:'Distilleur',type:'p',max:10,dit:n=>'Tes potions rendent '+n*8+' % de plus'},
  econome:{nom:'Main légère',signe:'∞',classe:'Distilleur',type:'p',max:10,dit:n=>n*5+' % de chances de ne pas user la potion'}
};
const DEBUT={'Épéiste':'frappe',Mage:'givre',Archer:'double',Briselame:'estoc',Gardelune:'croix',Tempestaire:'blizzard',Runiste:'neant',Veilleur:'rapace',Chantevent:'salve',Sourcier:'lueur',Larron:'venin',Colporteur:'obole',Auroral:'aurore','Ascète':'rafale',Ombrelame:'danse','Détrousseur':'traitrise',Forgefeu:'enclume',Distilleur:'acide'};
const nc=id=>P.comp[id]||0;
/* points : 1 par niveau de métier ; acquis = ceux des métiers précédents ; la première attaque de chaque classe est offerte */
const offerts=()=>(P.job!=='Novice'?1:0)+(superieure()?1:0)+(JOBS[P.job].haute?1:0);
const ptsComp=()=>{let u=0;for(const k in P.comp)u+=P.comp[k];return Math.max(0,P.acquis+P.jl-1+(P.job==='Novice'?1:0)+offerts()-u)};
const mienne=id=>{const c=COMP[id].classe;return c==='Novice'||c===P.job||c===JOBS[P.job].base||!!JOBS[P.job].haute&&c===JOBS[P.job].haute};
const ouverte=id=>{if(!mienne(id))return false;for(const r in COMP[id].req||{})if(nc(r)<COMP[id].req[r])return false;return true};
function apprendre(id){const c=COMP[id];if(ptsComp()<1||!ouverte(id)||nc(id)>=c.max)return false;P.comp[id]=nc(id)+1;if(c.type==='a'&&!P.barre.includes(id)){const i=P.barre.indexOf(null);if(i>=0)P.barre[i]=id}return true}
/* place une compétence sur un bouton ; si elle y était ailleurs, les deux boutons s'échangent */
function placer(id,i){const j=P.barre.indexOf(id);if(j>=0)P.barre[j]=P.barre[i];P.barre[i]=id}
/* la première attaque de chaque classe traversée est toujours là */
function initComp(){if(P.job==='Novice'){if(!Object.keys(P.comp).length){P.comp.soin=1;P.barre[0]='soin'}return}
  [metier(),JOBS[P.job].haute,P.job].forEach((j,i)=>{const a=j&&DEBUT[j];if(!a||nc(a))return;P.comp[a]=1;if(!P.barre.includes(a)){const l=P.barre.indexOf(null);placer(a,i&&l>=0?l:0)}})}
const cdDe=id=>COMP[id].cd(nc(id))*(1-effet('hymne')),pmDe=id=>Math.round(COMP[id].pm(nc(id))*(1-bon('cout')));
const effet=k=>P.effets[k]&&P.effets[k].t>0?P.effets[k].v:0;

/* ================= Règles de combat, à la Ragnarok (avant Renewal), sans affichage ================= */
/* --- classes : base = première classe ; pv, pm = croissance ; metier() = première classe du héros --- */
const metier=j=>(JOBS[j||P.job].base)||(j||P.job),superieure=()=>!!JOBS[P.job].base,
  /* vrai aussi pour la haute classe qui en vient */ estJob=j=>P.job===j||JOBS[P.job].haute===j;
/* --- stats : de plus en plus chères, comme dans Ragnarok --- */
const coutStat=x=>Math.floor((x-1)/10)+2,ptsDuNiveau=l=>{let s=P.haut?PARCOURS.stats:48;for(let x=1;x<l;x++)s+=Math.floor(x/5)+3;return s};
const NIV_MAX=99,JOB_MAX=j=>j==='Novice'?10:JOBS[j].haute?PARCOURS.metierHaut:50,JOB_CHANGE=40;
const needJob=l=>P.job==='Novice'?5+4*l:Math.round((P.haut?PARCOURS.xp:1)*DUR.metier*(superieure()?26:6.5)*Math.pow(l,1.6));
function monterStat(k){const c=coutStat(P.st[k]);if(P.pts<c||P.st[k]>=99)return false;P.pts-=c;P.st[k]++;return true}
/* --- éléments : dégâts de l'attaque (ligne) contre l'élément du monstre (colonne), table de niveau 1 --- */
const ELEMENTS={neutre:['Neutre','#d8d8d0'],eau:['Eau','#6fb4ff'],terre:['Terre','#c49a5a'],feu:['Feu','#ff7a3c'],vent:['Vent','#9fe86a'],poison:['Poison','#b06ad8'],sacre:['Sacré','#fff0a8'],ombre:['Ombre','#7a6a9a'],spectre:['Spectre','#a8d8e8'],mort:['Mort','#8a9a7a']};
const ORDRE=Object.keys(ELEMENTS),TABLE={
  neutre:[100,100,100,100,100,100,100,100,70,100],eau:[100,25,100,150,90,100,75,100,100,100],terre:[100,100,25,90,150,100,75,100,100,100],feu:[100,90,150,25,100,100,75,100,100,125],vent:[100,175,90,100,25,100,75,100,100,100],
  poison:[100,100,125,125,125,0,75,50,100,0],sacre:[100,100,100,100,100,100,0,125,75,150],ombre:[100,100,100,100,100,50,125,0,75,0],spectre:[70,100,100,100,100,100,75,75,125,100],mort:[100,100,100,100,100,50,100,0,100,0]};
const contreElement=(a,d)=>TABLE[a][ORDRE.indexOf(d)]/100,faible=d=>['eau','terre','feu','vent'].reduce((b,e)=>contreElement(e,d)>contreElement(b,d)?e:b,'feu');
/* --- taille : petit, moyen, grand --- */
const GABARIT={petit:0,moyen:1,grand:2},RACES={plante:'plante',bete:'bête',esprit:'esprit',mineral:'minéral'};
const TYPE_ARME={dague:'dague',epee:'epee',large:'lourde',runique:'lourde',baton:'baton',croissant:'baton',astral:'baton',arc:'arc',courbe:'arc',lune:'arc',sceptre:'baton',soleil:'baton',jumelles:'dague',griffes:'dague',hache:'hache',marteau:'hache',poings:'poings'};
const TAILLE={dague:[1,.75,.5],epee:[.75,1,.75],lourde:[.75,.75,1],baton:[1,1,1],arc:[1,1,.75],hache:[.65,.85,1.05],poings:[1,.9,.7],mains:[1,1,1]},DELAI={dague:.82,epee:.95,lourde:1.08,baton:1.1,arc:1,hache:1.05,poings:.74,mains:.8};
const typeDe=q=>TYPE_ARME[q.v.arme]||'mains';
const typeArme=()=>{const a=P.eq.arme&&EQUIP[P.eq.arme];return a?TYPE_ARME[a.v.arme]||'mains':'mains'};
const elArme=()=>{const s=P.effets.sceau;if(s&&s.t>0)return s.v;for(const k of ['acc1','acc2','arme']){const q=P.eq[k]&&EQUIP[P.eq[k]];if(q&&q.el)return q.el}return 'neutre'};
const elMob=m=>m.gel>0?'eau':m.d.el;
/* --- exemplaires : amélioration r et cartes c de chaque pièce possédée --- */
const objet=id=>P.objets[id]||(P.objets[id]={r:0,c:[]}),amelio=id=>P.objets[id]?P.objets[id].r:0,cartes=id=>P.objets[id]?P.objets[id].c:[];
const fentes=id=>{const q=EQUIP[id];return q.f!==undefined?q.f:q.empl==='arme'?(q.nw===1?3:q.nw<4?2:1):q.empl==='milieu'||q.empl==='bouche'?0:1};
const forgeable=id=>['arme','armure','tete','bouclier','cape','pieds'].includes(EQUIP[id].empl);
const parPlus=[0,2,3,5,7],defPlus=r=>{let s=0;for(let i=0;i<r;i++)s+=Math.floor((4+i)/4);return s};
const nomPiece=id=>(amelio(id)?'+'+amelio(id)+' ':'')+EQUIP[id].nom;
const portees=()=>{const L=[];for(const k in P.eq)if(P.eq[k])L.push(P.eq[k]);return L},cartesPortees=()=>portees().flatMap(cartes).map(c=>ITEMS[c]);
const vaCarte=(c,id)=>{const e=ITEMS[c].empl;return e===EQUIP[id].empl&&cartes(id).length<fentes(id)};
function inserer(c,id){const i=P.cards.indexOf(c);if(i<0||!P.inv.includes(id)||!vaCarte(c,id))return false;P.cards.splice(i,1);objet(id).c.push(c);return true}
/* --- forge : sûre jusqu'à un seuil, puis la pièce peut casser avec ses cartes --- */
const SUR=[4,7,6,5,4],CHANCE=[[1,1,1,1,.6,.4,.4,.2,.2,.09],[1,1,1,1,1,1,1,.6,.4,.19],[1,1,1,1,1,1,.6,.4,.2,.19],[1,1,1,1,1,.6,.5,.2,.2,.19],[1,1,1,1,.6,.4,.4,.2,.2,.09]],FRAIS=[60,20,60,200,500];
const rang=id=>EQUIP[id].empl==='arme'?EQUIP[id].nw:0,minerai=id=>rang(id)?'fer':'ecaille';
function forger(id,h){if(!forgeable(id)||!P.inv.includes(id)||amelio(id)>=10)return null;const g=rang(id),m=minerai(id);if((P.mats[m]||0)<1||P.zen<FRAIS[g])return null;P.mats[m]--;P.zen-=FRAIS[g];const o=objet(id);
  if((h===undefined?Math.random():h)<CHANCE[g][o.r]+nc('maitre')*.01){o.r++;return 'ok'}
  P.inv.splice(P.inv.indexOf(id),1);delete P.objets[id];for(const k in P.eq)if(P.eq[k]===id)P.eq[k]=null;return 'casse'}
/* --- valeurs du héros --- */
const carre=(v,n)=>Math.floor(v/n)**2;
const forceStat=()=>{const F=stat('FOR'),D=stat('DEX'),c=Math.floor(stat('CHA')/5);return metier()==='Archer'||metier()==='Tirepoudre'?D+carre(D,10)+Math.floor(F/5)+c:F+carre(F,10)+Math.floor(D/5)+c};
const forceArme=()=>{const a=P.eq.arme;return bonus('atk')+(a?amelio(a)*parPlus[rang(a)]:0)+nc('lame')*4+(nc('archet')+nc('crocs')+nc('finelame')+nc('metal'))*4+nc('poingsfer')*5+bon('atk')};
const magie=()=>{const I=stat('INT'),a=P.eq.arme;return I+(carre(I,7)+carre(I,5))/2+bonus('mag')+bon('mag')+(nc('savoir')+nc('clarte'))*3+(a&&typeArme()==='baton'?amelio(a)*parPlus[rang(a)]:0)};
const mage=()=>metier()==='Mage'||metier()==='Sourcier'&&!estJob('Ascète')||estJob('Passâme');
const precision=()=>P.lvl+stat('DEX')+bonus('prec')+nc('metal')*2,esquive=()=>P.lvl+stat('AGI')+bonus('esq')+nc('leste')*3+nc('flot')*2+bon('esq'),parfaite=()=>1+stat('CHA')/10;
const defVit=()=>Math.floor(stat('VIT')*.8)+nc('egard')*2,resist=k=>cartesPortees().reduce((s,c)=>s+(c.res&&c.res[k]||0),resVille(k));
const incant=id=>{const c=COMP[id];return c.inc?c.inc(nc(id))*Math.max(0,1-stat('DEX')/150)*(1-nc('elan')*.05)*(1-nc('canal')*.04)*(1-bon('inc'))*(1-effet('hymne')):0};
/* chance de toucher un monstre, chance qu'il te touche (nb : combien t'entourent) */
const touche=m=>clamp(80+precision()-m.d.esq,5,100)/100,toucheMob=(m,nb)=>clamp(80+m.d.prec-esquive()*(1-Math.max(0,(nb||1)-2)*.1),5,95)/100;
/* dégâts infligés : brut = attaque du héros × compétence ; rend aussi l'efficacité de l'élément */
function degats(m,brut,crit,id){const c=id?COMP[id]:null,mg=c&&c.mag!==undefined?c.mag:mage(),el=(c&&c.el)||(c&&c.mag?'neutre':elArme()),ef=contreElement(el,elMob(m));let d=brut;
  if(!mg){const s=forceStat(),w=forceArme();d*=(s+w*TAILLE[typeArme()][GABARIT[m.d.gab]])/Math.max(1,s+w);
    const g={};for(const q of cartesPortees())for(const k in q.contre||{})g[k]=(g[k]||0)+q.contre[k];for(const k of [m.d.race,m.d.gab,elMob(m),m.d.boss?'boss':''])if(g[k])d*=1+g[k]/100}
  if(m.d.race==='bete')d*=1+(nc('bestiaire')+nc('traque'))*.04;if(m.d.race==='plante')d*=1+nc('traque')*.04;if(m.d.gab==='grand'&&!mg)d*=1+nc('poigne')*.05+nc('gibier')*.04;
  if(m.fragT>0)d*=1+m.frag;
  d*=ef;if(!(c&&c.brut)&&(!crit||id)){const D=mg?m.d.mdf:m.d.def;d=d*(1-Math.min(80,D)/100)-m.d.niv*(mg?.15:.3)}
  return {d:ef===0?0:Math.max(1,Math.round(d)),ef,el,mg}}
/* dégâts reçus */
const recus=m=>{let a=m.d.atk*rnd(.85,1.15);a*=1-Math.min(75,defense())/100;a*=1-Math.min(80,resist(m.d.race)+resist(m.d.el)+nc('foi')*(m.d.el==='ombre'||m.d.el==='mort'?5:1))/100;a*=(1-bon('red'))*(1-effet('grace'))*(1-effet('rempart'));return Math.max(1,Math.round(a-defVit()))};
/* expérience : de base et de métier */
function gagner(xp,jx){if(effet('repos')){xp=Math.round(xp*(1+effet('repos')/100));jx=Math.round(jx*(1+effet('repos')/100))}let b=0,j=0;if(P.lvl<NIV_MAX){P.xp+=xp;while(P.lvl<NIV_MAX&&P.xp>=need(P.lvl)){P.xp-=need(P.lvl);P.pts+=Math.floor(P.lvl/5)+3;P.lvl++;b++}}
  if(P.jl<JOB_MAX(P.job)){P.jx+=jx;while(P.jl<JOB_MAX(P.job)&&P.jx>=needJob(P.jl)){P.jx-=needJob(P.jl);P.jl++;j++}if(P.jl>=JOB_MAX(P.job))P.jx=0}return {b,j}}
/* la mort coûte une part du niveau en cours, jamais un niveau ni un objet ; les débutants n'y perdent rien */
function perdreXp(){if(P.essai||P.job==='Novice'||P.lvl<DUR.mortNiv)return 0;const n=Math.min(P.xp,Math.round(need(P.lvl)*DUR.mort));P.xp-=n;return n}
/* dépense les points de stats selon la classe */
function repartir(){const S={'Épéiste':['FOR','DEX','VIT','AGI'],Mage:['INT','DEX','VIT'],Archer:['DEX','AGI','CHA','VIT'],Novice:['FOR','AGI','VIT','DEX'],Sourcier:['INT','DEX','VIT'],Larron:['FOR','AGI','DEX','CHA'],Colporteur:['FOR','VIT','DEX','AGI'],'Ascète':['FOR','AGI','DEX','VIT'],Tirepoudre:['DEX','AGI','CHA','VIT'],Voltigeur:['FOR','AGI','DEX','VIT']}[estJob('Ascète')?'Ascète':estJob('Passâme')?'Mage':metier()];for(let g=0;g<700;g++)monterStat(S[g%7<3?0:g%7<5?1:g%7<6?2:S.length-1])}
const PREMIERES=['Épéiste','Mage','Archer','Sourcier','Larron','Colporteur'];
const evolutions=()=>P.job==='Novice'?(P.jl<10?[]:P.haut?[metier(P.voie)]:PREMIERES):superieure()||P.jl<JOB_CHANGE?[]:Object.keys(JOBS).filter(j=>JOBS[j].base===P.job&&(P.haut?JOBS[j].haute===P.voie:!JOBS[j].haute));
function changerMetier(j){if(!evolutions().includes(j))return false;P.acquis+=P.jl-1+(P.job==='Novice'?1:0);P.job=j;P.jl=1;P.jx=0;if(estJob('Ascète')||estJob('Passâme')){for(const k in P.st)P.st[k]=1;P.pts=ptsDuNiveau(P.lvl)}doter(j);initComp();return true}
/* une partie d'avant ce système : stats rendues, niveau de métier déduit, cartes posées sur l'équipement porté */
function convertir(){for(const k in P.st)P.st[k]=1;P.pts=ptsDuNiveau(P.lvl);if(P.job==='Novice'){P.jl=Math.min(10,P.lvl*3);P.acquis=0}else{P.jl=clamp(P.lvl,1,50);P.acquis=10}P.jx=0;for(const c of P.cards.slice()){const id=portees().find(i=>vaCarte(c,i));if(id)inserer(c,id)}}

/* ================= Le parcours : épreuve, classe, classe supérieure, niveau 99, renaissance, haute classe =================
   Règles et données, sans affichage. Noms PROVISOIRES : ils se changent ici.
   Novice, niveau de métier 10 : une épreuve donne la première classe. Niveau de métier 40 à 50 : choix entre deux classes.
   Niveau 99 et métier 50 : renaissance. On refait le même chemin, plus fort ; la haute classe est fixée par la voie de la première vie. */
const PARCOURS={niveau:99,metier:50,stats:100,vie:.25,xp:1.25,metierHaut:70};
/* une haute classe garde la portée, les PV et les PM de la classe dont elle vient, un peu augmentés */
const haute=(nom,de,col,glyph,ico,desc)=>{const o=JOBS[de];JOBS[nom]={base:o.base,haute:de,range:o.range,col,glyph,ico,pv:o.pv*1.12,pm:o.pm*1.1,desc}};
haute('Brisemonde','Briselame','#ff5a3c','‡','epee','La lame qui traverse tout, et une fureur qui ne retombe pas.');
haute('Hautelune','Gardelune','#fff6c8','†','bouclier','Un bouclier qui ricoche, un rempart qui rend les coups.');
haute('Cataclyste','Tempestaire','#9ab8ff','*','eclair','Plie la gravité elle-même. Un sort amplifié peut tout finir.');
haute('Archirune','Runiste','#d8b0ff','§','rune','Enferme l\'ennemi dans ses runes, et écrit chaque sort deux fois.');
haute('Hautregard','Veilleur','#d8f07a','}','oeil','Un seul trait, de très loin, à travers toute la meute.');
haute('Maestral','Chantevent','#ffb0e0','♪','note','Une musique qui enfle, et des odes qui portent tout le groupe.');
haute('Séraphin','Auroral','#fffbe8','☼','lumiere','La lumière qui juge, et la grâce qui protège les siens.');
haute('Ascendant','Ascète','#ffd06a','☯','poing','Le poing du tigre. Son souffle ne s\'épuise jamais.');
haute('Nuitlame','Ombrelame','#a08cff','∦','griffes','Des lames lancées depuis la nuit, et un venin mortel.');
haute('Insaisissable','Détrousseur','#f0a0b0','¿','crane','Il est partout à la fois. Ses sosies frappent, lui vole.');
haute('Maîtreforge','Forgefeu','#ff9050','⚒','marteau','La charrette lancée à pleine vitesse, et l\'arme chauffée à blanc.');
haute('Philosophal','Distilleur','#c8f07a','⚗','fiole','L\'eau qui dissout tout, et des élixirs qui pleuvent.');
/* les talents ; bon : ce que chaque niveau d'un passif ajoute (pv, sp, red, dgt, vit, inc, cout, soin en part ; le reste en points) */
Object.assign(COMP,{
  perce:{nom:'Percée du monde',signe:'➤',classe:'Brisemonde',type:'a',max:10,portee:5,req:{estoc:5},pm:n=>16+n*2,cd:()=>3,val:n=>2.6+n*.55,dit:n=>'Traverse 6 cases à '+pc(2.6+n*.55)},
  furie:{nom:'Fureur rouge',signe:'!',classe:'Brisemonde',type:'a',max:10,soi:true,req:{frenesie:3},pm:n=>26+n*3,cd:()=>40,val:n=>.15+n*.04,duree:n=>20+n*3,dit:n=>'+'+pc(.15+n*.04)+' de dégâts, attaque 30 % plus vite, '+(20+n*3)+' s'},
  sangfroid:{nom:'Sang-froid',signe:'◆',classe:'Brisemonde',type:'p',max:10,bon:{red:.01,pv:.015},dit:n=>'-'+n+' % de dégâts reçus, +'+(n*1.5).toString().replace('.',',')+' % de PV'},
  ricochet:{nom:'Ricochet d\'argent',signe:'◉',classe:'Hautelune',type:'a',max:10,portee:6,ecu:true,req:{jet:5},pm:n=>14+n,cd:()=>3,val:n=>.7+n*.17,dit:n=>'5 rebonds du bouclier à '+pc(.7+n*.17)+'. Demande un bouclier'},
  rempart:{nom:'Rempart de lune',signe:'▣',classe:'Hautelune',type:'a',max:10,soi:true,req:{parade:3},pm:n=>24+n*3,cd:()=>25,val:n=>.08+n*.022,duree:n=>30+n*4,dit:n=>'Reçoit '+pc(.08+n*.022)+' de dégâts en moins et en renvoie le double, '+(30+n*4)+' s'},
  serment:{nom:'Serment',signe:'✧',classe:'Hautelune',type:'p',max:10,bon:{VIT:1,red:.005},dit:n=>'+'+n+' VIT, -'+(n/2).toString().replace('.',',')+' % de dégâts reçus'},
  gravite:{nom:'Puits de gravité',signe:'◎',classe:'Cataclyste',type:'a',max:10,mag:true,el:'neutre',brut:true,portee:7,inc:()=>2,req:{astres:5},pm:n=>44+n*4,cd:()=>10,val:n=>.4+n*.11,dit:n=>'5 s sur 3 cases : '+pc(.4+n*.11)+' deux fois par seconde, ignore la défense'},
  ampli:{nom:'Amplification',signe:'△',classe:'Cataclyste',type:'a',max:10,soi:true,req:{canal:3},pm:n=>12+n*2,cd:()=>9,val:n=>.1+n*.05,duree:()=>30,dit:n=>'Ton prochain sort : +'+pc(.1+n*.05)+' de dégâts'},
  oeilcyclone:{nom:'Œil du cyclone',signe:'○',classe:'Cataclyste',type:'p',max:10,bon:{mag:4,inc:.02},dit:n=>'+'+n*4+' de magie, -'+n*2+' % d\'incantation'},
  prison:{nom:'Prison de runes',signe:'⌗',classe:'Archirune',type:'a',max:10,mag:true,el:'spectre',portee:7,inc:()=>.5,req:{neant:5},pm:n=>22+n*2,cd:()=>6,val:n=>1.4+n*.32,dit:n=>pc(1.4+n*.32)+', enferme '+(1.5+n*.2).toFixed(1).replace('.',',')+' s, et la cible reçoit '+(10+n*2)+' % de plus pendant 8 s'},
  reecrire:{nom:'Double écriture',signe:'‖',classe:'Archirune',type:'a',max:10,soi:true,req:{echo:3},pm:n=>30+n*3,cd:()=>12,val:n=>.25+n*.045,duree:n=>40+n*6,dit:n=>pc(.25+n*.045)+' de chances qu\'un sort parte deux fois, '+(40+n*6)+' s'},
  marges:{nom:'Notes de marge',signe:'¶',classe:'Archirune',type:'p',max:10,bon:{mag:3,cout:.02},dit:n=>'+'+n*3+' de magie, talents '+n*2+' % moins chers en PM'},
  faille:{nom:'Trait de faille',signe:'⇒',classe:'Hautregard',type:'a',max:10,portee:9,req:{rapace:3},pm:n=>16+n*2,cd:()=>3,val:n=>2.4+n*.5,dit:n=>'Un trait critique qui traverse 11 cases à '+pc(2.4+n*.5)},
  acuite:{nom:'Acuité',signe:'¤',classe:'Hautregard',type:'a',max:10,soi:true,req:{regard:3},pm:n=>18+n*2,cd:()=>20,val:n=>8+n*2,duree:n=>30+n*6,dit:n=>'+'+(8+n*2)+' % de critiques et +'+(5+n*2)+' % de dégâts, '+(30+n*6)+' s'},
  courant:{nom:'Courant porteur',signe:'≈',classe:'Hautregard',type:'p',max:10,bon:{AGI:1,DEX:1},dit:n=>'+'+n+' AGI, +'+n+' DEX'},
  crescendo:{nom:'Crescendo',signe:'≋',classe:'Maestral',type:'a',max:10,portee:7,req:{salve:5},pm:n=>24+n*2,cd:()=>5,val:n=>.8+n*.19,dit:n=>'3 vagues de plus en plus larges : '+pc(.8+n*.19)+' chacune'},
  ode:{nom:'Ode aux vaillants',signe:'♫',classe:'Maestral',type:'a',max:10,soi:true,allie:true,req:{hymne:5},pm:n=>26+n*3,cd:()=>12,val:n=>.06+n*.022,duree:()=>60,dit:n=>'+'+pc(.06+n*.022)+' de dégâts et +'+Math.round(3+n)+' % de critiques pendant 60 s'},
  justesse:{nom:'Oreille absolue',signe:'♪',classe:'Maestral',type:'p',max:10,bon:{DEX:1,crit:1},dit:n=>'+'+n+' DEX, +'+n+' % de critiques'},
  verdict:{nom:'Verdict',signe:'☀',classe:'Séraphin',type:'a',max:10,mag:true,el:'sacre',portee:7,inc:()=>1.1,req:{aurore:3},pm:n=>26+n*3,cd:()=>4,val:n=>2.6+n*.55,dit:n=>'Une colonne de lumière à '+pc(2.6+n*.55)+', la moitié autour'},
  grace:{nom:'Grâce',signe:'◊',classe:'Séraphin',type:'a',max:10,soi:true,allie:true,req:{egide:3},pm:n=>24+n*3,cd:()=>8,val:n=>.15+n*.025,duree:n=>40+n*8,dit:n=>'-'+pc(.15+n*.025)+' de dégâts reçus pendant '+(40+n*8)+' s'},
  source:{nom:'Source claire',signe:'○',classe:'Séraphin',type:'p',max:10,bon:{mag:3,cout:.02},dit:n=>'+'+n*3+' de magie, talents '+n*2+' % moins chers en PM'},
  tigre:{nom:'Poing du tigre',signe:'✹',classe:'Ascendant',type:'a',max:10,portee:2,req:{rafale:5},pm:n=>18+n*2,cd:()=>3,val:n=>2.2+n*.45,dit:n=>'Tout sur 2 cases devant toi à '+pc(2.2+n*.45)+', repousse'},
  souffles:{nom:'Cinq souffles',signe:'∞',classe:'Ascendant',type:'a',max:10,soi:true,req:{dragon:3},pm:()=>1,cd:()=>30,val:n=>.25+n*.05,dit:n=>'Rend '+pc(.25+n*.05)+' de tes PM, et +15 % de critiques pendant 12 s'},
  coeuracier:{nom:'Cœur d\'acier',signe:'■',classe:'Ascendant',type:'p',max:10,bon:{atk:4,pv:.01},dit:n=>'+'+n*4+' d\'attaque, +'+n+' % de PV'},
  minuit:{nom:'Lames de minuit',signe:'⁂',classe:'Nuitlame',type:'a',max:10,portee:8,req:{griffe:3},pm:n=>18+n*2,cd:()=>3.2,val:n=>.6+n*.12,dit:n=>'7 lames lancées de loin à '+pc(.6+n*.12)},
  mortel:{nom:'Venin mortel',signe:'☠',classe:'Nuitlame',type:'a',max:10,soi:true,req:{toxines:3},pm:n=>30+n*3,cd:()=>45,val:n=>.2+n*.05,duree:n=>25+n*3,dit:n=>'+'+pc(.2+n*.05)+' de dégâts, et chaque coup empoisonne, '+(25+n*3)+' s'},
  mainnoire:{nom:'Seconde main',signe:'∧',classe:'Nuitlame',type:'p',max:10,bon:{vit:.01,crit:1},dit:n=>'Attaque '+n+' % plus vite, +'+n+' % de critiques'},
  sosies:{nom:'Valse des sosies',signe:'⋈',classe:'Insaisissable',type:'a',max:10,portee:5,req:{traitrise:5},pm:n=>20+n*2,cd:()=>4,val:n=>.8+n*.17,dit:n=>'5 sosies traversent la cible à '+pc(.8+n*.17)+' chacun'},
  depouille:{nom:'Mise à nu',signe:'⊖',classe:'Insaisissable',type:'a',max:10,portee:1,req:{croche:3},pm:n=>18+n,cd:()=>10,val:n=>1.5+n*.2,dit:n=>pc(1.5+n*.2)+', et la cible reçoit '+(12+n*3)+' % de dégâts en plus 12 s'},
  instinct:{nom:'Instinct',signe:'≈',classe:'Insaisissable',type:'p',max:10,bon:{AGI:1,esq:2},dit:n=>'+'+n+' AGI, +'+n*2+' d\'esquive'},
  convoi:{nom:'Charrette folle',signe:'⊞',classe:'Maîtreforge',type:'a',max:10,portee:2,frais:n=>n*25,req:{enclume:5},pm:n=>20+n*2,cd:()=>4,val:n=>3+n*.65,dit:n=>pc(3+n*.65)+' sur tout ce qu\'elle percute, coûte '+n*25+' $'},
  surchauffe:{nom:'Surchauffe',signe:'♨',classe:'Maîtreforge',type:'a',max:10,soi:true,req:{trempe:3},pm:n=>26+n*3,cd:()=>30,val:n=>.12+n*.035,duree:n=>40+n*5,dit:n=>'+'+pc(.12+n*.035)+' de dégâts pendant '+(40+n*5)+' s'},
  brasdefer:{nom:'Bras de fer',signe:'Π',classe:'Maîtreforge',type:'p',max:10,bon:{atk:4,pv:.01},dit:n=>'+'+n*4+' d\'attaque, +'+n+' % de PV'},
  regale:{nom:'Eau régale',signe:'⌄',classe:'Philosophal',type:'a',max:10,brut:true,portee:7,req:{acide:5},pm:n=>20+n*2,cd:()=>3.2,val:()=>1.05,nb:n=>2+Math.floor(n/2),dit:n=>(2+Math.floor(n/2))+' fioles à '+pc(1.05)+', ignorent la défense'},
  elixirs:{nom:'Pluie d\'élixirs',signe:'⁘',classe:'Philosophal',type:'a',max:10,soi:true,allie:true,req:{elixir:3},pm:n=>16+n*2,cd:()=>14,val:n=>.12+n*.025,dit:n=>'Rend '+pc(.12+n*.025)+' des PV, puis la moitié peu à peu'},
  grandoeuvre:{nom:'Grand œuvre',signe:'✪',classe:'Philosophal',type:'p',max:10,bon:{atk:2,INT:1,DEX:1},dit:n=>'+'+n*2+' d\'attaque, +'+n+' INT et DEX'}
});
Object.assign(DEBUT,{Brisemonde:'perce',Hautelune:'ricochet',Cataclyste:'gravite',Archirune:'prison',Hautregard:'faille',Maestral:'crescendo','Séraphin':'verdict',Ascendant:'tigre',Nuitlame:'minuit',Insaisissable:'sosies','Maîtreforge':'convoi',Philosophal:'regale'});
/* somme de ce qu'ajoutent les passifs marqués « bon » */
const BONS=Object.keys(COMP).filter(k=>COMP[k].bon);
const bon=k=>{let s=0;for(const id of BONS){const n=P.comp[id];if(n&&COMP[id].bon[k])s+=n*COMP[id].bon[k]}return /^[A-Z]/.test(k)?Math.floor(s):s};

/* --- tenues des hautes classes : l'armure et une cape ou une coiffe, reçues au changement de classe --- */
(function(){const T=(j,i,o)=>Object.assign({},TENUES[j][i],o),A=(id,nom,b,v,j)=>piece(id,'armure',nom,b,v,{pour:[j]}),E='Épéiste';
  const plus=(j,ar,k,id)=>{DEPART[j]={armure:ar};if(k)DEPART[j][k]=id};
  const cape=(id,nom,b,c1,c3,j,o)=>piece(id,'cape',nom,b,Object.assign({c1,c2:c1,c3,cuir:c1,metal:c3,cape:c1,plastron:2,runes:null},o),{pour:[j]}),tete=(id,nom,b,o,j)=>piece(id,'tete',nom,b,o,{pour:[j]});
  A('h-brise','Harnais de Brisemonde',{def:14,FOR:5,hp:120},T(E,2,{c1:'#5a1014',c2:'#1c0c10',c3:'#ffc46a',metal:'#d8a070',pant:'#1c1016',runes:'#ff4a24',cape:null}),'Brisemonde');cape('h-brise-c','Cape de Brisemonde',{def:4,atk:15},'#7a1418','#ffb04a','Brisemonde',{runes:'#ff4a24'});plus('Brisemonde','h-brise','cape','h-brise-c');
  A('h-lune','Cuirasse de Hautelune',{def:17,VIT:5,hp:160},T(E,1,{c1:'#f6f4ff',c2:'#c8b070',c3:'#fff0b0',metal:'#fff6e0',pant:'#8a90b8',runes:'#fff0a8',cape:null}),'Hautelune');cape('h-lune-c','Cape de Hautelune',{def:5,hp:80},'#dfe6ff','#ffe08a','Hautelune');plus('Hautelune','h-lune','cape','h-lune-c');
  A('h-cata','Robe de Cataclyste',{def:7,mag:32,sp:90},T('Mage',2,{c1:'#e8ecff',c2:'#2438a0',c3:'#7ad8ff',lueur:'#6ac8ff',pant:'#18286a',cape:null,metal:'#bcd4ff'}),'Cataclyste');cape('h-cata-c','Manteau d\'orage',{def:3,INT:4},'#1c2c80','#8fe0ff','Cataclyste');plus('Cataclyste','h-cata','cape','h-cata-c');
  A('h-rune','Robe d\'Archirune',{def:8,INT:5,sp:80,mag:12},T('Mage',2,{c1:'#3a1a5c',c2:'#e8d0ff',c3:'#ffd98a',lueur:'#e08aff',pant:'#2a1244',cape:null,metal:'#e8c078'}),'Archirune');tete('h-rune-t','Mitre d\'Archirune',{INT:4,sp:30},{c1:'#4a2470',c2:'#2a1244',c3:'#ffd98a',cuir:'#2a1244',metal:'#ffd98a',chapeau:'mitre',lueur:'#e08aff'},'Archirune');plus('Archirune','h-rune','tete','h-rune-t');
  A('h-regard','Veste de Hautregard',{def:10,DEX:5,crit:5},T('Archer',2,{c1:'#2c4a34',c2:'#c8b070',c3:'#e8ffa0',cuir:'#3a2c1c',pant:'#26301c',epaules:3,metal:'#e8d090',foulard:null,cape:null}),'Hautregard');cape('h-regard-c','Cape de plumes',{def:3,AGI:4},'#5a6a34','#e8ffa0','Hautregard');plus('Hautregard','h-regard','cape','h-regard-c');
  A('h-maestral','Habit de Maestral',{def:9,AGI:3,DEX:4},T('Archer',2,{c1:'#fff0f8',c2:'#a82c74',c3:'#ffd98a',cuir:'#5c2448',pant:'#5a1c48',foulard:'#ff8ac8',metal:'#ffd98a',cape:null}),'Maestral');tete('h-maestral-t','Feutre de Maestral',{DEX:3,crit:4},{c1:'#a82c74',c2:'#5a1c48',c3:'#ffe9a8',cuir:'#5a1c48',metal:'#ffd98a',chapeau:'plume'},'Maestral');plus('Maestral','h-maestral','tete','h-maestral-t');
  A('h-seraphin','Chasuble de Séraphin',{def:9,mag:26,sp:100},T('Sourcier',2,{c1:'#ffffff',c2:'#c84a4a',c3:'#ffe08a',cape:null,lueur:'#fff0a8',pant:'#d8c8a8',metal:'#ffe9a8'}),'Séraphin');piece('h-seraphin-x','acc','Ailes de Séraphin',{INT:4,sp:40},{ailes:'#fffaf0'},{pour:['Séraphin']});plus('Séraphin','h-seraphin','acc2','h-seraphin-x');
  A('h-ascendant','Tenue d\'Ascendant',{def:13,FOR:5,AGI:2},T('Larron',0,{c1:'#fff4dc',c2:'#c8501c',c3:'#ffd35a',cuir:'#7a3418',pant:'#c8501c',foulard:'#ff8a2c',epaules:4,metal:'#ffe08a',chapeau:null}),'Ascendant');cape('h-ascendant-c','Étole du tigre',{def:3,FOR:3},'#d8641c','#fff0c4','Ascendant');plus('Ascendant','h-ascendant','cape','h-ascendant-c');
  A('h-nuit','Habit de Nuitlame',{def:11,AGI:5,crit:6},T('Larron',2,{c1:'#14101f',c2:'#4a1830',c3:'#c8a0ff',pant:'#100c1a',metal:'#9a8cd0',cape:null,runes:'#a07aff'}),'Nuitlame');cape('h-nuit-c','Voile de Nuitlame',{def:3,esq:10},'#241a40','#a08cff','Nuitlame');plus('Nuitlame','h-nuit','cape','h-nuit-c');
  A('h-insaisi','Manteau d\'Insaisissable',{def:11,AGI:4,CHA:4},T('Larron',1,{c1:'#2c2434',c2:'#d8506a',c3:'#ffe0c8',cuir:'#3a2028',pant:'#241c2a',metal:'#e8b0a8',cape:null}),'Insaisissable');tete('h-insaisi-t','Feutre d\'Insaisissable',{AGI:3,CHA:3},{c1:'#2c2434',c2:'#1c1622',c3:'#ff7a90',cuir:'#1c1622',metal:'#e8b0a8',chapeau:'plume'},'Insaisissable');plus('Insaisissable','h-insaisi','tete','h-insaisi-t');
  A('h-forge','Armure de Maîtreforge',{def:16,FOR:5,hp:100},T('Colporteur',2,{c1:'#2c2422',c2:'#c84a1c',c3:'#ffc46a',metal:'#e8a060',pant:'#241c1a',hotte:null,runes:'#ff5a1c',plastron:2,epaules:2}),'Maîtreforge');cape('h-forge-c','Tablier de braise',{def:4,atk:15},'#8a2c14','#ffb04a','Maîtreforge',{runes:'#ff7a2c'});plus('Maîtreforge','h-forge','cape','h-forge-c');
  A('h-philo','Blouse de Philosophal',{def:10,INT:4,DEX:4,atk:15},T('Colporteur',1,{c1:'#fff8e0',c2:'#3c6a34',c3:'#d8ff8a',pant:'#2c4428',metal:'#e8e0a0',hotte:'#4a6a3c',lueur:'#c8ff6a'}),'Philosophal');piece('h-philo-t','milieu','Verres de Philosophal',{DEX:3,atk:10},{verre:'#c8ff6a',metal:'#e8d890'},{pour:['Philosophal']});plus('Philosophal','h-philo','milieu','h-philo-t');
  for(const k in EQUIP)if(!ITEMS['e:'+k])ITEMS['e:'+k]={name:EQUIP[k].nom,ch:'¤',col:'#ffe08a',card:true,eq:k}})();

/* --- épreuves : une quête à chaque étape, donnée par le Maître des voies, à Clairval ---
   La clé est la classe visée, ou « renaissance ». Dans la deuxième vie, la première classe se regagne par la même épreuve.
   faire : tue (genre), donne (butin), lance (talent), roule (coups esquivés en roulant), nu (monstres vaincus sans arme), or (argent) */
const EPREUVES={
  'Épéiste':{nom:'Tenir debout',faire:['tue','moussu',8],texte:'Les Moussus cognent fort et ne reculent pas. Bats-en huit, et ne recule pas non plus.'},
  Mage:{nom:'Lire la mousse',faire:['donne','spore',5],texte:'La magie commence dans ce que personne ne regarde. Rapporte-moi cinq touffes de mousse, prises aux Moussus.'},
  Archer:{nom:'Plus loin que la lance',faire:['tue','glandin',6],texte:'Les Glandins de la Combe rousse tiennent tout le monde à distance. Bats-en six, et tu sauras faire pareil.'},
  Sourcier:{nom:'Rester en vie',faire:['lance','soin',6],texte:'On ne soigne pas les autres avant de savoir se soigner. Lance Soin six fois, là où tu en as besoin.'},
  Larron:{nom:'Pas là',faire:['roule','',4],texte:'Le meilleur coup est celui qui ne te touche pas. Esquive quatre coups en roulant.'},
  Colporteur:{nom:'La première bourse',faire:['or','',300],texte:'Gagne trois cents pièces et apporte-les-moi. Je les garde : c\'est la leçon.'},
  // classes supérieures
  Briselame:{nom:'Plus lourd que toi',faire:['tue','veilleur',10],texte:'Dans la Lande de cendre, des armures marchent toutes seules. Ouvres-en dix.'},
  Gardelune:{nom:'La lumière sous la cendre',faire:['tue','braisard',12],texte:'Protéger, c\'est aller devant. Les Braisards menacent la route des Cimes. Bats-en douze.'},
  Tempestaire:{nom:'Un morceau d\'hiver',faire:['donne','pic',10],texte:'Rapporte dix pics de Givrelin. Tu apprendras à en faire tomber du ciel.'},
  Runiste:{nom:'Lire sur la glace',faire:['tue','cerf',12],texte:'Les bois des Cerfs de givre portent des runes très anciennes. Affrontes-en douze, et regarde bien.'},
  Veilleur:{nom:'La longue piste',faire:['tue','cerf',14],texte:'Un Cerf de givre t\'entend avant que tu le voies. Suis-en quatorze, jusqu\'au bout.'},
  Chantevent:{nom:'Garder le rythme',faire:['lance','double',50],texte:'Double tir, cinquante fois, sur de vraies cibles. À la cinquantième, tu entendras la musique.'},
  Auroral:{nom:'Repousser la nuit',faire:['lance','lueur',50],texte:'Lance Lueur cinquante fois contre ce qui te menace. La lumière est une habitude.'},
  'Ascète':{nom:'Les mains vides',faire:['nu','',12],texte:'Pose ton sceptre. Retire ton arme, et bats douze monstres sans elle. Commence petit.'},
  Ombrelame:{nom:'Entre deux coups',faire:['roule','',15],texte:'Esquive quinze coups en roulant. À la fin, tu ne les verras plus comme des coups.'},
  'Détrousseur':{nom:'Une somme indécente',faire:['or','',4000],texte:'Quatre mille pièces, sur ma table. Je ne veux pas savoir d\'où elles viennent.'},
  Forgefeu:{nom:'Le feu qui dort',faire:['donne','tison',8],texte:'Une forge se rallume avec des Tisons dormants. Il m\'en faut huit, pris aux Braisards.'},
  Distilleur:{nom:'Première infusion',faire:['donne','nenuphar',14],texte:'Quatorze fleurs de mare. On en tire une goutte d\'essence. Une seule. Voilà le métier.'},
  // la deuxième vie
  renaissance:{nom:'Effacer celui qui efface',faire:['tue','ozmar',1],texte:'{ange} dit que ta page est pleine. Retourne voir {demon}, bats-le une dernière fois, et je l\'ouvrirai à la première ligne.'},
  Brisemonde:{nom:'Tout ce qui est debout',faire:['tue','veilleur',30],texte:'Trente Veilleurs creux. La première vie t\'a appris à les ouvrir. La deuxième, à les traverser.'},
  Hautelune:{nom:'Une seule nuit',faire:['tue','scribe',20],texte:'Vingt Effaceurs de moins, et leurs villages tiendront une nuit de plus. Une nuit, c\'est beaucoup.'},
  Cataclyste:{nom:'Écrire l\'orage',faire:['donne','page',15],texte:'Quinze pages arrachées aux Effaceurs. On va écrire dessus quelque chose de plus fort.'},
  Archirune:{nom:'La langue du vide',faire:['donne','page',15],texte:'Ils effacent. Toi, tu vas lire ce qu\'il reste. Rapporte-moi quinze de leurs pages.'},
  Hautregard:{nom:'Au-dessus de la Marche',faire:['tue','corbeau',30],texte:'Trente Corvencres, en plein vol. Personne ne vise plus haut que ça.'},
  Maestral:{nom:'Plumes et cordes',faire:['donne','plume',15],texte:'Il faut quinze plumes de Corvencre pour accorder ce que tu vas jouer.'},
  'Séraphin':{nom:'Là où il n\'y a plus de lumière',faire:['tue','scribe',20],texte:'Les Effaceurs craignent une seule chose. Va leur montrer. Vingt fois.'},
  Ascendant:{nom:'Encore les mains vides',faire:['nu','',30],texte:'Trente monstres, sans arme. Tu connais déjà la leçon. Cette fois, tu vas l\'aimer.'},
  Nuitlame:{nom:'Rien ne te touche',faire:['roule','',35],texte:'Trente-cinq coups esquivés en roulant. La nuit ne prend pas de coups.'},
  Insaisissable:{nom:'Voler leurs ailes',faire:['donne','plume',15],texte:'Quinze plumes prises à des Corvencres. Ils ne les donnent pas, tu t\'en doutes.'},
  'Maîtreforge':{nom:'Le grand feu',faire:['donne','tison',25],texte:'Vingt-cinq Tisons dormants. Cette forge-là, on ne la rallume qu\'une fois par génération.'},
  Philosophal:{nom:'La dernière goutte',faire:['donne','plaque',15],texte:'Quinze plaques de Veilleur creux, à dissoudre entièrement. Si ça marche, tu sauras tout dissoudre.'}};
const ditEpreuve=j=>{const [k,a,n]=EPREUVES[j].faire;return (k==='tue'?MOBS[a].name:k==='donne'?ITEMS[a].name:k==='lance'?'Lance '+COMP[a].nom:k==='roule'?'Coups esquivés en roulant':k==='nu'?'Monstres vaincus sans arme':'Pièces')+(n>1?' × '+n:'')};
/* étapes ouvertes au héros : les classes possibles, ou la renaissance */
const etapes=()=>peutRenaitre()?['renaissance']:evolutions();
const butEpreuve=()=>EPREUVES[P.epreuve.j].faire[2];
const faitEpreuve=()=>{const [k,a,n]=EPREUVES[P.epreuve.j].faire;return Math.min(n,k==='donne'?P.mats[a]||0:k==='or'?P.zen:P.epreuve.n)};
const epreuveFinie=()=>!!P.epreuve&&faitEpreuve()>=butEpreuve();
function choisirEpreuve(j){if(!etapes().includes(j)||!EPREUVES[j])return false;P.epreuve={j,n:0};return true}
/* appelé par fait() */
function compterEpreuve(k,a){const e=P.epreuve;if(!e)return false;const [g,b,n]=EPREUVES[e.j].faire;
  if(g==='donne')return k==='prend'&&a===b&&(P.mats[a]||0)===n?'fini':false;
  if(e.n>=n)return false;if(g===k&&(g==='roule'||a===b)||g==='nu'&&k==='tue'&&!P.eq.arme){e.n++;return e.n>=n?'fini':true}return false}
/* rend la classe gagnée, « renaissance », ou rien */
function finirEpreuve(){if(!epreuveFinie()||!etapes().includes(P.epreuve.j))return null;const j=P.epreuve.j,[k,a,n]=EPREUVES[j].faire;if(k==='donne')P.mats[a]-=n;if(k==='or')P.zen-=n;P.epreuve=null;return (j==='renaissance'?renaitre():changerMetier(j))?j:null}
const lireEpreuve=e=>e&&EPREUVES[e.j]?{j:e.j,n:Math.max(0,e.n|0)}:null;
/* nom affiché d'une classe : « Sans classe » avant la première, et la marque de la deuxième vie */
const nomClasse=(j,h)=>(j==='Novice'?'Sans classe':j)+(h&&!JOBS[j].haute?' · 2e vie':'');

/* --- renaissance --- */
const peutRenaitre=()=>superieure()&&!P.haut&&P.lvl>=PARCOURS.niveau&&P.jl>=PARCOURS.metier;
function renaitre(){if(!peutRenaitre())return false;Object.assign(P,{voie:P.job,haut:true,lvl:1,xp:0,job:'Novice',jl:1,jx:0,acquis:0,comp:{},barre:[null,null,null,null],cds:{},effets:{},inc:null,epreuve:null});for(const k in P.st)P.st[k]=1;P.pts=ptsDuNiveau(1);doter('Novice');initComp();return true}

/* le Maître des voies habite Clairval */
GENS.voies=Object.assign({id:'voies',nom:'Orsane',role:'Maître des voies',x:21,y:26,metier:'voies',dit:'Tout le monde arrive ici sans savoir quoi devenir. C\'est la meilleure façon d\'arriver.',
  look:{s:1,c1:'#6a7a5a',c2:'#3c4636',c3:'#e8dcb0',cape:'#4a5640',chev:'#d8d4c8',coupe:'long',peau:'#b97a50',robe:1}},{ville:'clairval'});
MONDE.clairval.gens=[GENS.voies];if(ZONE==='clairval')placerGens(MONDE.clairval);

/* ================= Deux premières classes de plus : la poudre et les jambes =================
   Règles et données, sans affichage. Noms PROVISOIRES : ils se changent ici.
   Tirepoudre : tire de loin, mise des pièces. Devient Barilleur (deux pistolets) ou Longuemire (fusil).
   Voltigeur : se bat aux pieds. Devient Foulastre (soleil, lune, étoiles) ou Passâme (magie des âmes). */
Object.assign(JOBS,{
  Tirepoudre:{range:5,col:'#e8b878',glyph:'¬',pv:.45,pm:2.2,desc:'Pistolets et fusils. Mise des pièces pour tirer plus fort.'},
  Voltigeur:{range:1,col:'#f0dca8',glyph:'λ',pv:.62,pm:2.5,desc:'Tout dans les jambes. Coups de pied enchaînés et grands sauts.'},
  Barilleur:{base:'Tirepoudre',range:5,col:'#ffc070',glyph:'¬',pv:.85,pm:4.5,desc:'Deux pistolets, un déluge de plomb, et la chance avec.'},
  Longuemire:{base:'Tirepoudre',range:7,col:'#a8c0d8',glyph:'⌖',pv:.8,pm:5,desc:'Un fusil, une balle. Personne ne tire de plus loin.'},
  Foulastre:{base:'Voltigeur',range:1,col:'#ffb860',glyph:'✺',pv:1.25,pm:4,desc:'Frappe avec le soleil, la lune et les étoiles.'},
  'Passâme':{base:'Voltigeur',range:4,col:'#8fd8d0',glyph:'∞',pv:.65,pm:8,desc:'Parle aux âmes, et les lance. Dégâts selon INT.'}
});
PREMIERES.push('Tirepoudre','Voltigeur');
haute('Dansepoudre','Barilleur','#ffd08a','¬','pistolet','Tire en tournant, et joue toutes ses pièces d\'un coup.');
haute('Percenuit','Longuemire','#c4d8f0','⌖','mire','Une marque sur la cible, et un obus qui tombe du ciel.');
haute('Zénithal','Foulastre','#ffcf70','✺','astre','Tombe comme un astre. Le sol s\'en souvient.');
haute('Guidâme','Passâme','#b0f0e4','∞','flamme','Un cortège d\'âmes ouvre la route, et une autre veille.');
/* pièces misées : cinq au plus, chaque tir en dépense une */
const MISE={max:5,gain:1.35,temps:180};
const misees=()=>effet('pieces');
Object.assign(COMP,{
  // Tirepoudre
  triple:{nom:'Triple détente',signe:'∴',classe:'Tirepoudre',type:'a',max:10,portee:6,pm:n=>6+n,cd:()=>2.2,val:n=>.55+n*.085,dit:n=>'3 balles à '+pc(.55+n*.085)+'. Joue une pièce misée'},
  pile:{nom:'Pile ou face',signe:'¢',classe:'Tirepoudre',type:'a',max:5,soi:true,pm:()=>4,cd:()=>1.6,val:n=>.45+n*.1,dit:n=>pc(.45+n*.1)+' de chances de miser une pièce, 5 au plus. Une pièce : +35 % sur un talent de tir'},
  decharge:{nom:'Décharge',signe:'◁',classe:'Tirepoudre',type:'a',max:10,portee:3,req:{triple:3},pm:n=>8+n,cd:()=>4,val:n=>1.3+n*.17,dit:n=>'De près, tout devant toi à '+pc(1.3+n*.17)+', repousse de 3 cases'},
  poudrefine:{nom:'Poudre fine',signe:'∵',classe:'Tirepoudre',type:'p',max:10,bon:{atk:4},dit:n=>'+'+n*4+' d\'attaque'},
  barillet:{nom:'Barillet huilé',signe:'‖',classe:'Tirepoudre',type:'p',max:10,dit:n=>n*4+' % de chances de tirer deux fois'},
  canonlong:{nom:'Canon long',signe:'—',classe:'Tirepoudre',type:'p',max:10,bon:{DEX:.5},dit:n=>'+'+Math.floor(n/5)+' case de portée, +'+Math.floor(n/2)+' DEX'},
  // Voltigeur
  talon:{nom:'Talon tombant',signe:'↧',classe:'Voltigeur',type:'a',max:10,portee:1,pm:n=>6+n,cd:()=>2.4,val:n=>1.5+n*.17,dit:n=>pc(1.5+n*.17)+', assomme'},
  trombe:{nom:'Trombe',signe:'↻',classe:'Voltigeur',type:'a',max:10,portee:1,req:{talon:3},pm:n=>9+n,cd:()=>4,val:n=>1.1+n*.14,dit:n=>'Tout autour de toi à '+pc(1.1+n*.14)},
  revers:{nom:'Coup de revers',signe:'↷',classe:'Voltigeur',type:'a',max:10,portee:1,req:{talon:3},pm:n=>8+n,cd:()=>3,val:n=>1.3+n*.16,dit:n=>'Devant toi à '+pc(1.3+n*.16)+', repousse de 2 cases'},
  plongeon:{nom:'Saut plongeant',signe:'↘',classe:'Voltigeur',type:'a',max:10,portee:7,req:{revers:3},pm:n=>10+n,cd:()=>4,val:n=>1.3+n*.18,dit:n=>'Bondit jusqu\'à 7 cases et tombe à '+pc(1.3+n*.18)},
  cadence:{nom:'Enchaînement',signe:'»',classe:'Voltigeur',type:'p',max:10,req:{talon:1},dit:n=>n*3+' % de chances qu\'une attaque simple déclenche un coup de pied appris'},
  jarret:{nom:'Jarrets d\'acier',signe:'Π',classe:'Voltigeur',type:'p',max:10,bon:{atk:4},dit:n=>'+'+n*4+' d\'attaque'},
  soufflecourt:{nom:'Souffle calme',signe:'≈',classe:'Voltigeur',type:'p',max:10,bon:{pv:.015,esq:1},dit:n=>'+'+(n*1.5).toString().replace('.',',')+' % de PV, +'+n+' d\'esquive'},
  // Barilleur
  vidange:{nom:'Barillet vidé',signe:'⁙',classe:'Barilleur',type:'a',max:10,portee:7,req:{triple:5},pm:n=>14+n,cd:()=>3.5,val:n=>.62+n*.095,dit:n=>'6 balles à '+pc(.62+n*.095)+'. Joue une pièce misée'},
  deluge:{nom:'Déluge de plomb',signe:'✲',classe:'Barilleur',type:'a',max:10,soi:true,req:{decharge:5},pm:n=>22+n*2,cd:()=>7,val:n=>.42+n*.075,dit:n=>'8 salves tout autour de toi, sur 3 cases, à '+pc(.42+n*.075)},
  echauffe:{nom:'Canons brûlants',signe:'♨',classe:'Barilleur',type:'a',max:10,soi:true,req:{barillet:3},pm:n=>20+n*2,cd:()=>6,val:n=>.12+n*.018,duree:n=>30+n*6,dit:n=>'Attaque '+pc(.12+n*.018)+' plus vite, '+(30+n*6)+' s'},
  deuxmains:{nom:'Des deux mains',signe:'∥',classe:'Barilleur',type:'p',max:10,bon:{crit:1,vit:.01},dit:n=>'+'+n+' % de critiques, attaque '+n+' % plus vite'},
  veinard:{nom:'Veine',signe:'✧',classe:'Barilleur',type:'p',max:10,dit:n=>n*3+' % de chances de miser une pièce à chaque tir réussi'},
  // Longuemire
  affut:{nom:'Tir à l\'affût',signe:'⌖',classe:'Longuemire',type:'a',max:10,mag:false,portee:10,inc:()=>1.2,req:{triple:5},pm:n=>14+n*2,cd:()=>3.5,val:n=>3.2+n*.58,dit:n=>'Vise, puis une seule balle à '+pc(3.2+n*.58)+'. Joue une pièce misée'},
  perforante:{nom:'Balle d\'acier',signe:'➝',classe:'Longuemire',type:'a',max:10,brut:true,portee:9,req:{affut:3},pm:n=>14+n,cd:()=>4,val:n=>1.5+n*.25,dit:n=>'Traverse 10 cases à '+pc(1.5+n*.25)+', ignore la défense'},
  mitraille:{nom:'Gerbe de mitraille',signe:'⋔',classe:'Longuemire',type:'a',max:10,portee:5,req:{decharge:5},pm:n=>14+n,cd:()=>4,val:n=>1.5+n*.25,dit:n=>'Un cône de 5 cases à '+pc(1.5+n*.25)},
  longuevue:{nom:'Longue-vue',signe:'◎',classe:'Longuemire',type:'p',max:10,bon:{DEX:1,crit:.5},dit:n=>'+'+n+' DEX, +'+Math.floor(n/2)+' % de critiques'},
  gibier:{nom:'Gros gibier',signe:'▲',classe:'Longuemire',type:'p',max:10,dit:n=>'+'+n*4+' % contre les grands monstres'},
  // Foulastre
  solaire:{nom:'Ronde du soleil',signe:'☼',classe:'Foulastre',type:'a',max:10,el:'feu',portee:2,req:{trombe:5},pm:n=>16+n,cd:()=>4,val:n=>1.7+n*.28,dit:n=>'Un cercle de feu sur 2 cases à '+pc(1.7+n*.28)},
  lunaire:{nom:'Croissant de lune',signe:'☾',classe:'Foulastre',type:'a',max:10,el:'eau',portee:4,req:{revers:5},pm:n=>14+n,cd:()=>3,val:n=>2.2+n*.36,dit:n=>'Une lame froide devant toi, sur 5 cases, à '+pc(2.2+n*.36)},
  stellaire:{nom:'Sept étoiles',signe:'✶',classe:'Foulastre',type:'a',max:10,el:'sacre',portee:1,req:{talon:5},pm:n=>16+n*2,cd:()=>3.5,val:n=>.55+n*.085,dit:n=>'7 coups de pied à '+pc(.55+n*.085)},
  chaleur:{nom:'Chaleur du jour',signe:'○',classe:'Foulastre',type:'p',max:10,bon:{atk:3,pv:.01},dit:n=>'+'+n*3+' d\'attaque, +'+n+' % de PV'},
  carteciel:{nom:'Carte du ciel',signe:'⁂',classe:'Foulastre',type:'p',max:10,bon:{AGI:1,crit:.5},dit:n=>'+'+n+' AGI, +'+Math.floor(n/2)+' % de critiques'},
  // Passâme
  traitdame:{nom:'Trait d\'âme',signe:'↝',classe:'Passâme',type:'a',max:10,mag:true,el:'spectre',portee:7,inc:()=>.5,pm:n=>10+n,cd:()=>2,val:n=>1.6+n*.27,dit:n=>'Une âme lancée à '+pc(1.6+n*.27)},
  ronde:{nom:'Ronde des âmes',signe:'❂',classe:'Passâme',type:'a',max:10,mag:true,el:'spectre',portee:6,inc:()=>.8,req:{traitdame:5},pm:n=>20+n*2,cd:()=>5,val:n=>.6+n*.1,dit:n=>'6 âmes frappent la cible et ses voisins à '+pc(.6+n*.1)},
  lien:{nom:'Lien des âmes',signe:'⋈',classe:'Passâme',type:'a',max:10,soi:true,allie:true,req:{traitdame:3},pm:n=>18+n*2,cd:()=>9,val:n=>.12+n*.022,dit:n=>'Rend '+pc(.12+n*.022)+' des PV, et +10 % de dégâts pendant 20 s'},
  oreille:{nom:'Oreille des absents',signe:'○',classe:'Passâme',type:'p',max:10,bon:{mag:4},dit:n=>'+'+n*4+' de magie'},
  veillee:{nom:'Veillée',signe:'≈',classe:'Passâme',type:'p',max:10,bon:{sp:.03,INT:.5},dit:n=>'+'+n*3+' % de PM, +'+Math.floor(n/2)+' INT'},
  // Dansepoudre
  valse:{nom:'Valse des canons',signe:'✻',classe:'Dansepoudre',type:'a',max:10,soi:true,req:{deluge:5},pm:n=>28+n*3,cd:()=>9,val:n=>.6+n*.11,dit:n=>'10 salves en tournant, sur 4 cases, à '+pc(.6+n*.11)+'. Tu peux courir'},
  tapis:{nom:'Tapis',signe:'$',classe:'Dansepoudre',type:'a',max:10,portee:8,req:{pile:5},pm:n=>20+n*2,cd:()=>5,val:n=>2.2+n*.42,dit:n=>'Un tir à '+pc(2.2+n*.42)+', et +50 % par pièce misée. Les joue toutes'},
  aubaine:{nom:'Aubaine',signe:'✧',classe:'Dansepoudre',type:'p',max:10,bon:{CHA:1,crit:.5},dit:n=>'+'+n+' CHA, +'+Math.floor(n/2)+' % de critiques'},
  // Percenuit
  obus:{nom:'Obus de minuit',signe:'●',classe:'Percenuit',type:'a',max:10,mag:false,brut:true,portee:10,inc:()=>1,req:{mitraille:5},pm:n=>30+n*3,cd:()=>8,val:n=>2+n*.42,dit:n=>'Tombe du ciel sur 3 cases à '+pc(2+n*.42)+', ignore la défense'},
  marque:{nom:'Marque du tireur',signe:'✕',classe:'Percenuit',type:'a',max:10,portee:10,req:{affut:5},pm:n=>16+n,cd:()=>10,val:n=>1+n*.12,dit:n=>pc(1+n*.12)+', et la cible reçoit '+(12+n*2)+' % de dégâts en plus 12 s'},
  silence:{nom:'Grand silence',signe:'○',classe:'Percenuit',type:'p',max:10,bon:{atk:4,inc:.03},dit:n=>'+'+n*4+' d\'attaque, vise '+n*3+' % plus vite'},
  // Zénithal
  zenith:{nom:'Zénith',signe:'✹',classe:'Zénithal',type:'a',max:10,el:'feu',portee:8,req:{solaire:5},pm:n=>30+n*3,cd:()=>6,val:n=>3+n*.6,dit:n=>'Bondit très haut et tombe comme un astre : '+pc(3+n*.6)+', la moitié sur 3 cases'},
  eclipse:{nom:'Éclipse',signe:'◑',classe:'Zénithal',type:'a',max:10,soi:true,req:{lunaire:3},pm:n=>26+n*3,cd:()=>25,val:n=>.12+n*.035,duree:n=>30+n*4,dit:n=>'+'+pc(.12+n*.035)+' de dégâts, attaque 20 % plus vite, '+(30+n*4)+' s'},
  orbite:{nom:'Orbite',signe:'◌',classe:'Zénithal',type:'p',max:10,bon:{FOR:1,esq:1},dit:n=>'+'+n+' FOR, +'+n+' d\'esquive'},
  // Guidâme
  cortege:{nom:'Cortège',signe:'≋',classe:'Guidâme',type:'a',max:10,mag:true,el:'spectre',portee:8,inc:()=>.9,req:{ronde:5},pm:n=>30+n*3,cd:()=>6,val:n=>2.2+n*.46,dit:n=>'Les âmes passent sur 9 cases, à '+pc(2.2+n*.46)},
  rive:{nom:'L\'autre rive',signe:'∩',classe:'Guidâme',type:'a',max:10,soi:true,allie:true,req:{lien:5},pm:n=>28+n*3,cd:()=>14,val:n=>.12+n*.022,duree:n=>30+n*5,dit:n=>'-'+pc(.12+n*.022)+' de dégâts reçus pendant '+(30+n*5)+' s'},
  memoire:{nom:'Mémoire longue',signe:'¶',classe:'Guidâme',type:'p',max:10,bon:{mag:3,cout:.02},dit:n=>'+'+n*3+' de magie, talents '+n*2+' % moins chers en PM'}
});
for(const k in COMP)if(COMP[k].bon&&!BONS.includes(k))BONS.push(k);
Object.assign(DEBUT,{Tirepoudre:'triple',Voltigeur:'talon',Barilleur:'vidange',Longuemire:'affut',Foulastre:'solaire','Passâme':'traitdame',Dansepoudre:'valse',Percenuit:'obus','Zénithal':'zenith','Guidâme':'cortege'});

/* --- tenues, armes et jambières --- */
Object.assign(TENUES,{
  Tirepoudre:[
    {nom:'Poussière',c1:'#9a6a44',c2:'#5a3a28',c3:'#f0d8a8',cuir:'#4a2e1e',metal:'#c8bca8',cape:'#7a5236',chev:'#6a4028',pant:'#4a4a5a',coupe:'court',chapeau:'route',foulard:'#a83c34',epaules:4,arme:'pistolets'},
    {nom:'Braconnier',c1:'#5a6a4a',c2:'#343e30',c3:'#e0c890',cuir:'#4a3422',metal:'#b8b0a0',cape:null,chev:'#6a4028',pant:'#3c3a34',coupe:'court',epaules:4,foulard:'#c8a04a',arme:'tromblon'},
    {nom:'Nuit d\'acier',c1:'#2c3444',c2:'#1a2030',c3:'#c8d8f0',cuir:'#2a2428',metal:'#8a9ab4',cape:'#242c3c',chev:'#6a4028',pant:'#20242e',coupe:'court',epaules:3,arme:'fusil',lueur:'#a8d0ff'}],
  Voltigeur:[
    {nom:'Salle blanche',c1:'#f4eee0',c2:'#d8d0c0',c3:'#2c2a30',cuir:'#2c2a30',metal:'#c8bca0',cape:null,chev:'#2c2430',pant:'#ece4d4',coupe:'queue',chapeau:'bandeau',arme:'jambieres'},
    {nom:'Ceinture rouge',c1:'#c8503c',c2:'#f0e8d8',c3:'#fff0d0',cuir:'#5a2a20',metal:'#e0b860',cape:null,chev:'#2c2430',pant:'#f0e8d8',coupe:'queue',foulard:'#f0e8d8',arme:'jambieres'},
    {nom:'Dernier dan',c1:'#2a2834',c2:'#1a1822',c3:'#ffd070',cuir:'#1c1a22',metal:'#e8c060',cape:null,chev:'#2c2430',pant:'#24222c',coupe:'queue',foulard:'#d8a03c',epaules:4,arme:'jambieres',lueur:'#ffcf70'}]});
(function(){const S=(j,i)=>TENUES[j][i],T=(j,i,o)=>Object.assign({},TENUES[j][i],o),G='Tirepoudre',V='Voltigeur',B=['golem','aieul','cerf','givrelin'],tete=o=>{const v=Object.assign({},o);delete v.chev;delete v.coupe;return v};
  piece('a-poussiere','armure','Manteau de poussière',{def:3,DEX:1},S(G,0),{pour:[G],prix:250});
  piece('a-braco','armure','Veste de braconnier',{def:5,DEX:2,prec:5},S(G,1),{pour:[G],prix:1100});
  piece('a-acier','armure','Manteau d\'acier fin',{def:6,DEX:4,crit:4},S(G,2),{pour:[G],pris:B});
  piece('w-pistolets','arme','Pistolets de route',{atk:22},S(G,0),{pour:[G],prix:60,nw:1});
  piece('w-tromblon','arme','Tromblon',{atk:60},S(G,1),{pour:[G],prix:1000,nw:3});
  piece('w-fusil','arme','Fusil de nuit',{atk:104,DEX:2},S(G,2),{pour:[G],pris:B,nw:4,el:'ombre'});
  piece('w-duo','arme','Pistolets jumeaux',{atk:58,AGI:2},T(G,0,{metal:'#e8c878',c3:'#ffe0a0',cuir:'#6a2c20'}),{pour:['Barilleur'],nw:3});
  piece('w-duo-or','arme','Pistolets d\'aurore',{atk:98,crit:6},T(G,0,{metal:'#ffe0a0',c3:'#ffffff',cuir:'#8a3c28',lueur:'#ffc060'}),{pour:['Barilleur'],nw:4,el:'feu',pris:B});
  piece('w-longue','arme','Longue mire',{atk:70,DEX:1},T(G,2,{metal:'#a8a090',c3:'#e0c890',lueur:'#e8f0ff'}),{pour:['Longuemire'],nw:3});
  piece('t-route','tete','Chapeau de route',{DEX:2},tete(S(G,0)),{prix:180});
  piece('a-salle','armure','Tenue de salle',{def:3,AGI:1},S(V,0),{pour:[V],prix:250});
  piece('a-ceinture','armure','Tenue à ceinture rouge',{def:5,AGI:2,FOR:1},S(V,1),{pour:[V],prix:1100});
  piece('a-dan','armure','Tenue du dernier dan',{def:7,AGI:3,FOR:3},S(V,2),{pour:[V],pris:B});
  piece('w-jambieres','arme','Jambières de cuir',{atk:22},S(V,0),{pour:[V],prix:60,nw:1});
  piece('w-jambfer','arme','Jambières ferrées',{atk:58},S(V,1),{pour:[V],prix:1000,nw:3});
  piece('w-jambastre','arme','Jambières d\'astre',{atk:98,AGI:2},S(V,2),{pour:[V],pris:B,nw:4,el:'sacre'});
  piece('w-lanterne','arme','Lanterne des âmes',{mag:46},T(V,2,{arme:'lanterne',metal:'#8a9aa0',lueur:'#8ff0e0'}),{pour:['Passâme'],nw:3});
  piece('w-passage','arme','Lanterne du passage',{mag:80,INT:3},T(V,2,{arme:'lanterne',metal:'#e8d8a8',lueur:'#c0fff0'}),{pour:['Passâme'],nw:4,el:'spectre',pris:B});
  piece('t-bandeau','tete','Bandeau de salle',{FOR:1,AGI:1},tete(S(V,0)),{prix:180});
  const A=(id,nom,b,v,j)=>piece(id,'armure',nom,b,v,{pour:[j]}),cape=(id,nom,b,c1,c3,j,o)=>piece(id,'cape',nom,b,Object.assign({c1,c2:c1,c3,cuir:c1,metal:c3,cape:c1},o),{pour:[j]});
  A('a-barill','Gilet de Barilleur',{def:6,AGI:3,CHA:2},T(G,0,{c1:'#a8442c',c2:'#4a2420',c3:'#ffe0a0',cuir:'#3c2018',pant:'#33303c',cape:null,foulard:'#f0d8a8',metal:'#e8c878'}),'Barilleur');
  A('a-longue','Manteau de Longuemire',{def:6,DEX:4},T(G,2,{c1:'#5a6a7c',c2:'#343c4a',c3:'#dfe8f0',cape:'#4a5868',pant:'#2c323c',metal:'#a8b4c4'}),'Longuemire');
  A('a-foul','Tenue de Foulastre',{def:7,FOR:3,AGI:2},T(V,1,{c1:'#e8903c',c2:'#3a3468',c3:'#fff0c0',pant:'#3a3468',foulard:'#ffd070',metal:'#ffd070',epaules:4}),'Foulastre');
  A('a-ame','Robe de Passâme',{def:5,mag:12,sp:50},T(V,0,{c1:'#5a8a90',c2:'#e8f0ec',c3:'#c8fff0',cuir:'#3a4a50',pant:'#3a5a60',robe:1,cape:'#4a7078',chapeau:null,metal:'#c8d8d0',lueur:'#8ff0e0'}),'Passâme');
  A('h-danse','Manteau de Dansepoudre',{def:11,AGI:5,CHA:4},T(G,0,{c1:'#e8d8b8',c2:'#a8442c',c3:'#ffd070',cuir:'#5a2a1c',pant:'#5a2a24',cape:null,foulard:'#c8442c',metal:'#ffd070',chapeau:null}),'Dansepoudre');
  piece('h-danse-t','tete','Feutre de Dansepoudre',{CHA:3,crit:4},{c1:'#a8442c',c2:'#5a2018',c3:'#ffe0a0',cuir:'#5a2018',metal:'#ffd070',chapeau:'route'},{pour:['Dansepoudre']});
  A('h-perce','Manteau de Percenuit',{def:11,DEX:6,atk:10},T(G,2,{c1:'#20283c',c2:'#101624',c3:'#c4d8f0',cape:null,pant:'#161c2a',metal:'#b8c8e0',runes:'#8ab8f0'}),'Percenuit');cape('h-perce-c','Cape de Percenuit',{def:3,DEX:3},'#28344c','#c4d8f0','Percenuit');
  A('h-zenith','Tenue de Zénithal',{def:13,FOR:5,AGI:3},T(V,2,{c1:'#fff0d0',c2:'#d8782c',c3:'#ffcf70',pant:'#d8782c',foulard:null,metal:'#ffd98a',epaules:3,runes:'#ffb040'}),'Zénithal');cape('h-zenith-c','Étole du zénith',{def:3,FOR:3},'#e08a30','#fff0c4','Zénithal');
  A('h-guide','Robe de Guidâme',{def:9,mag:28,sp:90},T(V,0,{c1:'#e8fff8',c2:'#4a8a88',c3:'#b0f0e4',cuir:'#3a5a5c',pant:'#5a9490',robe:1,chapeau:null,cape:null,metal:'#d8f0e8',lueur:'#b0f0e4',etoiles:1}),'Guidâme');cape('h-guide-c','Voile de Guidâme',{def:3,INT:4},'#5a9c98','#dffff4','Guidâme');
  Object.assign(DEPART,{Tirepoudre:{armure:'a-poussiere',arme:'w-pistolets',tete:'t-route'},Voltigeur:{armure:'a-salle',arme:'w-jambieres',tete:'t-bandeau'},Barilleur:{armure:'a-barill',arme:'w-duo'},Longuemire:{armure:'a-longue',arme:'w-longue'},Foulastre:{armure:'a-foul',arme:'w-jambfer'},'Passâme':{armure:'a-ame',arme:'w-lanterne'},
    Dansepoudre:{armure:'h-danse',tete:'h-danse-t',arme:'w-duo-or'},Percenuit:{armure:'h-perce',cape:'h-perce-c',arme:'w-fusil'},'Zénithal':{armure:'h-zenith',cape:'h-zenith-c',arme:'w-jambastre'},'Guidâme':{armure:'h-guide',cape:'h-guide-c',arme:'w-passage'}});
  for(const k in EQUIP)if(!ITEMS['e:'+k])ITEMS['e:'+k]={name:EQUIP[k].nom,ch:'¤',col:'#ffe08a',card:true,eq:k}})();
Object.assign(TYPE_ARME,{pistolets:'pistolet',tromblon:'fusil',fusil:'fusil',jambieres:'jambes',lanterne:'baton'});
Object.assign(TAILLE,{pistolet:[1,1,.75],fusil:[.8,1,1.1],jambes:[1,1,.8]});Object.assign(DELAI,{pistolet:.92,fusil:1.16,jambes:.88});

/* --- épreuves --- */
Object.assign(EPREUVES,{
  Tirepoudre:{nom:'Des munitions',faire:['donne','gland',5],texte:'La poudre, je l\'ai. Les balles, non. Cinq glands bien durs, pris aux Glandins, feront l\'affaire pour commencer.'},
  Voltigeur:{nom:'Pieds nus dans les feuilles',faire:['tue','feuillard',5],texte:'Les Feuillards de la Combe rousse ne tiennent jamais en place. Bats-en cinq, et apprends à bouger comme eux.'},
  Barilleur:{nom:'La chance se travaille',faire:['lance','pile',40],texte:'Lance ta pièce quarante fois. Ce n\'est pas la chance que je regarde, c\'est ta main.'},
  Longuemire:{nom:'Une balle, un souffle',faire:['tue','cerf',12],texte:'Un Cerf de givre ne te laisse pas deux essais. Bats-en douze.'},
  Foulastre:{nom:'Suivre le soleil',faire:['donne','tison',8],texte:'Le soleil laisse des miettes dans la Lande de cendre. Rapporte huit Tisons dormants, sans te brûler les pieds.'},
  'Passâme':{nom:'Ceux qui restent',faire:['tue','veilleur',10],texte:'Il y a encore quelqu\'un dans ces armures vides. Libère dix Veilleurs creux, et écoute ce qui s\'en va.'},
  Dansepoudre:{nom:'Jamais au même endroit',faire:['roule','',35],texte:'Esquive trente-cinq coups en roulant. Un tireur immobile est un tireur mort.'},
  Percenuit:{nom:'Tirer dans le noir',faire:['tue','corbeau',30],texte:'Trente Corvencres, noirs sur un ciel noir. Si tu les vois, tu verras tout.'},
  'Zénithal':{nom:'Midi sur la Marche',faire:['tue','veilleur',30],texte:'Trente Veilleurs creux. Là-bas, le soleil ne se lève plus. Apporte-le.'},
  'Guidâme':{nom:'Les noms effacés',faire:['donne','page',15],texte:'Chaque page d\'Effaceur porte un nom perdu. Rapporte-m\'en quinze. Nous les lirons à voix haute.'}});

/* ================= Le butin rare des grands gardiens =================
   Trois séries taillées sur les pièces de Hautambre et des Cimes : armes d'ambre, armures d'écho, armes de l'Envers. Chaque classe a les siennes. */
(function(){const cha=(c1,c2,c3,o)=>Object.assign({c1,c2,c3,cuir:c2,metal:'#e0b860'},o);
  const ARMES={'w-rune':'Lame','w-astral':'Bâton','w-lune':'Arc','w-aube':'Sceptre','w-minuit':'Griffes','w-convoi':'Marteau','w-soleils':'Poings','w-fusil':'Fusil','w-duo-or':'Pistolets','w-jambastre':'Jambières','w-passage':'Lanterne'};
  const ARMURES={'a-rune':'Armure','a-etoile':'Robe','a-lune':'Tenue','a-aube':'Robe','a-minuit':'Tenue','a-convoi':'Harnais','a-acier':'Manteau','a-dan':'Tenue'};
  const serie=(L,suf,nom,k,plus,teinte,o)=>{for(const id in L){const q=EQUIP[id],b={};for(const s in q.b)b[s]=Math.round(q.b[s]*(s==='atk'||s==='mag'||s==='def'?k:k*1.5));for(const s in plus)b[s]=(b[s]||0)+plus[s];piece(id+suf,q.empl,L[id]+' '+nom,b,Object.assign({},q.v,teinte),Object.assign({pour:q.pour},q.nw?{nw:4}:{},o))}};
  serie(ARMES,'-ambre','d\'ambre',1.4,{DEX:3},{metal:'#d8923a',c3:'#ffd890',lueur:'#ffb84a',runes:'#ffc860'},{el:'feu',pris:['serambre']});
  serie(ARMURES,'-echo','d\'écho',1.7,{hp:250,VIT:4},{c1:'#a8c4de',c2:'#4a6888',c3:'#f0f8ff',cuir:'#5a7898',metal:'#dcecf8',cape:'#7a9cc0'},{pris:['tonnegivre']});
  serie(ARMES,'-envers','de l\'Envers',1.85,{DEX:5,crit:5},{metal:'#efe8d8',c3:'#c84a40',lueur:'#ff8a78',runes:'#ff5a48'},{el:'sacre',pris:['relieur']});
  piece('t-murenor','tete','Crête de Murénor',{def:9,VIT:6,hp:220},cha('#3a7a88','#24505e','#e8c8d0',{casque:'cornes',metal:'#7ad0c4'}),{pris:['murenor']});
  piece('s-murenor','bouclier','Écaille de Murénor',{def:15,VIT:5,hp:200},cha('#3a7a88','#24505e','#e8c8d0',{bouclier:'rond',metal:'#7ad0c4'}),{pris:['murenor']});
  piece('c-murenor','cape','Traîne des marées',{def:7,atk:22,mag:22,hp:150},cha('#2c6a78','#1a4450','#a8e8e0',{cape:'#2c7484',plastron:1}),{pris:['murenor']});
  piece('x-serambre','acc','Dard de Sérambre',{atk:34,mag:34,crit:6},{pendentif:'#ffb84a',metal:'#a86a24'},{pris:['serambre']});
  piece('p-tonne','pieds','Pas de Tonnegivre',{def:12,VIT:6,AGI:5},cha('#dceaf6','#6a88a8','#ffffff',{cuir:'#8aa8c4',metal:'#f0f8ff',jambes:1}),{pris:['tonnegivre']});
  piece('x-relieur','acc','Ailes de pages',{AGI:7,INT:7,FOR:7,esq:8},{ailes:'#efe8d8'},{pris:['relieur']});
  piece('c-relieur','cape','Manteau relié',{def:11,atk:36,mag:36,hp:300},cha('#efe8d8','#b0a488','#c84a40',{cape:'#e8dcc4',plastron:1}),{pris:['relieur']});
  for(const k in EQUIP)if(!ITEMS['e:'+k])ITEMS['e:'+k]={name:EQUIP[k].nom,ch:'¤',col:'#ffe08a',card:true,eq:k};
})();

/* ================= Les familiers : règles =================
   Comme dans Ragnarok : un appât utilisé qu'il marche ou non, plus de chances sur un monstre affaibli, puis la faim et l'attachement.
   Rien d'affiché ici : le serveur s'en sert aussi. mange : le butin que ce familier aime ; b : ce qu'il apporte quand il est complice. */
const FAMILIERS={
  bulbille:{mange:'spore',b:{hp:60}},moussu:{mange:'gelee',b:{def:4}},glandin:{mange:'gelee',b:{DEX:4}},feuillard:{mange:'gland',b:{AGI:5}},
  aigrelin:{mange:'spore',b:{esq:6}},sanglepi:{mange:'gland',b:{VIT:4}},epouvantin:{mange:'epi',b:{DEX:5}},
  lanternin:{mange:'nenuphar',b:{INT:6}},crapaud:{mange:'lueur',b:{VIT:6}},givrelin:{mange:'nenuphar',b:{esq:10}},cerf:{mange:'pic',b:{FOR:7}},
  braisard:{mange:'plume',b:{atk:25}},veilleur:{mange:'tison',b:{def:12}},corbeau:{mange:'page',b:{crit:6}},scribe:{mange:'plume',b:{mag:30}},
  nacrier:{mange:'voile',b:{hp:400}},voilune:{mange:'nacre',b:{sp:80}},scarambre:{mange:'masque',b:{VIT:10}},gisant:{mange:'resine',b:{INT:10}},
  lynx:{mange:'verre',b:{AGI:10}},harfang:{mange:'griffe',b:{CHA:12}},rature:{mange:'velin',b:{atk:45,mag:45}},vergeure:{mange:'encre',b:{hp:300,def:18}}};
/* un appât par race ; il se trouve aussi, rarement, sur les monstres de cette race */
const APPATS={plante:'a_plante',bete:'a_bete',esprit:'a_esprit',mineral:'a_mineral'};
Object.assign(ITEMS,{
  a_plante:{name:'Terreau sucré',ch:'%',col:'#a8c878',val:20,appat:'les plantes'},
  a_bete:{name:'Friandise salée',ch:'%',col:'#e0a878',val:20,appat:'les bêtes'},
  a_esprit:{name:'Grelot d\'argent',ch:'%',col:'#a8c8e0',val:20,appat:'les esprits'},
  a_mineral:{name:'Éclat chantant',ch:'%',col:'#c8b8d8',val:20,appat:'les minéraux'}});
for(const k in FAMILIERS)MOBS[k].loot.push([APPATS[MOBS[k].race],.04]);
const FAM={faim:45,jeune:20,repas:20,lien:45,gave:100,mort:20,depart:250,coup:2.6,force:.25};   // faim : secondes par point perdu ; jeune : secondes entre deux pertes d'attachement, ventre vide
const LIENS=[[900,'Fidèle'],[750,'Complice'],[250,'Confiant'],[100,'Timide'],[0,'Méfiant']],FAIMS=[[91,'Gavé'],[76,'Rassasié'],[26,'Bien'],[11,'A faim'],[0,'Affamé']];
const motDe=(L,v)=>L.find(l=>v>=l[0])[1];
const lireFam=f=>{const r={L:{},actif:null,cadeau:f&&f.cadeau?1:0};for(const k in f&&f.L||{})if(FAMILIERS[k]){const q=f.L[k]||{};r.L[k]={n:String(q.n||MOBS[k].name).slice(0,14),a:clamp(+q.a||0,0,1000),f:clamp(+q.f||0,0,100)}}if(f&&r.L[f.actif])r.actif=f.actif;return r};
P.fam=lireFam();
const familier=()=>P.fam&&P.fam.actif?P.fam.L[P.fam.actif]:null;
/* la moitié de l'apport dès qu'il est timide, la totalité quand il est complice */
function bonusFam(k){const f=familier();if(!f||f.a<100||f.f<=0)return 0;const v=FAMILIERS[P.fam.actif].b[k]||0;return f.a>=750?v:Math.floor(v/2)}
const appatDe=m=>APPATS[m.d.race],prixAppat=()=>60+6*P.lvl,prixRepas=k=>ITEMS[k].val*2;
const domptable=m=>!!(m&&!m.npc&&!m.dead&&!m.leurre&&FAMILIERS[m.type]&&P.fam&&!P.fam.L[m.type]&&!distant);
/* chance de réussite : le monstre à terre double presque ses chances d'être pris */
function chanceFam(m){const base=20-m.d.niv*.12+(P.lvl-m.d.niv)*.3+stat('CHA')*.2;return clamp(base*(200-100*m.hp/m.d.hp)/100,2,80)/100}
/* donne un repas au familier : 'ok', 'peu' s'il n'a plus très faim, 'trop' s'il est gavé, '' si rien à donner */
function nourrirFam(){const f=familier();if(!f)return '';const k=FAMILIERS[P.fam.actif].mange;if(!(P.mats[k]>0))return '';P.mats[k]--;
  const r=f.f>90?'trop':f.f>75?'peu':'ok';f.a=clamp(f.a+(r==='trop'?-FAM.gave:r==='peu'?FAM.lien/2:FAM.lien),0,1000);f.f=Math.min(100,f.f+FAM.repas);return r}
/* le temps passe : rend 'faim' quand il commence à avoir faim, 'part' quand il rentre dans sa cachette ; il n'est jamais perdu */
function vivreFam(dt){const f=familier();if(!f)return '';const a=f.f;f.f=Math.max(0,f.f-dt/FAM.faim);if(f.f<=0){f.a=Math.max(0,f.a-5*dt/FAM.jeune);if(f.a<=0){f.a=60;f.f=30;P.fam.actif=null;return 'part'}}return a>25&&f.f<=25||a>10&&f.f<=10?'faim':''}
/* ce que la Marchande n'achète pas : le minerai, les appâts et le repas du familier qui t'accompagne */
const garde=k=>k==='fer'||k==='ecaille'||!!ITEMS[k].appat||!!familier()&&FAMILIERS[P.fam.actif].mange===k;

/* ================= Les rendez-vous : trois créatures qui viennent à heure fixe =================
   Midi, 18 h et 21 h, à l'heure du téléphone, pendant une heure. Une victoire par jour et par créature. Elles prennent le niveau du héros.
   Manquer un jour ne coûte rien. Règles seules ; ce qui se voit est dans 06i-heures.js et 11i-rendezvous.js. Noms et textes provisoires. */
const HEURES=[{k:'bourdon',h:12},{k:'allumeur',h:18},{k:'portelune',h:21}];
const RDV={duree:60,avant:30,niv:10,          // minutes sur place, minutes d'annonce, niveau demandé
  rare:.2,relique:.03,mieux:.01};             // chances : pièce rare, relique, et ce que la relique gagne à chaque victoire sans elle
Object.assign(MOBS,{
  bourdon:{name:'Bourdon de midi',el:'vent',race:'bete',gab:'grand',niv:10,fam:'vol',taille:1.4,col:'#e8b84a',ecl:['#e8b84a','#4a3828','#fff0b8'],boss:true,heure:true,aggr:true,spd:.42,force:1,suite:[['glas','pluie'],['glas','dard','couronne','pluie']],top:4.2},
  allumeur:{name:'L\'Allumeur',el:'feu',race:'esprit',gab:'grand',niv:10,fam:'bipede',taille:1.4,col:'#ff9a4a',ecl:['#ff9a4a','#2c2838','#ffe0a0'],boss:true,heure:true,aggr:true,spd:.5,force:1,suite:[['reverberes','lame'],['reverberes','croix','pluie','lame']],top:4.6},
  portelune:{name:'Portelune',el:'eau',race:'mineral',gab:'grand',niv:10,fam:'quadru',taille:1.45,col:'#c8d8f0',ecl:['#c8d8f0','#4a5a50','#ffffff'],boss:true,heure:true,aggr:true,spd:.62,force:1.1,suite:[['lunaison','eclats'],['lunaison','maree','eclats','couronne']],top:4.2}});
/* les valeurs des gardiens déjà réglés, reliées entre elles : [niveau, vie, attaque, défense, expérience, éclats] avant reglerMob */
const ECHELLE=[[10,330,17,4,340,90],[16,520,25,6,640,140],[22,1050,41,9,1250,210],[32,2500,76,14,2400,330],[50,6000,108,22,5200,1100],[62,7800,136,24,8000,1800],[75,11500,172,32,11000,2300],[88,16500,206,34,14500,2800],[99,22500,240,34,19000,3800]];
function mobHeure(k,niv){niv=clamp(niv|0,RDV.niv,99);let i=0;while(i<ECHELLE.length-2&&ECHELLE[i+1][0]<niv)i++;const A=ECHELLE[i],B=ECHELLE[i+1],u=(niv-A[0])/(B[0]-A[0]),v=n=>A[n]+(B[n]-A[n])*u,f=MOBS[k].force;
  const d=Object.assign({},MOBS[k],{niv,hp:v(1)*f,atk:v(2),def:Math.round(v(3)),xp:Math.round(v(4)),zen:[Math.round(v(5)*.8),Math.round(v(5)*1.2)],loot:[['fer',1],['ecaille',1],['potion',1],['potion',1],['potion',1]]});reglerMob(d);return d}
for(const {k} of HEURES)Object.assign(MOBS[k],mobHeure(k,RDV.niv));
/* pièces : heure = la créature qui la donne ; relique = très rare, et visible de loin */
{const c=(c1,c2,c3,o)=>Object.assign({c1,c2,c3,cuir:c2,metal:'#e0b860'},o);
  piece('c-bourdon','cape','Manteau de bourdon',{def:3,AGI:3,hp:60},c('#c8963a','#33281e','#ffe6a0',{cape:'#c8963a',plastron:1}),{heure:'bourdon'});
  piece('t-allumeur','tete','Feutre de l\'Allumeur',{def:3,DEX:3,sp:30},c('#2c2a38','#1a1822','#ff9a4a',{chapeau:'plume'}),{heure:'allumeur'});
  piece('s-portelune','bouclier','Écaille de Portelune',{def:7,VIT:4,hp:80},c('#a8b8cc','#4a5a68','#f0f6ff',{bouclier:'rond',metal:'#d4e0f0'}),{heure:'portelune'});
  piece('r-ailes','acc','Ailes de midi',{AGI:7,esq:7,crit:5},{relique:'ailes',lueur:'#ffd35a'},{heure:'bourdon',relique:true});
  piece('r-lanternes','acc','Lanternes fidèles',{atk:20,mag:20,DEX:5},{relique:'lanternes',lueur:'#ff9a4a'},{heure:'allumeur',relique:true});
  piece('r-lune','acc','Lune captive',{hp:150,FOR:5,INT:5,VIT:5},{relique:'lune',lueur:'#cfe0ff'},{heure:'portelune',relique:true});
  for(const i of ['c-bourdon','t-allumeur','s-portelune','r-ailes','r-lanternes','r-lune'])ITEMS['e:'+i]={name:EQUIP[i].nom,ch:'¤',col:EQUIP[i].relique?EQUIP[i].v.lueur:'#ffe08a',card:true,eq:i}}
const RELIQUES=Object.values(EQUIP).filter(q=>q.relique).map(q=>q.id),pieceDe=(k,r)=>Object.values(EQUIP).find(q=>q.heure===k&&!!q.relique===!!r);

/* ----- l'heure ----- */
let heureEssai=null;                                       // une date imposée, pour les vérifications
const maintenant=()=>heureEssai||new Date(),cleJour=(d,plus)=>{const q=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(plus||0));return q.getFullYear()*10000+(q.getMonth()+1)*100+q.getDate()};
const lireHeures=s=>{const H={v:{},rdv:null};for(const {k} of HEURES){const q=s&&s.v&&s.v[k]||{};H.v[k]={n:Math.max(0,q.n|0),j:q.j|0,sans:Math.max(0,q.sans|0)}}
  const r=s&&s.rdv;if(r&&HEURES.some(q=>q.k===r.k)&&MONDE[r.zone])H.rdv={j:r.j|0,k:r.k,zone:r.zone,niv:clamp(r.niv|0,RDV.niv,99)};return H};
P.heures=lireHeures();
const vaincuAujourdhui=k=>P.heures.v[k].j===cleJour(maintenant());
/* état d'un rendez-vous : t minutes avant qu'il commence (ou qu'il finisse, si ici), demain s'il est passé */
function etatRdv(r){const d=maintenant(),m=d.getHours()*60+d.getMinutes()+d.getSeconds()/60,a=r.h*60,ici=m>=a&&m<a+RDV.duree;return {ici,fait:vaincuAujourdhui(r.k),demain:m>=a+RDV.duree,t:ici?a+RDV.duree-m:m<a?a-m:a+1440-m}}
const rdvActif=()=>P.lvl<RDV.niv?null:HEURES.find(r=>{const e=etatRdv(r);return e.ici&&!e.fait})||null;
/* le lieu : une des trois cartes de chasse les plus proches du niveau, tirée chaque jour, puis gardée jusqu'au lendemain */
const niveauCarte=id=>{const L=(MONDE[id].mobs||[]).filter(m=>!MOBS[m.type].boss);return L.reduce((s,m)=>s+MOBS[m.type].niv,0)/L.length};
function lieuRdv(r){const j=cleJour(maintenant()),H=P.heures;if(H.rdv&&H.rdv.j===j&&H.rdv.k===r.k)return H.rdv;
  const L=Object.keys(MONDE).filter(id=>!MONDE[id].ville&&!MONDE[id].civil&&!MONDE[id].salle&&(MONDE[id].mobs||[]).some(m=>!MOBS[m.type].boss)&&id!=='clairval').sort((a,b)=>Math.abs(niveauCarte(a)-P.lvl)-Math.abs(niveauCarte(b)-P.lvl)).slice(0,3);
  return H.rdv={j,k:r.k,zone:L[(mulberry(j*31+r.h)()*L.length)|0],niv:clamp(P.lvl,RDV.niv,99)}}
/* ----- le butin ----- */
const chanceRelique=k=>{const q=pieceDe(k,true);return P.inv.includes(q.id)?0:RDV.relique+P.heures.v[k].sans*RDV.mieux};
function butinHeure(m){const L=[],k=m.type,V=P.heures.v[k],rare=pieceDe(k),rel=pieceDe(k,true);if(m.appele)return L;
  if(!P.inv.includes(rare.id)&&Math.random()<RDV.rare)L.push(['e:'+rare.id,1]);
  if(!P.inv.includes(rel.id)){if(Math.random()<chanceRelique(k)){L.push(['e:'+rel.id,1]);V.sans=0}else V.sans++}
  return L}
function vaincreHeure(m){if(m.appele)return;const V=P.heures.v[m.type];V.n++;V.j=cleJour(maintenant())}

/* ================= Les records =================
   Ceux du joueur aujourd'hui. Chaque ligne porte sa date et son niveau : un classement entre joueurs pourra les reprendre tels quels,
   une fois que le serveur mènera les combats (tant que le téléphone les calcule seul, ils ne prouvent rien). */
const lireRecords=s=>{const n=v=>Math.max(0,+v||0),R={coup:null,tues:0,jours:0,der:0,boss:{}};if(!s)return R;const li=q=>q&&n(q.v)?{v:n(q.v),niv:q.niv|0,j:q.j|0,job:JOBS[q.job]?q.job:'Novice'}:null;
  R.coup=li(s.coup);R.tues=n(s.tues)|0;R.jours=n(s.jours)|0;R.der=s.der|0;for(const k in s.boss||{})if(MOBS[k]&&MOBS[k].boss){const q=s.boss[k];R.boss[k]={n:n(q.n)|0,t:li(q.t)}}return R};
P.records=lireRecords();
const ligneRecord=v=>({v,niv:P.lvl,j:cleJour(maintenant()),job:P.job});
function recordCoup(n){if(P.essai)return;const R=P.records;if(!R.coup||n>R.coup.v)R.coup=ligneRecord(n)}
/* une victoire ; t : durée du combat en secondes. Rend vrai si c'est un meilleur temps à battre. */
function recordMort(m){if(P.essai)return false;const R=P.records;R.tues++;if(!m.d.boss)return false;const q=R.boss[m.type]||(R.boss[m.type]={n:0,t:null});q.n++;const t=Math.round((m.chrono||0)*10)/10;if(t<1)return false;const avant=q.t;if(!avant||t<avant.v){q.t=ligneRecord(t);return !!avant}return false}
/* compte les jours où l'on est venu, sans série à tenir : un jour manqué ne remet rien à zéro */
function recordJour(){if(P.essai)return;const j=cleJour(maintenant());if(P.records.der!==j){P.records.der=j;P.records.jours++}}

/* ================= Occupation et chemins ================= */
function mobAt(x,y){for(const m of mobs)if(!m.dead&&m.x===x&&m.y===y)return m;return null}
function blocked(x,y,mob){return x<1||y<1||x>=W-1||y>=H-1||(mob?solidM:solidP)(map[x+y*W])||MURS.has(x+y*W)||PNJ.some(n=>x===n.x&&y===n.y)||!!mobAt(x,y)}
function findPath(sx,sy,gx,gy){
  if(gx<1||gy<1||gx>=W-1||gy>=H-1||solidP(map[gx+gy*W]))return null;
  const prev=new Int32Array(W*H).fill(-1),q=[sx+sy*W],goal=gx+gy*W;prev[q[0]]=q[0];let ok=false;
  for(let i=0;i<q.length;i++){const c=q[i];if(c===goal){ok=true;break}const cx=c%W,cy=(c/W)|0;
    for(const [dx,dy] of DIRS){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=nx+ny*W;if(prev[n]!==-1)continue;
      if(solidP(map[n]))continue;if(n!==goal&&blocked(nx,ny))continue;
      if(dx&&dy&&(solidP(map[cx+dx+cy*W])||solidP(map[cx+(cy+dy)*W])))continue;
      prev[n]=c;q.push(n)}}
  if(!ok)return null;const out=[];for(let c=goal;c!==prev[c];c=prev[c])out.push([c%W,(c/W)|0]);return out.reverse();
}

/* ================= Vie des monstres : règles seules, sans rien afficher =================
   Le jeu seul et le serveur utilisent ce même fichier. Ce qui se voit passe par signal(quoi, monstre, détails) :
   en solo, 07-monstres.js le dessine ; à plusieurs, le serveur l'envoie à chaque joueur, qui le dessine de la même façon. */
let HEROS=[P];                       // les héros présents sur la carte ; en solo, un seul
let signal=()=>{},numero=0;
let distant=null;                    // à plusieurs : fonction qui envoie une demande au serveur au lieu d'agir ici
const pret=h=>!h.dead&&!(h.effets&&h.effets.cache&&h.effets.cache.t>0);
const surHeros=(x,y)=>HEROS.some(h=>h.x===x&&h.y===y);
/* les monstres vivent en bandes : chaque zone a des foyers, et chaque foyer garde sa bande. affluence : part des monstres, moins sur un téléphone */
let affluence=1;
const nombreDe=z=>MOBS[z.type].boss?z.n:Math.max(1,Math.round(z.n*palier(DUR.horde.nombre,MOBS[z.type].niv,9)*affluence));
function peuplerZones(){for(const z of ZONES){const n=nombreDe(z),B=palier(DUR.horde.bande,MOBS[z.type].niv,9);z.foyers=[];
  if(!MOBS[z.type].boss)for(let i=0,F=Math.max(1,Math.round(n/B));i<F;i++){let b=null,bd=-1;   // des foyers bien écartés les uns des autres
    for(let k=0;k<14;k++){const x=rnd(z.x0,z.x1+1)|0,y=rnd(z.y0,z.y1+1)|0;if(blocked(x,y,true)||map[x+y*W]===T.TREE)continue;let d=99;for(const f of z.foyers)d=Math.min(d,Math.hypot(f.x-x,f.y-y));if(d>bd){bd=d;b={x,y,n:0}}}if(b)z.foyers.push(b)}
  for(let i=0;i<n;i++)naitre(z)}}
function naitre(z){let f=null;if(z.foyers)for(const q of z.foyers){q.n=0;for(const m of mobs)if(m.f===q&&!m.dead)q.n++;if(!f||q.n<f.n)f=q}
  for(let k=0;k<40;k++){const pr=f&&k<28,x=(pr?rnd(f.x-2,f.x+3):rnd(z.x0,z.x1+1))|0,y=(pr?rnd(f.y-2,f.y+3):rnd(z.y0,z.y1+1))|0;if(pr&&k<20&&occupe(x,y))continue;
    if(blocked(x,y,true)||map[x+y*W]===T.TREE||HEROS.some(h=>Math.hypot(x-h.x,y-h.y)<5))continue;
    const d=MOBS[z.type],m={id:++numero,zone:ZONE,type:z.type,d,z,f,x,y,rx:x,ry:y,hp:d.hp,moveT:rnd(0,1),atkT:0,aggro:false,cible:null,coup:null,flash:0,dead:false,pop:0,seed:rnd(0,6),face:rnd(0,6),par:new Set()};
    mobs.push(m);signal('nait',m);return m}
  return null}
/* le monstre garde sa cible tant qu'elle est prête et proche ; sinon il prend le héros le plus proche */
function cibler(m){const c=m.cible;if(c&&HEROS.includes(c)&&pret(c)&&cheb(m,c)<=(m.d.roi?24:13))return c;let b=null,bd=1e9;for(const h of HEROS){if(!pret(h))continue;const d=cheb(m,h)-(m.par.has(h)?20:0);if(d<bd){bd=d;b=h}}return m.cible=b}
const occupe=(x,y,sauf)=>mobs.some(q=>q!==sauf&&!q.dead&&q.x===x&&q.y===y);
function reveiller(m,h){m.aggro=true;if(h&&(!m.cible||!pret(m.cible)||cheb(m,m.cible)>2))m.cible=h;
  if(m.d.bande){let n=0;for(const q of mobs)if(n<7&&q!==m&&!q.dead&&(m.f?q.f===m.f:q.type===m.type)&&cheb(q,m)<=6){if(!q.aggro){signal('appelle',q);q.cible=h||null}q.aggro=true;n++}}}
/* un coup porté par le héros h ; brut : attaque × compétence ; id : la compétence, rien pour une attaque simple. P doit être h. */
function frapperMob(m,h,brut,crit,id){
  if(m.dead)return;const R=degats(m,brut,crit,id);m.par.add(h);reveiller(m,h);
  if(!R.mg&&!crit&&!(id&&COMP[id].brut)&&Math.random()>touche(m)){signal('rate',m,{h});return}
  if(!R.d){signal('rate',m,{h,nul:1});return}
  m.hp-=R.d;if(m.gel>0){m.gel=0;m.cold=0}
  signal('touche',m,{h,n:R.d,crit:!!crit,ef:R.ef});if(m.hp<=0)mourir(m,h)}
function blesserMob(m,h,n){if(m.dead)return;n=Math.max(1,Math.round(n));m.hp-=n;m.aggro=true;if(h)m.par.add(h);signal('blesse',m,{n});if(m.hp<=0)mourir(m,h)}
function mourir(m,h){m.dead=true;m.coup=m.vise=m.zones=null;m.retour=m.d.boss?60:DUR.horde.retour;signal('meurt',m,{h})}
/* ce que les talents changent chez un monstre : gel, étourdissement, poison, recul, faiblesse, provocation */
function alterer(m,quoi,v,w){
  if(distant){distant('etat',m,quoi,v,w);return}
  if(m.dead)return;const h=P;
  if(quoi==='gel'){if(!m.d.boss){m.gel=v;m.cold=v}}
  else if(quoi==='fige')m.fige=m.d.boss?v*.3:v;
  else if(quoi==='poison'){if(elMob(m)!=='poison')m.poison={t:v||8,d:w,e:1,h}}
  else if(quoi==='faible'){m.frag=v;m.fragT=w}
  else if(quoi==='provoque'){m.aggro=true;m.cible=h}
  else if(quoi==='recul'){if(m.d.boss)return;const dx=Math.round(Math.sin(v)),dy=Math.round(Math.cos(v));for(let i=0;i<w;i++){if(blocked(m.x+dx,m.y+dy,true)||surHeros(m.x+dx,m.y+dy))break;m.x+=dx;m.y+=dy}}}
/* un instant de la vie d'un monstre */
function vivre(m,dt){
  m.moveT-=dt;m.atkT-=dt;
  if(m.coup){m.coup.t-=dt;if(m.coup.t<=0){const c=m.coup.c;m.coup=null;if(HEROS.includes(c)&&pret(c)&&cheb(m,c)<=2)signal('frappe',m,{c})}}
  if(m.gel>0||m.fige>0){if(m.gel>0)m.gel-=dt;if(m.fige>0)m.fige-=dt;return}
  if(m.fragT>0)m.fragT-=dt;
  if(m.poison){const p=m.poison;p.t-=dt;p.e-=dt;if(p.e<=0){p.e=1;signal('poison',m);blesserMob(m,p.h,p.d)}if(p.t<=0)m.poison=null;if(m.dead)return}
  if(m.d.aggr&&!m.aggro)for(const h of HEROS)if(pret(h)&&cheb(m,h)<=5&&map[h.x+h.y*W]!==T.WATER){m.aggro=true;m.cible=h;break}
  const c=m.aggro?cibler(m):null;
  if(m.aggro&&!c){m.aggro=false;m.vise=null;m.cible=null;if(m.d.boss&&HEROS.every(h=>h.dead)){m.hp=m.d.hp;m.rage=m.appel=false;m.phase=0;m.zones=null;m.par.clear()}return}
  if(c){const d=cheb(m,c);
    if(d>(m.d.roi?24:m.d.suite?16:13)){m.aggro=false;m.cible=null;m.vise=null;m.hp=Math.min(m.d.hp,m.hp+m.d.hp*.3);if(!HEROS.some(h=>cheb(h,m)<=20))m.par.clear();return}
    if(m.d.boss&&(m.d.suite?vivreGrand:vivreGardien)(m,c,d,dt))return;
    m.face=Math.atan2(c.x-m.x,c.y-m.y);
    if(d<=1){if(m.atkT<=0){m.atkT=m.d.boss?(m.rage?1.15:1.6):rnd(.95,1.3);m.coup={t:m.d.boss?.56:.24,c};signal('arme',m,{t:m.d.boss?.8:.44})}}
    else if(m.moveT<=0){m.moveT=m.d.spd*.6;// la bande encercle : chacun prend la case libre la plus proche du héros
      const ou=Math.hypot(c.x-m.x,c.y-m.y);let b=null,bd=ou+.45;
      for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++){if(!dx&&!dy)continue;const x=m.x+dx,y=m.y+dy,e=Math.hypot(c.x-x,c.y-y)+(m.avant===x+y*W?.6:0);if(e<bd&&!blocked(x,y,true)&&!surHeros(x,y)&&!occupe(x,y,m)){bd=e;b=[x,y]}}
      if(b){m.avant=m.x+m.y*W;m.x=b[0];m.y=b[1]}}
  }else if(m.moveT<=0){m.moveT=m.d.spd*rnd(1.5,4);const [dx,dy]=DIRS[(Math.random()*4)|0],nx=m.x+dx,ny=m.y+dy;
    if(!blocked(nx,ny,true)&&!surHeros(nx,ny)&&!(m.f&&Math.max(Math.abs(nx-m.f.x),Math.abs(ny-m.f.y))>3&&Math.hypot(nx-m.f.x,ny-m.f.y)>=Math.hypot(m.x-m.f.x,m.y-m.f.y))&&!occupe(nx,ny,m)&&nx>=m.z.x0-2&&nx<=m.z.x1+2&&ny>=m.z.y0-2&&ny<=m.z.y1+2){m.x=nx;m.y=ny;m.face=Math.atan2(dx,dy)}}
}
/* gardiens : un grand coup annoncé par un cercle rouge au sol, des renforts à mi-vie, puis la rage */
function vivreGardien(m,c,d,dt){const B=DUR.boss,f=m.hp/m.d.hp;
  if(!m.appel&&f<=B.renforts){m.appel=true;signal('renforts',m);const type=m.type==='golem'?'moussu':'givrelin';
    for(let i=0;i<3+2*HEROS.length;i++){const q=naitre({type,renfort:true,x0:m.x-4,x1:m.x+4,y0:m.y-2,y1:m.y+5});if(q){q.aggro=true;signal('renfort',q)}}}
  if(!m.rage&&f<=B.rage){m.rage=true;signal('rage',m)}
  if(m.vise){const v=m.vise;v.t-=dt;if(v.t<=0){m.vise=null;signal('abat',m,{x:v.x,y:v.y});for(const h of HEROS)if(!h.dead&&Math.hypot(h.rx-v.x,h.ry-v.y)<=1.75)signal('frappe',m,{c:h,k:B.force})}return true}
  m.grand=(m.grand===undefined?B.colere*.6:m.grand)-dt;
  if(m.grand<=0&&d<=5){const L=HEROS.filter(h=>pret(h)&&cheb(h,m)<=6),v=L[(Math.random()*L.length)|0]||c;m.grand=B.colere*(m.rage?.65:1);m.vise={x:v.x,y:v.y,t:B.annonce,e:0};signal('vise',m,{x:v.x,y:v.y,c:v});return true}
  return false}
/* ----- les grands gardiens et le roi démon : deux ou trois colères, des grands coups annoncés -----
   Chaque coup est une liste de zones au sol : centre, rayon, délai, et ri quand le milieu est sûr. Un coup ne touche chacun qu'une fois. */
const dansSalle=(m,z)=>m.d.roi?z.x>13&&z.x<35&&z.y>21&&z.y<43:z.x>2&&z.x<W-3&&z.y>2&&z.y<H-3;
const COUPS={
  lame:(m,v)=>[{x:v.x,y:v.y,r:2.1,t:1.25}],
  /* une croix de lames, centrée sur le héros visé */
  croix:(m,v)=>{const L=[];for(let i=-4;i<=4;i++)for(const [a,b] of i?[[1,0],[0,1]]:[[1,0]])L.push({x:v.x+a*i*1.7,y:v.y+b*i*1.7,r:1,t:1.4});return L},
  /* une pluie, une goutte sur chaque héros et les autres autour */
  pluie:(m,v)=>{const L=HEROS.filter(pret).map(h=>({x:h.x,y:h.y,r:1.5,t:1.35}));for(let i=0,n=5+(m.phase||0)*2;i<n;i++){const a=rnd(0,6.283),d=rnd(2.2,6.5);L.push({x:v.x+Math.cos(a)*d,y:v.y+Math.sin(a)*d,r:1.5,t:1.35+(i%2)*.55})}return L},
  /* tout brûle, sauf à ses pieds */
  couronne:m=>[{x:m.x,y:m.y,r:8.5,ri:2.7,t:1.9}],
  /* une vague de trois rangs qui avance vers le héros : la fuir de côté, ou rouler au travers */
  maree:(m,v)=>{const L=[],a=Math.atan2(v.y-m.y,v.x-m.x),c=Math.cos(a),s=Math.sin(a);for(let i=1;i<=6;i++)for(const k of [-1,0,1])L.push({x:m.x+c*i*1.9-s*k*2.3,y:m.y+s*i*1.9+c*k*2.3,r:1.25,t:1.05+i*.2});return L},
  /* un trait, du monstre jusqu'au-delà du héros */
  dard:(m,v)=>{const L=[],a=Math.atan2(v.y-m.y,v.x-m.x),n=Math.min(9,Math.ceil(Math.hypot(v.x-m.x,v.y-m.y)/1.4)+3);for(let i=1;i<=n;i++)L.push({x:m.x+Math.cos(a)*i*1.4,y:m.y+Math.sin(a)*i*1.4,r:1.05,t:1.15+i*.03});return L},
  /* le tour d'abord, puis ses pieds : entrer, puis ressortir */
  eclats:m=>[{x:m.x,y:m.y,r:7,ri:2.7,t:1.7},{x:m.x,y:m.y,r:3.1,t:2.95}],
  /* un damier : une case sur deux, puis les autres */
  pages:(m,v)=>{const L=[];for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)L.push({x:v.x+i*2.3,y:v.y+j*2.3,r:1.15,t:(i+j)%2?2.35:1.4});return L}};
Object.assign(COUPS,{
  /* le glas : trois anneaux qui s'éloignent l'un après l'autre ; on les traverse en roulant, ou on reste dans celui qui vient de sonner */
  glas:m=>[{x:m.x,y:m.y,r:2.9,t:1.3},{x:m.x,y:m.y,r:5.3,ri:2.9,t:2.1},{x:m.x,y:m.y,r:7.7,ri:5.3,t:2.9}],
  /* une rue de réverbères : deux rangées s'allument de part et d'autre du héros, puis le milieu */
  reverberes:(m,v)=>{const L=[],a=Math.atan2(v.y-m.y,v.x-m.x),c=Math.cos(a),s=Math.sin(a);for(let i=-2;i<=3;i++)for(const k of [-1,1])L.push({x:v.x+c*i*2-s*k*2.1,y:v.y+s*i*2+c*k*2.1,r:1.15,t:1.2+(i+2)*.13});for(let i=-2;i<=3;i++)L.push({x:v.x+c*i*2,y:v.y+s*i*2,r:1.05,t:2.5+(i+2)*.1});return L},
  /* la lunaison : douze lunes tombent en cercle, l'une après l'autre, une sur deux plus loin */
  lunaison:(m,v)=>{const L=[],a0=Math.atan2(v.y-m.y,v.x-m.x)+Math.PI;for(let i=0;i<12;i++){const a=a0+i*.5236,d=i%2?5.6:3.2;L.push({x:m.x+Math.cos(a)*d,y:m.y+Math.sin(a)*d,r:1.5,t:1.1+i*.12})}return L}});
const LISTE_COUPS=Object.keys(COUPS);
/* part de vie où commence chaque colère */
const seuils=d=>d.roi?DUR.roi.phases:d.suite?d.suite.slice(1).map((_,i)=>1-(i+1)/d.suite.length):[DUR.boss.renforts,DUR.boss.rage];
function vivreGrand(m,c,d,dt){const B=m.d.roi?DUR.roi:DUR.grand,f=m.hp/m.d.hp,ph=seuils(m.d).filter(s=>f<=s).length;
  if(ph>(m.phase||0)){m.phase=ph;signal('phase',m,{n:ph});if(ph===m.d.suite.length-1)m.rage=true;
    if(ph===1||HEROS.length>1){signal('renforts',m);for(let i=0;i<2+2*HEROS.length;i++){const q=naitre({type:m.d.aide,renfort:true,x0:m.x-6,x1:m.x+6,y0:m.y-3,y1:m.y+6});if(q){q.aggro=true;signal('renfort',q)}}}}
  if(m.zones){let vite=0;for(const z of m.zones){z.t-=dt;if(z.t>0){vite=1;continue}if(z.fini)continue;z.fini=1;signal('tombe',m,{x:z.x,y:z.y,r:z.r,ri:z.ri||0});
      for(const h of HEROS){if(h.dead||m.pris&&m.pris.has(h))continue;const e=Math.hypot(h.rx-z.x,h.ry-z.y);if(e<=z.r-.1&&e>=(z.ri||0)){if(m.pris)m.pris.add(h);signal('frappe',m,{c:h,k:B.force})}}}
    if(!vite)m.zones=null;return true}
  m.grand=(m.grand===undefined?2.5:m.grand)-dt;
  if(m.grand<=0&&(m.d.roi||d<=9)){const L=HEROS.filter(h=>pret(h)&&cheb(h,m)<=14),v=L[(Math.random()*L.length)|0]||c,S=m.d.suite[m.phase||0],n=S[(m.rang=(m.rang===undefined?-1:m.rang)+1)%S.length];m.grand=B.colere[m.phase||0];m.pris=new Set();m.zones=COUPS[n](m,v).filter(z=>dansSalle(m,z));m.face=Math.atan2(v.x-m.x,v.y-m.y);
    signal('menace',m,{n:LISTE_COUPS.indexOf(n),t:m.zones[0]?m.zones[0].t:1});for(const z of m.zones)signal('marque',m,{x:z.x,y:z.y,r:z.r,ri:z.ri||0,t:z.t});return true}
  return false}
/* les morts reviennent, sauf les renforts */
function revenir(dt){for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if(!m.dead||m.retour===undefined)continue;m.retour-=dt;if(m.retour<=0){mobs.splice(i,1);signal('ote',m);if(!m.z.renfort)naitre(m.z)}}}
/* le butin de P sur ce monstre : [genre, quantité] */
function butin(m){const L=[['zen',Math.round(((rnd(m.d.zen[0],m.d.zen[1]+1))|0)*(1+nc('flair')*.2))]];for(const [k,p] of m.d.loot)if(Math.random()<p*(1+nc('chance')*.1))L.push([k,1]);
  const E=Object.values(EQUIP).filter(q=>q.pris&&q.pris.includes(m.type)&&permis(q.id,P.job)&&!P.inv.includes(q.id));if(E.length&&Math.random()<(m.d.boss?1:.05*palier(DUR.horde.butin,m.d.niv,9)*(1+nc('chance')*.1)))L.push(['e:'+E[(Math.random()*E.length)|0].id,1]);if(m.d.heure)L.push(...butinHeure(m));return L}

/* ================= Une carte tenue par le serveur =================
   Placé à la suite des règles du jeu (voir tools/serveur.js) : mobs, vivre, frapperMob… viennent de src/. P désigne le héros dont on applique les règles. */
function ouvrirCarte(zone){
  preparerCarte(zone);HEROS=[];mobs.length=0;let evenements=[],temps=0;
  const num=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d},coul=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d,mot=(v,d)=>typeof v==='string'&&/^[a-zé]{1,14}$/i.test(v)?v:d,arr=v=>Math.round(v*10)/10;
  const ref=h=>h?h.id:0,pour=(h,fn)=>{const s=P;P=h;try{return fn()}finally{P=s}};
  const naissance=m=>[m.id,m.type,m.x,m.y,Math.ceil(m.hp),m.z.renfort?1:0,m.aggro?1:0,ref(m.cible)];
  signal=(quoi,m,e)=>{e=e||{};const d={};if(e.h)d.h=ref(e.h);if(e.c)d.c=ref(e.c);for(const k of ['n','k','t','x','y','r','ri','nul','crit'])if(e[k])d[k]=typeof e[k]==='number'?arr(e[k]):1;if(e.ef!==undefined)d.ef=arr(e.ef);
    evenements.push(quoi==='nait'?['nait',naissance(m)]:[quoi,m.id,d]);if(quoi==='meurt')recompenses(m)};
  /* chacun de ceux qui ont frappé, ou soigné quelqu'un qui frappait, reçoit une part égale et son propre butin ; être plusieurs rapporte un peu plus au total */
  function recompenses(m){const L=new Set([...m.par].filter(h=>HEROS.includes(h)));for(const h of [...L])for(const [a,t] of h.soutiens)if(temps-t<30&&HEROS.includes(a))L.add(a);
    const n=L.size,part=(1+.25*(n-1))/n;for(const h of L)if(cheb(h,m)<=24)pour(h,()=>h.dire(['gain',m.id,Math.ceil(m.d.xp*part),Math.ceil(m.d.jx*part),butin(m)]))}
  peuplerZones();evenements=[];
  /* tout ce qu'un joueur annonce de son héros est vérifié et borné ici */
  function lireFiche(h,f){if(!f||typeof f!=='object')return;const o=f.objets||{},p=f.perso||{};
    h.job=JOBS[f.job]?f.job:'Novice';h.lvl=num(f.lvl,1,NIV_MAX,1)|0;h.jl=num(f.jl,1,70,1)|0;h.haut=!!f.haut;h.st={};for(const k of ['FOR','AGI','VIT','INT','DEX','CHA'])h.st[k]=num(f.st&&f.st[k],1,99,1)|0;
    h.inv=(Array.isArray(f.inv)?f.inv:[]).filter(i=>EQUIP[i]).slice(0,200);h.eq={};for(const k in EMPL){const i=f.eq&&f.eq[k];h.eq[k]=typeof i==='string'&&EQUIP[i]?i:null}
    h.objets={};for(const k in h.eq){const i=h.eq[k],q=i&&o[i];if(q)h.objets[i]={r:num(q.r,0,10,0)|0,c:(Array.isArray(q.c)?q.c:[]).filter(c=>ITEMS[c]&&ITEMS[c].empl).slice(0,4)}}
    h.comp={};for(const k in f.comp||{})if(COMP[k])h.comp[k]=num(f.comp[k],0,COMP[k].max,0)|0;
    const e={};for(const k in f.effets||{}){const q=f.effets[k];if(/^[a-z]{2,8}$/.test(k)&&q)e[k]={t:num(q.t,0,400,0),v:k==='sceau'?(ELEMENTS[q.v]?q.v:'neutre'):num(q.v,0,k==='voile'?1e5:200,0)}}const c=h.effets&&h.effets.cache;h.effets=e;if(c)h.effets.cache=c;
    const nom=String(p.nom||'').replace(/[^\p{L}\p{N} '’-]/gu,'').trim().slice(0,14);
    h.perso={nom,sexe:p.sexe?1:0,peau:coul(p.peau,'#e8b896'),iris:coul(p.iris,'#4f9a6a'),chev:coul(p.chev,'#4a3020'),coupe:mot(p.coupe,'court'),visage:mot(p.visage,'rien')}}
  const vue=h=>({id:h.id,job:h.job,lvl:h.lvl,jl:h.jl,haut:h.haut,st:h.st,eq:h.eq,objets:h.objets,comp:h.comp,perso:h.perso,x:h.x,y:h.y,hp:h.hp,mh:h.mh,e:etatDe(h),f:h.face});
  const etatDe=h=>(h.dead?1:0)+(h.effets.cache&&h.effets.cache.t>0?2:0);
  const trouve=id=>mobs.find(m=>m.id===id&&!m.dead);
  const ici={zone,joueurs:HEROS,
    ajouter(h,x,y){h.x=h.rx=num(x,0,W-1,SPAWN[0])|0;h.y=h.ry=num(y,0,H-1,SPAWN[1])|0;h.soutiens=new Map();h.vu='';HEROS.push(h);
      h.dire(['carte',zone,h.id,mobs.filter(m=>!m.dead).map(naissance),HEROS.filter(q=>q!==h).map(vue)]);evenements.push(['arrive',vue(h)])},
    retirer(h){const i=HEROS.indexOf(h);if(i<0)return;HEROS.splice(i,1);for(const m of mobs){m.par.delete(h);if(m.cible===h)m.cible=null}for(const q of HEROS)q.soutiens.delete(h);evenements.push(['part',h.id])},
    fiche(h,f){lireFiche(h,f);if(HEROS.includes(h))evenements.push(['fiche',vue(h)])},lireFiche,
    recevoir(h,M){const [t,...a]=M;
      if(t==='pos'){h.x=h.rx=num(a[0],0,W-1,h.x)|0;h.y=h.ry=num(a[1],0,H-1,h.y)|0;h.face=arr(num(a[2],-10,10,0));h.hp=num(a[3],0,1e5,1)|0;h.mh=num(a[4],1,1e5,1)|0;const e=a[5]|0;h.dead=e&1?1:0;h.effets.cache={t:e&2?1:0,v:1}}
      else if(t==='coup'){const m=trouve(a[0]),id=COMP[a[3]]?a[3]:undefined;if(!m||h.dead||cheb(h,m)>14)return;pour(h,()=>frapperMob(m,h,num(a[1],0,baseDmg()*20+maxSp()*4+200,0),!!a[2],id))}
      else if(t==='etat'){const m=trouve(a[0]);if(!m||h.dead||cheb(h,m)>14||!['gel','fige','poison','faible','provoque','recul'].includes(a[1]))return;const q=a[1];pour(h,()=>alterer(m,q,num(a[2],-10,q==='recul'?10:q==='faible'?.8:12,0),num(a[3],0,q==='recul'?3:q==='poison'?baseDmg():12,0)))}
      else if(t==='geste'){if(a[0]!==''&&!COMP[a[0]])return;evenements.push(['geste',h.id,a[0],a[1]|0,arr(num(a[2],-10,10,0)),a[3]?1:0])}
      else if(t==='aide'){const id=a[0],c=HEROS.find(q=>q.id===a[1]);if(!c||c===h||c.dead||h.dead||!COMP[id]||!COMP[id].allie||id==='sanctuaire'||cheb(c,h)>12)return;pour(h,()=>{const n=nc(id);if(!n)return;const v=COMP[id].val(n);c.soutiens.set(h,temps);evenements.push(['aide',h.id,id,c.id,id==='eauvive'?soinDe(v):v,COMP[id].duree?COMP[id].duree(n):0])})}},
    /* un pas de temps ; rend ce que tout le monde doit savoir, ou rien si rien n'a changé */
    avancer(dt){temps+=dt;for(const h of HEROS)for(const k in h.effets)if(k!=='cache'&&h.effets[k].t>0)h.effets[k].t-=dt;
      for(let i=0;i<mobs.length;i++)if(!mobs[i].dead)vivre(mobs[i],dt);revenir(dt);
      const M=[];for(const m of mobs){if(m.dead)continue;const e=[m.id,m.x,m.y,Math.ceil(m.hp),m.aggro?1:0,ref(m.cible),m.gel>0?arr(m.gel):0,m.fige>0?arr(m.fige):0],s=e.slice(1,6).join()+(e[6]>0)+(e[7]>0);if(m.dit!==s){m.dit=s;M.push(e)}}
      const J=[];for(const h of HEROS){const e=[h.id,h.x,h.y,h.face,h.hp,h.mh,etatDe(h)],s=e.join();if(h.vu!==s){h.vu=s;J.push(e)}}
      if(!M.length&&!J.length&&!evenements.length)return null;const r=['pas',M,J,evenements];evenements=[];return r}};
  return ici}

return ouvrirCarte(zone)}
/* ================= Une salle : jusqu'à quatre joueurs répartis sur les cartes =================
   Ne sait rien du réseau : on lui donne une fonction d'envoi par joueur. Sert au serveur local et à Cloudflare. */
const PLACES=4,PAS=.1,ZONES_OUVERTES=['clairval','rousse','marais','cimes','port','ambre','neige','cendres','noire','arene','pl_o','pl_e','pl_s','pl_so','pl_se','pl_n','pl_no','pl_ne'];
class Salle{
  constructor(creerCarte){this.creer=creerCarte;this.cartes={};this.joueurs=new Set();this.suite=0}
  carte(z){return this.cartes[z]||(this.cartes[z]=this.creer(z))}
  entrer(envoyer){if(this.joueurs.size>=PLACES){envoyer(JSON.stringify(['refus','plein']));return null}
    const h={id:++this.suite,x:24,y:24,rx:24,ry:24,face:0,hp:1,mh:1,dead:0,effets:{},soutiens:new Map(),carte:null,silence:0,credit:60,dire:M=>envoyer(JSON.stringify(M))};this.joueurs.add(h);return h}
  sortir(h){if(!h||!this.joueurs.delete(h))return;if(h.carte)h.carte.retirer(h);h.carte=null}
  recevoir(h,texte){h.silence=0;if(--h.credit<0||typeof texte!=='string'||texte.length>12000)return;let M;try{M=JSON.parse(texte)}catch(e){return}if(!Array.isArray(M))return;
    for(const m of M[0]==='lot'&&Array.isArray(M[1])?M[1].slice(0,40):[M])if(Array.isArray(m))this.faire(h,m)}
  faire(h,M){const t=M[0];
    if(t==='entre'||t==='zone'){const [,z,x,y,f]=M;if(!ZONES_OUVERTES.includes(z)||t==='zone'&&!h.carte)return;if(h.carte)h.carte.retirer(h);const c=this.carte(z);if(t==='entre')c.lireFiche(h,f||{});h.carte=c;h.absent=false;c.ajouter(h,x,y)}
    else if(!h.carte)return;
    else if(t==='fiche')h.carte.fiche(h,M[1]);
    else if(t==='ping')h.dire(['pong',M[1]]);
    else h.carte.recevoir(h,M)}
  /* appelée dix fois par seconde */
  avancer(){for(const h of this.joueurs){h.credit=Math.min(60,h.credit+6);h.silence+=PAS;if(h.silence>12){h.dire(['refus','silence']);this.sortir(h);if(h.fermer)h.fermer()}}
    for(const z in this.cartes){const c=this.cartes[z];if(!c.joueurs.length)continue;const r=c.avancer(PAS);if(r)for(const h of c.joueurs.slice())h.dire(r)}}
}
/* ================= Entrée Cloudflare : une salle par code de quatre lettres =================
   L'objet vit tant que quelqu'un joue, et s'endort quand la salle est vide. */
const ORIGINES=/^https:\/\/(flow971\.github\.io|[a-z0-9-]+\.claudeusercontent\.com|claude\.ai)$|^http:\/\/localhost(:\d+)?$/;
export default{async fetch(req,env){const u=new URL(req.url),m=u.pathname.match(/^\/salle\/([A-Z]{4})$/);
  if(!m)return new Response('Serveur de Glyrics',{headers:{'content-type':'text/plain; charset=utf-8'}});
  if(req.headers.get('Upgrade')!=='websocket')return new Response('WebSocket attendu',{status:426});
  if(!ORIGINES.test(req.headers.get('Origin')||''))return new Response('Origine refusée',{status:403});
  return env.SALLES.get(env.SALLES.idFromName(m[1])).fetch(req)}};
export class SalleGlyrics{
  constructor(){this.salle=new Salle(creerCarte);this.horloge=null}
  fetch(){const [client,serveur]=Object.values(new WebSocketPair());serveur.accept();
    const h=this.salle.entrer(s=>{try{serveur.send(s)}catch(e){}});if(!h){serveur.close(4000,'plein');return new Response(null,{status:101,webSocket:client})}
    h.fermer=()=>{try{serveur.close(4001,'silence')}catch(e){}};
    const fin=()=>{this.salle.sortir(h);if(!this.salle.joueurs.size&&this.horloge){clearInterval(this.horloge);this.horloge=null}};
    serveur.addEventListener('message',e=>this.salle.recevoir(h,e.data));serveur.addEventListener('close',fin);serveur.addEventListener('error',fin);
    if(!this.horloge)this.horloge=setInterval(()=>{this.salle.avancer();if(!this.salle.joueurs.size){clearInterval(this.horloge);this.horloge=null}},100);
    return new Response(null,{status:101,webSocket:client})}
}
