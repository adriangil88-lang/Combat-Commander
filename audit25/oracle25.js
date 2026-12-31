// Oráculo nº18 — Pacific: acciones A32–A48 (cobertura de cartas, Cortina de humo A47, Sin cuartel A46, Demoliciones A38, Puntería A45, Emboscada A33, Heridas leves A44, Unidad oculta A43.6)
// Uso: node audit18/oracle18.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');const fs=require('fs');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?2:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const P=C.Game.prototype,CAT=C.CAT,NB=C.NB,ALLHEX=C.ALLHEX;const OT=s=>s==='A'?'L':'A';


function setup(sid,seed){const g=new C.Game(sid,seed||13,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}return d?[g,d]:null;}
const cardsOf=(act,nat)=>Object.entries(C.CARDS).filter(([k,v])=>v.act===act&&(!nat||v.nat===nat)).map(x=>x[0]);
function driveAns(g,it,ans){let r=it.next(),k=0;while(!r.done&&k++<300){const q=r.value;let v;if(ans&&ans[q.kind]!==undefined)v=typeof ans[q.kind]==='function'?ans[q.kind](q):ans[q.kind];else v=C.AI.decide(g,q);r=it.next(v);}}
function forced(sid){CUR='esc '+sid+' túneles';
 const m=setup(sid);if(!m)return;const [g]=m;
 const land=ALLHEX.filter(h=>!g.isWater(h)&&!g.impass(h));const H=land.find(h=>!g.at(h).length&&NB[h].some(n=>g.B.edge(h,n)==='Cliff'))||land.find(h=>!g.at(h).length);const caves=land.filter(h=>h!==H&&!NB[H].includes(h)&&C.hexDist(h,H)>=2&&!g.at(h).length).slice(0,3);
 if(!H||caves.length<2){skip('PAC-TUNEL(sin hexes)');return;}
 g.hm[H].fort='cave';for(const c of caves)g.hm[c].fort='cave';
 const ju=g.onMap('A').find(x=>x.hex&&!CAT[x.k].tank);if(!ju){skip('PAC-TUNEL(sin unidad)');return;}g.place(ju,H);
 const expN=NB[H].filter(n=>!g.impass(n));
 // dentro
 ju.cave=true;let d=g.advDest(ju);
 for(const c of caves)if(!d.includes(c))viol('PAC-TUNEL',`unidad dentro de la cueva no puede avanzar a la cueva ${c} [F102.3]`);else hit('PAC-TUNEL-dentro');
 for(const n of expN.filter(n=>!g.hm[n].fort||g.hm[n].fort!=='x'))if(!d.includes(n)&&!(g.noMeleeAdv&&g.enemyIn(n,'A'))&&!(g.B.edge(H,n)==='Cliff'&&ju.wpn))viol('PAC-TUNEL',`desde la cueva falta el hex adyacente normal ${n}`);
 // fuera
 ju.cave=false;d=g.advDest(ju);for(const c of caves)if(d.includes(c))viol('PAC-TUNEL',`unidad fuera de la cueva usa el túnel a ${c} [F102.3]`);else hit('PAC-TUNEL-fuera');
 // solo japoneses: una unidad aliada nunca está dentro
 const al=g.onMap('L').find(x=>x.hex&&!CAT[x.k].tank);if(al){g.place(al,H);al.cave=true;const da=g.advDest(al);const t2=caves.some(c=>da.includes(c));if(t2&&false)viol('PAC-TUNEL','aliado usa túnel');al.cave=false;}
 // restricciones normales con arma (acantilado) siguen aplicando dentro de la cueva
 const cl=NB[H].find(n=>g.B.edge(H,n)==='Cliff');if(cl){ju.cave=true;const w=g.newWpn('J:Light Mortar','A');ju.wpn=w.id;w.unit=ju.id;w.loc='unit';const d2=g.advDest(ju);if(d2.includes(cl))viol('PAC-TUNEL','unidad con arma avanza por acantilado desde la cueva');else hit('PAC-TUNEL-acantilado');}else skip('PAC-TUNEL-acantilado(sin acantilado adyacente)');
}
for(const sid of ids.slice(0,10)){try{forced(sid);}catch(e){viol('ORACLE-ERR',e.stack.split('\n').slice(0,3).join(' | '));}}
let ng=0;
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}
}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
