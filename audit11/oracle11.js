// Oráculo independiente nº11 — Generador de escenarios aleatorios (EA1–EA15, RS.7, RS.11.1) y partida resultante.
// Uso: node audit11/oracle11.js <nº de escenarios> [semilla0]   (SHARD=k/n reparte)
const C=require('/home/claude/cce/tools/harness.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const N=+process.argv[2]||50,S0=+process.argv[3]||1;
// tablas independientes (Cuaderno EA2): naciones aliadas posibles por año y nación del Eje
const ALLY={G:{39:'F',40:'FB',41:'FSB',42:'SB',43:'FUSB',44:'FSUB',45:'FSUB'},I:{39:'FS',40:'FBS',41:'FBS',42:'BS',43:'BUS',44:'S'}};
const YEARS={G:[39,45],I:[39,44]};
const dist=C.hexDist;
function labelPV(l){const m=/—\s*(\d+)\s*PV/.exec(l);return m?+m[1]:null;}
function oneGen(seed,mode){
 const rnd=C.mulberry(seed),ar=C.mulberry(seed*7+1);const gen=C.rsgGen(rnd,{});let r=gen.next();const Q=[];
 let guard=0;while(!r.done){if(++guard>200){viol('GEN-LOOP','el generador no termina (más de 200 preguntas)');break;}const q=r.value;Q.push(q);const o=q.opts;
  let p;if(mode==='first')p=o[0];else if(mode==='last')p=o[o.length-1];else{p=o[Math.floor(ar()*o.length)];if(o.length>1&&p.v==='no'&&ar()<0.5)p=o[1+Math.floor(ar()*(o.length-1))];}
  q.pick=p.v;r=gen.next(p.v);}
 return {d:r.done?r.value:null,Q};}
function checkGen(d,Q){
 if(!(d.map>=1&&d.map<=12))viol('GEN-MAP','mapa '+d.map+' fuera de 1–12 [EA1]');else hit('GEN-MAP');
 if(!'TRBL'.includes(d.edgeA))viol('GEN-EDGE','borde '+d.edgeA);
 if(!ALLY[d.natA])viol('GEN-NAT','nación del Eje '+d.natA+' (solo Alemania o Italia) [EA2]');
 else{const[y0,y1]=YEARS[d.natA];if(d.year<y0||d.year>y1)viol('GEN-YEAR',`año 19${d.year} fuera de ${y0}–${y1} para ${d.natA} [EA2]`);
  else if(!(ALLY[d.natA][d.year]||'').includes(d.natL))viol('GEN-NAT',`aliado ${d.natL} no posible contra ${d.natA} en 19${d.year} [EA2]`);else hit('GEN-NAT');}
 for(const s of ['A','L'])if(!['E','L','G'].includes(d.q[s]))viol('GEN-Q',`calidad ${s}=${d.q[s]} [EA3]`);else hit('GEN-Q');
 const nat={A:d.natA,L:d.natL};
 // OB elegida: debe estar entre las opciones ofrecidas (año/calidad/nación) y su PV
 let m=0;const pvs={};
 for(const s of ['A','L']){const q=Q.find(x=>x.kind==='rsgOb'&&x.side===s);if(!q){viol('GEN-OB','sin pregunta de OB '+s);continue;}
  const op=q.opts.find(o=>o.v===q.pick);if(!op){viol('GEN-OB','OB elegida fuera de las ofrecidas');continue;}
  if(op.v!==d.ob[s].L+d.ob[s].i)viol('GEN-OB',`OB del descriptor ${d.ob[s].L}${d.ob[s].i} ≠ elegida ${op.v}`);
  const pv=labelPV(op.label);pvs[s]=pv;if(pv==null||pv<=0)viol('GEN-OB','OB sin PV: '+op.label);else hit('GEN-OB');
  for(const o of q.opts)if(o.v.length!==2||!'012'.includes(o.v[1]))viol('GEN-OB','opción de tamaño inválida '+o.v);}
 m=-pvs.A+pvs.L;const m0=m;
 // compras (RS.7): coste ≥1, sin duplicados, sin radio; no ofrecer una opción repetida
 let buyA=0,buyL=0;const seen={A:new Set(),L:new Set()};let side=null;
 for(const q of Q){if(q.kind==='rsgBuy'){const it=q.opts.find(o=>o.v===q.pick);if(q.msg.startsWith('RS.7')){
    if(q.pick==='no'){hit('GEN-BUY-FIN');continue;}if(!it){viol('GEN-BUY','compra fuera de opciones');continue;}
    if(it.v.startsWith('Radio:'))viol('GEN-BUY','RS.7 ofrece una Radio: '+it.v);
    if(seen[q.side].has(it.v))viol('GEN-BUY','compra repetida '+it.v);
    if(q.opts.some(o=>o.v!=='no'&&seen[q.side].has(o.v)))viol('GEN-BUY','se vuelve a ofrecer una unidad ya comprada ('+q.side+')');seen[q.side].add(it.v);
    const c=labelPV(it.label);if(!(c>=1))viol('GEN-BUY','coste inválido '+it.label);else{hit('GEN-BUY');if(q.side==='A')buyA+=c;else buyL+=c;}
   }else{ // RS.11.1 radio
    if(!it||!it.v.startsWith('Radio:'))viol('GEN-RADIO','RS.11.1 compra algo que no es una Radio: '+q.pick);else hit('GEN-RADIO');}}}
 // la compra debe tener al menos una unidad por bando que tire (cada sesión de compras empieza sin «Terminar»)
 for(const q of Q)if(q.kind==='rsgBuy'&&q.msg.startsWith('RS.7')&&q.opts.some(o=>o.v==='no')&&!/Ya compradas/.test(q.msg))viol('GEN-BUY','«Terminar» ofrecido antes de comprar la primera unidad [RS.7: una o más]');
 // bando que compra primero: el de ventaja
 const firstBuy=Q.find(q=>q.kind==='rsgBuy'&&q.msg.startsWith('RS.7'));
 if(m0===0&&firstBuy)viol('GEN-BUY','hay compras con PV iguales ('+m0+')');
 if(firstBuy&&m0!==0){const adv=m0>0?'A':'L';if(firstBuy.side!==adv)viol('GEN-BUY',`compra primero ${firstBuy.side} pero la ventaja es de ${adv} (PV ${m0})`);else hit('GEN-BUY-ORDEN');}
 m=m0+(-buyA)+buyL; // el Eje que compra resta de su ventaja; el aliado la suma
 const def=m>0?'A':m<0?'L':null;
 // fortificaciones (EA9): solo el defensor, no exceden el presupuesto, minas coherentes
 let budget=Math.abs(m),spent=0,mines=new Set();
 const FQ=Q.filter(q=>q.kind==='rsgFort');
 for(const q of FQ){if(q.side!==def)viol('GEN-FORT',`fortifica ${q.side} pero el defensor es ${def}`);
  const hdr=/hasta (\d+) PV/.exec(q.msg);if(hdr&&+hdr[1]!==budget-spent)viol('GEN-FORT',`presupuesto anunciado ${hdr[1]} ≠ restante ${budget-spent} [EA9]`);
  for(const o of q.opts){if(o.v==='no')continue;const c=labelPV(o.label);if(c>budget-spent)viol('GEN-FORT',`opción ${o.v} cuesta ${c} > restante ${budget-spent} [EA9]`);}
  if(q.pick!=='no'){const o=q.opts.find(x=>x.v===q.pick);const c=labelPV(o.label);spent+=c;hit('GEN-FORT');const mm=/minefield|minas|Bunker complex/.test(o.label)?(/PF (\d)/.exec(o.label)||/Hasty/.exec(o.label)&&[0,6]||/Prepared/.exec(o.label)&&[0,7]||/Extensive/.exec(o.label)&&[0,8]||[0,null])[1]:null;if(mm){if(mines.size&&!mines.has(+mm))viol('GEN-FORT','dos tipos de minas distintos [EA9]');mines.add(+mm);}}}
 if(!def&&FQ.length)viol('GEN-FORT','fortificaciones sin defensor (PV iguales)');
 if(def&&FQ.length===0&&budget>=1)skip('GEN-FORT-sin-pregunta(presupuesto≥1 pero no se ofreció: ver opciones mínimas 1 PV)');
 if(spent>budget)viol('GEN-FORT',`gastado ${spent} > presupuesto ${budget}`);
 // PV final y defensor
 let vp=m;vp+=def==='A'?-spent:spent;
 const ra=Q.find(q=>q.kind==='rsgBuy'&&q.msg.startsWith('RS.11'));
 if(ra){const c=labelPV(ra.opts.find(o=>o.v===ra.pick).label);const att=def==='A'?'L':'A';if(ra.side!==att)viol('GEN-RADIO',`radio la compra ${ra.side} pero el atacante es ${att} [RS.11.1]`);vp+=def==='A'?c:-c;}
 if(d.def!==def)viol('GEN-DEF',`defensor ${d.def} ≠ esperado ${def} (PV ${m}) [EA8]`);else hit('GEN-DEF');
 if(d.vp!==vp)viol('GEN-VP',`PV iniciales ${d.vp} ≠ recalculados ${vp} (OB ${m0}, compras A${buyA}/L${buyL}, forts ${spent}${ra?', radio':''}) [EA8]`);else hit('GEN-VP');
 if(def&&!ra)skip('GEN-RADIO-no-ofrecida(tirada sin radio disponible en el año: depende de la tabla)');
 if(!def)hit('GEN-RECON');
 for(const s of ['A','L'])if(new Set(d.leaders[s]).size!==d.leaders[s].length)viol('GEN-LEAD','líder repetido '+s);
 skip('GEN-TABLAS-EA(contenido de las tablas EA2/EA3/EA5/RS.7: sin texto fuente en el repo)');
}
function checkSc(d,sc){
 const att=d.def?(d.def==='A'?'L':'A'):null;const wide='TB'.includes(d.edgeA);
 const dep=wide?{att:2,def:8,rec:4}:{att:3,def:12,rec:6};
 for(const s of ['A','L']){const exp=d.def?(s===d.def?dep.def:dep.att):dep.rec;if(sc.deploy[s].depth!==exp)viol('SC-DEPTH',`profundidad ${s} ${sc.deploy[s].depth} ≠ ${exp} [EA10–EA12]`);else hit('SC-DEPTH');
  if(sc.orders[s]<1||sc.orders[s]>6)viol('SC-ORD',`órdenes ${s}=${sc.orders[s]}`);
  if(!(sc.surrender[s]>0))viol('SC-SUR','rendición '+s);}
 if(sc.sd!==sc.orders.A+sc.orders.L)viol('SC-SD','muerte súbita ≠ suma de órdenes');
 if(sc.vp!==d.vp)viol('SC-VP','vp del escenario '+sc.vp+' ≠ '+d.vp);
 if(d.def){if(sc.posture[d.def]!=='defend'||sc.posture[att]!=='attack')viol('SC-POST','posturas');if(sc.first!==att)viol('SC-FIRST','primer jugador '+sc.first+' ≠ atacante '+att);if(sc.deploy.first!==d.def)viol('SC-DEPFIRST','despliega primero '+sc.deploy.first+' ≠ defensor');else hit('SC-FIRST');}
 else{if(sc.posture.A!=='recon'||sc.posture.L!=='recon')viol('SC-POST','reconocimiento');}
 const ed={A:d.edgeA,L:{T:'B',B:'T',L:'R',R:'L'}[d.edgeA]};if(sc.edge.A!==ed.A||sc.edge.L!==ed.L)viol('SC-EDGE','bordes opuestos');
 // todas las piezas de la OB existen
 for(const s of ['A','L'])for(const [k,n,x] of sc.ob[s]){if(!(n>=1))viol('SC-OB','cantidad '+k+'='+n);if(/^(Capt|Cpt|Lt|Sgt|Cpl) /.test(k)){hit('SC-LEADER');continue;}{const kk=/^[GSUBFIP]:/.test(k)?k:sc.nat[s]+':'+k;if(!C.CAT[kk]&&!C.FORTES[k])viol('SC-OB','pieza desconocida '+kk+' en '+s);else hit('SC-OB');}}
 // defensor recibe las fortificaciones; el atacante ninguna
 const FK=['foxholes','trench','wire','bunker','mines'];if(att)for(const [k] of sc.ob[att])if(FK.includes(k))viol('SC-FORT','el atacante recibe fortificación '+k);
 if(!d.def)for(const s of ['A','L'])for(const [k] of sc.ob[s])if(FK.includes(k))viol('SC-FORT','fortificación sin defensor');
}
const t0=Date.now();let ng=0,played=0;let ids=[];for(let i=0;i<N;i++)ids.push(S0+i);
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sd of ids){for(const mode of ['rand','first','last']){CUR=`rsg seed ${sd} ${mode}`;
 try{const{d,Q}=oneGen(sd,mode);if(!d)continue;checkGen(d,Q);const sc=C.rsgBuild(d);checkSc(d,sc);ng++;
  if(mode==='rand'&&sd%4===0){C.AI.setLevel&&C.AI.setLevel('mid');const g=new C.Game(null,sd,{rsg:d});let x=g.step(),n=0;while(x&&n<12000){x=g.step(C.AI.decide(g,x));n++;}if(x)viol('PLAY','la partida del escenario aleatorio no termina');else hit('PLAY');played++;}
 }catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}}}
console.log(JSON.stringify({generated:ng,played,ms:Date.now()-t0,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
