const c=require('./harness.js');const ids=process.argv.slice(2).map(Number);
for(const id of ids){const cnt={};let errs=0,viol=0;
 for(let seed=1;seed<=3;seed++){const g=new c.Game(id,seed);let d=g.step(),n=0;
  try{while(d&&n<4000){d=g.step(c.AI.decide(g,d));n++;}}catch(e){errs++;console.log(id,seed,e.message.slice(0,100),(e.stack||'').split('\n')[1]);}
  for(const l of g.log){for(const k of ['infiltra','Marcador de avistamiento','se refuerza','Trampa','Daga','Moral de cerco','Discreción','Patriotismo','Inexperiencia','Cloaca','recibe refuerzos','se pierde','MELÉ','Entrada de cloaca']){if(l.t.includes(k))cnt[k]=(cnt[k]||0)+1;}}}
 console.log(id,JSON.stringify(cnt),'errs',errs);}
