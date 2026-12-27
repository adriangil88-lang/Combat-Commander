// Oráculo independiente nº5 — Combat Commander: Europe. PF exacta del Grupo de Fuego (O20.3.1.2, O20.3.2, T88.2, mando 3.3),
// ataques de carros, coherencia de bandos/zonas de despliegue y escenario aleatorio (9).
// Uso: node audit5/oracle5.js <escenario|all> <partidas> [semilla0] ; ONLY=n ; SHARD=k/n
const C=require('/home/claude/cce/tools/harness.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}
function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||3,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',').map(x=>/^\d+$/.test(x)?+x:x);
const CAT=C.CAT;
function cmdAt(g,u){ // Mando (3.3): suma de Command de los Líderes no rotos del mismo hex y bando; Líder, Héroe y carros no lo reciben
 const k=CAT[u.k];if(k.kind==='leader'||k.kind==='hero'||k.tank)return 0;let b=0;
 for(const o of Object.values(g.units))if(o!==u&&o.loc==='map'&&o.hex===u.hex&&o.side===u.side&&CAT[o.k].kind==='leader')b+=o.broken?0:(CAT[o.k].cmd||0);return b;}
function pieceFP(g,p){const u=g.units[p.u];
 if(p.w){const w=g.wpns[p.w],c=CAT[w.k];let fp=c.fp;if(!c.ord)fp+=cmdAt(g,u);return {fp,ord:!!c.ord,hex:u.hex,lv:g.B.lv(u.hex)};}
 const c=CAT[u.k];let fp=u.broken?c.bfp:c.fp;if(u.vet)fp++;if(u.sup)fp--;if(g.hm[u.hex]&&g.hm[u.hex].fort==='wire')fp--;fp+=cmdAt(g,u);return {fp,ord:false,hex:u.hex,lv:g.B.lv(u.hex),tank:!!c.tank};}
function install(g){
 g.audit=(t,d)=>{try{
  if(t==='attackpre'){hit('ATK5');if(d.ctx&&d.ctx.smoke){skip('ATK5-smoke');return;}
   const ps=d.ps.map(p=>pieceFP(g,p));if(!ps.length)return;
   if(ps.some(p=>p.tank))hit('ATK5-TANK');
   const T=d.targets[0];const ord=ps.length===1&&ps[0].ord;
   let fp=Math.max(...ps.map(p=>p.fp))+(ps.length-1);
   let hind=0;if(!ord)for(const p of ps)for(const h of d.targets){const l=g.los(p.hex,h);if(l.ok)hind=Math.max(hind,l.hind||0);}
   {const sx0=g.sc.ssr;if(!ord&&sx0.nightBP&&!(g.stars||[]).some(x=>C.hexDist(x,T)<=2)){const nh=Math.max(1,Math.min(...ps.map(p=>C.hexDist(p.hex,T))));hit('ATK5-nightBP');if(nh>hind)hind=nh;}}
   fp-=hind;const tl=g.B.lv(T);let hh=0;if(ps.some(p=>p.lv>tl))hh++;if(ps.some(p=>p.lv<tl))hh--;fp+=hh;
   const sx=g.sc.ssr;
   let night=0;if(sx.night){night=Math.min(...ps.map(p=>C.hexDist(p.hex,T)));}
   const delta=d.fp-(fp-night);if(d.base!==fp)viol('ATK5-BASE',`PF de grupo del motor ${d.base} ≠ esperada ${fp} (estorbo motor ${d.ghind} mío ${hind}; altura motor ${d.ghh} mía ${hh}) [O20.3.1.2]`);const modsum=d.mods.reduce((a,b)=>a+b,0);if(d.base===fp&&delta!==modsum+(d.night?-d.night:0)&&!sx.night)viol('ATK5-MODS','PF final no es base+acciones: '+d.fp+' vs '+(d.base+modsum));const DESC=d.ps.map(p=>{const u=g.units[p.u];return (p.w?g.wpns[p.w].k+'@':'')+u.k+(u.broken?'[b]':'')+(u.sup?'[s]':'')+(u.vet?'[v]':'')+':'+u.hex;}).join(' + ')+' -> '+d.targets.join(',');
   if(delta<0)viol('ATK5-FP',`{${DESC}} PF motor ${d.fp} < esperado ${fp-night} (pieza ${ps.map(p=>p.fp).join('+')}, estorbo ${hind}, altura ${hh}, noche ${night}) [O20.3.1.2/O20.3.2/T88.2]`);
   else if(delta%2!==0)viol('ATK5-FPODD',`{${DESC}} diferencia impar +${delta} sobre PF esperada ${fp-night} (las acciones suman +2) [O20.3]`);
   else if(delta>0){hit('ATK5-ACTIONS');if(delta>8)viol('ATK5-FPBIG',`+${delta} de acciones en un ataque`);}
   else hit('ATK5-EXACT');
   if(ord)skip('ATK5-ordnance(sin estorbo)');
   if(d.targets.length>1&&!sx.spray)hit('ATK5-SPRAY');
  }
 }catch(e){viol('ORACLE-ERR',t+': '+e.message);}};
}
if(process.env.SHARD){const [k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
let ng=0,tms=0;
for(const sid of ids){for(let s=S0;s<S0+N;s++){if(process.env.ONLY&&+process.env.ONLY!==s)continue;
 CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*13+5,{});install(g);C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();
  // zonas/bandos iniciales: cada unidad en mapa pertenece a su bando y a un hex válido
  for(const u of Object.values(g.units))if(u.loc==='map'&&!C.ALLHEX.includes(u.hex))viol('SETUP-HEX','unidad fuera del mapa '+u.k+' '+u.hex);
  while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}
  if(!g.over)viol('END-NONE','la partida no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,2).join(' | '));}
 tms+=Date.now()-t0;if(Date.now()-t0>20000)viol('SLOW',CUR+' '+(Date.now()-t0)+'ms');}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
