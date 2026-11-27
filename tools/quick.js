const C=require('./harness.js');const ids=process.argv.slice(2).map(Number);let fails=0;
for(const id of ids)for(let k=0;k<3;k++){const g=new C.Game(id,700+k*13+id,{});let d,n=0;
 try{d=g.step();while(d&&n<6000){d=g.step(C.AI.decide(g,d));n++;}console.log(id,k,n,g.over&&g.over.winner,(g.over&&g.over.reason||'').slice(0,60));}
 catch(e){fails++;console.log('ERR',id,k,n,e.stack.split('\n').slice(0,3).join(' | '));}}
console.log('fails',fails);
