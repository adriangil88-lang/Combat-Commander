const H=require('./harness.js');
function auto(rnd){const g=H.rsgGen(rnd);let r=g.next(),n=0;while(!r.done){const q=r.value;const o=q.opts;const pick=o[Math.floor(rnd()*o.length)];r=g.next(pick.v);n++;}return r.value;}
let fails=0;const N=+process.argv[2]||40;let seed=1;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};
for(let i=0;i<N;i++){try{const d=auto(rnd);const sc=H.rsgBuild(d);
 const g=new H.Game('RSG',i+1,{rsg:d});let dec=g.step(),k=0;
 while(dec&&k<6000){dec=g.step(H.AI.decide(g,dec));k++;}
 if(i<1)console.log(d.log.join('\n'));console.log(i,k,g.over&&g.over.winner,sc.posture.A+'/'+sc.posture.L);
}catch(e){fails++;console.log('FALLO',i,e.stack.split('\n').slice(0,3).join(' | '));}}
console.log('fails',fails);
