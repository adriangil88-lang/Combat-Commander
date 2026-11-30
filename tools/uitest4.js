// Estrés de UI: varias partidas (página nueva cada una), cámara de la IA y repetición. Uso: node tools/uitest4.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let all=[];
for(const [i,scen] of [1,22,40,59,76,90].entries()){const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(-500)));
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(600);
const r=await p.evaluate(async([scen,seed])=>{SET.tut=true;SET.aicam=seed%2?'half':'norm';newGame({scen,mode:'ai',human:['A'],askInit:'smart',speed:20,level:'mid',seed});
 let n=0;for(let i=0;i<2500&&UI.dec;i++){await new Promise(r=>setTimeout(r,5));const d=UI.dec;if(!d)break;if(UI.busy)continue;if(!isHuman(d.side))continue;answer(AI.decide(UI.g,d));n++;if(n>60)break;}
 while(UI.busy)await new Promise(r=>setTimeout(r,20));
 const T=rivalTurnTrail();let rp=0;if(T&&T.a1>T.a0){replayTurn(T);const t0=Date.now();while(UI.replay&&Date.now()-t0<40000)await new Promise(r=>setTimeout(r,100));rp=1;}return {n,rp,over:!!UI.g.over};},[scen,i+11]);
 console.log(scen,JSON.stringify(r),errs.length);all.push(...errs);await p.close();}
console.log('errores:',all.slice(0,3));await b.close();})();
