const C=require('./harness.js');let tot=0;
for(const id of [2,3,4,6,12,102]){const g=new C.Game(id,77,{});let d=g.step(),n=0;while(d&&n<5000){d=g.step(C.AI.decide(g,d));n++;}
 const k=g.log.filter(x=>x.t.includes('apilamiento')).length;tot+=k;console.log(id,'overstack elims',k,g.over&&g.over.reason);}
