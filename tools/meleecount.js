const C=require('./harness.js');if(process.env.AIEV)C.AIEV=JSON.parse(process.env.AIEV);let m=0,w=0,n=0;
for(let s=1;s<=10;s++){C.regRand({rseed:s});const g=new C.Game('R'+s,s*7+1,{});let d=g.step(),k=0;while(d&&k<9000){d=g.step(C.AI.decide(g,d));k++;}m+=g.log.filter(x=>x.t.includes('MELÉ')).length;w+=g.log.filter(x=>x.t.includes('muere en la melé')).length;}
console.log('melees',m,'deaths',w);
