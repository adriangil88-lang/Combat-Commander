// worker de entrenamiento: recibe {W,id,seed} -> {id,score,win}
const C=require('./harness.js');
process.on('message',m=>{
  C.AIW=m.W;let sc=0,win=0,ok=true;
  try{const g=new C.Game(m.scen,m.seed,{});let d=g.step(),n=0;while(d&&n<6000){d=g.step(C.AI.decide(g,d));n++;}
   const atk=g.P.A.posture==='attack'?'A':g.P.L.posture==='attack'?'L':null;
   const w=g.over?g.over.winner:'none';const vp=g.vp();const marg=atk==='A'?vp:-vp;
   if(atk){win=w===atk?1:0;sc=win+0.3*Math.max(-1,Math.min(1,marg/40));}
  }catch(e){ok=false;}
  process.send({id:m.id,score:sc,win,ok});
});
