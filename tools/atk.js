const C=require('./harness.js');
for(const id of (process.argv[2]||'4').split(',').map(Number)){const g=new C.Game(id,901,{});let d=g.step(),n=0;const cnt={A:{},L:{}};
while(d&&n<6000){const a=C.AI.decide(g,d);if(d.kind==='main'){const k=a==='pass'?'pass':a==='end'?'end':C.DATA.cards[a.slice(2)].ord;cnt[d.side][k]=(cnt[d.side][k]||0)+1;}d=g.step(a);n++;}
const L=g.log.map(x=>x.t);
console.log(id,g.over.reason,'turns',g.turnNo,'cas A',g.P.A.cas.length,'cas L',g.P.L.cas.length,'ctl',JSON.stringify(g.objCtl));
console.log(JSON.stringify(cnt));
console.log('opfire',L.filter(t=>t.includes('Fuego de oportunidad')).length,'moves',L.filter(t=>t.includes(' entra en ')).length);}
