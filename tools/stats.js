const C=require('./harness.js');
for(const id of (process.argv[2]||'5,7,8').split(',').map(Number)){const g=new C.Game(id,321,{});let d=g.step();let n=0;const cnt={A:{},L:{}};
while(d&&n<5000){const a=C.AI.decide(g,d);if(d.kind==='main'){const k=a==='pass'?'pass':a==='end'?'end':C.DATA.cards[a.slice(2)].ord;cnt[d.side][k]=(cnt[d.side][k]||0)+1;}d=g.step(a);n++;}
console.log(id,g.over&&g.over.reason,JSON.stringify(cnt));}
