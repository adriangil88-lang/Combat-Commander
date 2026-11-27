const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const er=[];
const [name,w,h]=[process.argv[2]||'p393',+process.argv[3]||393,+process.argv[4]||852];
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true,colorScheme:'dark'});const p=await ctx.newPage();p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{try{localStorage.setItem('cce_set',JSON.stringify({tut:1,auto:true}))}catch(e){}});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(400);
await p.addStyleTag({content:'html{padding-top:59px;padding-bottom:34px}img{max-width:100%}'});
await p.evaluate(()=>{newGame({scen:SCEN[0].id,mode:'ai',human:['A'],askInit:'smart',speed:5,level:'mid',seed:5});});
await p.waitForTimeout(800);
for(let i=0;i<30;i++){const k=await p.evaluate(()=>UI.dec&&UI.dec.kind);if(k==='main')break;if(k==='deploy'||k==='deployF'||k==='deployW'){await p.evaluate(()=>autoDeploy());}else{await p.evaluate(()=>{const b=document.querySelector('#dec .opts button:not(:disabled)');if(b)b.click();});}await p.waitForTimeout(700);}
await p.waitForTimeout(800);await p.screenshot({path:`/tmp/ui/${name}_main.png`});
console.log(await p.evaluate(()=>UI.dec&&UI.dec.kind));
await p.evaluate(()=>{const c=document.querySelector('#hand [data-c].pick,#hand .pick');if(c)c.click();});await p.waitForTimeout(500);
// avanzar hasta una lista de unidades
for(let i=0;i<4;i++){await p.evaluate(()=>{const c=document.querySelector('#hand [data-c].pick');if(c)c.click();});await p.waitForTimeout(500);}
await p.screenshot({path:`/tmp/ui/${name}_act.png`});console.log(await p.evaluate(()=>JSON.stringify({k:UI.dec.kind,z:UI.zoom,px:UI.px,py:UI.py,vs:UI.viewSet,box:document.querySelector('#mapbox').getBoundingClientRect().toJSON(),W:UI.W,H:UI.H,tr:getComputedStyle(document.querySelector('#board')).transform})));
console.log(er);await b.close();})();
