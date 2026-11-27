const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const er=[];
for(const [name,w,h,emb] of [['p393',393,852,1],['p375s',375,667,0],['ipad',820,1180,0]]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true});const p=await ctx.newPage();p.on('pageerror',e=>er.push(name+':'+e.message));
await p.addInitScript(()=>{try{localStorage.setItem('cce_set',JSON.stringify({tut:1}))}catch(e){}});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(400);
await p.addStyleTag({content:'html{padding-top:59px;padding-bottom:34px}img{max-width:100%}'});
await p.evaluate(()=>{newGame({scen:SCEN[0].id,mode:'ai',human:['A'],askInit:'smart',speed:5,level:'mid',seed:5});});
await p.waitForTimeout(1500);await p.screenshot({path:`/tmp/ui/${name}_1.png`});
const info=await p.evaluate(()=>({gh:getComputedStyle(document.querySelector('#game')).height,sw:document.documentElement.scrollWidth,dec:UI.dec&&UI.dec.kind,top:document.querySelector('#top').getBoundingClientRect().height,hand:document.querySelector('#hand').getBoundingClientRect().height,map:document.querySelector('#mapbox').getBoundingClientRect().height}));console.log(name,JSON.stringify(info));
}
console.log(er);await b.close();})();
