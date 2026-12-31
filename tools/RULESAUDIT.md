# Auditoría con oráculo de reglas independiente (nº 2) — Combat Commander: Europe

Ejecutar: `node audit2/oracle2.js <escenario|lista,separada,por,comas|all> <partidas> [semilla0]`
(`SHARD=k/n` reparte escenarios entre procesos; `ONLY=n` repite una partida).
Prueba de mutación: `python3 audit2/mutate.py "12,3,8,20" 3` (rompe una regla a propósito y comprueba que el oráculo salta).

## Cómo funciona
El motor emite eventos mínimos (`g.audit(tipo,datos)`, sin cambiar su comportamiento) y el oráculo
(`audit2/oracle2.js`) recalcula el resultado esperado **con tablas escritas aparte desde el reglamento**
(T78–T99, O20.3, O21.1, O16.4, O22.3, O23.3, F103, 6.x, 7.x), no con código del motor. Las partidas son IA vs IA.
Los textos de reglas extraídos están en `audit2/src_text/` (rules BGG 24 págs. y reglamento 63 págs.).

## Reglas verificadas en CADA acción (bloque → regla)
| Bloque | Regla | Qué comprueba |
|---|---|---|
| ATK-FP0/ATK-TOT/ATK-AIR/ATK-AIR0 | O20.3.2, O20.3.3, T99 | FP final > 0; total = FP + tirada (+2 aire solo mortero/artillería vs Woods; el mortero siempre lo recibe) |
| ATK-RNG/ATK-ORD/ATK-TGT | O20.3, O20.3.1(.1) | alcance en hexes (BFS propio), Ordnance nunca en grupo de fuego, objetivo con enemigo |
| DEF-ML | 3.3.1.2, T78.3, T93, F101–F105 | moral = base (+vet −sup −alambre) + Mando + Cobertura (no acumulativa; carretera −1; fortificaciones; seto 1/muro 2 sólo si el fuego los cruza) |
| DEF-BRK/DEF-SUP/DEF-NONE/DEF-ELIM | O20.3.4, 3.2 | menor→rompe, igual→suprime (movimiento→rompe), mayor→nada; roto que vuelve a romper se elimina |
| DEF-FLAME / MINE-* | 11.6, F103.2 | lanzallamas/Molotov y minas: cobertura 0; minas FP 6/7/8; mismo cuadro de defensa; empate rompe si se mueve |
| ONEUSE | 11.6 | Satchel/Molotov se eliminan tras su tirada de ataque |
| MOV-COST/MOV-BUD/MOV-ILLEGAL/MOV-COST2 | O21.1, T78.2, T84/T87/T97, T88.1, T93, F105.2 | coste por terreno + hexside + subir + carretera/camino/ferrocarril, presupuesto de PM (Mov + Mando + carretera +1 + peso de arma), el motor sólo mueve a opciones ofrecidas y el coste no cambia entre oferta y ejecución |
| VP-ELIM/VP-SIDE/VP-NEG/VP-LEDGER | 7.1, 7.2.1 | PV de eliminación (pelotón 2, equipo 1, líder 1+Mando, héroe 0, ×2 con objetivo X), al bando contrario; el marcador vpx sólo cambia por eventos registrados |
| TIME-VP | 6.1.2 paso 3 | el defensor gana 1 PV por avance de tiempo |
| MEL-RES/MEL-FP/MEL-EMPTY | O16.4.1–3 | PF de melé, totales, perdedor eliminado, empate elimina a ambos (búnker/fortín: gana el último ocupante solo) |
| RALLY-* | O22.3 | menor→reagrupa, igual→suprime y sigue roto, mayor→nada |
| ROUT-* | O23.2–O23.3 | menor→nada, igual→suprime, mayor→retirada de N=diferencia hexes, cada hex más cerca del borde propio, adyacente, sin enemigos |
| END-* | 6.3, 6.3.1, 6.3.2 | fin por rendición / última unidad / PV finales coherentes con el ganador |
| DICE | 1.9 | toda tirada de dos dados está en 2..12 |

Excepciones documentadas (falsos positivos descartados): el rango no resta Supresión (Eventos como «Acobardarse» durante la tirada cambian la ficha después de fijar el alcance); el presupuesto de PM no baja si la unidad se rompe por minas al salir (F103.2, «sigue colocándose en el hex al que entraba»); «Heridas leves» sustituye la unidad (el oráculo lo trata como resultado de rotura); tras un Francotirador/Evento durante la tirada puede desaparecer el objetivo; Normandía N2 (caminos rurales no dan cobertura) se modela con `noRoadCover`; Bocage (seto cobertura 2).

## LÍMITES — todo lo que sigue sin verificar queda DENTRO del oráculo
El informe del oráculo imprime `skipped_unverified` con el número de comprobaciones omitidas por regla especial de escenario, que son los límites vivos:
- `MOV:*` (partisanos pS, nieve, desembarco beachhead, Stalingrado stal, bocage, wallBocage, noche BP, mv1 maquis, laberinto, comisario, arma prohibida, cañón fijo): reglas de escenario cuyo coste no se recalcula aquí.
- `DEF-ML:*` (coverBase, stal, beachhead, winterCamo), `VP-ELIM:*` (zeroVP, evasion, stal), `MEL-FP:*` (meleeBonus, irr, stal).
- Interpretadas por el motor (19) y desviaciones (14) heredadas de `docs/estado_reglas.md`: siguen listadas allí; el oráculo no las puede dar por verificadas hasta cotejarlas con el Playbook.
- No cubierto aún por el oráculo (con rutas en el motor): LOS e Hindrances (Ejemplo F, T88.3 líneas de cresta), humo y Blaze, refuerzos/Time!, artillería (Radio, Accuracy, Impact), Op Fire (A33), Acciones/Eventos de cartas, activación y Mando (3.3.1.1), apilamiento (8), mazo/mano (5.3–5.4), generación aleatoria (9).
- Expansiones (escenas 35–95, 101–102, 201–212): datos de PV/postura/despliegue aproximados; el oráculo sólo comprueba la mecánica, no el libro de escenarios.

## Resultado de la ejecución (27-dic-2026)
- Barridos completos: 109 escenas × 2–3 partidas por barrido (≈330 partidas IA vs IA por barrido, >10.000 ataques/defensas, >12.000 pasos de movimiento, 400+ melés, 400+ ataques de minas, 2.400 reagrupamientos, 1.800 retiradas por barrido).
- Mutaciones: 9/9 detectadas (`audit2/mutate.py`).
- `audit2/los_oracle.js`: reciprocidad e Obstáculo/Estorbo en rectas exactas en 66 mapas (≈79.000 líneas): sin violaciones (se omiten 13 escenas con niebla/crepúsculo/barranca/Stalingrado/LDV especial; Cemetery no está en el reglamento base).
- Violaciones reales del motor: ninguna encontrada en los bloques anteriores. Todas las alertas triadas fueron falsos positivos del oráculo (efectos de Eventos durante la tirada: Neurosis de guerra, Interdicción, Héroe, Médico, Comisario, Francotirador, Incendio; Atrincherarse tras ¡Tiempo! durante la tirada; minas al salir; cobertura de tanque; Heroes como líderes; Resistencia pEncircle).
- Límites abiertos dentro del oráculo: ver `skipped_unverified` del informe y las excepciones listadas arriba. Rendimiento: escenas 101/102/12/40/9 superan 20 s por partida (avisos SLOW).
- Abierto: tirada de reagrupamiento/defensa cuando el Evento «Atrincherarse» coloca pozos DURANTE la tirada: el motor fija la moral antes de tirar; el reglamento no lo aclara (se sigue la filosofía del diseño).

## Oráculo nº3 (audit3/oracle3.js) — artillería, fuego de oportunidad, secuencia de juego
Ejecución: `SHARD=k/2 node audit3/oracle3.js all 3` (327 partidas, 109 escenarios, 0 violaciones tras triar). Mutación: `python3 audit3/mutate3.py` → 5/5 detectadas (+1 control sin cambios).
Bloques: ARTY-LDR/RADIO/SMK/SR (O17/O18: observador líder no roto, radio no rota, humo solo con radio «Smoke»), TGT-* (Targeting Roll O20.2.3 y precisión de artillería: producto de dados > alcance − estorbo), DEV-* (impacto ≤2 hexes, fallo en línea recta = dado de distancia), IMP-* (7 hexes, una tirada por hex ocupado/fortificado, PF = radio, +2 Woods, vulnerabilidad Devir ES 8→12…13→7, destrucción al igualar), OPF-* (solo en Movimiento enemigo, sin Ordnance, ≤1 ataque por gasto de PM, sin reactivar), CMD-* (3.3.1.1, partisanos R3.1 por LDV), PASS/ORD/HAND (5.1–5.4), CARDS/CARD-DUP (conservación), STK (8.2).
Límites codificados dentro del oráculo (contadores `skipped_unverified`): STK-stalingrad-ilimitado (regla de escenario, STK=99), IMP-beachhead(−2) (regla de escenario), DEV-r1 (desvío con regla especial R1), TGT-PRF (Fuego Pre-Registrado, sin tirada), ARTY-selfSpot, ARTY-star (bengalas nocturnas). La dirección exacta del desvío por dados de compás no se verifica (solo distancia); la LDV del observador usa la comprobación independiente de audit2/los_oracle.js.
Resultado: sin fallos reales del motor; falsos positivos corregidos en el oráculo (estorbo >6 válido, Stalingrado sin límite de apilamiento, mando partisano por LDV, beachhead −2). Avisos SLOW: escenarios 101, 147, 53, 40, 75 (>20 s).

## Oráculo nº4 (audit4/oracle4.js) — brújula del desvío, avance del tiempo, refuerzos, puentes, grupos de fuego
Ejecución: `SHARD=k/2 node audit4/oracle4.js all 3` (327 partidas, 109 escenarios, 0 violaciones tras triar). Mutación: `python3 audit4/mutate4.py 1,2,3,4,9 4` → 6/6 detectadas.
Bloques: DEV-DIR/ADJ/OFF/SEQ (brújula 2.2.2 recalculada con la geometría del mapa: 1 arriba, 4 abajo, 2/3 derecha, 5/6 izquierda; impacto = dado blanco y luego color; fallo = dirección blanca × distancia color; salir del mapa solo si no hay vecino en esa dirección), TIME-INC/MAX/CARDS/RESHUF/END (6.1.2, 1.4), REINF (ninguna unidad con casilla ≤ tiempo sin entrar), BRIDGE (T80.1 puente principal solo por la carretera/vía), MOV-ADJ, FG-CHAIN/DUP/WPN (O20.3.1 cadena de adyacencia).
Límites codificados dentro del oráculo: DEV-SEQ-r1 (desvío con regla especial radio1), BRIDGE-fortmove (trinchera↔casamata cuesta 1 «independientemente del terreno», ayuda Devir; prevalece sobre T80.1 en el escenario 46), REINF-hold. Sigue sin verificarse: líneas de cresta (T88.3), PF exacta del Grupo de Fuego (X+Y con bonos), fuego de carros, generación aleatoria de escenarios (solo se comprueba que termine).
Resultado: sin fallos reales; un falso positivo corregido (puente del escenario 46). SLOW: escenario 92 (>20 s).

## Oráculo nº5 (audit5/oracle5.js + audit5/crest_oracle.js) — PF exacta del Grupo de Fuego y colinas
Ejecución: `SHARD=k/2 node audit5/oracle5.js all 3` (327 partidas, 109 escenarios, ≈12 900 ataques, 0 violaciones tras triar) y `node audit5/crest_oracle.js` (66 mapas, 19 234 rectas con colinas, 12 686 aserciones de bloqueo, 0 violaciones). Mutación: `python3 audit5/mutate5.py` → 6/6 detectadas.
Bloques: ATK5-FP/FPODD/BASE/MODS (PF de pieza recalculada desde la regla: FP impresa o rota, +1 veterano, −1 suprimida, −1 alambrada, + Mando de líderes no rotos en el hex; Grupo X+Y con X la mayor; −mayor Estorbo salvo Ordnance; ±1 altura T88.2; −distancia en noche; estorbo nocturno por distancia N5 si el objetivo no está iluminado; el resto de la diferencia debe ser múltiplo de 2 = acciones +2), ATK5-TANK (ataques de carros con la misma fórmula), CREST (T88.3.2/T88.3.3/T88.4/T88.4.1: colinas más altas, a la misma altura que el observador, obstáculos del mismo nivel y hex ciego deben bloquear).
Lección: el estado cambia durante la tirada (eventos de la carta de Destino: humo, francotirador), por lo que el oráculo compara contra el estado previo a la tirada (hook `attackpre`).
Límites codificados dentro del oráculo: ATK5-ordnance (sin estorbo, solo se comprueba FP del arma), crestPositiveSkipped (visibilidad POSITIVA sobre hexes Cresta: la geometría de la línea de cresta no está en los datos; solo se verifican bloqueos obligatorios).
Resultado: sin fallos reales del motor; falsos positivos corregidos (estado tras la tirada).

## Oráculo nº6 (audit6/oracle6.js, mutate6.py) — Fate deck, disparadores, Iniciativa, Tiempo, Muerte Súbita

Cubre (reglas 1.9.1, 6.1.2, 6.2, 9.1, 9.2): disparadores esperados por cada tirada (Evento/Encasquillada/Francotirador/Tiempo; ninguno en tiradas anidadas), Tiempo en la última carta (solo un avance; disparador no-Tiempo se resuelve después), re-tirada con Iniciativa (cancela y cede la Iniciativa), cambios de Iniciativa solo por re-tirada o regla de escenario, alcance/propietario del Francotirador, Hex aleatorio, orden del avance (Muerte Súbita → PV defensor → Humo → refuerzos), borde de refuerzos T/B/L/R, empate (gana quien tiene la Iniciativa), fin por PV y por Muerte Súbita, y **test forzado de Muerte Súbita** en todos los escenarios (tirada menor/igual/mayor que el Tiempo, con carta colocada).
Resultado: 109 escenarios, ≈50 000 tiradas, 0 violaciones tras corregir falsos positivos del oráculo. 
**Fallo real corregido:** toda tirada hecha dentro del avance del Tiempo (p. ej. melé de refuerzos entrando en hex enemigo) ignora disparadores (1.9.1); antes podía producir un Evento.
Mutación: 6/6 detectadas (la de Muerte Súbita `<=` solo con el test forzado).
Límites contados dentro del propio oráculo (`skipped_unverified`): INIT-reroll-lastcard, EVT-ignoreReinf, TRG-pendiente-al-terminar-partida, REINF-especial, REINF-escenario, SNP-caves, SNP-sniperAdv, SDTEST (escenarios especiales/fuera de rango).
Rendimiento: SLOW en esc 101 (~23–34 s), 40 (~27 s), 83 (~24 s).

## Oráculo nº7 (audit7/oracle7.js, mutate7.py) — Eventos E43–E77 carta a carta
Instantánea del estado al empezar el Evento (hook `event`) y comparación al acabar (hook nuevo `eventend`, sin cambio de comportamiento) con el texto de E43–E77: Apoyo aéreo, Endurecidos, Integridad, Incendio, Trampa, Brisa (sotavento por brújula), Mando y Control, Comisario (tirada vs moral), Cobardía (radio de mando), Desdoblar, Polvo, Élan, Atrincherarse, Ascenso, Niebla de guerra, Héroe, Infiltración, Refuerzos (borde), Interdicción (cobertura <1), Interrogatorio, KIA, Avería, Médico, Objetivo de misión/estratégico, PoW, Reconocimiento, Escombros, Zapadores, Rapiña, Neurosis, Pozos, Fuego de supresión, Heridos que caminan, Fósforo blanco.
Resultado: 327 partidas, 109 escenarios, ≈4 000 Eventos comprobados, 0 violaciones de reglas del motor. Falsos positivos del oráculo corregidos: Brisa con direcciones fuera de 1–6 en cartas B/F/I (el motor las trata módulo 6, equivalente) y el escenario 57 (Apoyo aéreo del Eje = Neurosis de guerra). Mutación: 10/10 detectadas.
Límites codificados en el oráculo (`skipped_unverified`): tabla de apoyo (tirada y contenido de Infiltración/Refuerzos), Eventos nacionales polacos (pEvent), Apoyo aéreo de noche, Cobardía con mando por LDV de partisanos, refuerzos de escenarios especiales, Eventos con avance del Tiempo dentro, Eventos anidados, cartas de Brisa con dirección fuera de 1–6 (datos), sin fichas de objetivo.

## Oráculo nº8 (audit8/oracle8.js, mutate8.py) — Acciones de las cartas A25–A41
Hooks nuevos (solo auditoría, sin cambio de comportamiento): `acts/spray/movIds/dbl/sus/jam` en attackpre/attack, `sustainbreak`, `conceal`, `hidden`, `sg`, `demo`, `lwpre/lw`, `noq/noqdone`, `digin`, `ambush`.
Verifica con el texto del reglamento: PF de cada Acción de fuego (+2 acumulable, barrido no acumulable), requisitos de Granadas (pieza adyacente), Fuego cruzado (objetivo en movimiento), Puntería (nación y pelotón/dotación sin arma), Fuego sostenido (MG/mortero; con dobles se avería un arma por carta, capacidad 2 por arma o 1 si ya se encasquilló), Fuego preparado (solo Defensor, PF impreso ≥5), Barrido (hexes adyacentes con Alcance recuadrado), Camuflaje (cobertura del hex objetivo), Ocultas (Defensor, hex sin agua ni fortificación, edificio, objetivo, un solo fortín), Granadas de humo (test directo de opciones: Movimiento recuadrado en/adyacente, sin agua/Blaze), Demoliciones, Heridas leves (−1 PV, dotación de la calidad de la OB que conserva hex/estado/arma), Sin cuartel (+2 PV, naciones), Atrincherarse (solo al final del avance del Tiempo, hex válido con unidad), Emboscada (daña unidad rival de la melé).
Resultado: ≈1 300 partidas en 109 escenarios, 0 violaciones del motor. Falsos positivos del oráculo corregidos: cobertura con Seto/Muro/Grava/Mortero, Fuego sostenido con arma ya encasquillada, piezas reubicadas por un Evento disparado por la propia tirada (posición tomada antes de tirar), Apoyo de test con unidades rotas/suprimidas.
Mutación: 10/10 (Granadas de humo solo con el test directo: la IA casi nunca las juega).
Límites en el propio oráculo (`skipped_unverified`): cobertura con fortificación/tanque/regla de escenario (la cobertura exacta se verifica vía moral en nº5), Sin cuartel Alemán vs nación P (Resistencia; el texto A38 solo dice Rusia), Fanatismo (Ocultación como Sin cuartel), Demoliciones contra tanque (regla de escenario/FAQ), Fuego cruzado con unidad ya eliminada tras el ataque, Fuego de barrido con hex sin enemigo tras el ataque, Unidad oculta (colocación) y Fuego de asalto no verificados.
Observado una vez y no reproducido en 80 partidas: Granadas sin pieza adyacente (esc 28, semilla 3); causa probable: la tirada disparó un Evento que reubicó la pieza; corregido en el oráculo tomando la posición previa.

## Oráculo nº9 (audit9/oracle9.js, mutate9.py) — armas rotas y hex aleatorio, tabla de apoyo, Fuego de asalto
Hooks nuevos (solo auditoría): `rhexw/rhexend`, `support/supportdone`, `af`.
Verifica: 11.4 (con cada Hex aleatorio, toda arma rota en juego se repara si el número cae en su rango «Fix», se elimina si cae en «Elim», y si no sigue rota); tabla de apoyo de E59 Infiltración, E68 Refuerzos y A35.4 Unidad oculta (opciones = columna de la tirada filtrada por el año del escenario; Radio solo en Refuerzos; colocación: borde amigo / en o adyacente al hex aleatorio / hex vacío, cobertura ≥1 y propio despliegue; Defensor); A26 Fuego de asalto (piezas de unidades activadas, PF recuadrado, unidad ni rota ni suprimida, objetivo con enemigo; test directo de cuándo se ofrece).
Resultado: ≈700 partidas, 109 escenarios, ≈700 comprobaciones de armas rotas y ≈250 de apoyo.
**Fallo real corregido (flow.js):** si al salir de un hex minado las minas eliminaban a todo el grupo que Avanza, el motor seguía con un grupo vacío y se caía al volver a atacar con minas en el hex de destino (`mineAttack` con `us=[]`, esc 65). Ahora el avance termina y `mineAttack` ignora grupos vacíos.
Falso positivo del oráculo: cañón fijo del escenario 46 (no puede eliminarse, queda reparado).
Mutación: 8/8 detectadas.
Límites en el propio oráculo: unicidad de líder en la tabla (regla no escrita en el texto), Radio excluida por noche/Radio ya en juego, grupo de Fuego de asalto no válido (carta gastada). Los datos de rangos Fix/Elim y la tabla de apoyo provienen de los contadores (no hay texto fuente): se verifica la mecánica, no los valores.

## Oráculo nº10 (audit10/oracle10.js + mutate10.py) — Ordnance
Cubre O20.2.3 / 11.5: alcance de la Tirada de Puntería, producto de dados, impacto = producto − Estorbo (LDV independiente, capturada antes de la tirada) > alcance (36 siempre impacta, 1 siempre falla), resultado real del motor (hook `ordres`), mínimo/máximo de alcance del arma, arma/unidad no rota ni suprimida, PF base = PF del arma + ventaja de altura (sin Mando ni Estorbo), PF final = base + acciones, Ordnance sola (nunca en Grupo de Fuego) y nunca en Fuego de Oportunidad.
Resultado: 436 partidas, 0 violaciones del motor; 6/6 mutantes detectados. Falsos positivos corregidos: la ventaja de altura ±1 sí modifica el PF de Ordnance.
Límites dentro del oráculo (`skipped_unverified`): LDV del observador (explorador / observador de mortero, regla de escenario) y PF en escenarios nocturnos.
Hooks añadidos (sin cambio de comportamiento): `ordpre`, `target.hit`, `ordres`.

## Oráculo nº11 (audit11/oracle11.js + mutate11.py) — Escenarios aleatorios (EA1–EA15, RS.7, RS.11.1)
Cubre el generador `rsgGen`/`rsgBuild` con respuestas aleatorias, siempre-primera y siempre-última: mapa 1–12, nación aliada posible por año y nación del Eje, calidades, OB elegida entre las ofrecidas, compras RS.7 (sin radio, sin repetir, al menos una, empieza el bando con ventaja), recálculo independiente de PV (OB + compras + fortificaciones + radio), defensor = bando con ventaja, presupuesto de fortificaciones (nunca se ofrece ni se gasta más del restante, un solo tipo de minas, solo el defensor), radio RS.11.1 comprada por el atacante, líderes sin repetir, escenario construido (profundidades de despliegue, órdenes 1–6, muerte súbita, posturas, primer jugador, bordes opuestos, piezas existentes, fortificaciones solo del defensor) y partidas IA completas.
Resultado: 1200 generaciones, 100 partidas jugadas, 0 violaciones; 10/10 mutantes detectados.
Límites dentro del oráculo (`skipped_unverified`): contenido de las tablas EA2/EA3/EA5/RS.7 (el repo no tiene el texto del Cuaderno; solo se verifican invariantes) y tiradas de apoyo sin radio disponible.

## Oráculo nº12 (audit12/oracle12.js, harness_pac.js, mutate12.py) — Combat Commander: PACIFIC
Primer oráculo de Pacific (reglamento en `audit2/src_text/pac_raw.txt`). El motor Pacific no tiene `src/` (solo `CombatCommanderPacifico.html`), así que el arnés extrae el motor del HTML y el oráculo envuelve métodos del prototipo (sin hooks).
Cubre: figuras por tipo (15.2.1), tamaños de mano por postura (17), Japón sin rendición (11.2), PV por eliminación (14.1), Banzai: eliminadas a la casilla siguiente del Tiempo (17.2c), pista de bajas, +1 PV del Defensor por avance (13.1.2c/17.3c), coste de movimiento (T81.2/T89.1) en todos los mapas, apilamiento por hex con penalización de Cobertura −1 por figura sobre 7 y sin eliminación forzosa (15.2, T81.3.2) + test forzado, legalidad de Carga/Infiltrar/Reconocer, órdenes eliminadas, puntos de Reanimar 1–5, melé solo al inicio del turno aliado (19.2).
**Fallos reales corregidos en el motor Pacific:** cuesta arriba contaba el +1 de Europa además de +1 por nivel (coste 3 en vez de 2); Banzai enviaba las bajas a la pista de bajas; apilamiento de Europa (eliminación forzosa por bando) en vez del de CC:P. La IA usa ahora `AISTK` (7) como límite blando.
Resultado: 62 partidas (31 escenarios × 2), 0 violaciones tras los arreglos; 11/11 mutantes detectados.
Límites dentro del oráculo: PAC-STACK-COVER en hexes con fortificación/cueva/carro/regla de escenario; PAC-DEFVP cuando la partida termina durante el avance; los mapas Pacific no contienen carreteras/senderos (T94 ½ PM sin verificar). Pendiente (nº13): Asset Request/Denied, Infiltrar, Reconocer, Avistamientos, aviones, bengalas, noche, cuevas, Enfilade, Defense Rolls ×2.

## Oráculo nº13 (audit13/oracle13.js, mutate13.py) — Pacific: Tirada de Defensa (O27.3.4)
Cubre: DT ≤ mitad del ataque → eliminada; DT < AT → rota; DT = AT → suprimida (rota si está activada para Mover); DT > AT → sin efecto. Barrido completo (62 partidas, ≈4 500 tiradas) + tests forzados con dado fijo (mitad exacta, justo por debajo del doble, empate, un punto por debajo). 0 violaciones del motor; 4/4 mutantes detectados. Falsos positivos: francotirador durante la tirada (se excluye de la ventana).
Límite dentro del oráculo: defensa con Barrera rodante (E52) y reglas de escenario no se verifican; el empate con unidad activada para Mover solo se acepta como rota o suprimida en partidas normales.

## Oráculo nº14 (audit14/oracle14.js, mutate14.py) — Pacific: Reconocer O30, Infiltrar O28, Reanimar O31
Cubre: Reconocer (líder sin romper/suprimir/activar con LDV; solo se activa ese líder; la carta superior queda arriba, va a la mano o al descarte según lo elegido), Infiltrar (solo Japón; Ocultar: una unidad a la caja y coste en PV al rival; Revelar: caja vacía, se retira exactamente un avistamiento, hex con avistamiento, el arma acompaña; no activa unidades), Reanimar (1–5 puntos, un efecto por punto, no activa). Barrido de 93 partidas (0 violaciones) + tests forzados (la IA nunca juega Reconocer/Reanimar). 7/7 mutantes detectados.
Límites dentro del oráculo: la tirada de la tabla de apoyo japonesa y las unidades disponibles por año no se verifican (sin texto de la tabla); Reconocer con mazo vacío (reshuffle del motor).
Resultado: sin fallos del motor.

## Oráculo nº15 (audit15/oracle15.js, mutate15.py) — Pacific: Apoyo denegado O23 y Petición de apoyo O24
Cubre: legalidad de las opciones de Apoyo denegado/Petición (O23/O24: encasquillar, interrumpir, abortar, comunicación establecida/restaurada, fuego de efecto, bombardeo, ametrallamiento, reparar, iluminar), efecto de cada una (arma averiada→eliminada a la casilla de bajas, radio averiada→eliminada a la reserva, avión retirado, tirada en la tabla de radio con año y coste en PV al rival, radio sin activar, un solo líder activado «(only)»), colocación del proyectil (LDV, no en/junto a melé), precisión (producto − estorbo > distancia) y deriva (menor: blanco+color; mayor: dirección blanco, distancia color; fuera del mapa → fin), impacto de artillería (7 hexes, una tirada por hex ocupado, ninguna en vacíos, fortificación destruida solo con tirada = vulnerabilidad), bombardeo (objetivos con LDV de colina nivel 5, tirada de puntería, 12 FP) y ametrallamiento (línea completa de cerca a lejos, 9 FP, LDV nivel 5, amigos incluidos), Reparar (una sola unidad). Barrida de 31 escenarios + tests forzados (la IA juega poco estas órdenes) + llamadas directas a casos límite. 14/14 mutantes detectados.
**Fallos reales del motor corregidos (CombatCommanderPacifico.html):**
1. Bombardeo/ametrallamiento: la LDV del avión se calculaba desde el nivel del hex en que está (T89 / O24.4a, O24.5b: «como si ocupara una colina de nivel 5»). Nuevo `losAir` (nivel 5 temporal, sin sacar el hex de gully).
2. Reparación de arma (O24.6): el motor activaba además al líder de mando y a unidades de su radio; la regla activa solo la unidad con el arma averiada. `activate` con `kind==='repair'` activa solo esa unidad.
Límites dentro del oráculo: tabla de radio (RADIO) y valores de vulnerabilidad de fortificaciones (Track Display) leídos de los mismos datos del motor (el texto/imagen no está en el repo); línea de cresta (T89.3) no verificable; Radio:Denied/Año sin entrada; Iluminación: radio 2 y reglas de noche (O24.7, nº7/18) sin verificar; Pull-Up por evento de Apoyo aéreo no probado de forma forzada; el código de `orderArtillery`/Petición de artillería (heredado de Europa) es inalcanzable en Pacific (no hay cartas «artillery request»).

## Oráculo nº16 (audit16/oracle16.js, mutate16.py) — Pacific: Dispersar 1.9.2, avistamientos 1.8.2/9, noche 18
Cubre: Dispersar (quien tira retira exactamente un marcador de humo o bengala si hay; ninguno si no hay; sin efecto dentro de otro disparador o con noTrig), movimiento de marcadores de avistamiento (al CONCLUIR el disparador, un marcador al hex revelado, distinto de los ya presentes si es posible, mismo número de marcadores), noche: límite de descarte 2, visibilidad (estorbo = max(estorbo normal, distancia mínima 1), anulado por bengala a ≤2 hexes). Barrida de 31 escenarios normales y en modo noche forzado (ningún escenario de Pacific es nocturno en los datos) + tests forzados. 7/7 mutantes detectados.
**Fallos reales del motor corregidos (CombatCommanderPacifico.html):**
1. El disparador «Dispersar» (10 cartas) no estaba implementado: ahora retira un marcador de humo/bengala a elección de quien tira (popup informativo si es el único).
2. Los marcadores de avistamiento se movían al revelar el hex, dentro del disparador; la regla 1.8.2 los mueve al concluir el disparador de Francotirador/Evento.
Límites dentro del oráculo: coste de movimiento nocturno +1 (18.2) no verificado (no se sabe si Terreno abierto está sobre la línea punteada de la Tabla de Terreno; el motor lo excluye); reglas 18.4–18.6 solo comprobadas en las opciones de Petición (nº15); no hay roads/trails en el mapa de Pacific; partidas nocturnas largas pueden superar el tope de pasos (IA no determinista); cuevas F102, Enfilade A39, Scout/Sogeki Hei, Hidden Cave/Panji/Trenchline y Charge O25 quedan para el nº17.

## Oráculo nº17 (audit17/oracle17.js, mutate17.py) — Pacific: Carga O25 y acciones A34/A39/A40/A43
Cubre: Carga (legal solo con postura Banzai y unidades sin activar; antes de mover: sin supresión, reagrupadas y activadas todas las no activadas, las ya activadas intactas; el Op Fire aliado es automático, sin gastar carta), Enfilada A39 (solo con 2+ piezas, +1 PF por pieza adicional, PF final comprobado), Carga explosiva A40 (dobles contra hex adyacente con fortificación: se elimina antes de la defensa), Bayonetas A34 (+2 a la tirada de melé), Hidden Cave/Pillbox/Trenchline A43 (solo Defensor, hex sin agua ni fortificación; cueva solo en hex de cresta; trinchera pone «trench»), Panji A43.3 (tras entrar el enemigo: minas con ataque inmediato o alambrada). 14 mutantes detectados (8 de las acciones nuevas + 6 de Carga).
**Fallos reales del motor corregidos (CombatCommanderPacifico.html):** las cartas de acción Enfilada (18), Carga explosiva (5), Bayonetas (10), Cueva oculta (1), Trampa de pinchos oculta (3) y Trinchera oculta (4) NO estaban implementadas (ninguna opción las ofrecía) → implementadas; Fortín oculto exigía hex de objetivo y fortín único (regla de Europa) → en Pacific basta con las condiciones de A43.4; el registro de la melé no mostraba el bonus de las acciones.
Límites dentro del oráculo: «hex de cresta» (T89.3.1) no existe en los datos del mapa: el motor lo aproxima como hex de colina con algún vecino de otro nivel (`isCrestHex`), no verificable; Op Fire de Carga se activa bajo demanda durante el movimiento en lugar de elegir antes del movimiento (equivalente salvo orden de activación); no se comprueba el resto de acciones (Granadas, Heridas leves, Sin cuartel, Unidad oculta, Humo, Fuego sostenido) frase a frase; cuevas F102, Scout/Sogeki Hei, T94 caminos, Banzai/Invader setup quedan para el nº18.

## Oráculo nº18 (Pacific: acciones de cartas A32–A48) — audit18/oracle18.js, mutate18.py (9/9 mutantes detectados)
Verifica: composición de los 3 mazos (J/C/U) frente a la tabla del reglamento y que cada acción esté implementada; Cortina de humo A47 (un humo por pelotón activado distinto, en su hex o adyacente, no agua/incendio); Sin cuartel A46 (cualquier bando con superviviente tras la melé, +2 PV al que la juega); Demoliciones A38 (solo fortificaciones con unidad amiga); Heridas leves A44 (pelotón→dotación, mismo estado dañado/supresión/vet/arma, 1 PV al rival, solo pelotones).
Fallos reales corregidos en CombatCommanderPacifico.html:
- **Datos**: ~69 cartas Pacific guardaban su acción en `actf` en vez de `act` y el motor nunca las veía (Puntería, Cortina de humo, Emboscada, Bayonetas EE.UU., Heridas leves, Sin cuartel, Carga explosiva EE.UU., Trinchera oculta J…). Normalización `act=actf` al cargar.
- Cortina de humo A47 no existía: implementada (`smokeScreen`, tras activar en Mover/Avanzar).
- Sin cuartel A46 en Pacific: ahora para cualquier bando con superviviente.
- Demoliciones A38: ya no ofrece destruir tanques en Pacific.
Límites (dentro del oráculo, `skipped_unverified`): falta la carta U-69 (granadas de mano) en los datos y el módulo VASSAL de Pacific no está disponible para recuperarla (mazo EE.UU. con 71 cartas); Demoliciones vs. tanque no ejecutada; Unidad oculta A43.6, Puntería, Emboscada y Fuego sostenido (efectos), cuevas F102, Scout/Sogeki Hei, T94 caminos y Banzai/Invader quedan para nº19.

## Oráculo nº19 (Pacific: opciones de acciones de fuego) — audit19/oracle19.js, mutate19.py (6/6 mutantes)
Comprueba, para cada carta de acción de fuego (Puntería A45, Fuego sostenido A48, Granadas A42, Fuego cruzado A37, Bore Sighting A35, Enfilada A39) y cada combinación de pieza/postura/objetivo, que la opción se ofrece exactamente cuando el texto lo permite y con el bonus correcto (+2; Enfilada = piezas−1). 0 violaciones en 31 escenarios.
Límites (en el oráculo): Fuego cruzado solo comprobado sin movimiento en curso; escenarios sin armas no-MG/mortero se saltan esa comparación; efectos tras la tirada (Fuego sostenido rompe arma con dobles), Unidad oculta A43.6, Emboscada, cuevas F102, Scout/Sogeki Hei, T94 y Banzai/Invader quedan para nº20.

## Oráculo nº20 (Pacific: Emboscada A33) — audit20/oracle20.js, mutate20.py (3/3 mutantes)
Melé forzada con 0/1/2 Emboscadas: solo se ofrece con carta, cada una daña una unidad del rival elegida por el rival. 0 violaciones en 31 partidas.

## Oráculo nº21 (Pacific: Fuego sostenido A48 y Unidad oculta A43.6) — audit21/oracle21.js, mutate21.py (7/7 mutantes)
- Fuego sostenido: +2 PF por carta; con dobles se avería un MG/mortero por carta jugada (acumulable: se avería y luego se elimina); sin dobles, nada. Verificado con dobles forzados.
- Unidad oculta: **fallo real corregido** — la tabla de apoyo podía dar un marcador de Avistamiento (Japón) en lugar de una unidad; A43.6b exige elegir una unidad de la columna, ahora `supportOpts` excluye Avistamiento en modo 'hidden'. Colocación (A43.6c): dentro del área de despliegue original, sin unidades de ningún bando y Cobertura ≥1.
- Revisados por lectura sin cambios: Minas y Alambrada ocultas A43.2/A43.7 (solo Defensor, hex sin agua ni fortificación, ataque de minas solo a las unidades que entran, las ya presentes inmunes).
Límites (en el oráculo): mortero en Fuego sostenido sin ejecución (tirada de puntería previa); minas/alambre ocultos sin prueba ejecutada; tabla de apoyo leída de los datos del motor; cuevas F102, Scout/Sogeki Hei, T94 caminos y Banzai/Invader → nº22.

## Oráculo nº22 (Pacific: cuevas F102.1.1, Sogeki Hei 3.3.4, Scout 3.3.3/O27.1.3/O27.2.5) — audit22/oracle22.js, mutate22.py (13 mutantes)
Fallos reales corregidos en CombatCommanderPacifico.html:
- **Sogeki Hei** (3.3.4): ahora es Ordnance (tirada de puntería, sin Op Fire), su tirada de ataque MULTIPLICA los dados y afecta a UNA sola unidad del hex (la elige Japón; una dañada solo si no hay ninguna sin dañar).
- **Scout / Sogeki Hei independientes** (3.3.3a/3.3.4a): ya no activan a otras unidades de su hex como un líder normal.
- **Scout y morteros** (O27.1.3/O27.2.5): activable solo si activa 1+ morteros sin dañar ni suprimir, fuera de melé, y ve un enemigo al alcance de uno; el LOS del mortero puede trazarse desde el Scout activado (rango real desde el mortero).
- **Cuevas** (F102.1.1): al colocarse una unidad japonesa en un hex con cueva (Infiltración-revelar, Unidad oculta, Sigilo) ahora se pregunta dentro/fuera.
Límites (en el oráculo): `caveDown` (cuesta abajo) aproxima el hexside del LOS por el vecino más cercano; cuevas en cresta usan el proxy de cresta; selección de LOS del Scout automática (la mejor para el dueño) sin pregunta; T94 caminos, Banzai/Invader, minas/alambre ocultos ejecutados y Fuego sostenido con mortero → nº23.

## Oráculo nº23 (Pacific: posturas 17, PV del Defensor 13.1.2c, descarte 12.3, Minas/Alambrada ocultas A43.2/A43.7 ejecutadas) — audit23/oracle23.js, mutate23.py (6 mutantes)
Sin fallos nuevos del motor: tamaño de mano por postura (Atacante 6, Banzai 3, Defensor 4, Invasor 7, Recon 5), límite de descarte (EE.UU. 5, Commonwealth 4, Japón 3, noche 2), +1 PV solo al Defensor en cada avance del tiempo, y Minas/Alambrada ocultas (solo Defensor, hex sin agua ni fortificación; el ataque de minas solo a las unidades que entran, las ya presentes inmunes; la alambrada detiene el movimiento). Revisado por lectura: Tennōheika banzai E78 (obligatorio si el VP está en el lado aliado) y regreso al marcador de tiempo de unidades Banzai (17.2c).
Límites (dentro del oráculo): **T94 caminos — el mapa Pacific no trae datos de caminos** (ningún hex ni enlace), la regla (coste 1, ½ sin LOS enemiga) no puede ejecutarse sin ellos; tanques Banzai (17.2c) no van al marcador de tiempo (se interpreta que los tanques nunca van a la pista de bajas); Fuego sostenido con mortero y cobertura de cueva 4/8 sin ejecución forzada; la carta U-69 sigue faltando.

## Oráculo nº24 (Pacific: cuevas F102.2.2/F102.2.3 inmunidad y cobertura) — audit24/oracle24.js, mutate24.py (2 mutantes efectivos; 2 equivalentes descartados)
**Fallo real corregido**: los morteros ignoraban la inmunidad de la cueva — el motor eximía de ella a todo ataque con `art` (incluidos los morteros, que sí tienen posición). Ahora los ocupantes de una cueva son inmunes a todo fuego (también morteros) desde cuesta arriba; solo la artillería sin posición (ffe) no tiene cuesta. Cobertura de cueva: 4, u 8 contra mortero/artillería/aviones, no acumulable con otra Cobertura del hex; verificado por ejecución.
Límites (dentro del oráculo): `caveDown` es una aproximación geométrica (vecino más cercano al hex origen); aviones usan «sin posición» (cobertura 8 siempre); túneles F102.3 (Advance a otra cueva) y Fuego sostenido con mortero sin ejecución forzada; T94 caminos (sin datos en el mapa) y carta U-69 (falta en los datos) siguen abiertos.

## Oráculo nº25 (Pacific: túneles de cueva F102.3) — audit25/oracle25.js, mutate25.py (2 mutantes efectivos)
**Fallo real corregido**: la unidad japonesa dentro de una cueva obtenía como destinos de Advance todos los hexes adyacentes SIN las restricciones normales (acantilado con arma, puente mayor sin carretera, avance a melé prohibido por SSR). Ahora aplica las mismas restricciones y añade, como túnel, cualquier otra cueva del mapa (solo Advance, nunca Move; solo desde dentro).
Límites (dentro del oráculo): los mapas Pacific no contienen aristas «Cliff», así que la restricción de acantilado con arma no puede ejercitarse; Fuego sostenido con mortero sin ejecución forzada; aviones vs cueva (sin posición); T94 caminos y U-69 siguen abiertos.

## Oráculo nº26 (Pacífico: eventos E49–E80)
- Pruebas forzadas vía `runEvent`: Scrounge E71, Walking Wounded E79, Stealth E75, Spider Hole E74, Hero E61, Battlelust E52 (a favor/empate/en contra), Field of Battle E58, Interdiction E62.
- **Correcciones del motor:** Scrounge devuelve el arma AVERIADA; Walking Wounded, Spider Hole y Stealth solo excluyen hexes impasables (literal); Héroe colocable de forma opcional («puede»).
- 6 mutantes, todos detectados; 31 partidas (2 shards) sin violaciones; ruletests 204/204.
- Límites en el oráculo (`skipped_unverified`): Interdiction con un solo candidato; Walking Wounded cuando no se pudo eliminar la unidad. Pendientes: E53 Blaze, E56 Deploy, E67, E69, E72, E73, E76, E80.

## Oráculo nº27 (Pacífico: eventos E72 Shell Shock, E73 Shellholes, E80 White Phosphorus)
- Forzados vía `runEvent`: Neurosis (se daña exactamente una de las unidades más cercanas, de cualquier bando), Shellholes (foxholes solo si no hay agua, llamas ni fortificación), Fósforo blanco (hexes junto a pelotón propio sin dañar, sin agua/llamas; cada bando daña una unidad en el hex).
- Sin cambios de motor (el código ya cumplía las reglas). 3 mutantes detectados; 31 partidas (2 shards) sin violaciones; ruletests 204/204.
- Límites dentro del oráculo (`skipped_unverified`): Shellholes sin hex con fortificación / sin agua en el escenario. Pendientes: E53 Blaze, E56 Deploy, E67, E69, E76, y Fuego sostenido con mortero.

## Oráculo nº28 (Pacífico: E56 Desdoblar / Deploy)
- Forzados: Desdoblar con combinaciones de marcadores (nada, supresión, veterano, arma, supresión+veterano, los tres), con y sin reparto.
- **Corrección del motor:** los marcadores de supresión/veterano/arma van a UNA sola de las dos dotaciones (4.2.1, veterano, 5); con varios marcadores el dueño elige si los reparte (nueva pregunta `deployMk`). Antes todos iban a la misma dotación sin elección. `deploySquad` ahora es generador.
- 4 mutantes detectados; 31 partidas (2 shards) sin violaciones; ruletests 204/204.
- Límite en el oráculo: 8 escenarios sin pelotón elegible (`skipped_unverified`). Revisados sin cambio: E53 Blaze (inactivo primero, huida a hex adyacente sin llamas, eliminación si no hay), E67/E76 objetivos. Pendientes: Fuego sostenido con mortero, aviones vs cueva, E69.

## Oráculo nº29 (Pacífico: E53 Blaze y E68 Prisioneros de guerra)
- Forzados: Blaze (en agua / sobre otro blaze / hex libre con unidades de ambos bandos, fortificación y huida a hex adyacente sin blaze / sin salida → eliminación) y POW (unidad dañada adyacente o en el mismo hex que un enemigo; lejos y sin dañar → nada).
- Sin cambios de motor. 4 mutantes detectados; 31 partidas (2 shards) sin violaciones; ruletests 204/204.
- Límites en el oráculo: Blaze sin hex de agua en el escenario; caso «sin salida» no ejercitable cuando hay agua adyacente (agua no es impasable). El texto del reglamento no tiene E69 (numeración salta de E68 a E70). Pendientes: Fuego sostenido con mortero, aviones vs cueva.

## Oráculo nº30 (Pacífico: Fuego sostenido con mortero A48 y Ametrallamiento O24.5)
- Fuego sostenido con mortero forzado (dobles/sin dobles, 1 y 2 cartas): +2 PF y avería acumulable, sin violaciones.
- **Corrección del motor:** el Ametrallamiento era un Impacto de Artillería; la regla O24.5b manda un Ataque de fuego [O27.3] de 9 PF (menos Obstáculos) contra cada hex de la línea con LDV, con tirada propia por hex y defensa normal (sin Cobertura/bonus de artillería). Además los ocupantes de una cueva son inmunes (el caza cuenta como colina de nivel 5: siempre cuesta arriba, F102.2.2).
- 2 de 3 mutantes detectados (Ametrallamiento como artillería; sin LDV). Mutante «cueva no inmune» equivalente en los casos probados (la geometría ya lo daba): límite registrado.
- 31 partidas (2 shards) sin violaciones; ruletests 204/204. Una alarma intermitente de cueva se debió a comparar `undefined` con `false` en el oráculo; corregido y 6 repeticiones limpias.
- Límite: Bombardeo contra cueva se trata como artillería (Cobertura 8, sin posición).

## Oráculo nº31 (Pacífico: movimiento nocturno 18.2)
- Compara, sobre los 11 escenarios y todos los pares de hexes adyacentes, el coste de movimiento de noche frente al de día: +1 solo en Tipos de terreno (por encima de la línea de puntos); Terreno abierto no es un tipo (T81.1: «open ground hex» = ninguno de los tipos), y caminos, sendas y colinas son rasgos que no se ven afectados.
- **Corrección del motor:** la noche sumaba +1 también al entrar en hexes de Colina, Camino o por enlace de camino/senda; ahora no.
- 3 mutantes: 2 detectados; «camino/enlace +1» no detectable porque los mapas del Pacífico no tienen datos de caminos/sendas (0 enlaces): límite dentro del oráculo, igual que T94.
- Límite en el oráculo: costes fijados por reglas de escenario (partisanos, cerco, mv1) se saltan (`skipped_unverified`). ruletests 204/204; 31 partidas sin violaciones.

## Oráculo nº32 (Pacífico: Comunicación establecida O24.1)
- Forzado para cada bando y cada resultado 2–12 de la Tabla de radio: opciones del año, coste en PV pagado al rival (O24.1c), radio colocada en la Caja de artillería, marcador de Artillería denegada (O24.1d).
- **Corrección del motor:** con varias opciones válidas en la columna el motor elegía al azar; la regla dice que el jugador SELECCIONA (O24.1b). Ahora se pregunta (`radioPick`; la IA elige la de mayor calibre menos coste).
- 3 mutantes detectados; 31 partidas (2 shards) sin violaciones; ruletests 204/204.
- Límites dentro del oráculo: la Tabla de radio (contenido de la contraportada del Playbook, no está en el reglamento) se lee de los mismos datos del motor; resultados sin carta para forzarlos y bandos con radio/denegada/noche se saltan; ninguna columna del Pacífico tiene hoy más de una opción, así que la elección del jugador no se ejerce con datos reales. Iluminación O24.7 (bengalas, visibilidad, deriva) ya estaban cubiertas en nº16/nº17.

## Oráculo nº33 (Pacífico: atributos de unidad 3.3.1.2, 4.1.2, 4.2.2)
- Recalcula PF, alcance, movimiento y moral de cada escuadra/equipo/líder/héroe en el mapa para las 8 combinaciones roto×suprimido×veterano a partir de los datos impresos del contador: veterano +1 / suprimido −1 en los cuatro valores, mando de líderes sin romper del mismo hex (solo escuadras y equipos), modificador de movimiento del arma.
- Sin cambios de motor. 3 mutantes detectados; 31 partidas (2 shards) sin violaciones.
- Límites: los valores impresos de los contadores se leen de los datos del motor (sin PDF de contadores); alambrada (−1) y bonus de mando a armas no ordnance no se ejercitan aquí (ver nº5/ATK5); tanques y aviones excluidos.

## Oráculo nº34 (Pacífico: Avanzar O22.1/O22.3, salida del mapa 14.2, Héroe 3.3.2a)
- Avanzar: destinos = hexes adyacentes no impasables (con las restricciones documentadas: melé prohibida por escenario, acantilado con arma, puente mayor sin camino). Salida: solo desde un punto de salida del borde enemigo; PV = valor del punto (+1 con objetivo Y), la unidad vuelve a la pista de tiempo sin roto/suprimido/veterano en una casilla posterior; Héroe: sin PV y a la mezcla (3.3.2a); eliminación de Héroe: sin PV al rival y a la mezcla.
- **Corrección del motor:** un Héroe que salía del mapa ganaba los PV del punto de salida y se iba a la pista de tiempo; ahora no da PV y vuelve a la mezcla de fichas.
- 3 mutantes detectados (veterano, chit Y, hex impasable); 31 partidas (2 shards) sin violaciones; ruletests 204/204.
- Límites en el oráculo: mapas sin puntos de salida (2 escenarios) y reglas de salida de escenario (heroPool, exitVPCols, etc.) no se ejercitan; transferencia de arma al Avanzar (O22.2) no verificada aquí.

## Oráculo nº35 (Pacífico: transferencia de arma al Avanzar 5.3 / O22.2)
- **Corrección del motor (mecánica nueva):** en Pacific la transferencia de armas se hace al Avanzar (antes o después de avanzar, a otra unidad amiga del mismo hex sin arma, que no necesita estar activada; un líder no puede recibir un arma con modificador de movimiento negativo, 3.3.5), no al Mover. El motor la ofrecía durante Mover (regla de Europa) y no al Avanzar; ahora se ofrece en `orderAdvance` (`advXfer`, la IA solo transfiere si el portador está roto/suprimido) y se retiró de Mover en Pacific.
- Forzados: no se ofrece en Mover; sí en Avanzar con receptor válido y se ejecuta; opciones solo con receptores válidos.
- 3 mutantes detectados; 31 partidas (2 shards) sin violaciones; ruletests 204/204.
- Límites en el oráculo: el cableado de la orden completa solo se ejercita cuando la activación elige la unidad con el arma (1 de 11 escenarios por semilla); eliminación voluntaria de armas en cualquier momento (5.3) no verificada aquí.

## Oráculo nº36 (Pacífico: Mando confuso O26 y órdenes de carta)
- Las 24 cartas sin orden (Mando confuso) no pueden jugarse como orden (`orderLegal` ≠ true) para los dos bandos; todas las órdenes de carta pertenecen al conjunto del reglamento. La eliminación voluntaria de armas (5.3) ya está en el motor (`dropW`). Pasar/descarte con límite: cubierto en nº23.
- Sin cambios de motor; 0 violaciones en las 11 escenarios.
- **Estado final de límites (todos dentro de los oráculos, `skipped_unverified`):** carta U-69 (granadas de mano) ausente en el mazo de EE. UU. — requiere el módulo VASSAL del Pacífico; Tabla de radio y vulnerabilidades de fortificaciones tomadas de los datos del motor (contraportada del Playbook, no en el reglamento); T94 caminos/sendas (los mapas no traen datos); Bombardeo contra cueva tratado como artillería; `caveDown` geométrico; Fuego sostenido, Interdicción con un solo candidato y otros casos dependientes de la configuración del escenario.

## Oráculo nº37 — Pacific: datos del mod de Tabletop Simulator de Steam (audit37/oracle37.js)
Fuente nueva: mods de Steam Workshop «Combat Commander Pacific – Larger Table!» (2182739080) y «Combat Commander complete, by Q» (3180875539): hoja Charts, Track Display del Pacífico (tabla de vulnerabilidad de fortificaciones, cueva, fortificaciones), mazos US/Marine, Japonés y Commonwealth, Manifiesto de órdenes y acciones.
Verificado: manifiesto de órdenes y acciones por nación (72 cartas cada mazo), carta U-69, carta U-10, Tabla de vulnerabilidad (11/10/9/8/7), coberturas de fortificaciones (3/4/5/6; +1 contra aviones, morteros y artillería) y cueva (4 / 8), tamaño de mano por Postura, límite de descarte, Terrain Chart (movimiento y cobertura).
Fallos reales corregidos: (1) faltaba la carta **U-69** (Reanimar 4 / Granadas de mano / Fósforo blanco, O2, dados 6-5); (2) la carta **U-10** no tenía orden Fuego (mazo US: Fuego 19 → 20, Mando confuso 13 → 12); (3) las fortificaciones solo daban +1 de Cobertura contra artillería; el Track Display y F101/F103/F105/F106 lo dan también contra **morteros y aviones**; (4) el fuego aéreo no pasaba el indicador `air` a `hexCover`, de modo que las cuevas no daban Cobertura 8 contra aviones.
Mutación: 6/6 detectados. Pruebas: 204/204.
Límites (dentro del oráculo, `skipped_unverified`): Tabla de radio (solo en la contraportada del Playbook, no en el mod); T94 caminos (el mapa no trae datos); mazos J y CW comprobados por recuentos del manifiesto, no carta a carta (OCR de números no fiable); mazo US comparado carta a carta con 66 de 72 números resueltos.
Cerrados por esta fuente: U-69, vulnerabilidades de fortificaciones, Bombardeo contra cueva (artillería → Cobertura 8, confirmado por el Track Display).

### nº38 (intento) — sendas T94/T98 desde las imágenes del módulo
- Mapas del módulo VASSAL Pac_15: `terrainMaps` solo trae tipo de hex (Road = 28 hexes); las sendas solo están dibujadas en los PNG. Roads ya están como terreno.
- Se midió la rejilla (idéntica en A–L) y se escribió `audit38/{trails,detect,dash}.py` (máscara por color + forma de guion + cadenas).
- Resultado: limpio en A, B, C, F, J; en D, E, G, H, I, K, L (suelo marrón, flores, orillas, arroyos) da falsos positivos masivos. Por exactitud NO se cablea en el motor; queda como `skip('T94-caminos')` dentro del oráculo nº37.
- Tabla de radio (O24.1): sigue sin aparecer en TTS ni VASSAL (solo contraportada del Playbook).
- Tabla de radio (búsqueda profunda, 29-dic): sin fuente pública. Motor: `const RADIO` marcado «PROVISIONAL hasta disponer del Playbook». Steam Workshop (1969643364): «Playbook is not available by other means». Playbook FR en gmtgames.com bloqueado (robots), no se evita. Contraste débil: AAR de Grassy Knoll (1945) muestra radio 150mm japonesa por Asset Request (coherente con J-3). Registrado en `skip('RADIO-TABLE')`.

### Oráculo nº38 (Pacific) — OB inicial de los escenarios A–L contra los .vsav del módulo VASSAL
- Fuente independiente: 12 partidas guardadas del módulo (`savedGame` descifrado: `audit38/vsav.py`). Compara unidades, armas y líderes por escenario y por bando (Stage Map: x≤500 = Japón; resto = Aliados), con 374 comprobaciones.
- Fallos reales del motor corregidos: escenario I, mortero ligero japonés 3→1 (módulo: 1 japonés + 2 US); escenario E, faltaban el Weapon Team y el Battalion Gun japoneses.
- Mutación 5/5 (`audit38/mutate38.py`). ruletests 204/204.
- Límites dentro del oráculo (`skip`): fortificaciones/alambre ya colocados en el mapa (C alambre×18; E foxholes×10, alambre×10, bunker; I foxholes×5 → falta convertir coordenadas a hex); marcadores SSR (Heavy Winds D, Night Marker I, Spotting Round Pre-Registered ×5 I); refuerzos del Time Track de C (el módulo los pone en casilla de tiempo, el motor en OB inicial); VP/borde/despliegue/SSR (prov:true) y posiciones en hex.
- nº38 (ampliación): coordenadas de la partida VASSAL → hex usando las piezas-etiqueta de hex del propio guardado (150 por escenario). Arreglos: C alambre fijo ×18 (`fixedForts`), E bunker fijo en L5, I foxholes ×5 para el aliado; C: refuerzos en el Time Track (aliados casilla 9, japoneses casilla 10; calibración x=756+125·t verificada con A y J) en vez de OB inicial. Mutación 8/8; barrido C,E,I 9 partidas, 0 violaciones; ruletests 204/204.
- Limites que quedan en el oráculo: E apila foxholes+alambre en los mismos 10 hexes (la regla 15.1.3 solo admite una fortificación por hex), marcadores SSR (Heavy Winds D, Night Marker I, Spotting Round I) y ficha de escenario provisional: todo del Playbook.
- nº38 (cierre): se comprueban también las casillas del Time Track de todos los escenarios (x=756+125·t). Fallo real: escenario A, las 2 Thompson aliadas llegan en las casillas 3 y 4 (estaban en el OB inicial). 394 comprobaciones, 0 violaciones; mutación 8/8; barrido A (4 partidas) y C,E,I (9) sin violaciones; ruletests 204/204; SW v53.

### Oráculo nº39 (Pacific) — terreno de los 1799 hexes de los mapas A–L, 3 fuentes
- `audit39/terr39.py`: motor vs `terrainMaps` del módulo VASSAL (tipo por hex, conversión de índices verificada) vs imagen real del mapa. 0 diferencias de tipo en 1799 hexes; todos los hexes Jungle contienen jungla en la imagen. Mutación 4/4 (`audit39/mutate39.py`).
- Límites en el propio oráculo (`SKIP`): jerarquía de la Terrain Chart (el tipo no es el del punto central sino el más alto de la carta presente en el hex: el color central no sirve), lados con senda/arroyo, niveles de colina.

## Oráculo nº40 (Pacific) — Charts tile (Fire Attack / Stacking / Unit VP)
Fuente única: texto de la Charts tile del mod TTS + 14.3.3 / 15.2.2 del reglamento. Script `audit40/oracle40.js` (partidas IA vs IA, shards 0/2 y 1/2, 31 partidas; más prueba dirigida con ficha Z).
- Verifica: umbrales de defensa de fuego (≤½ ataque elimina, < ataque rompe, = ataque suprime), PV de unidad (escuadra 2, equipo 1, líder X+1, héroe 0), ficha Z, y penalización de sobreapilamiento 15.2.2 (Cobertura −1 por figura sobre 7) contra `hexCover`.
- **Fallo real del motor corregido:** la ficha de objetivo Z (Elim. points, 14.3.3: +1 PV por cada unidad enemiga eliminada, para ambos) no estaba implementada en Pacific (solo existía la lógica ×2 de Europa). Ahora suma +1 en `eliminate` (unidades y tanques).
- Falsos positivos descartados: unidad rota que se rompe de nuevo = eliminada; sobreapilamiento transitorio hasta la fase `stacking()`; Francotirador que daña a otra unidad durante una tirada.
- Mutación: 7/8 detectadas (PV de equipo/escuadra/líder, ficha Z ausente y doble, penalización de apilamiento, empate que elimina). No detectada: umbral exacto 2d = ataque (sin muestras en las partidas).
- Límites registrados dentro del oráculo (`skip`): umbral 2d=ataque exacto sin muestras; Airburst +2 / Sand −2 (total de ataque no expuesto); procedimiento de Melee y pasos de Time Advance no instrumentados.
- Pendiente de material del usuario: Tabla de Radio (Playbook), senderos por lado de hex, orden de Terrain Chart, hojas de escenario (prov:true).

## Oráculo nº41 (Pacific) — cierre de límites del nº40: Airburst/Arena, Melé, Avance del Time Marker, umbral exacto
Fuente: Charts tile del mod TTS (Fire Attack / Melee / Time Marker Advance) + CC:P 19, T81, T82, T89. Script `audit41/oracle41.js` (partidas IA vs IA en 2 shards + pruebas dirigidas con tirada forzada).
- **Fallo real corregido (Airburst/Arena):** el motor usaba el +2 «explosión en copas» de Europa (terreno `Woods`, que no existe en el Pacífico) y no aplicaba la Arena. Ahora (`terrMod`): Airburst +2 al Total de Ataque de mortero o radio contra jungla/pantano; Arena −2 de bombardero en picado, radio u ordnance (el mortero también lo es) contra playa. Aplicado en ataque de fuego, impacto de radio, bombardeo y ametrallamiento.
- Melé verificada: solo al inicio del turno aliado; PF de melé = PF actual de las unidades (no armas) +1 por PF enmarcada, fijadas antes de la tirada japonesa; Japón tira antes que Aliados; pierde el menor total; empate elimina a ambos (directo con tirada forzada: victoria A, victoria L y empate).
- Avance del Time Marker verificado: +1 casilla; 1 baraja el que dispara; 2 Muerte Súbita solo si procede; 3 el defensor gana 1 PV; 4 refuerzos; orden de los pasos.
- Umbral de defensa exacto con tirada forzada (2d = ataque elimina; 2d = ataque −1 rompe; d = ataque suprime; d = ataque +1 sin efecto): sin violaciones. Cierra el límite del nº40.
- Falso positivo descartado: GameOver a mitad de las eliminaciones de una melé (el resultado solo se comprueba si la melé termina).
- Mutación: 10/10 detectadas (Airburst, Arena, melé, PF enmarcada, umbrales, empate de defensa, PV del defensor).
- Límites registrados dentro del oráculo (`skip`): PF de melé de tanques (valor propio de la ficha); ametrallamiento sin ejercicio dirigido (comparte `terrMod`); empate de melé en búnker/fortín solo por partidas; total de ataque con Sogeki Hei (dados multiplicados) o Francotirador urbano.
- Pendiente de material del usuario: Tabla de Radio (Playbook), senderos por lado de hex, orden de la Terrain Chart, hojas de escenario (prov:true).

## Búsqueda profunda de los límites abiertos (nº41b, 30-dic)
- **Orden de la Terrain Chart: encontrado** (segunda Charts tile del mod TTS, `charts_b`): Edificio, Cabaña, Jungla, Hierba, Maleza, Palmeral, Puente, Barranco, Agua, Arroyo, Pantano, Terreno abierto, Playa; «el terreno más cercano a la parte superior prevalece». Road/Trail, Hill, Humo y Blaze son características (no tipos). `audit41/chart41.js` compara la tabla TER del motor con la carta (mov., cobertura, estorbo, obstáculo): 13 tipos, 0 violaciones.
- La jerarquía no se puede verificar contra las imágenes del mapa: jungla, pantano y palmeral tienen la misma firma verde (`audit41/hier41.py`); registrado en `skipped_unverified`. Los 28 hexes de tipo Road del módulo son una característica en la carta; el tipo subyacente no está en los datos.
- **Tabla de Radio:** sigue sin aparecer en texto público. Fuentes revisadas esta vez: reglamento EN en GMT/nastol/Scribd (solo remite a la contraportada del Playbook), reglamento ES de GMT, Playbook FR de GMT (WebFetch lo rechaza por robots; no se elude), BGG, VASSAL. Pista nueva: el foro de VASSAL dice que las versiones nuevas del módulo (1.7.x / 2.0) añadieron «tablas de terreno y de apoyo» con permiso de GMT; puede incluir la tabla de radio (CombatCommanderPacific-1.7.3.vmod, 46,68 MB, vassalengine.org). Pendiente de que el usuario autorice la descarga.
- **Hojas de escenario:** el Playbook no está en texto público (solo informes de partidas de Boardgames Chronicle con montajes parciales de A–H; wargame-scenarios.com bloquea por robots). Las OB ya coinciden con los .vsav; VP, bordes, despliegues y SSR siguen `prov:true`.
- **Senderos:** ninguna fuente pública los lista por lado de hex.

## Descarga autorizada: CombatCommanderPacific-1.7.3.vmod (nº41c)
- Fuente: obj.vassalengine.org (46,68 MB). Contiene, con permiso de GMT, las **Support Tables** de Japón, EE. UU. y Commonwealth y el **Terrain Chart** (ya conocido). **No contiene la Radio Table** (solo los marcadores de radio).
- `audit41/support41.js`: las tres Support Tables transcritas de las imágenes frente a `SUPPORT` del motor: 181 celdas (unidad, tirada, fechas, coste), **0 violaciones**; mutación detectada. Límite en el oráculo: nota «Baby 25-pdr solo con OB australiano» no verificada en el motor.
- La Radio Table (contraportada del Playbook) sigue pendiente de foto/PDF del usuario.

## Descarga autorizada: módulos 2.0 (118 MB) y 2.1 (133 MB) de Combat Commander: Pacific (nº41d)
- Fuente: obj.vassalengine.org. La 2.2.0 solo tiene nota de versión en la wiki (sin enlace público): **no descargada**.
- **Radio Table**: la 2.0/2.1 trae `CC Pacific - Radio Table.jpg` (hoja GMT «Radio Tables»). `audit41/radio41.js` la transcribe y la compara con `RADIO`: 54 celdas (tirada, tipo, fechas, coste), **0 violaciones**; mutación detectada (coste de la 150 mm).
- Support Tables y Terrain Summary de la 2.0/2.1: idénticas (md5) a las de la 1.7.3 ya verificadas.
- `Pacific RSG Charts.jpg` (Playbook p. 23): Leader Table del Pacífico, modificadores de OB/año y Fortification OBs. **El motor Pacífico solo tiene el generador aleatorio europeo**: el RSG del Pacífico no está implementado (límite abierto, falta el resto de tablas del Playbook).
- `terrainMaps` de la 2.1 idénticos a los ya auditados: el módulo **no codifica senderos** por lado de hex (límite abierto).
- Escenarios A–L de la 2.1 frente al motor (`audit38/oracle38.js`, `VSAV=/tmp/vsav21b`): el lector `vsav.py` ahora lee el formato 2.x y asigna las piezas apiladas con mapa «null» al de su pila. **Fallo real corregido**: escenario I, el Eje (A) tiene 3 morteros ligeros (el motor tenía 1; en la 1.7.3 los otros 2 quedaban ocultos con mapa «null»). Resultado: 401 comprobaciones, 0 violaciones con la 2.1 y 0 con los guardados antiguos. Límite en el oráculo (skips `V21-*`): en la 2.x la Stage Map cambió de disposición y el lado/turno de los refuerzos no se deduce de las coordenadas.
- Siguen sin fuente: VP/bordes/despliegue/SSR de los escenarios (`prov:true`), marcadores SSR y senderos.

## Búsqueda profunda en todos los archivos del proyecto (nº41e)
Revisados: 16 PDFs (reglamento del Pacífico, reglamentos de Europa, escenarios Devir/cronológico, hojas de ayuda —solo mapas de Europa—), los 3 mods de TTS (JSON, objetos y PDFs enlazados), los módulos 1.7.3/2.0/2.1 y los 12 .vsav de cada uno.
- **Pozos de tirador y alambre apilados — regla encontrada**: reglamento del Pacífico 15.1.3: «solo un marcador de fortificación por hex; la primera fortificación prevalece» (ej.: si un evento pone pozos en un hex con alambre, no se colocan). El motor ya la cumple (`putFort` y las acciones de Atrincherarse/Pozos ocultos); añadida comprobación dirigida `FORT-15.1.3` en `oracle38`. Lo que sigue sin fuente es **cuál es la primera** en el escenario E (10 hexes con ambos en el módulo; en la 2.1 el orden de pila es siempre pozos debajo/alambre encima, en la 1.7.3 era arbitrario 4/6): skip dentro del oráculo.
- **Marcadores de regla especial** (la ficha del módulo indica qué escenarios los usan): *Night Marker* en I → aplicada `ssr.nightBP` (reglas de noche 18.1–18.6 del reglamento); *Dusk Marker* en L → aplicado `ssr.dusk` (obstáculo = casilla del marcador de Tiempo, mismo texto del Playbook de Europa); comprobado en `oracle38` (`SSR-NOCHE`, `SSR-DUSK`, mutación detectada). **Sin regla en ningún archivo**: *Heavy Winds* en D (efecto) y los 5 *Spotting Round – Pre Registered* de I (bando aliado según la 1.7.3; texto de la SSR): quedan como skip.
- **Ficha de escenario deducible de los .vsav 2.x** (nuevo en `oracle38`): casilla del marcador de Tiempo y de Muerte Súbita (12/12 coinciden con el motor), objetivos abiertos fijos (12/12) y fichas «Random Objective». **Fallo real corregido**: en A, D, E, F, H, I y J el módulo 2.x pone un objetivo secreto aleatorio para cada jugador (y uno abierto aleatorio en D, F, J) y el motor tenía `null`; ahora `A:'rand', L:'rand'` (+ `open:['rand']`). Mutación detectada. K: 5 «Random Objective» a la izquierda y ninguno a la derecha, sin interpretación posible: skip.
- Marcador VP y «Calender Year»: están en la misma casilla en los 12 escenarios (sin dato). Siguen sin fuente: VP inicial, bordes, despliegue y postura (`prov:true`).
- **Senderos**: los `terrainMaps` de los tableros A–L (2.1) solo traen tipo de hex (sin aristas ni carreteras); ninguna otra fuente en el proyecto. Detección por imagen (nº38) fiable solo en A, B, C, F, J: no cableada. Skip dentro del oráculo.
- **Generador aleatorio del Pacífico**: el mod TTS «complete by Q» enlaza un PDF «Pacific Random Scenario Generator» en steamusercontent (ugc/2467481203470622798, no descargado: necesita autorización) y la 2.x trae `CCP-RSG` (hoja p. 23 ya leída). El motor Pacífico solo tiene el RSG de Europa.
