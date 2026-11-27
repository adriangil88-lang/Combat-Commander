const C=require('./harness.js');let fails=0;const res={};
for(const s of C.SCEN)for(let k=0;k<3;k++){const g=new C.Game(s.id,500+k*13+s.id,{});let d,n=0;
 try{d=g.step();while(d&&n<6000){d=g.step(C.AI.decide(g,d));n++;}
  const w=g.over?g.over.winner:'none';res[s.id]=res[s.id]||{A:0,L:0,none:0};res[s.id][w]++;if(!g.over)console.log('NOEND',s.id,k,g.turnNo,g.time);}
 catch(e){fails++;console.log('ERR',s.id,k,n,e.stack.split('\n').slice(0,3).join(' | '));}}
console.log(JSON.stringify(res));console.log('fails',fails);
