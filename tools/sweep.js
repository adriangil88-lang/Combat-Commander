const C=require('./harness.js');const W0=JSON.parse(JSON.stringify(C.AI.W0));
if(process.env.AIEV)C.AIEV=JSON.parse(process.env.AIEV);const ov=JSON.parse(process.argv[3]||'{}');const LW=process.argv[4]?JSON.parse(require('fs').readFileSync(process.argv[4])):null;const seeds=process.argv[2].split('-').map(Number);
if(LW)C.AIW=LW;else if(Object.keys(ov).length)C.AIW={att:Object.assign({},W0.att,ov),def:W0.def};
let a=0,d=0,r=0,t=0,M=0;
for(let s=seeds[0];s<=seeds[1];s++){C.regRand({rseed:s});let g,x,n=0;try{g=new C.Game('R'+s,s*7+1,{});x=g.step();while(x&&n<9000){x=g.step(C.AI.decide(g,x));n++;}
 const w=g.over?g.over.winner:'none';const at=g.sc.posture.A==='attack'?'A':g.sc.posture.L==='attack'?'L':'-';if(at==='-')r++;else{if(w===at)a++;else d++;const vp=g.vp();M+=at==='A'?vp:-vp;}}catch(e){t++;}}
console.log(process.argv[3]||'base','atk',a,'def',d,'recon',r,'err',t,'avgMarg',(M/Math.max(1,a+d)).toFixed(1));
