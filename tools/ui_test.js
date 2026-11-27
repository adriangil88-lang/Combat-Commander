const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,name] of [[1400,900,'desk'],[390,844,'mob']]){
 const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(name+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(name+' console: '+m.text())});
 await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(800);
 await p.screenshot({path:`shots/${name}_start.png`});
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#start button')].find(x=>x.textContent.includes('Empezar'));b.click();});
 await p.waitForTimeout(800);
 // auto deploy
 for(let i=0;i<3;i++){const ok=await p.evaluate(()=>{const b=[...document.querySelectorAll('#dec button')].find(x=>x.textContent.includes('automático'));if(b){b.click();return true}return false;});await p.waitForTimeout(1500);}
 await p.waitForTimeout(3000);
 await p.screenshot({path:`shots/${name}_game.png`});
 const st=await p.evaluate(()=>({kind:UI.dec&&UI.dec.kind,side:UI.dec&&UI.dec.side,prompt:UI.dec&&UI.dec.prompt}));console.log(name,JSON.stringify(st));
}
console.log(errs.join('\n'));await b.close();})();
