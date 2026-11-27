const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(600);
await p.evaluate(()=>{SET.speed=80;newGame({scen:1,mode:'ai',human:['L'],askInit:'smart',speed:80,level:'easy',seed:5});});
const ok=await p.evaluate(async()=>{for(let i=0;i<6000;i++){await new Promise(r=>setTimeout(r,4));const d=UI.dec;if(!d)return false;
 if(isHuman(d.side)&&!UI.busy){if(d.kind==='main'&&UI.trail&&Object.keys(UI.trail.paths).length>=2&&UI.g.time>1){return true;}answer(AI.decide(UI.g,d));}}return false;});
console.log('capturado',ok);await p.evaluate(()=>{document.querySelector('#cover').style.display='none';fitMap();render();return 1;});await p.waitForTimeout(500);await p.screenshot({path:'/tmp/trail.png'});await b.close();})();
