const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--disable-features=WebRtcHideLocalIpsWithMdns']});
const mk=async()=>{const c=await b.newContext({viewport:{width:430,height:900}});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');return p;};
const A=await mk(),B=await mk();
for(const p of [A,B]){await p.evaluate(()=>{try{localStorage.setItem('cce_set',JSON.stringify({tut:1}))}catch(e){}});}
await A.waitForSelector('#start');
const setNet=async p=>{await p.evaluate(()=>{UI.openSetup(1);[...document.querySelectorAll('.setup .seg button')].find(x=>/En red/.test(x.textContent)).click();});};
// choose scenario via first grid item
await setNet(A);
await A.evaluate(()=>[...document.querySelectorAll('button')].find(x=>/anfitri/.test(x.textContent)).click());
await A.waitForFunction(()=>document.querySelector('textarea[readonly]')&&document.querySelector('textarea[readonly]').value.length>50,null,{timeout:15000});
const offer=await A.evaluate(()=>document.querySelector('textarea[readonly]').value);
console.log('offer len',offer.length);
await setNet(B);
await B.evaluate(()=>[...document.querySelectorAll('button')].find(x=>/Unirme/.test(x.textContent)).click());
await B.fill('textarea',offer);
await B.evaluate(()=>[...document.querySelectorAll('button')].find(x=>/Generar respuesta/.test(x.textContent)).click());
await B.waitForFunction(()=>document.querySelector('textarea[readonly]')&&document.querySelector('textarea[readonly]').value.length>50,null,{timeout:15000});
const ans=await B.evaluate(()=>document.querySelector('textarea[readonly]').value);
await A.fill('textarea:not([readonly])',ans);
await A.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent==='Conectar').click());
await A.waitForFunction(()=>typeof UI!=='undefined'&&UI.g,null,{timeout:20000});await B.waitForFunction(()=>typeof UI!=='undefined'&&UI.g,null,{timeout:20000});
console.log('both started');
// play: whoever has a human decision answers first option, repeat
let n=0;for(let i=0;i<400;i++){let moved=false;for(const p of [A,B]){const r=await p.evaluate(()=>{const d=UI.dec;if(!d||!isHuman(d.side)||UI.busy&&false)return 0;const o=d.opts.find(x=>!x.disabled);if(!o)return 0;answer(d.multi?[o.v]:o.v);return 1;});if(r){moved=true;n++;}}
 await A.waitForTimeout(40);}
const sa=await A.evaluate(()=>UI.g.answers.length+':'+JSON.stringify(UI.g.answers).length);const sb=await B.evaluate(()=>UI.g.answers.length+':'+JSON.stringify(UI.g.answers).length);
const ha=await A.evaluate(()=>JSON.stringify(UI.g.answers).slice(0,0)+UI.g.answers.length), hb=await B.evaluate(()=>UI.g.answers.length);
console.log('moves',n,'A',sa,'B',sb);
const same=await Promise.all([A,B].map(p=>p.evaluate(()=>JSON.stringify(UI.g.answers))));console.log('identical logs',same[0]===same[1]);
await b.close();})();
