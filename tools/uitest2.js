// Prueba de cámara guía y repetición del turno rival. Uso: node tools/uitest2.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,500)));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text().slice(0,200));});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(800);
const r=await p.evaluate(async()=>{
 SET.tut=true;SET.aicam='norm';newGame({scen:1,mode:'ai',human:['A'],askInit:'smart',speed:30,level:'mid',seed:5});enterGame&&0;
 let n=0,moved=0;const px0=UI.px,py0=UI.py,z0=UI.zoom;let cam=0;
 for(let i=0;i<3000&&UI.dec;i++){await new Promise(r=>setTimeout(r,8));const d=UI.dec;if(!d)break;if(UI.busy){if(UI.px!==px0||UI.zoom!==z0)cam=1;continue;}
  if(!isHuman(d.side))continue;answer(AI.decide(UI.g,d));n++;if(UI.rtPrev&&UI.rtPrev.a1>UI.rtPrev.a0&&n>40)break;}
 const T=rivalTurnTrail();const out={n,cam,hasT:!!T,a0:T&&T.a0,a1:T&&T.a1,answersBefore:UI.g.answers.length};
 if(T){const g=UI.g;replayTurn(T);out.rplOn=!!UI.replay;out.barOn=document.getElementById('rplbar').style.display;SET.aicam='half';
  const t0=Date.now();while(UI.replay&&Date.now()-t0<60000)await new Promise(r=>setTimeout(r,100));out.done=!UI.replay;out.sameG=UI.g===g;out.answersAfter=UI.g.answers.length;out.decBack=!!UI.dec;}
 return out;});
console.log(JSON.stringify(r),'errores:',errs.slice(0,5));await b.close();})();
