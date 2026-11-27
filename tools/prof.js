const C=require('./harness.js');const id=+process.argv[2]||1;
const g=new C.Game(id,123,{});let d=g.step();let n=0;const T={};const t0=Date.now();
while(d&&n<3000){const a=Date.now();const ans=C.AI.decide(g,d);T[d.kind]=(T[d.kind]||0)+(Date.now()-a);d=g.step(ans);n++;if(Date.now()-t0>60000)break;}
console.log('steps',n,'turn',g.turnNo,'time',g.time,g.over&&g.over.reason,'ms',Date.now()-t0);console.log(Object.entries(T).sort((a,b)=>b[1]-a[1]).slice(0,10));
