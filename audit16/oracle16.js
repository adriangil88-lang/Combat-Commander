// Oráculo nº16 — Pacific: Dispersar 1.9.2, marcadores de avistamiento 9/1.8.2, noche 18 (descarte, visibilidad, bengalas), Uso: node audit16/oracle16.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?2:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const P=C.Game.prototype,CAT=C.CAT,NB=C.NB,ALLHEX=C.ALLHEX,hexDist=C.hexDist;
const nMark=g=>{let n=(g.stars||[]).length;for(const h of ALLHEX)if(g.hm[h].smoke)n++;return n;};
// ---- Dispersar 1.9.2 ----
const oRoll=P.roll;
P.roll=function*(s,why,o){const g=this,n0=nMark(g),inT=g.inTrig;const r=yield* oRoll.call(this,s,why,o);
 try{if(r.tr==='d'&&!(o&&o.noTrig)&&!inT){const n1=nMark(g);
   if(n0>0&&n1!==n0-1)viol('PAC-DISPERSE',`¡Dispersar! con ${n0} marcadores de humo/bengala: quedan ${n1} [1.9.2: se retira exactamente uno]`);
   else if(n0===0&&n1!==0)viol('PAC-DISPERSE','aparecen marcadores');else hit('PAC-DISPERSE'+(n0?'':'-VACIO'));}
  else if(r.tr==='d'&&(o&&o.noTrig||inT)){hit('PAC-DISPERSE-NOTRIG');}
 }catch(e){viol('ORACLE-ERR','disperse '+e.message);}return r;};
// ---- Avistamiento: movimiento al concluir el disparador (1.8.2) ----
const oSight=P.sightOffer;
P.sightOffer=function*(s,h){const g=this;if(!g.pac){yield* oSight.call(this,s,h);return;}const s0=g.sights.slice();
 if(g.inTrig)viol('PAC-SIGHT-TIMING','el marcador se mueve dentro del disparador, no al concluir [1.8.2]');
 yield* oSight.call(this,s,h);
 try{if(!s0.length||g.impass(h)){if(g.sights.length!==s0.length||JSON.stringify(g.sights)!==JSON.stringify(s0))viol('PAC-SIGHT','cambio sin marcadores o hex impasable');skip('PAC-SIGHT(sin marcadores/hex impasable)');return;}
  const s1=g.sights;if(s1.length!==s0.length)viol('PAC-SIGHT',`número de marcadores ${s0.length}→${s1.length}`);
  const cnt0=s0.filter(x=>x===h).length,cnt1=s1.filter(x=>x===h).length;
  const others=s0.filter(x=>x!==h);
  if(others.length){if(cnt1!==cnt0+1)viol('PAC-SIGHT',`hex ${h}: marcadores ${cnt0}→${cnt1}; debe entrar uno distinto de los que ya están [1.8.2]`);else hit('PAC-SIGHT-MOVE'+(cnt0?'-OCUPADO':''));}
  else{if(JSON.stringify(s0)!==JSON.stringify(s1))viol('PAC-SIGHT','todos los marcadores ya están en el hex y cambian');else hit('PAC-SIGHT-SAMEHEX');}
 }catch(e){viol('ORACLE-ERR','sight '+e.message);}};
// ---- Noche: visibilidad 18.3 ----
let GC=0;const oGFP=P.groupFP;
P.groupFP=function(ps,targets,o){const g=this;if(process.env.NIGHT&&g.sc.ssr.nightBP&&(GC++%3)===0){const dd=(GC/3|0)%4;let h=targets[0];for(let i=0;i<dd;i++){const nb=NB[h].filter(x=>ALLHEX.includes(x)&&hexDist(x,targets[0])===i+1);if(nb.length)h=nb[0];}g.stars=[h];}const r=oGFP.call(this,ps,targets,o);
 try{if(g.sc.ssr.nightBP&&r&&r.sts){const T=targets[0];const lit=(g.stars||[]).some(x=>hexDist(x,T)<=2);
  let base=0;for(const t of r.sts)for(const h of targets){const l=g.los(t.hex,h);if(l.ok)base=Math.max(base,l.hind);}
  const dist=Math.max(1,Math.min(...r.sts.map(t=>hexDist(t.hex,T))));
  const want=lit?base:Math.max(base,dist);
  if(r.hind!==want)viol('PAC-NIGHT-HIND',`estorbo ${r.hind}, esperado ${want} (distancia ${dist}, base ${base}, bengala ${lit}) [18.3]`);else hit('PAC-NIGHT-HIND'+(lit?'-LIT':''));
 }}catch(e){viol('ORACLE-ERR','night '+e.message);}return r;};
// ---- Noche: límite de descarte y bengalas ----
function nightChecks(g){if(g.sc.ssr.nightBP){const d=g.sc.ssr.discard;if(!d||d.A!==2||d.L!==2)viol('PAC-NIGHT-DISC','límite de descarte distinto de 2 en noche [18.1]');else hit('PAC-NIGHT-DISC');}}
// ---- forzado: Dispersar con humo y bengalas ----
function drive(g,it){let r=it.next(),k=0;while(!r.done&&k++<80){const q=r.value;r=it.next(q.kind==='disperse'||q.kind==='sightSrc'?q.opts[0].v:C.AI.decide(g,q));}}
function forced(sid){CUR='esc '+sid+' forzado';
 for(const [nSmoke,nStar] of [[0,0],[1,0],[0,1],[2,2],[3,0],[0,2],[0,3]]){const g=new C.Game(sid,13,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}if(!d)return;
  const s=d.side;const free=ALLHEX.filter(h=>!g.impass(h)&&!g.hm[h].smoke);for(let i=0;i<nSmoke;i++)g.hm[free[i]].smoke=2+i;g.stars=[];for(let i=0;i<nStar;i++)g.stars.push(free[10+i]);
  const c=Object.entries(C.CARDS).find(([k,v])=>v.tr==='d');g.P[s].deck.push(c[0]);drive(g,g.roll(s,'prueba dispersar'));}
 // noche con bengala a 0,1,2,3 hexes del objetivo
 {const sc0=C.SCEN.find(x=>x.id===sid),old=sc0.ssr;sc0.ssr=Object.assign({},old||{},{nightBP:true});const g=new C.Game(sid,13,{});let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}sc0.ssr=old;if(d){const s=d.side,o=s==='A'?'L':'A';let k=0;for(const e of g.onMap(o)){for(const u of g.onMap(s)){if(k>=25)break;const nb=C.NB[e.hex].find(x=>C.ALLHEX.includes(x)&&!g.impass(x)&&!g.enemyIn(x,s));if(!nb)continue;g.place(u,nb);g.stars=[];const ps=g.pieces(u).filter(p=>g.canHit(p,e.hex));if(ps.length){g.groupFP(ps,[e.hex]);k++;}}}}}
 for(const dd of [0,1,2,3]){const sc0=C.SCEN.find(x=>x.id===sid),old=sc0.ssr;sc0.ssr=Object.assign({},old||{},{nightBP:true});const g=new C.Game(sid,13,{});let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}sc0.ssr=old;if(!d)return;
  const s=d.side,o=s==='A'?'L':'A';let done=0;
  for(const u of g.onMap(s)){for(const e of g.onMap(o)){const ps=g.pieces(u).filter(p=>g.canHit(p,e.hex));if(!ps.length)continue;
   let h=e.hex;for(let i=0;i<dd;i++){const nb=C.NB[h].filter(x=>C.ALLHEX.includes(x)&&C.hexDist(x,e.hex)===i+1);if(nb.length)h=nb[0];}
   g.stars=[h];g.groupFP(ps,[e.hex]);if(++done>=60)break;}if(done>=60)break;}}
 // Avistamiento: un disparador de francotirador revela un hex aleatorio
 const snip=Object.entries(C.CARDS).find(([k,v])=>v.tr==='s');
 for(const mode of ['libre','ocupado','unico','vacio','dosocupado']){const g=new C.Game(sid,13,{});let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}if(!d)return;const s=d.side;
  const rc=Object.entries(C.CARDS).find(([k,v])=>v.hex&&!g.impass(v.hex)&&k!==snip[0]);const X=rc[1].hex;const other=ALLHEX.filter(h=>!g.impass(h)&&h!==X);
  g.sights=mode==='libre'?[other[3],other[9]]:mode==='ocupado'?[X,other[9]]:mode==='unico'?[X]:mode==='dosocupado'?[X,X]:[];
  g.P[s].deck.push(rc[0]);g.P[s].deck.push(snip[0]);g.noInit=true;drive(g,g.roll(s,'prueba avistamiento'));}
}
if(process.env.NIGHT)for(const x of C.SCEN){x.ssr=Object.assign({},x.ssr||{},{nightBP:true});}
let ng=0;for(const sid of ids.slice(0,6)){try{forced(sid);}catch(e){viol('ORACLE-ERR','forzado '+e.stack.split('\n').slice(0,3).join(' | '));}}
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();nightChecks(g);while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}
 console.error(CUR,n);}}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
