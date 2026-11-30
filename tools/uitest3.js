// Prueba del deshacer limitado. Uso: node tools/uitest3.js
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(800);
const r=await p.evaluate(async()=>{SET.tut=true;newGame({scen:1,mode:'ai',human:['A'],askInit:'smart',speed:0,level:'easy',seed:5});
 const out={ok:0,blocked:0,otherTurn:0,msgs:[]};let k=0;
 for(let i=0;i<4000&&UI.dec;i++){await new Promise(r=>setTimeout(r,1));const d=UI.dec;if(!d)break;if(UI.busy)continue;if(!isHuman(d.side))continue;
  answer(AI.decide(UI.g,d));k++;
  if(k%7===0){const n0=UI.g.answers.length,g0=UI.g;undo();const t=document.getElementById('toast').textContent;out.msgs.push(t.slice(0,60));if(UI.g!==g0&&UI.g.answers.length<n0)out.ok++;else if(/azar/.test(t))out.blocked++;else if(/turno actual/.test(t))out.otherTurn++;}
  if(k>140)break;}
 out.msgs=[...new Set(out.msgs)].slice(0,5);return out;});
console.log(JSON.stringify(r),'errores:',errs.slice(0,5));await b.close();})();
