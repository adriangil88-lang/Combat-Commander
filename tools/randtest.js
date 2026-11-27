const C=require('./harness.js');
const scens=C.SCEN.map(s=>s.id);let fails=0;
const N=+process.argv[2]||2; const useAI=process.argv[3]==='ai';
for(const id of scens)for(let k=0;k<N;k++){const g=new C.Game(id,1000+k*7+id,{askInit:true});let d;let n=0;let rnd=C.Math.random;
 try{d=g.step();while(d&&n<20000){let a;
   if(useAI&&C.AI){a=C.AI.decide(g,d);}
   else{const ops=d.opts.filter(o=>!o.disabled);
   if(d.multi){const m=d.multi;const k2=Math.min(m.max,Math.max(m.min,Math.floor(Math.random()*(m.max+1))));a=ops.slice().sort(()=>Math.random()-.5).slice(0,k2).map(o=>o.v);}
   else{let pick=ops[Math.floor(Math.random()*ops.length)];if(d.kind==='main'&&Math.random()<0.8){const o2=ops.filter(o=>o.v.startsWith('o:'));if(o2.length)pick=o2[Math.floor(Math.random()*o2.length)];}
    a=pick.v;}}
   d=g.step(a);n++;}
  console.log(id,k,'steps',n,'turns',g.turnNo,'time',g.time,g.over?g.over.reason:'NO END');
 }catch(e){fails++;console.log('ERR',id,k,'step',n,e.stack.split('\n').slice(0,4).join(' | '));console.log(g.log.slice(-5).map(x=>x.t).join(' / '));}}
console.log('fails',fails);
