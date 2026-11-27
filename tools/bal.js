const C=require('./harness.js');const ids=(process.argv[2]||'2,4,9,12,3,10,102').split(',').map(Number);const K=+process.argv[3]||3;const res={};
for(const id of ids)for(let k=0;k<K;k++){const g=new C.Game(id,700+k*31+id,{});let d=g.step(),n=0;while(d&&n<6000){d=g.step(C.AI.decide(g,d));n++;}
 const w=g.over?g.over.winner:'none';const atk=g.P.A.posture==='attack'?'A':g.P.L.posture==='attack'?'L':'-';res[id]=res[id]||{atkWins:0,n:0};res[id].n++;if(w===atk)res[id].atkWins++;}
console.log(JSON.stringify(res));
