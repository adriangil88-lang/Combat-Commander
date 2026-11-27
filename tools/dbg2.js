const C=require('./harness.js');C.AIEV={assault:1,mel:4};const cnt={};let ex=0;
for(let s=1;s<=6;s++){C.regRand({rseed:s});const g=new C.Game('R'+s,s*7+1,{});let d=g.step(),k=0;const at=g.sc.posture.A==='attack'?'A':'L';
 while(d&&k<9000){const a=C.AI.decide(g,d);if(d.kind==='main'&&d.side===at){const hasAdv=d.opts.some(o=>o.card&&!o.disabled&&C.CARDS[o.card].ord==='advance');const p=C.AI.assaultPlan(g,at);if(hasAdv&&p&&p.pw>0.45&&p.score>0.25){const pick=a==='pass'?'pass':a==='end'?'end':C.CARDS[a.slice(2)]?C.CARDS[a.slice(2)].ord:a;cnt[pick]=(cnt[pick]||0)+1;if(ex++<3)console.log(s,'plan',JSON.stringify(p),'picked',a,JSON.stringify(g.aiPlan));}}d=g.step(a);k++;}}
console.log(cnt);
