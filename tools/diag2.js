const C=require('./harness.js');
for(const s of [9,11,2]){C.regRand({rseed:s});const g=new C.Game('R'+s,s*7+1,{});let d=g.step(),n=0;const at=g.sc.posture.A==='attack'?'A':'L';const cnt={};let lastT=-1;const prog=[];
 while(d&&n<9000){const a=C.AI.decide(g,d);if(d.kind==='main'&&d.side===at){const k=a==='pass'?'pass':a==='end'?'end':C.DATA.cards[a.slice(2)]?C.DATA.cards[a.slice(2)].ord:a;cnt[k]=(cnt[k]||0)+1;}
  if(g.turnNo!==lastT){lastT=g.turnNo;const us=g.onMap(at);const gl=[1,2,3,4,5].map(i=>g.B.objHex[i]).filter(Boolean);let sum=0;for(const u of us){let m=99;for(const h of gl)m=Math.min(m,C.hexDist(u.hex,h));sum+=m;}prog.push(us.length?(sum/us.length).toFixed(1):'-');}
  d=g.step(a);n++;}
 console.log(s,'atk',at,JSON.stringify(cnt),'avgdist per turn',prog.join(' '),'units',g.onMap(at).length+'/'+Object.values(g.units).filter(u=>u.side===at).length);}
