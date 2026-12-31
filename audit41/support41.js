// Oráculo nº41c: Support Tables (J, U, C) del módulo VASSAL 1.7.3 (imágenes con permiso de GMT) transcritas a mano vs SUPPORT del motor.
// Formato: nombre del motor: [coste, {tirada: fechas}]
const C=require('./harness_pac.js');
const T={
J:{'Cpt Chiba':[6,{12:'44-45'}],'Cpt Akiyama':[7,{11:'42-43'}],'Lt Sanada':[6,{9:'42-45'}],'Sgt Suo':[4,{10:'42-45'}],'Sgt Negishi':[4,{11:'44-45',12:'42-43'}],'Lt Kusakari':[5,{7:'42-45'}],'Sgt Saito':[4,{5:'42-45'}],'Sgt Ishii':[4,{6:'42-45'}],'Lt Ishibashi':[4,{4:'42-45'}],'Sgt Kaji':[3,{2:'42-45',3:'42-45'}],
 'Scout':[1,{2:'42-45',3:'42-44',7:'45',8:'44',9:'42-43'}],'Sogeki Hei':[2,{8:'42-45'}],'Mifune (Hero)':[4,{7:'45',9:'44',10:'42-45'}],
 'Weapon Team+LMG':[2,{2:'42-45',7:'42-45'}],'Weapon Team+MMG':[2,{4:'42-44',5:'45',11:'42-45'}],'Weapon Team+HMG':[3,{3:'42-45'}],'Weapon Team+Light Mortar':[2,{2:'42-45',3:'42-44',7:'42-45'}],
 'Weapon Team+Medium Mortar':[2,{7:'45',8:'44',9:'42-43'}],'Weapon Team+Battalion Gun':[2,{7:'42-45',12:'42-45'}],'Betsudotai Squad+Flamethrower':[3,{12:'42-43'}],
 'A Division Squad':[2,{9:'42',10:'42-43',11:'42-44',12:'42-45'}],'B Division Squad':[2,{4:'45',5:'44-45',6:'43-45',7:'42-45',8:'42-45',9:'43-45',10:'44-45',11:'45'}],
 'SNLF Squad':[1,{2:'42-45',3:'42-45',4:'42-44',5:'42-43',6:'42'}]},

U:{'Cpt Van Dyke':[5,{12:'42-45'}],'Lt Skold':[4,{11:'42-45'}],'Lt McCormick':[3,{9:'42-45'}],'Sgt Eastwood':[4,{6:'42-45'}],'Sgt Fitzgerald':[4,{7:'42-45'}],'Sgt Keegan':[4,{8:'42-45'}],'Sgt Benson':[3,{5:'42-45'}],'Cpl Laske':[2,{4:'42-45'}],'Cpl Rasmussen':[2,{3:'42-45'}],
 'Scout':[1,{3:'42',5:'43',6:'44-45',7:'42',8:'43-45'}],'Bar Team':[1,{7:'45',8:'44-45',9:'43-45',10:'42-45',11:'42-44',12:'42-43'}],'Elite Team+Thompson':[1,{2:'42-43',3:'42-44',4:'42-45',5:'43-45',6:'44-45',7:'45'}],
 'Weapon Team+MMG':[2,{4:'42',7:'43-45',12:'43-45'}],'Weapon Team+HMG':[2,{4:'42',5:'43',7:'44-45',12:'45'}],'Weapon Team+.50 cal MG':[2,{2:'42',11:'43-45'}],'Weapon Team+Light Mortar':[2,{3:'42',5:'43',6:'44-45'}],
 'Weapon Team+Medium Mortar':[2,{7:'42',8:'43-45'}],'Weapon Team+Pack Howitzer':[2,{7:'43-45',9:'45'}],'Elite Team+Flamethrower':[2,{10:'45',11:'44',12:'43'}],
 'BAR Marine Squad':[2,{8:'44-45',9:'44-45',10:'44-45',11:'44-45',12:'44-45'}],'Rifle Marine Squad':[2,{8:'42-43',9:'42-43',10:'42-43',11:'42-43',12:'42-43'}],
 'Rifle Squad':[1,{3:'45',4:'44-45',5:'43-45',6:'42-45',7:'42-45'}],'Garrison Squad':[1,{2:'42-45',3:'42-44',4:'42-43',5:'42',9:'42',10:'42-43',11:'42-44',12:'42-45'}]},
C:{'Cpt Weir':[5,{11:'45',12:'42-45'}],'Lt Crisp':[4,{10:'45',11:'42-44'}],'Lt Bhatt':[3,{10:'42-44'}],'Lt Neill':[3,{9:'42-44'}],'Sgt Khalsa':[4,{7:'45',8:'42-45',9:'45'}],'Sgt Davenport':[3,{7:'42-44'}],'Sgt Paranjape':[3,{5:'45',6:'42-45'}],'Cpl Weaver':[2,{4:'45',5:'42-44'}],'Cpl Kapoor':[2,{2:'42-44',3:'45'}],
 'Scout':[1,{3:'44-45',7:'43-45',9:'42',11:'44-45'}],'Weapon Team+LMG':[2,{3:'42-45',7:'42-45'}],'Weapon Team+HMG':[2,{4:'42-43',5:'44-45'}],'Weapon Team+Light Mortar':[2,{3:'44-45',7:'42-45'}],'Weapon Team+Medium Mortar':[2,{7:'43-45',9:'42',11:'44-45'}],
 'Weapon Team+Baby 25 Pounder':[2,{10:'44-45',11:'43'}],'Weapon Team+25 Pounder':[2,{9:'43-45',10:'42'}],'Elite Team+Flamethrower':[2,{12:'44-45'}],'Gurkha Squad':[2,{10:'44-45',11:'42-45',12:'42-45'}],
 'ANZAC Squad':[2,{7:'42-45',8:'42-45',9:'42-45',10:'42-43'}],'Indian Squad':[1,{2:'44-45',3:'45',5:'42',6:'42-43',7:'42-44'}],'Colonial Squad':[1,{2:'42-43',3:'42-44',4:'42-45',5:'43-45',6:'44-45',7:'45'}]}};
const SIGHT={4:['42',1],5:['42-43',1],6:['42-44',1],7:['42-45',1],8:['42-45',0],9:['43-45',0],10:['44-45',0],11:['45',0]};
const viol=[];let hits=0;
for(const n of ['J','U','C']){
  const want=new Set();for(const [nm,[cost,rr]] of Object.entries(T[n]))for(const [r,d] of Object.entries(rr))want.add(`${r}|${nm}|${d}|${cost}`);
  const got=new Set();for(const r of Object.keys(C.SUPPORT[n]))for(const [nm,d,cost] of C.SUPPORT[n][r])got.add(`${r}|${nm}|${d}|${cost}`);
  if(n==='J')for(const [r,[d,c]] of Object.entries(SIGHT))want.add(`${r}|Sighting|${d}|${c}`);
  hits+=want.size;
  for(const w of want)if(!got.has(w))viol.push(`${n}: la tabla tiene ${w} y el motor no`);
  for(const g of got)if(!want.has(g))viol.push(`${n}: el motor tiene ${g} y la tabla no`);}
console.log(JSON.stringify({celdas_comprobadas:hits,violaciones:viol.length,viol:viol.slice(0,30),skipped_unverified:['SUPPORT: la nota «Baby 25-pdr solo si se juega con un OB australiano» (CW) no se verifica en el motor','SUPPORT-TABLA-RADIO: estas imágenes son las Support Tables (unidades), no la Radio Table de la contraportada del Playbook']},null,1));
