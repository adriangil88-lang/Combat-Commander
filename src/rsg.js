// ===== Generador de escenarios aleatorios (EA1–EA15 del Cuaderno de escenarios; tablas del módulo VASSAL) =====
const RSG_OOB={"G":{"A":{"n":"Pionier","y":[40,43],"q":"E","pv":[32,22,12],"in":[13,13,13],"sur":[8,6,3],"u":{"Leader":[3,2,1],"Pionier Squad":[6,4,2],"Elite Rifle Squad":[3,2,1],"LMG":[1,1,1],"Flamethrower":[3,2,1],"Satchel Charge":[6,4,2]}},"B":{"n":"SS","y":[42,45],"q":"E","pv":[40,26,15],"in":[11,11,11],"sur":[12,8,5],"u":{"Leader":[3,2,1],"SS Squad":[9,6,3],"Weapon Team":[3,2,1],"Elite Team":[2,1,1],"LMG":[4,2,1],"HMG":[2,1,1],"Medium Mortar":[3,2,1]}},"C":{"n":"Elite Rifle","y":[39,44],"q":"E","pv":[35,21,11],"in":[11,9,13],"sur":[11,7,3],"u":{"Leader":[3,2,1],"Elite Rifle Squad":[9,6,3],"Weapon Team":[2,0,0],"Elite Team":[2,1,0],"LMG":[4,3,1],"HMG":[2,1,1],"Light Mortar":[1,0,0],"Medium Mortar":[1,0,0]}},"D":{"n":"Fallschirmjaeger","y":[40,45],"q":"E","pv":[32,20,10],"in":[15,9,7],"sur":[11,7,3],"u":{"Leader":[3,2,1],"Parachute Squad":[9,6,3],"Weapon Team":[2,1,0],"Elite Team":[1,0,0],"LMG":[3,3,2],"HMG":[1,0,0],"Light Mortar":[2,1,0]}},"E":{"n":"Sturm","y":[39,44],"q":"E","pv":[30,20,10],"in":[5,3,1],"sur":[11,8,4],"u":{"Leader":[3,2,1],"Parachute Squad":[9,6,3],"Elite Team":[3,2,1],"LMG":[3,2,1],"Satchel Charge":[3,2,1]}},"F":{"n":"Rifle","y":[39,45],"q":"L","pv":[33,19,9],"in":[19,11,9],"sur":[12,7,3],"u":{"Leader":[3,2,1],"Rifle Squad":[9,6,3],"Weapon Team":[2,0,0],"Line Team":[3,2,0],"LMG":[4,3,2],"HMG":[2,1,0]},"lm":[[3,39,43],[2,44,45]]},"G":{"n":"Conscripted Rifle","y":[42,45],"q":"L","pv":[24,15,8],"in":[5,5,7],"sur":[9,6,3],"u":{"Leader":[3,2,1],"Rifle Squad":[3,2,1],"Volksgrenadier Squad":[6,4,2],"Line Team":[1,0,0],"LMG":[3,2,1],"HMG":[1,0,0]}},"H":{"n":"Volksgrenadier","y":[43,45],"q":"G","pv":[21,14,7],"in":[7,9,5],"sur":[8,6,3],"u":{"Leader":[3,2,1],"Volksgrenadier Squad":[6,4,2],"Conscript Squad":[3,2,1],"LMG":[2,2,1],"HMG":[1,0,0]}},"J":{"n":"Garrison","y":[42,44],"q":"G","pv":[18,12,6],"in":[-1,-1,-1],"sur":[8,6,3],"u":{"Leader":[3,2,1],"Conscript Squad":[9,6,3],"LMG":[1,2,1],"HMG":[1,0,0]}}},"U":{"R":{"n":"Combat Engineer","y":[44,45],"q":"E","pv":[37,25,13],"in":[16,14,12],"sur":[13,9,5],"u":{"Leader":[3,2,1],"Engineer Squad":[6,4,2],"Paratroop Squad":[3,2,1],"Elite Squad":[3,2,1],"Elite Team":[3,2,1],"Medium MG":[3,2,1],"Flamethrower":[3,2,1],"Satchel Charge":[6,4,2]}},"S":{"n":"Paratroop","y":[44,45],"q":"E","pv":[31,21,11],"in":[4,6,8],"sur":[13,9,5],"u":{"Leader":[3,2,1],"Paratroop Squad":[12,8,4],"Weapon Team":[3,2,1],"Light Mortar":[3,2,1]}},"T":{"n":"Elite Rifle","y":[43,45],"q":"E","pv":[37,24,12],"in":[10,10,6],"sur":[15,11,6],"u":{"Leader":[3,2,1],"Elite Squad":[12,8,4],"Weapon Team":[3,1,0],"Elite Team":[4,3,2],"Medium MG":[2,2,2],"HMG":[1,0,0],".50 cal MG":[1,1,0],"Light Mortar":[3,1,0]}},"U":{"n":"Ranger","y":[43,45],"q":"E","pv":[34,23,12],"in":[18,16,14],"sur":[13,9,5],"u":{"Leader":[3,2,1],"Elite Squad":[9,6,3],"Weapon Team":[3,2,1],"Elite Team":[3,2,1],"Medium MG":[3,2,1],"Light Mortar":[3,2,1]}},"V":{"n":"Veteran Rifle","y":[44,45],"q":"L","pv":[32,22,12],"in":[6,10,16],"sur":[15,10,6],"u":{"Leader":[3,2,1],"Elite Squad":[6,4,2],"Line Squad":[6,4,2],"Weapon Team":[3,1,0],"Line Team":[3,3,2],"Medium MG":[2,2,2],"HMG":[0,1,0],".50 cal MG":[1,0,0],"Light Mortar":[3,1,0]}},"W":{"n":"Line Rifle","y":[43,45],"q":"L","pv":[27,18,9],"in":[8,6,4],"sur":[13,9,5],"u":{"Leader":[3,2,1],"Line Squad":[12,8,4],"Line Team":[3,2,1],"Medium MG":[2,1,1],"HMG":[0,1,0],".50 cal MG":[1,0,0]}},"X":{"n":"Brazilian","y":[44,45],"q":"L","pv":[27,18,9],"in":[6,4,2],"sur":[13,9,5],"u":{"Leader":[3,2,1],"Line Squad":[6,4,2],"Green Squad":[6,4,2],"Line Team":[3,2,1],"Medium MG":[3,2,1],"Light Mortar":[3,2,1]}},"Y":{"n":"Replacement","y":[43,45],"q":"G","pv":[28,17,8],"in":[4,4,4],"sur":[15,10,5],"u":{"Leader":[3,2,1],"Line Squad":[6,4,2],"Green Squad":[6,4,2],"Weapon Team":[3,1,0],"Green Team":[3,2,1],"Medium MG":[2,2,1],"HMG":[1,0,0],"Light Mortar":[3,1,0]}},"Z":{"n":"Rear Echelon","y":[43,45],"q":"G","pv":[19,13,7],"in":[-4,0,4],"sur":[10,7,4],"u":{"Leader":[3,2,1],"Green Squad":[12,8,4],"Medium MG":[3,2,1]}}},"S":{"R":{"n":"Guards SMG","y":[42,45],"q":"E","pv":[28,19,10],"in":[6,8,10],"sur":[13,9,5],"u":{"Leader":[3,2,1],"Guards SMG Squad":[15,10,5],"LMG":[3,2,1],"Satchel Charge":[3,2,1]}},"S":{"n":"Commando","y":[43,45],"q":"E","pv":[29,20,11],"in":[8,8,8],"sur":[13,11,6],"u":{"Leader":[3,2,1],"Guards SMG Squad":[7,4,2],"Guards Rifle Squad":[7,4,2],"Elite Team":[2,4,2],"LMG":[5,3,1],".50 cal MG":[1,1,1],"Satchel Charge":[3,2,1]}},"T":{"n":"Assault Engineer","y":[42,45],"q":"E","pv":[34,23,12],"in":[18,14,10],"sur":[13,9,6],"u":{"Leader":[3,2,1],"Assault Squad":[6,4,2],"Guards SMG Squad":[8,5,2],"Elite Team":[2,2,2],"LMG":[3,2,1],"Flamethrower":[3,2,1],"Satchel Charge":[6,4,2]}},"U":{"n":"Guards Rifle","y":[39,45],"q":"E","pv":[30,19,10],"in":[10,6,8],"sur":[14,10,5],"u":{"Leader":[3,2,1],"Guards Rifle Squad":[15,10,5],"Weapon Team":[2,1,0],"LMG":[4,3,2],"HMG":[1,1,1],".50 cal MG":[1,0,0],"Light Mortar":[2,1,0]}},"V":{"n":"SMG","y":[41,45],"q":"L","pv":[22,15,8],"in":[10,10,10],"sur":[13,9,5],"u":{"Leader":[3,2,1],"SMG Squad":[15,10,5],"Satchel Charge":[3,2,1]}},"W":{"n":"Early-War Rifle","y":[39,42],"q":"L","pv":[22,13,7],"in":[2,4,6],"sur":[14,9,5],"u":{"Leader":[3,2,1],"Rifle Squad":[12,8,4],"Militia Squad":[3,2,1],"Weapon Team":[1,0,0],"Line Team":[1,0,0],"LMG":[3,2,1],"Medium MG":[1,0,0],"Light Mortar":[1,0,0]}},"X":{"n":"Mid-War Rifle","y":[43,44],"q":"L","pv":[25,17,8],"in":[4,8,12],"sur":[15,10,5],"u":{"Leader":[3,2,1],"Rifle Squad":[15,10,5],"Weapon Team":[2,1,0],"Line Team":[1,1,0],"LMG":[4,3,2],"Medium MG":[0,1,0],"HMG":[1,0,0],"Light Mortar":[2,1,0]}},"Y":{"n":"Late-War Rifle","y":[44,45],"q":"L","pv":[25,17,8],"in":[2,8,10],"sur":[15,10,5],"u":{"Leader":[3,2,1],"Guards Rifle Squad":[5,2,1],"Rifle Squad":[5,6,3],"Militia Squad":[5,2,1],"Weapon Team":[2,1,0],"Line Team":[1,1,0],"LMG":[4,3,2],"HMG":[0,1,0],".50 cal MG":[1,0,0],"Light Mortar":[2,1,0]}},"Z":{"n":"Militia","y":[41,44],"q":"G","pv":[17,11,5],"in":[4,2,0],"sur":[13,9,5],"u":{"Leader":[3,2,1],"Militia Squad":[15,10,5],"LMG":[1,1,0],"Medium MG":[1,1,0],"Light Mortar":[1,0,0]}}}};
const RSG_SIZE=['Compañía','Destacamento','Sección'];
const RSG_QN={E:'Élite',L:'Regular',G:'Novato'};
const RSG_QSC={E:'Elite',L:'Line',G:'Green'};
const RSG_UNIT={'Parachute Squad':{G:'Fallschirmjager Squad'},'Medium MG':{U:'MMG',S:'MMG'}};
function rsgUnitName(nat,n){return (RSG_UNIT[n]&&RSG_UNIT[n][nat])||n;}
const RSG_YEARNAT={2:[43,'U'],3:[45,'S'],4:[43,'U'],5:[45,'U'],6:[44,'U'],7:[44,'S'],8:[43,'S'],9:[42,'S'],10:[41,'S'],11:[45,'S'],12:[41,'S']};
// calidad: filas 2..12 → letra por columna de año
const RSG_QTAB={
 G:{cols:y=>y<=41?0:y===42?1:y<=44?2:3,rows:{2:'EEEE',3:'EEEE',4:'EEEE',5:'EEEL',6:'EELL',7:'LLLL',8:'LLLL',9:'LLLL',10:'LLLG',11:'LLGG',12:'LGGG'}},
 U:{cols:y=>y-43,rows:{2:'EEE',3:'EEE',4:'LEE',5:'LLE',6:'LLL',7:'LLL',8:'LLL',9:'LLL',10:'GLL',11:'GGL',12:'GGG'}},
 S:{cols:y=>y-41,rows:{2:'EEEEE',3:'EEEEE',4:'LEEEE',5:'LLEEE',6:'LLLLE',7:'LLLLL',8:'LLLLL',9:'GLLLL',10:'GGLLL',11:'GGGLL',12:'GGGGL'}}};
const RSG_LEADERS={
 G:['Cpl Winkler','Cpl Rettenhaus','Sgt Biermann','Sgt Esser','Sgt Ganz','Lt Schrader','Lt Lauerbach','Lt Von Karsties'],
 U:['Cpl Cassidy','Cpl Hubbard','Sgt Divine','Sgt White','Sgt Buehler','Sgt Smith','Lt Blankenship','Lt Wray'],
 S:['Cpl Gordov','Cpl Krylov','Cpl Bulganin','Sgt Maisky','Sgt Kovalev','Sgt Bikovets','Lt Gulikevich','Lt Khukovsky']};
const RSG_LMOD={G:{41:1,42:1,43:1,44:0,45:-1},U:{43:-1,44:0,45:1},S:{41:-1,42:0,43:0,44:1,45:1}};
// costes en PV de las tablas de apoyo (por pieza); excepciones por tirada abajo
const RSG_COST={
 G:{'Cpt Wehling':6,'Lt Borbe':6,'Lt Huntziger':5,'Lt Bolter':5,'Sgt Benzing':5,'Sgt Grein':5,'Sgt Pfeiffer':4,'Cpl Schmidt':3,'Cpl Guttman':3,'Weapon Team+LMG':2,'Weapon Team+HMG':3,'Weapon Team+Light Mortar':2,'Weapon Team+Medium Mortar':2,'Weapon Team+IG 18 Gun':2,'Weapon Team+IG 33 Gun':3,'Pionier Squad+Flamethrower':3,'Pionier Squad+Satchel Charge':2,'SS Squad':2,'Elite Rifle Squad':2,'Fallschirmjager Squad':2,'Rifle Squad':1,'Volksgrenadier Squad':1,'Conscript Squad':1,'Radio:150mm':5,'Radio:120mm':4,'Radio:105mm':4,'Radio:81mm':3,'Radio:75mm':3},
 U:{'Cpt Sitner':5,'Lt Esparza':4,'Lt Thomas':3,'Sgt Bergstrom':4,'Sgt Fuller':4,'Sgt Elkheart':3,'Sgt Goziak':3,'Cpl Jensen':2,'Cpl Twells':2,'Weapon Team+MMG':2,'Weapon Team+HMG':2,'Weapon Team+.50 cal MG':2,'Weapon Team+Light Mortar':2,'Weapon Team+Medium Mortar':2,'Weapon Team+Pack Howitzer':2,'Engineer Squad+Flamethrower':3,'Engineer Squad+Satchel Charge':2,'Paratroop Squad':2,'Elite Squad':2,'Line Squad':2,'Green Squad':1,'Radio:203mm':7,'Radio:155mm':7,'Radio:105mm':5,'Radio:81mm':5,'Radio:75mm':4},
 S:{'Cpt Egorov':4,'Lt Ostroumov':3,'Lt Bijak':3,'Sgt Pyotor':3,'Sgt Rodimtsev':3,'Sgt Kaminsky':2,'Cpl Anishchik':2,'Cpl Kutikov':2,'Cpl Denikin':2,'Weapon Team+LMG':2,'Weapon Team+MMG':2,'Weapon Team+HMG':2,'Weapon Team+.50 cal MG':2,'Weapon Team+Light Mortar':2,'Weapon Team+Medium Mortar':2,'Weapon Team+Infantry Gun':2,'Assault Squad+Flamethrower':3,'Assault Squad+Satchel Charge':2,'Guards Rifle Squad':2,'Guards SMG Squad':2,'Rifle Squad':1,'SMG Squad':1,'Militia Squad':1,'Radio:152mm':4,'Radio:122mm':4,'Radio:82mm':3,'Radio:76mm':2}};
function rsgCost(nat,k,roll){if(nat==='S'&&k==='Guards Rifle Squad'&&roll===12)return 1;return RSG_COST[nat][k];}
// OB de fortificaciones (Cuaderno de escenarios, pág. 36)
const RSG_FORT=[
 {id:'f3',n:'Defensas improvisadas: 3 pozos de tirador',c:1,ob:[['foxholes',3]]},
 {id:'f6',n:'Defensas preparadas: 6 pozos de tirador',c:2,ob:[['foxholes',6]]},
 {id:'f9',n:'Defensas extensas: 9 pozos de tirador',c:3,ob:[['foxholes',9]]},
 {id:'t3',n:'Línea atrincherada improvisada: 3 trincheras',c:2,ob:[['trench',3]]},
 {id:'t7',n:'Línea atrincherada preparada: 7 trincheras',c:4,ob:[['trench',7]]},
 {id:'t10',n:'Línea atrincherada extensa: 10 trincheras',c:6,ob:[['trench',10]]},
 {id:'w',n:'Alambradas: 10 alambradas',c:3,ob:[['wire',10]]},
 {id:'sp',n:'Posición fortificada: búnker + trinchera',c:2,ob:[['bunker',1],['trench',1]]},
 {id:'bc',n:'Complejo de búnkeres: 3 × búnker + trinchera + alambrada + minas (PF 8)',c:10,ob:[['bunker',3],['trench',3],['wire',3],['mines',3]],mine:8,cx:[6,7]},
 {id:'m6',n:'Campo de minas improvisado: 10 minas (PF 6)',c:6,ob:[['mines',10]],mine:6,cx:[7,8,'bc']},
 {id:'m7',n:'Campo de minas preparado: 10 minas (PF 7)',c:9,ob:[['mines',10]],mine:7,cx:[6,8,'bc']},
 {id:'m8',n:'Campo de minas extenso: 10 minas (PF 8)',c:12,ob:[['mines',10]],mine:8,cx:[6,7]}];
const RSG_FCAP={foxholes:9,trench:10,wire:10,bunker:3,mines:10};
function rsgFortOpts(vp,bought){const have={};let mv=null,bc=false;for(const id of bought){const f=RSG_FORT.find(x=>x.id===id);if(f.id==='bc')bc=true;if(f.mine&&f.id!=='bc')mv=f.mine;for(const [k,n] of f.ob)have[k]=(have[k]||0)+n;}
 return RSG_FORT.filter(f=>{if(f.c>vp)return false;for(const [k,n] of f.ob)if((have[k]||0)+n>RSG_FCAP[k])return false;
  if(f.id==='bc'&&(bought.includes('m6')||bought.includes('m7')))return false;
  if((f.id==='m6'||f.id==='m7')&&bc)return false;
  if(f.id.startsWith('m')&&mv&&f.mine!==mv)return false;
  if(f.id==='bc'&&mv&&mv!==8)return false;
  return true;});}
function rsgObOpts(nat,year,q){const yr=year%100,res=[];for(const L in RSG_OOB[nat]){const o=RSG_OOB[nat][L];if(o.q!==q||yr<o.y[0]||yr>o.y[1])continue;for(let i=0;i<3;i++)res.push({v:L+i,L,i,n:o.n,pv:o.pv[i],label:`${o.n} (${RSG_SIZE[i]}) — ${o.pv[i]} PV, iniciativa ${o.in[i]}, ${[4,3,2][i]} órdenes`});}return res;}
function rsgSupportOpts(nat,roll,year){const yr=year%100;return ((SUPPORT[nat]||{})[roll]||[]).filter(([k,y])=>{const [a,b]=y.split('-').map(Number);return yr>=a&&yr<=b;}).map(([k])=>({k,c:rsgCost(nat,k,roll)}));}
function rsgItemOb(k){if(k.startsWith('Radio:'))return [[k,1]];const p=k.split('+');return p.map(x=>[x,1]);}
// construye el escenario a partir del descriptor
function rsgBuild(d){
 const nat={A:'G',L:d.natL},year=1900+d.year;const ob={A:[],L:[]},orders={},sur={},ini={},pv={},q={};
 for(const s of ['A','L']){const o=RSG_OOB[nat[s]][d.ob[s].L],i=d.ob[s].i;orders[s]=[4,3,2][i];sur[s]=o.sur[i];ini[s]=o.in[i];pv[s]=o.pv[i];q[s]=RSG_QSC[o.q];
  const ls=d.leaders[s];for(const n of ls)ob[s].push([n,1]);
  for(const k in o.u){if(k==='Leader')continue;const n=o.u[k][i];if(n>0)ob[s].push([rsgUnitName(nat[s],k),n]);}
  if(o.lm&&i===0){if(d.year<=43)ob[s].push(['Light Mortar',3]);else ob[s].push(['Medium Mortar',2]);}
  for(const k of d.buys[s])for(const it of rsgItemOb(k))ob[s].push(it);}
 let mines=null;
 const def=d.def,att=def?(def==='A'?'L':'A'):null;
 for(const id of d.forts){const f=RSG_FORT.find(x=>x.id===id);for(const [k,n] of f.ob)ob[def].push([k,n]);if(f.mine)mines=f.mine;}
 const edge={A:d.edgeA,L:{T:'B',B:'T',L:'R',R:'L'}[d.edgeA]};const wide='TB'.includes(d.edgeA);
 const dep=wide?{att:2,def:8,rec:4}:{att:3,def:12,rec:6};
 const posture=def?{[def]:'defend',[att]:'attack'}:{A:'recon',L:'recon'};
 const hi=ini.A>ini.L?'A':ini.L>ini.A?'L':d.tie;
 const depth=def?{[def]:dep.def,[att]:dep.att}:{A:dep.rec,L:dep.rec};
 const first=def?att:hi;
 const sc={id:'RSG',name:'Escenario aleatorio',date:`${1900+d.year}: Alemania contra ${d.natL==='U'?'Estados Unidos':'la Unión Soviética'}`,map:String(d.map),nat,edge,year,vp:d.vp,q,orders,posture,init:hi,time:0,sd:orders.A+orders.L,
  obj:{open:['rand'],A:'rand',L:'rand'},control:def?{[def]:'all',[att]:[]}:'deploy',surrender:sur,deploy:{mode:'seq',first:def?def:hi,A:{depth:depth.A},L:{depth:depth.L}},ob,first,ssr:Object.assign({},mines?{mines}:{}),
  notes:['Escenario aleatorio (generador EA1–EA15).'].concat(d.log||[],['Objetivos: uno público y uno secreto para cada jugador (EA4).','Despliegue (EA10–EA12): el defensor primero y controla todos los objetivos; en reconocimiento cada jugador controla los de su área.'])};
 return sc;}
// generador: cede preguntas {side,kind,msg,opts} y recibe la respuesta
function* rsgGen(rnd,cfg){
 cfg=cfg||{};const d6=()=>1+Math.floor(rnd()*6),d2=()=>d6()+d6();const L=[];const d={buys:{A:[],L:[]},forts:[]};
 // EA1
 const w=d6(),c=d6();d.map=w+(c%2===0?6:0);const o=d6();d.edgeA={1:'T',2:'R',3:'R',4:'B',5:'L',6:'L'}[o];
 L.push(`EA1. Mapa ${d.map} (dado blanco ${w}, dado de color ${c%2===0?'par +6':'impar'}); orientación (dado ${o}): el margen del Eje queda ${{T:'arriba',B:'abajo',L:'a la izquierda',R:'a la derecha'}[d.edgeA]}.`);
 // EA2
 const yn=d2(),[yy,nl]=RSG_YEARNAT[yn];d.year=yy;d.natL=nl;L.push(`EA2. Tirada ${yn}: 19${yy}, Alemania contra ${nl==='U'?'Estados Unidos':'la Unión Soviética'}.`);
 // EA3
 const nat={A:'G',L:nl};d.q={};
 for(const s of ['A','L']){const t=RSG_QTAB[nat[s]],r=d2();d.q[s]=t.rows[r][t.cols(yy)];L.push(`EA3. Calidad ${s==='A'?'del Eje':'aliada'} (tirada ${r}): ${RSG_QN[d.q[s]]}.`);}
 // EA5
 d.ob={};const picks={};
 for(const s of ['A','L']){const opts=rsgObOpts(nat[s],yy,d.q[s]);picks[s]=yield {side:s,kind:'rsgOb',msg:`EA5. Elige en secreto tu orden de batalla (${nat[s]==='G'?'alemana':nl==='U'?'estadounidense':'soviética'}, ${RSG_QN[d.q[s]]}, 19${yy}).`,opts};}
 for(const s of ['A','L']){const op=rsgObOpts(nat[s],yy,d.q[s]).find(x=>x.v===picks[s]);d.ob[s]={L:op.L,i:op.i};L.push(`EA5. ${s==='A'?'Eje':'Aliados'}: ${op.label}.`);}
 let m=0;m-=RSG_OOB.G[d.ob.A.L].pv[d.ob.A.i];m+=RSG_OOB[nl][d.ob.L.L].pv[d.ob.L.i];
 L.push(`PV tras las OB: ${m>0?'+':''}${m} (positivo = ventaja del Eje).`);
 // EA6
 d.leaders={A:[],L:[]};
 for(const s of ['A','L']){const ob=RSG_OOB[nat[s]][d.ob[s].L],n=ob.u.Leader[d.ob[s].i];const mod=(d.q[s]==='E'?1:d.q[s]==='G'?-1:0)+(RSG_LMOD[nat[s]][yy]||0);
  while(d.leaders[s].length<n){const r=Math.min(7,d6()+mod),nm=RSG_LEADERS[nat[s]][Math.max(0,r)];if(!d.leaders[s].includes(nm))d.leaders[s].push(nm);}
  L.push(`EA6. Líderes ${s==='A'?'del Eje':'aliados'}: ${d.leaders[s].join(', ')}.`);}
 // EA7 refuerzos
 const buy=function*(s){const r=d2(),op=rsgSupportOpts(nat[s],r,yy);L.push(`EA7. ${s==='A'?'El Eje tira':'Los Aliados tiran'} en su tabla de refuerzos: ${r}.`);if(!op.length)return;
  const a=yield {side:s,kind:'rsgBuy',msg:`EA7. Tirada ${r} en tu tabla de refuerzos: puedes comprar una ficha (su coste en PV se resta de tu ventaja).`,opts:[{v:'no',label:'No comprar'}].concat(op.map(x=>({v:x.k,label:`${x.k.replace('+',' con ')} — ${x.c} PV`})))};
  if(a==='no')return;const it=op.find(x=>x.k===a);d.buys[s].push(a);m+=s==='A'?-it.c:it.c;L.push(`EA7. Compra ${a} por ${it.c} PV. PV: ${m}.`);};
 if(m!==0){const first=m>0?'A':'L';yield* buy(first);if(first==='A'?m<0:m>0)yield* buy(first==='A'?'L':'A');}
 // EA8–EA9
 d.vp=m;const def=m>0?'A':m<0?'L':null;d.def=def;
 if(def){let x=Math.abs(m),opts;for(;;){opts=rsgFortOpts(x,d.forts);if(!opts.length)break;
  const a=yield {side:def,kind:'rsgFort',msg:`EA9. Defensor: puedes gastar hasta ${x} PV en fortificaciones.`,opts:[{v:'no',label:'Terminar'}].concat(opts.map(f=>({v:f.id,label:`${f.n} — ${f.c} PV`})))};
  if(a==='no')break;const f=RSG_FORT.find(z=>z.id===a);d.forts.push(a);x-=f.c;d.vp+=def==='A'?-f.c:f.c;}}
 L.push(`EA8. ${def?(def==='A'?'El Eje es el defensor':'Los Aliados son el defensor'):'Ambos bandos en reconocimiento'}; PV iniciales ${d.vp}.`);
 d.tie=rnd()<0.5?'A':'L';d.log=L;return d;}
