// ===== Ayuda contextual de reglas especiales de escenario/pack (Normandía, Noche, Playa, Stalingrado y reglas propias) =====
// [clave]: {f: bandera ssr que la activa, t: título, g: etiquetas de fase (mv movimiento, fi fuego/defensa, ar artillería/radio, dp despliegue, ex salida, tm tiempo, me melé, ev eventos), s: texto}
const HELP={
 normandy_bocage:{f:'normandy',g:'mv fi',r:'N1',t:'Setos (Bocage)',s:'Los setos cuestan +1 de movimiento (pasan a «+2») y dan +1 de cobertura (pasan a «2»).'},
 normandy_rural:{f:'normandy',g:'mv fi',r:'N2',t:'Caminos rurales',s:'Si el mapa tiene menos de dos edificios de varios hexágonos, los caminos son rurales: no reducen en 1 la cobertura del terreno; el resto de reglas de camino se aplican igual.'},
 normandy_smoke:{f:'normandy',g:'ar',r:'N3',t:'Cortina de humo limitada',s:'Si un Fuego de Efecto usa Humo en vez de HE, el jugador activo rompe su Radio de inmediato.'},
 normandy_scout:{f:'normandy',g:'ar fi',r:'N4',t:'Fuego indirecto de morteros / Exploradores',s:'Un Explorador es un líder sin valor de mando: no activa a otras unidades, pero si está sin romper puede activar morteros amigos sin romper ni suprimir y servir de observador en cualquier parte del mapa. Necesita un enemigo en su LDV y el objetivo debe estar dentro del alcance del mortero. La LDV se traza desde el Explorador y el alcance desde el mortero.'},
 night_disc:{f:'nightBP',g:'main',r:'N5.1',t:'Noche: mando y control',s:'El límite de descarte de ambos bandos es «todas» las cartas.'},
 night_move:{f:'nightBP',g:'mv',r:'N5.2',t:'Noche: movimiento',s:'Los terrenos por encima de la línea de puntos de la Tabla de Terreno (todos menos Terreno abierto, caminos, sendas, colinas…) cuestan +1 PM.'},
 night_vis:{f:'nightBP',g:'fi',r:'N5.3',t:'Noche: visibilidad',s:'Hay un Obstáculo automático igual a la distancia (mínimo 1). No se acumula con otros obstáculos. Una Bengala a 2 hexes o menos del objetivo lo anula.'},
 night_radio:{f:'nightBP',g:'ar dp',r:'N5.4',t:'Noche: radios',s:'No se pueden elegir radios de la Tabla de Apoyo durante la partida; los de la fuerza inicial funcionan normal salvo que el escenario diga otra cosa.'},
 night_air:{f:'nightBP',g:'ev',r:'N5.5',t:'Noche: apoyo aéreo',s:'Los eventos de Apoyo Aéreo no tienen efecto.'},
 night_star:{f:'nightBP',g:'ar tm',r:'N6',t:'Bengalas',s:'Se ponen con una Petición de Artillería sin Radio: activas a un líder sin romper, pones el SR en su LDV, resuelves precisión y desvío, dejas la Bengala donde caiga y retiras el SR. Ilumina su hex y los hexes a 2 o menos (no hay obstáculo nocturno contra objetivos iluminados). Se retira con Brisa, con una orden de Artillería denegada (un marcador) o, en el avance del Registro de Tiempo, en lugar de un marcador de Humo.'},
 bh_beach:{f:'beachhead',g:'mv fi ar',r:'N7.1',t:'Playa',s:'Cuesta 1½ PM, cobertura 0 y LDV despejada. Los totales de ataque de radio y artillería contra hexes de playa se reducen en 2.'},
 bh_shingle:{f:'beachhead',g:'mv fi',r:'N7.2',t:'Guijarros',s:'Pasar de Playa a no-Playa cuesta +1 PM (al revés no cuesta extra). Dan cobertura 3 contra fuego que cruce su lado hacia un hex de Playa (no morteros ni artillería); en hexes que no son de playa no dan cobertura.'},
 bh_water:{f:'beachhead',g:'mv fi',r:'N7.3',t:'Barrera de agua',s:'Solo se entra desde un hex adyacente al empezar el movimiento y se pierde el resto de PM. Cobertura −2. Ningún arma dispara desde ella y no puede haber Fuego, Humo ni Fortificaciones.'},
 bh_trench:{f:'beachhead',g:'mv fi',r:'N7.4',t:'Trinchera de comunicación',s:'1 PM; cobertura +1 contra morteros y artillería. Las unidades que se mueven entre trincheras de comunicación, o entre una y una Trinchera/Casamata/Búnker adyacente, no pueden ser objetivo de Fuego de oportunidad.'},
 bh_hedgehog:{f:'beachhead',g:'mv',r:'N7.5',t:'Erizo (no implementado)',s:'1 PM, cobertura 1. El mapa no incluye datos de erizos, por lo que no hay hexes de este tipo en la partida.'},
 bh_noswim:{f:'beachhead',g:'ex',r:'N8',t:'Prohibido nadar',s:'El jugador en postura de Defensa no gana PV de salida.'},
 bh_bunker:{f:'beachhead',g:'fi',r:'N9',t:'Destrucción de búnker',s:'Si el ataque de Carga de demolición aliado contra un Búnker o Casamata adyacente saca doble, la fortificación se elimina antes de las tiradas de defensa.'},
 stal_rubble:{f:'stal',g:'mv fi',r:'Stalingrado',t:'Escombros',s:'Los hexes con escombros (y adyacentes a ellos según el escenario) cuestan 2 PM y dan cobertura 2.'},
 stal_factory:{f:'stal',g:'fi',r:'Stalingrado',t:'Fábricas',s:'La línea de visión a través de hexes de fábrica sufre un Obstáculo de 3.'},
 stal_stack:{f:'stal',g:'fi dp',r:'Stalingrado',t:'Apilamiento sin límite',s:'No hay límite de apilamiento; cada figura por encima de 7 en un hex reduce en 1 su cobertura.'},
 stal_sniper:{f:'stal',g:'ev fi',r:'Stalingrado',t:'Francotirador urbano',s:'En entorno urbano el Francotirador tiene efectos aumentados (+2/+4).'},
 stal_sewer:{f:'stal',g:'mv',r:'Stalingrado',t:'Cloacas',s:'Las unidades rusas pueden moverse por las cloacas del escenario y salir por otra boca de cloaca.'},
 stal_melee:{f:'stal',g:'me',r:'Stalingrado',t:'Melé al inicio del turno alemán',s:'ST7.1 (errata FAQ): las unidades en un hex en melé no pueden activarse para disparar. En Stalingrado un hex en melé recibe un marcador de Melé y la melé solo se resuelve al comienzo del turno del jugador alemán: las unidades soviéticas asaltadas pueden marcharse antes y las adyacentes pueden Avanzar al hex para unirse a la lucha (fuente: reseña del Battle Pack #2; el texto íntegro de la regla no es público).'},
 gunEmpl:{f:'gunEmpl',g:'dp main',r:'47/147',t:'Emplazamientos de cañón',s:'Hay una ficha de objetivo oculta (A–Q) en cada búnker; su valor en PV se decide al azar y nadie lo ve. Se ignoran los objetivos impresos y los eventos de objetivos. El Eje pone una escuadra o equipo en cada búnker; el resto en las columnas A–G, y los líderes con una escuadra o equipo.'},
 preBombard:{f:'preBombard',g:'dp tm',r:'47/147',t:'Bombardeo previo',s:'Tras el despliegue del Eje se barajan ambos mazos y se roban 5 hexes de cada uno. Se destruyen los búnkeres de esos hexes y se rompen las unidades alemanas (todas en el 147) en ellos y en los hexes adyacentes.'},
 landing:{f:'landing',g:'dp',r:'47/147',t:'El desembarco',s:'Las unidades estadounidenses van a una bolsa. Se sacan 7 (47) o 12 (147) al azar y las colocas, una por hex, en los hexes de playa indicados.'},
 cliff:{f:'cliff',g:'mv tm',r:'47/147',t:'Escalada del acantilado',s:'Tras el despliegue y al final de cada avance del Registro de Tiempo: se revela la carta superior del mazo USA, dado blanco + 1 = N. Avanzas N unidades (no rotas ni suprimidas) del pie del acantilado a hexes adyacentes de lo alto, y se sacan otras N de la bolsa a hexes de playa vacíos.'},
 waves:{f:'waves',g:'dp',r:'51',t:'2.ª y 3.ª oleadas',s:'Antes del despliegue el Aliado coloca 2 líderes, 3 escuadras, 2 armas y 2 equipos en las casillas 1 y 3 del Registro de Tiempo, con al menos un líder y una escuadra en cada una.'},
 smokeBarrage:{f:'smokeBarrage',g:'dp tm',r:'51',t:'Cortina de humo de invasión',s:'Tras el despliegue se ponen marcadores de Humo en 10 hexes al azar con el mazo de Destino aliado.'},
 codLos:{f:'codLos',g:'fi',r:'51',t:'Línea de visión desde J1',s:'La LDV desde o hacia J1 solo puede trazarse a través de I2 (incluidos sus lados).'},
 fixedGun:{f:'fixedGun',g:'mv fi',r:'46/51',t:'Cañón fijo',s:'El cañón indicado no puede moverse de su hex; si su dotación es eliminada, el cañón queda donde estaba (46) o se pierde con la dotación (51).'},
 noWpnHex:{f:'noWpnHex',g:'mv dp',r:'48',t:'Sin armas en H6',s:'Ninguna unidad del Eje con arma puede desplegarse ni entrar en H6.'},
 bangalore:{f:'bangalore',g:'fi',r:'48',t:'Torpedos Bangalore',s:'El Aliado puede jugar una carta de Confusión de Mando como Demoliciones (cuando el Eje pasa).'},
 flotsam:{f:'flotsam',g:'dp ev',r:'48',t:'Restos flotantes',s:'El Aliado conserva 2 de sus 5 armas al azar; las otras se apartan y se recuperan con un evento Rebuscar (eliges un arma apartada en vez del efecto normal).'},
 casemate:{f:'casemate',g:'fi',r:'53',t:'Asalto a casamatas',s:'Los objetivos 4 y 3 están en B2 y D1. Al eliminarse el búnker de ese hex, la ficha de objetivo L (B2) o K (D1) vuelve a la bolsa y quien controle ese objetivo pierde 3 PV.'},
 creep:{f:'creep',g:'dp tm',r:'59',t:'Barrera rodante',s:'Tras el despliegue hay un Impacto de Artillería de 12 FP (sin disparadores de dados) sobre cada hex ocupado por el Eje. Si el ataque supera el doble de la defensa, la unidad queda KO y vuelve en la casilla 4 del Registro de Tiempo, en un hex de despliegue con cobertura ≥1. Luego se barajan ambos mazos.'},
 p47:{f:'p47',g:'ar',r:'54',t:'P-47',s:'Toda Petición de Artillería aliada produce un evento de Apoyo Aéreo amistoso (sin LDV) en vez del Fuego de Efecto normal.'},
 hmAny:{f:'hmAny',g:'fi dp',r:'54',t:'Munición lanzada en paracaídas',s:'El Aliado puede jugar Minas ocultas como si fuera el defensor (la Alambrada oculta sigue siendo solo del defensor).'},
 chatelain:{f:'chatelain',g:'main',r:'58',t:'Mando y control (Chatelain)',s:'El Tte. Chatelain no puede activar unidades apiladas con un líder canadiense y, si él está apilado con uno, no activa a nadie.'},
 nightNoMove:{f:'nightNoMove',g:'mv',r:'58',t:'Sin movimiento nocturno alemán',s:'Las unidades alemanas no pueden mover en este escenario nocturno.'},
 mv1:{f:'mv1',g:'mv',r:'54/58',t:'Movimiento de 1 PM',s:'Las unidades indicadas (maquis / guías FFI) tienen 1 PM.'},
 noAxisAir:{f:'noAxisAir',g:'ev',r:'57',t:'Apoyo aéreo del Eje',s:'Los eventos de Apoyo Aéreo del Eje se tratan como Neurosis.'},
 noStar:{f:'noStar',g:'ar',r:'61',t:'Sin bengalas',s:'En este escenario nocturno no hay bengalas.'},
 nqConceal:{f:'nqConceal',g:'fi',r:'52/55',t:'Ocultación = Sin cuartel',s:'La carta Concealment (Ocultación) se usa como Sin cuartel (No Quarter).'},
 maze:{f:'maze',g:'mv',r:'49',t:'Laberinto',s:'Las unidades que se mueven por el laberinto quedan confusas según las reglas del escenario.'},
 ranger:{f:'ranger',g:'main',r:'49',t:'Tácticas de Ranger',s:'El Aliado dispone de opciones de orden adicionales con las cartas de Ranger.'},
 heroPool:{f:'heroPool',g:'ex ev',r:'50',t:'Medalla de honor (Monteith)',s:'Si Monteith es eliminado o sale del mapa, vuelve a la mezcla de fichas sin ganar ni perder PV.'},
 exitVPCols:{f:'exitVPCols',g:'ex',r:'50',t:'Contraataque',s:'El Eje solo gana PV de salida por los hexes A10–I10; por J–O sale sin PV.'},
 exitHex:{f:'exitHex',g:'ex',r:'50',t:'Camino a Cabourg',s:'El Aliado puede salir también por O2.'},
 bocageGerman:{f:'bocageGerman',g:'mv',r:'50',t:'Setos más baratos (alemanes)',s:'Los setos cuestan menos para los alemanes.'},
 sniperAdv:{f:'sniperAdv',g:'mv ev',r:'46',t:'Francotirador oculto',s:'Cada vez que el bando indicado avanza, se produce un francotirador oculto.'},
 mosley:{f:'mosley',g:'mv ex fi',r:'90',t:'Celda de Mosley',s:'Las celdas A/B/Q están ocultas y se revelan al ser adyacentes al Eje (+1/+5 PV); Romero entra de refuerzo en la prisión y el Eje no gana PV de salida hasta que él salga. Mientras tanto el Eje se retira hacia el borde más cercano. Turba: dos Confusiones valen como un Avance sin melé.'},
 mustObj:{f:'mustObj',g:'dp',r:'35/90',t:'Una escuadra en cada objetivo',s:'Hay que desplegar una escuadra en cada objetivo.'}
};
const HELPTAG={mv:'Movimiento',fi:'Fuego y defensa',ar:'Artillería / radio',dp:'Despliegue',ex:'Salida',tm:'Registro de Tiempo',me:'Melé',ev:'Eventos',main:'Turno'};
function helpActive(sc){const ss=sc.ssr||{};const out=[];for(const k in HELP){const e=HELP[k];if(ss[e.f]||(e.f==='normandy'&&ss.bocage&&k==='normandy_bocage')||(e.f==='stal'&&ss.stal))out.push(k);}return out;}
function helpTags(d,g){const t=new Set(),k=d.kind||'';
 if(/^(moveSel|moveGroup|moveStep|advSel|advDest|retreat|rout|trench|dig)/.test(k))t.add('mv');
 if(/^(fire|opfire|def|sniper|light)/.test(k))t.add('fi');
 if(/^(deploy|overDeploy|deployW|hid|wave|land|reinf|place)/.test(k))t.add('dp');
 if(/^(support|art|radio|spot)/.test(k))t.add('ar');
 if(g&&g.curOrder){const o=g.curOrder;if(/move|advance|rout/.test(o))t.add('mv');if(/fire/.test(o))t.add('fi');if(/artillery/.test(o))t.add('ar');}
 return t;}
const HELPKIND={waveSel:['waves'],waveSlot:['waves'],landHex:['landing'],cliffUnit:['cliff'],cliffHex:['cliff']};
const HELPINFO={preBombard:/^BOMBARDEO/,creep:/^BARRERA/,landing:/^EL DESEMBARCO/,cliff:/^ESCALADA/,smokeBarrage:/^CORTINA/,flotsam:/^RESTOS/,p47:/^P-47/,bh_bunker:/^DESTRUCCIÓN DE BÚNKER/};
function helpDetails(keys,openN){return keys.map((k,i)=>{const e=HELP[k];return `<details${i<openN?' open':''}><summary><b>${esc(e.r)}</b> ${esc(e.t)}</summary><p>${esc(e.s)}</p></details>`;}).join('');}
function helpSection(g,d){const sc=g.sc,act=helpActive(sc),notes=sc.notes||[];if(!act.length&&!notes.length)return '';
 let first=[];if(d){const dk=HELPKIND[d.kind];if(dk)first=dk.filter(k=>act.includes(k));
  if(d.kind==='info'){for(const k in HELPINFO)if(HELPINFO[k].test(String(d.prompt||''))&&act.includes(k))first.push(k);}
  const tg=first.length?new Set():helpTags(d,g);if(tg.size)for(const k of act)if(!first.includes(k)&&HELP[k].g.split(' ').some(x=>tg.has(x)))first.push(k);}
 const rest=act.filter(k=>!first.includes(k));
 let h='<h4 style="margin:6px 0">📖 Reglas de este escenario'+(first.length?' que aplican ahora':'')+'</h4>';
 if(first.length)h+=helpDetails(first,2);
 if(rest.length)h+=`<details><summary>${first.length?'Resto de reglas especiales del escenario':'Reglas especiales implementadas'} (${rest.length})</summary>${helpDetails(rest,0)}</details>`;
 if(notes.length)h+=`<details><summary>Notas del escenario (${notes.length})</summary><ul class="notes">${notes.map(n=>`<li>${n}</li>`).join('')}</ul></details>`;
 return h;}
