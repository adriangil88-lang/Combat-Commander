const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(500);
await p.evaluate(()=>{localStorage.clear();newGame({scen:2,mode:'ai',human:['L'],askInit:true,speed:0,seed:77});});
await p.waitForTimeout(600);await p.screenshot({path:'shots/m_deploy.png'});
// play until mid game
for(let i=0;i<400;i++){const st=await p.evaluate(()=>{if(!UI.dec)return 'end';if(isHuman(UI.dec.side)&&!UI.busy){if(UI.g.turnNo>=6&&UI.dec.kind==='main')return 'stop';answer(AI.decide(UI.g,UI.dec));return 'h';}return 'w';});if(st!=='h'&&st!=='w')break;await p.waitForTimeout(st==='w'?5:1);}
await p.evaluate(()=>{const r=document.querySelector('#mapbox').getBoundingClientRect();zoomAt(r.width*0.2,r.height*0.5,2.6);});
await p.waitForTimeout(300);await p.screenshot({path:'shots/m_mid.png'});
await p.setViewportSize({width:1400,height:900});await p.waitForTimeout(300);await p.evaluate(()=>{fitMap();const r=document.querySelector('#mapbox').getBoundingClientRect();zoomAt(r.width*0.25,r.height*0.5,1.8);});await p.waitForTimeout(300);
await p.screenshot({path:'shots/d_mid.png'});
console.log(errs.join('\n'));await b.close();})();
