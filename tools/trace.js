const C=require('./harness.js');const id=+process.argv[2]||2;const g=new C.Game(id,733,{});let d=g.step(),n=0;let lastT=-1;
const atk=g.P.A.posture==='attack'?'A':'L';
while(d&&n<6000){if(g.time!==lastT&&g.started){lastT=g.time;const us=g.onMap(atk);const obj=[1,2,3,4,5].filter(k=>g.objCtl[k]!==atk).map(k=>g.B.objHex[k]);
  const dist=us.map(u=>Math.min(...obj.map(h=>C.hexDist(u.hex,h)))).sort((a,b)=>a-b);
  console.log('T',g.time,'turn',g.turnNo,'units',us.length,'broken',us.filter(u=>u.broken).length,'dists',dist.join(','),'vp',g.vp(),'hand',g.P[atk].hand.map(c=>C.DATA.cards[c].ord[0]).join(''));}
 const a=C.AI.decide(g,d);if(d.kind==='main'&&d.side===atk){const k=a==='pass'?'pass':a==='end'?'end':C.DATA.cards[a.slice(2)].ord;process.stdout.write(k+' ');}
 d=g.step(a);n++;}
console.log('\n',g.over.reason);
