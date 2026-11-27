const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,200));});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(600);
await p.evaluate(()=>{SET.speed=0;SET.auto=true;newGame({scen:1,mode:'ai',human:['A'],askInit:'smart',speed:0,level:'easy',seed:5});});
await p.waitForTimeout(800);
// llega a una decisión main humana
const info=await p.evaluate(async()=>{for(let i=0;i<3000&&!(UI.dec&&UI.dec.kind==='main'&&isHuman(UI.dec.side)&&!UI.busy);i++){await new Promise(r=>setTimeout(r,5));if(UI.dec&&isHuman(UI.dec.side)&&!UI.busy&&UI.dec.kind!=='main')answer(AI.decide(UI.g,UI.dec));}
 const o=UI.dec.opts.find(x=>x.card&&!x.disabled);faqOpen(UI.dec,o?o.v:undefined);await new Promise(r=>setTimeout(r,600));
 return {kind:UI.dec.kind,faq:document.querySelector('.faqbox')?document.querySelector('.faqbox').innerText.slice(0,400):null};});
console.log(JSON.stringify(info));
await p.screenshot({path:'/tmp/faq.png'});
// confirmación
const c=await p.evaluate(async()=>{document.querySelector('#cover').style.display='none';SET.confirm=true;const d=UI.dec;const o=d.opts.find(x=>x.card&&!x.disabled);answer(o.v);
 const shown=document.querySelector('#cover').style.display==='flex'&&/Confirmar acción/.test(document.querySelector('#cover').innerText);const n0=UI.g.answers.length;
 const btn=[...document.querySelectorAll('#cover button')].find(b=>b.textContent==='Cancelar');btn.click();const n1=UI.g.answers.length;
 answer(o.v);[...document.querySelectorAll('#cover button')].find(b=>b.textContent==='Confirmar').click();await new Promise(r=>setTimeout(r,100));
 return {shown,cancelOk:n0===n1,afterConfirm:UI.g.answers.length>n1};});
console.log(JSON.stringify(c));
// buscador del reglamento
const q=await p.evaluate(async()=>{SET.confirm=false;UI.tab='rules';renderPane();await new Promise(r=>setTimeout(r,500));const i=document.querySelector('#pane input');i.value='ambush';i.oninput();await new Promise(r=>setTimeout(r,500));return document.querySelector('#pane').innerText.slice(0,300);});
console.log(q);
console.log('errores:',errs.slice(0,5));await b.close();})();
