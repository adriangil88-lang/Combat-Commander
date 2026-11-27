// Prueba de interfaz en Chromium sin cabeza. Uso: node tools/uitest.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,200));});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(800);
const r=await p.evaluate(async()=>{
 SET.speed=0;newGame({scen:1,mode:'ai',human:['A'],askInit:'smart',speed:0,level:'easy',seed:5});
 let single=0,n=0,human=0;
 for(let i=0;i<4000&&UI.dec;i++){
  await new Promise(r=>setTimeout(r,1));const d=UI.dec;if(!d)break;
  if(UI.busy)continue;
  if(!isHuman(d.side))continue;
  const o=d.opts.filter(x=>!x.disabled);if(!d.multi&&o.length===1)single++;human++;
  answer(AI.decide(UI.g,d));n++;if(n>400)break;}
 return {single,human,over:!!UI.g.over,answers:UI.g.answers.length};});
console.log(JSON.stringify(r),'errores:',errs.slice(0,5));await b.close();})();
