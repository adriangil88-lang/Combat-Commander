const C=require('./harness.js');const AI=C.AI;const N=+process.argv[2]||120;let seed=1000;
AI.setLevel('hard');
for(let i=0;i<N;i++){seed=(seed*7+13)%100000;C.regRand({rseed:seed});AI.abortLearn();AI.beginLearn('att');AI.beginLearn('def');
 const g=new C.Game('R'+seed,i*31+5,{});let d=g.step(),n=0;while(d&&n<9000){d=g.step(AI.decide(g,d));n++;}
 const pa=g.P.A.posture!=='defend',pl=g.P.L.posture!=='defend';
 if(!d&&g.over&&pa!==pl){const a=pa?'A':'L';const vp=g.vp(),marg=a==='A'?vp:-vp,w=g.over.winner,m=Math.max(-1,Math.min(1,marg/40));AI.endLearn('att',(w===a?1:0)+0.3*m);AI.endLearn('def',(w&&w!==a?1:0)-0.3*m);}
 AI.abortLearn();}
console.log(JSON.stringify(AI.learnInfo()));
const L=AI.learnDump();require('fs').writeFileSync('/tmp/claude-0/learned.json',JSON.stringify({att:L.att,def:L.def}));
