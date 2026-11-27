const C=require('./harness.js');C.AIEV={assault:1};const st={n:0,adj:0,plan:0};const pws=[];
for(let s=1;s<=6;s++){C.regRand({rseed:s});const g=new C.Game('R'+s,s*7+1,{});let d=g.step(),k=0;const at=g.sc.posture.A==='attack'?'A':'L';
 while(d&&k<9000){const a=C.AI.decide(g,d);if(d.kind==='main'&&d.side===at){st.n++;const adj=g.onMap(at).some(u=>g.advDest(u).some(n=>g.enemyIn(n,at)));if(adj)st.adj++;const p=C.AI.assaultPlan(g,at);if(p){st.plan++;pws.push([p.pw.toFixed(2),p.score.toFixed(2)].join('/'));}}d=g.step(a);k++;}}
console.log(st,pws.slice(0,40).join(' '));
