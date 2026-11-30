# Combat Commander: Europe — versión digital

Juego digital de *Combat Commander: Europe* (GMT) en **un único archivo HTML** (`CombatCommanderEuropa.html`), pensado para móvil (iPhone 14 Pro). Modos: contra la IA, mano a mano, IA contra IA y red (WebRTC).

## Jugar
**Online:** https://adriangil88-lang.github.io/Combat-Commander/ (abre el juego directamente).

Sin conexión: al abrir la web (o instalarla como app) se descarga todo y aparece «✔ Instalación completa»; después funciona sin internet. También puedes descargar y abrir `CombatCommanderEuropa.html` en el navegador.

## Combat Commander: Pacific (beta)
`CombatCommanderPacifico.html` (menú en la portada). Motor derivado del de Europa: Japón vs Aliados, órdenes de Pacífico (Petición/Denegación de apoyo, Reconocer, Reanimar, Carga, Infiltrar), cuevas, colinas, noche, puntos de salida, eventos propios. Los escenarios son provisionales hasta disponer del Playbook. Guardados separados (`ccp_*`).

## Reconstruir
```
python3 tools/bundle.py     # genera build/CombatCommanderEuropa.html (copiar a la raíz)
python3 tools/mk_sw.py      # OBLIGATORIO tras cada build: regenera sw.js y offline-files.json (sube la versión de la caché)
node tools/ruletests.js     # 203 pruebas de reglas
node tools/quick.js 47 51   # partidas IA contra IA por escenario
node tools/uitest.js        # prueba de interfaz (Playwright)
node tools/nettest.js       # prueba de red determinista
```
Motor determinista (`src/game.js`, `src/flow.js`): las partidas guardadas son registros de respuestas.

## Estado de las reglas
Ver `docs/estado_reglas.md` (Normandía, Noche, Playa, Stalingrado y reglas propias de escenario). Pendiente: erizos (N7.5) (sin texto de la regla), valores reales del Bren Carrier.

## Aviso
Proyecto de aficionado sin ánimo de lucro. *Combat Commander* es © GMT Games; las imágenes proceden del módulo VASSAL y el texto del reglamento es de sus autores.
