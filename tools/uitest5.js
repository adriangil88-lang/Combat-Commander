// Prueba del visor de PDF (servir la carpeta del repo en :8765)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/CombatCommanderEuropa.html');await p.waitForTimeout(1200);
await p.evaluate(()=>openDocs('reglamento',1,'ambush'));await p.waitForTimeout(5000);
const r1=await p.evaluate(()=>({cnt:document.querySelector('.pv-cnt').textContent,pg:+document.querySelector('.pv-pg').value,hl:document.querySelectorAll('.pv-hl div').length}));
await p.check('.pv-all input');await p.fill('.pv-q','fuego');await p.waitForTimeout(4000);
const r2=await p.evaluate(()=>({cnt:document.querySelector('.pv-cnt').textContent,doc:document.querySelector('.pv-sel').value,pg:+document.querySelector('.pv-pg').value,first:document.querySelector('.pv-hit.on')?.textContent.slice(0,40)}));
console.log(JSON.stringify(r1),JSON.stringify(r2),errs);
const ok=r1.hl>0&&r1.pg>1&&r2.doc&&r2.pg>1&&!errs.length;console.log(ok?'OK':'FALLO');await b.close();process.exit(ok?0:1)})();
