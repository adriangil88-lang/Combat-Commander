const C=require('./harness.js');let fails=0,res={},st={};
const seeds=(process.argv[2]||'1-24').split('-').map(Number);
for(let s=seeds[0];s<=seeds[1];s++){C.regRand({rseed:s});const id='R'+s;let g,d,n=0;
 try{g=new C.Game(id,s*7+1,{});d=g.step();while(d&&n<9000){d=g.step(C.AI.decide(g,d));n++;}
  const w=g.over?g.over.winner:'none';const sc=g.sc;const atk=sc.posture.A==='attack'?'A':sc.posture.L==='attack'?'L':'-';
  const k=atk==='-'?'recon':(w===atk?'atkWin':w==='none'?'none':'defWin');res[k]=(res[k]||0)+1;
  if(w==='none')console.log('NOEND',id,n);}
 catch(e){fails++;console.log('ERR',id,n,e.stack.split('\n').slice(0,3).join(' | '));}}
console.log(JSON.stringify(res),'fails',fails);
