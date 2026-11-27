const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:800}});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();newGame({scen:2,mode:'ai',human:['L'],askInit:true,speed:0,seed:77});});await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{const s=document.querySelector('#ov');return [s.childElementCount,s.innerHTML.slice(0,300),s.getAttribute('width'),getComputedStyle(s).display, UI.dec.opts.length, JSON.stringify(UI.dec.opts[0])];}));
await b.close();})();
