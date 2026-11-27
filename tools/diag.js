const C=require('./harness.js');if(process.env.AIEV)C.AIEV=JSON.parse(process.env.AIEV);
const rows=[];
for(let s=1;s<=24;s++){C.regRand({rseed:s});const g=new C.Game('R'+s,s*7+1,{});let d=g.step(),n=0;while(d&&n<9000){d=g.step(C.AI.decide(g,d));n++;}
 const at=g.sc.posture.A==='attack'?'A':g.sc.posture.L==='attack'?'L':'-';if(at==='-')continue;const df=at==='A'?'L':'A';
 const vp=g.vp(),mv=at==='A'?vp:-vp;
 const ctl=Object.values(g.objCtl).filter(x=>x===at).length,ctlD=Object.values(g.objCtl).filter(x=>x===df).length;
 rows.push([s,g.over&&g.over.reason.slice(0,40),'win',g.over&&g.over.winner===at?'ATK':'def','turn',g.time+'/'+g.sd,'vpA',mv,'cas a/d',g.P[at].cas.length+'/'+g.P[df].cas.length,'surr',g.P[at].surr+'/'+g.P[df].surr,'obj a/d',ctl+'/'+ctlD].join(' '));}
console.log(rows.join('\n'));
