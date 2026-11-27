const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,200));});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(600);
await p.evaluate(()=>{SET.speed=80;newGame({scen:1,mode:'ai',human:['L'],askInit:'smart',speed:80,level:'easy',seed:5});});
const r=await p.evaluate(async()=>{let paths=0,evs=0,seenTrail=0,anim=0;const oa=Element.prototype.animate;Element.prototype.animate=function(...a){anim++;return oa.apply(this,a);};
 for(let i=0;i<4000&&UI.dec;i++){await new Promise(r=>setTimeout(r,4));const d=UI.dec;if(!d)break;if(UI.trail){seenTrail=1;paths=Math.max(paths,Object.keys(UI.trail.paths).length);evs=Math.max(evs,UI.trail.ev.length);}
  if(isHuman(d.side)&&!UI.busy)answer(AI.decide(UI.g,d));if(UI.g.answers.length>700)break;}
 return {paths,evs,seenTrail,anim,svg:document.querySelector('#ov').innerHTML.includes('trlpath'),box:!!document.querySelector('.trlbox')};});
console.log(JSON.stringify(r),'errores:',errs.slice(0,4));
await p.screenshot({path:'/tmp/trail.png'});await b.close();})();
