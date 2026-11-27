const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true});
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(600);
await p.evaluate(()=>{SET.tut=true;SET.speed=80;newGame({scen:1,mode:'ai',human:['L'],askInit:'smart',speed:80,level:'easy',seed:5});});
await p.evaluate(async()=>{for(let i=0;i<3000;i++){await new Promise(r=>setTimeout(r,4));const d=UI.dec;if(d&&isHuman(d.side)&&!UI.busy&&d.kind==='main'&&UI.g.time>=1)break;if(d&&isHuman(d.side)&&!UI.busy)answer(AI.decide(UI.g,d));}document.querySelector('#cover').style.display='none';fitMap();render();});
await p.waitForTimeout(500);await p.screenshot({path:'/tmp/land1.png'});
await p.evaluate(()=>{document.querySelector('#game').classList.remove('dopen');});await p.waitForTimeout(400);await p.screenshot({path:'/tmp/land2.png'});
// doble toque en un hexágono con unidades
const r=await p.evaluate(async()=>{const ok=h=>{const [x,y]=hexScreen(h);const yy=UI.py+y*UI.zoom;return yy>70&&yy<270;};const h=ALLHEX.find(h=>ok(h)&&UI.g.at(h).length>1)||ALLHEX.find(h=>ok(h)&&UI.g.at(h).length);document.querySelector('#hexinfo').style.display='none';
 const [x,y]=hexScreen(h);const box=document.querySelector('#mapbox').getBoundingClientRect();const cx=box.left+UI.px+x*UI.zoom,cy=box.top+UI.py+y*UI.zoom;return {h,cx,cy,n:UI.g.at(h).length};});
console.log(JSON.stringify(r),errs,await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.id+'.'+e.className+' top='+document.querySelector('#top').getBoundingClientRect().height},[r.cx,r.cy]));
await p.mouse.click(r.cx,r.cy);await p.waitForTimeout(80);await p.mouse.click(r.cx,r.cy);await p.waitForTimeout(400);
console.log('hexinfo visible:',await p.evaluate(()=>getComputedStyle(document.querySelector('#hexinfo')).display),(await p.evaluate(()=>document.querySelector('#hexinfo').innerText)).slice(0,120).replace(/\n/g,' | '));
await p.screenshot({path:'/tmp/land3.png'});await b.close();})();
