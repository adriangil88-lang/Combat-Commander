const {chromium}=require('playwright');
const V=[['HD720',1280,720],['Lap768',1366,768],['MBA',1440,900],['FHD',1920,1080],['QHD',2560,1440],['Narrow',1000,700],['Short',1280,560]];
(async()=>{const b=await chromium.launch();
for(const [n,w0,h0] of V)for(const land of [0]){const w=land?h0:w0,h=land?w0:h0;
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:false,hasTouch:false});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.addInitScript(()=>{try{localStorage.setItem('cce_set',JSON.stringify({tut:1}))}catch(e){}});
 await p.goto('file:///home/claude/cce/build/CombatCommanderEuropa.html');await p.waitForTimeout(300);
 const st=await p.evaluate(()=>({ov:document.documentElement.scrollWidth-innerWidth}));
 await p.evaluate(()=>{newGame({scen:SCEN[0].id,mode:'ai',human:['A'],askInit:'smart',speed:5,level:'mid',seed:5});});await p.waitForTimeout(500);
 // avanzar hasta mano
 await p.evaluate(async()=>{for(let i=0;i<400;i++){await new Promise(r=>setTimeout(r,5));const d=UI.dec;if(d&&isHuman(d.side)&&!UI.busy&&d.kind==='main')break;if(d&&isHuman(d.side)&&!UI.busy)answer(d.multi?[d.opts.find(o=>!o.disabled).v]:d.opts.find(o=>!o.disabled).v);}document.querySelector('#cover').style.display='none';});
 await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return cs.display==='none'?null:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]};
  const small=[...document.querySelectorAll('button,select,input,summary')].filter(e=>{const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return r.width>0&&cs.visibility!=='hidden'&&r.top<innerHeight&&(r.width<40||r.height<30)}).length;
  return {ov:document.documentElement.scrollWidth-innerWidth,sv:document.body.scrollWidth-innerWidth,map:q('#mapbox'),dec:q('#dec'),hand:q('#hand'),side:q('#side'),top:q('#top'),small,vh:innerHeight,doc:document.documentElement.scrollHeight};});
 const mapfrac=r.map?(r.map[2]*r.map[3]/(w*h)).toFixed(2):'-';
 console.log(`${n}${land?'L':'P'} ${w}x${h} startOv=${st.ov} ov=${r.ov} map=${JSON.stringify(r.map)} (${mapfrac}) hand=${JSON.stringify(r.hand)} dec=${JSON.stringify(r.dec)} docH=${r.doc} small=${r.small} err=${er.length}`);
 if(true)await p.screenshot({path:`/tmp/ui/pc_${n}${land?'L':'P'}.png`});
 await c.close();}
await b.close();})();
