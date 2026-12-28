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
