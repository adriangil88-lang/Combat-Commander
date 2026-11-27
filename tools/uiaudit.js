const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:393,height:852},deviceScaleFactor:2,hasTouch:true,isMobile:true});const p=await ctx.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{try{localStorage.setItem('cce_set',JSON.stringify({tut:1}))}catch(e){}});
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(500);
const scan=async(name)=>{const r=await p.evaluate(()=>{const out={small:[],tiny:[],over:document.documentElement.scrollWidth>innerWidth+1,sw:document.documentElement.scrollWidth,lowc:0};
 const vis=e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&r.bottom>0&&r.top<innerHeight;};
 for(const e of document.querySelectorAll('button,select,input,textarea,summary,[onclick]')){if(!vis(e))continue;const r=e.getBoundingClientRect();if(r.width<44||r.height<44)out.small.push((e.id||e.className||e.tagName)+':'+(e.textContent||'').trim().slice(0,18)+' '+Math.round(r.width)+'x'+Math.round(r.height));}
 for(const e of document.querySelectorAll('body *')){if(!vis(e)||!e.childNodes.length)continue;const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!t)continue;const f=parseFloat(getComputedStyle(e).fontSize);if(f<11)out.tiny.push(e.tagName+'.'+e.className+' '+f+'px '+e.textContent.trim().slice(0,15));}
 return out;});
 console.log('==',name,'overflowX',r.over,r.sw,'| small targets',r.small.length,'| tiny text',r.tiny.length);console.log(' small:',[...new Set(r.small)].slice(0,14).join(' | '));console.log(' tiny:',[...new Set(r.tiny)].slice(0,8).join(' | '));};
await p.screenshot({path:'/tmp/ui/start.png'});await scan('inicio');
await p.evaluate(()=>{newGame({scen:SCEN[0].id,mode:'ai',human:['A'],askInit:'smart',speed:5,level:'mid',seed:5});});
await p.waitForTimeout(900);await p.screenshot({path:'/tmp/ui/game.png'});await scan('juego vertical');
for(const tab of ['info','log','rules','set']){await p.evaluate(t=>{UI.tab=t;renderPane&&renderPane();},tab).catch(()=>{});await p.waitForTimeout(200);await p.screenshot({path:'/tmp/ui/tab_'+tab+'.png'});await scan('pestaña '+tab);}
await p.evaluate(()=>document.querySelector('#toolfab').click());await p.waitForTimeout(200);await p.screenshot({path:'/tmp/ui/menu.png'});await scan('menú abierto');await p.evaluate(()=>document.querySelector('#toolfab').click());
const c2=await b.newContext({viewport:{width:852,height:393},deviceScaleFactor:2,hasTouch:true,isMobile:true});const q=await c2.newPage();q.on('pageerror',e=>er.push(e.message));await q.addInitScript(()=>{try{localStorage.setItem('cce_set',JSON.stringify({tut:1}))}catch(e){}});await q.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await q.evaluate(()=>{newGame({scen:SCEN[0].id,mode:'ai',human:['A'],askInit:'smart',speed:5,level:'mid',seed:5});});await q.waitForTimeout(900);await q.screenshot({path:'/tmp/ui/land.png'});await q.evaluate(()=>document.querySelector('#toolfab').click());await q.waitForTimeout(200);await q.screenshot({path:'/tmp/ui/landmenu.png'});await scan.call(null,'x').catch(()=>{});
console.log('errores',er);await b.close();})();
