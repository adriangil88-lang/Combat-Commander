// Oráculo nº41b: Terrain Chart (charts_b del mod TTS, imagen leída a mano) vs tabla TER del motor. Orden de precedencia: el terreno más arriba define el tipo del hex.
const C=require('./harness_pac.js');
const viol=[],hits=[];const CH={ // [mov, cobertura, estorbo(LOS número) , obstáculo]
 Building:[2,3,null,true],Hut:[2,2,4,false],Jungle:[3,2,null,true],Grass:[2,0,3,false],Bush:[2,2,2,false],Palm:[1,1,1,false],
 'Major-Bridge':[1,1,0,false],Gully:[2,1,0,false],Water:[99,-2,0,false],Stream:[3,-1,0,false],Swamp:[4,2,null,true],Open:[1,0,0,false],Beach:[1.5,0,0,false]};
// el motor codifica mov de agua como 99 (todo el movimiento)
for(const [t,[mv,cv,hind,obs]] of Object.entries(CH)){const e=C.TER[t];if(!e){viol.push(t+': no existe en TER');continue;}
  hits.push(t);if(e.mv!==mv)viol.push(`${t}: mov ${e.mv}≠${mv}`);if(e.cv!==cv)viol.push(`${t}: cobertura ${e.cv}≠${cv}`);
  if(hind!==null&&(e.hind||0)!==hind)viol.push(`${t}: estorbo ${e.hind||0}≠${hind}`);
  if(obs&&!e.obs)viol.push(`${t}: debería ser obstáculo de LDV`);if(!obs&&hind===null)viol.push(t);}
const extra={Road:[1,0],'Hill':[1,0]};for(const [t,[mv,cv]] of Object.entries(extra)){const e=C.TER[t];if(!e||e.mv!==mv||e.cv!==cv)viol.push(`${t}: valores del motor ${JSON.stringify(e)} (característica, no tipo)`);}
console.log(JSON.stringify({comprobados:hits.length,viol,skipped_unverified:[
 'T-JERARQUIA: orden de la Terrain Chart conocido (Edificio, Cabaña, Jungla, Hierba, Maleza, Palmeral, Puente, Barranco, Agua, Arroyo, Pantano, Abierto, Playa); no verificable por color del mapa: jungla, pantano y palmeral comparten firma verde en las imágenes',
 'T-ROAD-TIPO: 28 hexes con tipo Road en terrainMaps; la carta lo define como característica (bajo la línea de puntos) que modifica el tipo que comparte el hex: el tipo subyacente no se puede leer de los datos del módulo']},null,1));
