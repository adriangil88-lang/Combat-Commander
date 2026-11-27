const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const scens=(process.argv[2]||'1,2').split(',');
for(const sc of scens){
 const p=await b.newPage({viewport:{width:1300,height:850}});p.on('pageerror',e=>errs.push(sc+': '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push(sc+' console: '+m.text())});
 await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(500);
 await p.evaluate((sc)=>{localStorage.clear();newGame({scen:isNaN(+sc)?sc:+sc,mode:'ai',human:['A'],askInit:'smart',speed:0,seed:7});},sc);
 const t0=Date.now();
 while(Date.now()-t0<90000){const st=await p.evaluate(()=>{if(!UI.dec)return 'end';if(isHuman(UI.dec.side)&&!UI.busy){answer(AI.decide(UI.g,UI.dec));return 'h';}return 'w';});if(st==='end')break;await p.waitForTimeout(st==='w'?5:1);}
 const r=await p.evaluate(()=>({over:UI.g.over,turn:UI.g.turnNo,time:UI.g.time,n:UI.g.answers.length}));console.log(sc,JSON.stringify(r));
 await p.screenshot({path:`shots/play_${sc}.png`});
 // reload test (resume)
 await p.reload();await p.waitForTimeout(800);const hasCont=await p.evaluate(()=>!!loadSave());console.log('save present',hasCont);
 await p.close();}
console.log(errs.slice(0,20).join('\n'));await b.close();})();
