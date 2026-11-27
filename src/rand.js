// ===== Generador de escenarios aleatorios (cuaderno Devir, pág. 34-36) =====
'use strict';
const RAND=(function(){
 // columnas de OB: [letra, nombre, años, PV[c,d,p], iniciativa[c,d,p], calidad, rendición[c,d,p], unidades]
 // unidad: clave:[compañía,destacamento,sección] (opcional 4º y 5º: años de disponibilidad)
 const L3=[3,2,1];
 const OB={
 G:[
  ['A','Zapadores',1940,1943,[32,22,12],[13,13,13],'Elite',[8,6,3],{'Pionier Squad':[6,4,2],'Elite Rifle Squad':[3,2,1],LMG:[1,1,1],Flamethrower:[3,2,1],'Satchel Charge':[6,4,2]}],
  ['B','SS',1942,1945,[40,26,15],[11,11,11],'Elite',[12,8,5],{'SS Squad':[9,6,3],'Weapon Team':[3,2,1],'Elite Team':[2,1,1],LMG:[4,2,1],HMG:[2,1,1],'Medium Mortar':[3,2,1]}],
  ['C','Fusileros de élite',1939,1944,[35,21,11],[11,9,13],'Elite',[11,7,3],{'Elite Rifle Squad':[9,6,3],'Weapon Team':[2,0,0],'Elite Team':[2,1,0],LMG:[4,3,1],HMG:[2,1,1],'Light Mortar':[1,0,0],'Medium Mortar':[1,0,0]}],
  ['D','Paracaidistas',1940,1945,[32,20,10],[15,9,7],'Elite',[11,7,3],{'Fallschirmjager Squad':[9,6,3],'Weapon Team':[2,1,0],'Elite Team':[1,0,0],LMG:[3,3,2],HMG:[1,0,0],'Light Mortar':[2,1,0]}],
  ['E','Tropas de asalto',1939,1944,[30,20,10],[5,3,1],'Elite',[11,8,4],{'Fallschirmjager Squad':[9,6,3],'Elite Team':[3,2,1],LMG:[3,2,1],'Satchel Charge':[3,2,1]}],
  ['F','Fusileros',1939,1945,[33,19,9],[19,11,9],'Line',[12,7,3],{'Rifle Squad':[9,6,3],'Weapon Team':[2,0,0],'Line Team':[3,2,0],LMG:[4,3,2],HMG:[2,1,0],'Light Mortar':[3,0,0,1939,1943],'Medium Mortar':[2,0,0,1944,1945]}],
  ['G','Fusileros reclutas',1942,1945,[24,15,8],[5,5,7],'Line',[9,6,3],{'Rifle Squad':[3,2,1],'Volksgrenadier Squad':[6,4,2],'Line Team':[1,0,0],LMG:[3,2,1],HMG:[1,0,0]}],
  ['H','Volksgrenadier',1943,1945,[21,14,7],[7,9,5],'Green',[8,6,3],{'Volksgrenadier Squad':[6,4,2],'Conscript Squad':[3,2,1],LMG:[2,2,1],HMG:[1,0,0]}],
  ['J','Guarnición',1942,1944,[18,12,6],[-1,-1,-1],'Green',[8,6,3],{'Conscript Squad':[9,6,3],LMG:[1,2,1],HMG:[1,0,0]}]],
 U:[
  ['R','Ingenieros de combate',1944,1945,[37,25,13],[16,14,12],'Elite',[13,9,5],{'Engineer Squad':[6,4,2],'Paratroop Squad':[3,2,1],'Elite Squad':[3,2,1],'Elite Team':[3,2,1],MMG:[3,2,1],Flamethrower:[3,2,1],'Satchel Charge':[6,4,2]}],
  ['S','Paracaidistas',1944,1945,[31,21,11],[4,6,8],'Elite',[13,9,5],{'Paratroop Squad':[12,8,4],'Weapon Team':[3,2,1],'Light Mortar':[3,2,1]}],
  ['T','Fusileros de élite',1943,1945,[37,24,12],[10,10,6],'Elite',[15,11,6],{'Elite Squad':[12,8,4],'Weapon Team':[3,1,0],'Elite Team':[4,3,2],MMG:[2,2,2],HMG:[1,0,0],'.50 cal MG':[1,1,0],'Light Mortar':[3,1,0]}],
  ['U','Rangers',1943,1945,[34,23,12],[18,16,14],'Elite',[13,9,5],{'Elite Squad':[9,6,3],'Weapon Team':[3,2,1],'Elite Team':[3,2,1],MMG:[3,2,1],'Light Mortar':[3,2,1]}],
  ['V','Fusileros veteranos',1944,1945,[32,22,12],[6,10,16],'Line',[15,10,6],{'Elite Squad':[6,4,2],'Line Squad':[6,4,2],'Weapon Team':[3,1,0],'Line Team':[3,3,2],MMG:[2,2,2],HMG:[0,1,0],'.50 cal MG':[1,0,0],'Light Mortar':[3,1,0]}],
  ['W','Fusileros regulares',1943,1945,[27,18,9],[8,6,4],'Line',[13,9,5],{'Line Squad':[12,8,4],'Line Team':[3,2,1],MMG:[2,1,1],HMG:[0,1,0],'.50 cal MG':[1,0,0]}],
  ['X','Brasileños',1944,1945,[27,18,9],[6,4,2],'Line',[13,9,5],{'Line Squad':[6,4,2],'Green Squad':[6,4,2],'Line Team':[3,2,1],MMG:[3,2,1],'Light Mortar':[3,2,1]}],
  ['Y','Reemplazos',1943,1945,[28,17,8],[4,4,4],'Green',[15,10,5],{'Line Squad':[6,4,2],'Green Squad':[6,4,2],'Weapon Team':[3,1,0],'Green Team':[3,2,1],MMG:[2,2,1],HMG:[1,0,0],'Light Mortar':[3,1,0]}],
  ['Z','Retaguardia',1943,1945,[19,13,7],[-4,0,4],'Green',[10,7,4],{'Green Squad':[12,8,4],MMG:[3,2,1]}]],
 S:[
  ['R','Guardias SMG',1942,1945,[28,19,10],[6,8,10],'Elite',[13,9,5],{'Guards SMG Squad':[15,10,5],LMG:[3,2,1],'Satchel Charge':[3,2,1]}],
  ['S','Comandos',1943,1945,[29,20,11],[8,8,8],'Elite',[13,11,6],{'Guards SMG Squad':[7,4,2],'Guards Rifle Squad':[7,4,2],'Elite Team':[2,4,2],LMG:[5,3,1],'.50 cal MG':[1,1,1],'Satchel Charge':[3,2,1]}],
  ['T','Ingenieros de asalto',1942,1945,[34,23,12],[18,14,10],'Elite',[13,9,6],{'Assault Squad':[6,4,2],'Guards SMG Squad':[8,5,2],'Elite Team':[2,2,2],LMG:[3,2,1],Flamethrower:[3,2,1],'Satchel Charge':[6,4,2]}],
  ['U','Fusileros de la Guardia',1939,1945,[30,19,10],[10,6,8],'Elite',[14,10,5],{'Guards Rifle Squad':[15,10,5],'Weapon Team':[2,1,0],LMG:[4,3,2],HMG:[1,1,1],'.50 cal MG':[1,0,0],'Light Mortar':[2,1,0]}],
  ['V','SMG',1941,1945,[22,15,8],[10,10,10],'Line',[13,9,5],{'SMG Squad':[15,10,5],'Satchel Charge':[3,2,1]}],
  ['W','Fusileros (inicio de guerra)',1939,1942,[22,13,7],[2,4,6],'Line',[14,9,5],{'Rifle Squad':[12,8,4],'Militia Squad':[3,2,1],'Weapon Team':[1,0,0],'Line Team':[1,0,0],LMG:[3,2,1],MMG:[1,0,0],'Light Mortar':[1,0,0]}],
  ['X','Fusileros (mitad de guerra)',1943,1944,[25,17,8],[4,8,12],'Line',[15,10,5],{'Rifle Squad':[15,10,5],'Weapon Team':[2,1,0],'Line Team':[1,1,0],LMG:[4,3,2],MMG:[0,1,0],HMG:[1,0,0],'Light Mortar':[2,1,0]}],
  ['Y','Fusileros (final de guerra)',1944,1945,[25,17,8],[2,8,10],'Line',[15,10,5],{'Guards Rifle Squad':[5,2,1],'Rifle Squad':[5,6,3],'Militia Squad':[5,2,1],'Weapon Team':[2,1,0],'Line Team':[1,1,0],LMG:[4,3,2],HMG:[0,1,0],'.50 cal MG':[1,0,0],'Light Mortar':[2,1,0]}],
  ['Z','Milicia',1941,1944,[17,11,5],[4,2,0],'Green',[13,9,5],{'Militia Squad':[15,10,5],LMG:[1,1,0],MMG:[1,1,0],'Light Mortar':[1,0,0]}]]
 };
 const QT={G:{1941:'EEEEERRRRRR',1942:'EEEEERRRRRN',1943:'EEEERRRRRNN',1944:'EEEERRRRRNN',1945:'EEERRRRRNNN'},
  U:{1943:'EERRRRRRNNN',1944:'EEERRRRRRNN',1945:'EEEERRRRRRN'},
  S:{1941:'EERRRRRNNNN',1942:'EEERRRRRNNN',1943:'EEEERRRRRNN',1944:'EEEERRRRRRN',1945:'EEEEERRRRRR'}};
 const QN={E:'Elite',R:'Line',N:'Green'};
 const OPP=[[1943,'U'],[1945,'S'],[1943,'U'],[1945,'U'],[1944,'U'],[1944,'S'],[1943,'S'],[1942,'S'],[1941,'S'],[1945,'S'],[1941,'S']]; // tiradas 2..12
 const LEAD={G:['Cpl Winkler','Cpl Rettenhaus','Sgt Biermann','Sgt Esser','Sgt Ganz','Lt Schrader','Lt Lauerbach','Lt Von Karsties'],
  U:['Cpl Cassidy','Cpl Hubbard','Sgt Divine','Sgt White','Sgt Buehler','Sgt Smith','Lt Blankenship','Lt Wray'],
  S:['Cpl Gordov','Cpl Krylov','Cpl Bulganin','Sgt Maisky','Sgt Kovalev','Sgt Bikovets','Lt Gulikevich','Lt Khukovsky']};
 const LMODY={G:{1941:1,1942:1,1943:1,1944:0,1945:-1},U:{1941:0,1942:0,1943:-1,1944:0,1945:1},S:{1941:-1,1942:0,1943:0,1944:1,1945:1}};
 // costes de refuerzo (PV) por clave de SUPPORT
 const COST={
  G:{'Cpt Wehling':6,'Lt Borbe':6,'Lt Huntziger':5,'Lt Bolter':5,'Sgt Benzing':5,'Sgt Grein':5,'Sgt Pfeiffer':4,'Cpl Schmidt':3,'Cpl Guttman':3,'Weapon Team+LMG':2,'Weapon Team+HMG':3,'Weapon Team+Light Mortar':2,'Weapon Team+Medium Mortar':2,'Weapon Team+IG 18 Gun':2,'Weapon Team+IG 33 Gun':3,'Pionier Squad+Flamethrower':3,'Pionier Squad+Satchel Charge':2,'SS Squad':2,'Elite Rifle Squad':2,'Fallschirmjager Squad':2,'Rifle Squad':1,'Volksgrenadier Squad':1,'Conscript Squad':1,'Radio:150mm':5,'Radio:120mm':4,'Radio:105mm':4,'Radio:81mm':3,'Radio:75mm':3},
  U:{'Cpt Sitner':5,'Lt Esparza':4,'Lt Thomas':3,'Sgt Bergstrom':4,'Sgt Fuller':4,'Sgt Elkheart':3,'Sgt Goziak':3,'Cpl Jensen':2,'Cpl Twells':2,'Weapon Team+MMG':2,'Weapon Team+HMG':2,'Weapon Team+.50 cal MG':2,'Weapon Team+Light Mortar':2,'Weapon Team+Medium Mortar':2,'Weapon Team+Pack Howitzer':2,'Engineer Squad+Flamethrower':3,'Engineer Squad+Satchel Charge':2,'Paratroop Squad':2,'Elite Squad':2,'Line Squad':2,'Green Squad':1,'Radio:203mm':7,'Radio:155mm':7,'Radio:105mm':5,'Radio:81mm':5,'Radio:75mm':4},
  S:{'Cpt Egorov':4,'Lt Ostroumov':3,'Lt Bijak':3,'Sgt Pyotor':3,'Sgt Rodimtsev':3,'Sgt Kaminsky':2,'Cpl Anishchik':2,'Cpl Kutikov':2,'Cpl Denikin':2,'Weapon Team+LMG':2,'Weapon Team+MMG':2,'Weapon Team+HMG':2,'Weapon Team+.50 cal MG':2,'Weapon Team+Light Mortar':2,'Weapon Team+Medium Mortar':2,'Weapon Team+Infantry Gun':2,'Assault Squad+Flamethrower':3,'Assault Squad+Satchel Charge':2,'Guards Rifle Squad':2,'Guards SMG Squad':2,'Rifle Squad':1,'SMG Squad':1,'Militia Squad':1,'Radio:152mm':4,'Radio:122mm':4,'Radio:82mm':3,'Radio:76mm':2}};
 // OB de fortificaciones: [nombre, coste, [[ficha,n]...], familia de minas]
 const FORTOB=[['Defensas improvisadas',1,[['foxholes',3]],'fox'],['Defensas preparadas',2,[['foxholes',6]],'fox'],['Defensas extensas',3,[['foxholes',9]],'fox'],
  ['Línea atrincherada improvisada',2,[['trench',3]],'tr'],['Línea atrincherada preparada',4,[['trench',7]],'tr'],['Línea atrincherada extensa',6,[['trench',10]],'tr'],
  ['Alambradas',3,[['wire',10]],'wire'],['Posición fortificada',2,[['bunker',1],['trench',1]],'bk'],['Complejo de búnkeres',10,[['bunker',3],['trench',3],['wire',3],['mines',3]],'bk',8],
  ['Campo de minas improvisado (PF 6)',6,[['mines',10]],'mine',6],['Campo de minas preparado (PF 7)',9,[['mines',10]],'mine',7],['Campo de minas extenso (PF 8)',12,[['mines',10]],'mine',8]];
 const NATN={G:'Alemania',U:'EE. UU.',S:'URSS'};
 const SZ=['compañía','destacamento','sección'];
 const d6=r=>1+Math.floor(r()*6),d2=r=>d6(r)+d6(r);
 const yrOK=(y,a,b)=>y>=a&&y<=b;
 function chooseOB(r,nat,year,q){let c=OB[nat].filter(o=>yrOK(year,o[2],o[3])&&o[6]===q);
  if(!c.length)c=OB[nat].filter(o=>yrOK(year,o[2],o[3]));
  const opts=[];for(const o of c)for(let s=0;s<3;s++)opts.push([o,s]);return opts[Math.floor(r()*opts.length)];}
 function buildOB(r,nat,year,o,sz){const q=o[6];const ob=[];const lead=[];
  const nL=3-sz;const mod=(q==='Elite'?1:q==='Green'?-1:0)+(LMODY[nat][year]||0);
  for(let i=0;i<nL;i++){let nm;for(let t=0;t<30;t++){const v=Math.max(0,Math.min(7,d6(r)+mod));nm=LEAD[nat][v];if(!lead.includes(nm))break;}
   if(lead.includes(nm)){nm=LEAD[nat].find(x=>!lead.includes(x));}lead.push(nm);}
  for(const nm of lead)ob.push([nm,1]);
  for(const k in o[8]){const v=o[8][k];const n=v[sz];if(!n)continue;if(v[3]&&!yrOK(year,v[3],v[4]))continue;ob.push([k,n]);}
  return ob;}
 function parseItem(nat,name){ // 'Weapon Team+HMG' -> unidades de OB
  const [a,b]=name.split('+');
  if(!b){const k=/^[GSU]:/.test(a)?a:nat+':'+a;if(a.startsWith('Radio:'))return [[a,1]];return [[a,1]];}
  const wk=b;return [[a,1],[wk,1,{to:a}]];}
 function buy(r,nat,year,side,notes){const col=d2(r);const tab=(SUPPORT[nat][col]||[]).filter(([k,d])=>{const [a,b]=d.split('-').map(x=>1900+ +x);return yrOK(year,a,b);});
  if(!tab.length){notes.push(`${side}: tirada de refuerzos ${col}: nada disponible.`);return null;}
  const [k]=tab[Math.floor(r()*tab.length)];const cost=COST[nat][k];if(cost===undefined){return null;}
  notes.push(`${side}: refuerzo comprado (tirada ${col}): ${k} por ${cost} PV.`);return {k,cost};}
 function gen(seed,cfg){cfg=cfg||{};const r=mulberry((seed*2654435761)>>>0);const notes=[];
  // EA1 mapa
  let w=d6(r);const col=d6(r);let map=w+(col%2===0?6:0);
  const ori=d6(r);const edgeL=ori===1?'T':ori===4?'B':ori<=3?'R':'L';const edgeA={T:'B',B:'T',R:'L',L:'R'}[edgeL];
  const long=edgeL==='L'||edgeL==='R';
  // EA2 año y nacionalidad
  const [year,nl]=OPP[d2(r)-2];
  const qa=QN[QT.G[year][d2(r)-2]];
  const ql=QN[QT[nl][year][d2(r)-2]];
  const A=chooseOB(r,'G',year,qa),Lb=chooseOB(r,nl,year,ql);
  const obA=buildOB(r,'G',year,A[0],A[1]),obL=buildOB(r,nl,year,Lb[0],Lb[1]);
  let vp=-A[0][4][A[1]]+Lb[0][4][Lb[1]];
  notes.push(`Eje: ${A[0][1]} (${SZ[A[1]]}, ${A[0][6]==='Elite'?'élite':A[0][6]==='Line'?'regular':'novato'}), valor ${A[0][4][A[1]]} PV.`);
  notes.push(`${NATN[nl]}: ${Lb[0][1]} (${SZ[Lb[1]]}), valor ${Lb[0][4][Lb[1]]} PV.`);
  // EA7 refuerzos
  if(vp!==0){const first=vp>0?'A':'L';const pay=(s,b)=>{vp+=s==='A'?-b.cost:b.cost;const nat=s==='A'?'G':nl;
     const has=(s==='A'?obA:obL).some(x=>/^Radio:/.test(x[0]));if(/^Radio:/.test(b.k)&&has){vp+=s==='A'?b.cost:-b.cost;return;}
     for(const it of parseItem(nat,b.k))(s==='A'?obA:obL).push(it);};
   const b1=buy(r,first==='A'?'G':nl,year,first==='A'?'Eje':'Aliados',notes);if(b1)pay(first,b1);
   const other=OTHER[first];if((other==='A'&&vp>0)||(other==='L'&&vp<0)){const b2=buy(r,other==='A'?'G':nl,year,other==='A'?'Eje':'Aliados',notes);if(b2)pay(other,b2);}}
  // EA8 disposición
  const post=vp>0?{A:'defend',L:'attack'}:vp<0?{A:'attack',L:'defend'}:{A:'recon',L:'recon'};
  // EA9 fortificaciones
  const def=vp>0?'A':vp<0?'L':null;let ssr={};
  if(def){let bud=Math.abs(vp);const have={};const fobs=def==='A'?obA:obL;let mineV=0;
   const avail=()=>FORTOB.filter(f=>f[1]<=bud&&!have[f[3]]&&(!f[4]||!mineV||mineV===f[4]));
   for(let n=0;n<4;n++){const av=avail();if(!av.length)break;const f=av[Math.floor(r()*av.length)];bud-=f[1];have[f[3]]=1;
     if(f[4])mineV=f[4];
     for(const [k,c] of f[2]){const ex=fobs.find(x=>x[0]===k);if(ex)ex[1]+=c;else fobs.push([k,c]);}
     notes.push(`${def==='A'?'Eje':'Aliados'}: fortificaciones: ${f[0]} (${f[1]} PV).`);}
   const spent=Math.abs(vp)-bud;vp+=def==='A'?-spent:spent;if(mineV)ssr.mines=mineV;}
  // despliegue
  const depth={def:long?12:8,att:long?3:2,rec:long?6:4};
  const iniA=A[0][5][A[1]],iniL=Lb[0][5][Lb[1]];const init=iniA>iniL?'A':iniL>iniA?'L':(r()<0.5?'A':'L');
  const dmode=post.A==='recon'?{mode:'seq',first:init,A:{depth:depth.rec},L:{depth:depth.rec}}
   :{mode:'seq',first:def,A:{depth:post.A==='defend'?depth.def:depth.att},L:{depth:post.L==='defend'?depth.def:depth.att}};
  const orders={A:[4,3,2][A[1]],L:[4,3,2][Lb[1]]};
  const edge={A:edgeA,L:edgeL};
  // objetivos controlados
  let control;
  if(post.A==='recon'){const B=new Board(String(map),{});const ctl={A:[],L:[]};const ed=(h,e)=>{const c=h.charCodeAt(0)-65,rw=+h.slice(1);return e==='T'?rw-1:e==='B'?10-rw:e==='L'?c:14-c;};
   for(let n=1;n<=5;n++){const h=B.objHex[n];if(!h)continue;for(const s of ['A','L'])if(ed(h,edge[s])<depth.rec)ctl[s].push(n);}
   // si un objetivo cae en ambas áreas, queda sin control hasta el despliegue
   const both=ctl.A.filter(n=>ctl.L.includes(n));ctl.A=ctl.A.filter(n=>!both.includes(n));ctl.L=ctl.L.filter(n=>!both.includes(n));control=ctl;}
  else control={A:post.A==='defend'?'all':[],L:post.L==='defend'?'all':[]};
  const q={A:A[0][6],L:Lb[0][6]};
  return {id:'R'+seed,rand:true,seed,name:'Escenario aleatorio',date:`${year} · ${NATN[nl]} contra Alemania`,map:String(map),nat:{A:'G',L:nl},edge,
   year,vp,q,orders,posture:post,init,time:0,sd:orders.A+orders.L,
   obj:{open:['rand'],A:'rand',L:'rand'},control,surrender:{A:A[0][7][A[1]],L:Lb[0][7][Lb[1]]},deploy:dmode,
   ob:{A:obA,L:obL},first:post.A==='attack'?'A':post.L==='attack'?'L':init,ssr,
   notes:[`Mapa ${map}, orientado ${long?'a lo largo':'a lo ancho'}. Disposición: Eje ${POSTES[post.A]}, ${NATN[nl]} ${POSTES[post.L]}.`].concat(notes,['Objetivos: uno público y uno secreto por bando, al azar.'])};}
 return {gen,OB,COST};
})();
function regRand(cfg){if(cfg&&cfg.rseed!==undefined){const sc=RAND.gen(cfg.rseed);const i=SCEN.findIndex(x=>x.id===sc.id);if(i>=0)SCEN[i]=sc;else SCEN.push(sc);}}
