const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:430,height:900}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{try{localStorage.setItem('cce_set',JSON.stringify({tut:1}))}catch(e){}});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');
await p.evaluate(()=>{newGame({scen:SCEN[0].id,mode:'ai',human:['A'],askInit:'never',speed:5,level:'mid',seed:123});});
let seen=0;for(let i=0;i<300;i++){await p.waitForTimeout(30);const r=await p.evaluate(()=>{const d=UI.dec;if(!d)return -1;if(!isHuman(d.side)||UI.busy)return 0;const o=d.opts.find(x=>!x.disabled);answer(d.multi?[o.v]:o.v);return 1;});
 if(i===250){const t=await p.evaluate(()=>{const T=rivalTurnTrail();return T?{turn:T.turn,side:T.side,ev:T.ev.length,paths:Object.keys(T.paths).length}:null;});console.log(JSON.stringify(t));
  await p.evaluate(()=>document.querySelector('#rivbtn').click());await p.waitForTimeout(100);console.log('cover',await p.evaluate(()=>document.querySelector('#cover').innerText.slice(0,200)));await p.screenshot({path:'/tmp/riv.png'});}}
console.log('errores',er);await b.close();})();
