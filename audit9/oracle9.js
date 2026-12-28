// Oráculo independiente nº9 — Combat Commander: Europe. (1) Hex aleatorio y armas rotas (11.4: rangos Fix/Elim), (2) Tabla de apoyo
// (Infiltración E59, Refuerzos E68, Unidad oculta A35.4), (3) Fuego de asalto (A26). Uso: node audit9/oracle9.js <esc|all> <partidas> [semilla0]
const C=require('/home/claude/cce/tools/harness.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||3,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',').map(x=>/^\d+$/.test(x)?+x:x);
const CAT=C.CAT,NB=C.NB,OTHER={A:'L',L:'A'};const adj=(a,b)=>NB[a].includes(b);
const water=(g,h)=>!!C.TER[g.B.h[h].t].water&&!g.B.h[h].bridge;
function install(g){const st={w:null,sup:null,rh:null,rhw:null};
 g.audit=(t,d)=>{try{
  if(t==='rhexw'){st.rhw=d;st.rh=d.hex;}
  else if(t==='rhexend'&&st.rhw){const n=+d.hex.slice(1);
   for(const w of st.rhw.ws){const a=w.fix,b=w.elim;const inF=n>=a[0]&&n<=a[1],inE=n>=b[0]&&n<=b[1];const after=d.ws.find(x=>x.id===w.id);
    if(inF&&inE){skip('RHEX-WPN-rangos-solapados');continue;}
    if(inF){if(after.broken||after.loc!=='unit')viol('RHEX-WPN-FIX',`${w.k}: hex ${d.hex} (n°${n}) en rango de reparación ${a} y no se repara [11.4]`);else hit('RHEX-WPN-FIX-OK');}
    else if(inE&&g.sc.ssr.fixedGun&&g.sc.ssr.fixedGun.k===w.k){skip('RHEX-WPN-cañón-fijo(regla de escenario: no puede ser eliminado, queda reparado)');}
    else if(inE){if(after.loc==='unit')viol('RHEX-WPN-ELIM',`${w.k}: hex ${d.hex} (n°${n}) en rango de eliminación ${b} y no se elimina [11.4]`);else hit('RHEX-WPN-ELIM-OK');}
    else{if(!after.broken||after.loc!=='unit')viol('RHEX-WPN-NADA',`${w.k}: hex ${d.hex} (n°${n}) fuera de ${a}/${b} y cambia de estado [11.4]`);else hit('RHEX-WPN-NADA-OK');}}
   for(const w of d.ws){const pre=st.rhw.ws.find(x=>x.id===w.id);if(!pre&&w.broken&&0)viol('RHEX-WPN','arma no rota cambia');}
   st.rhw=null;}
  else if(t==='support'){st.sup=d;const tab=(C.SUPPORT[g.P[d.s].nat]||{})[d.roll]||[];const yr=g.sc.year%100;
   let exp=tab.filter(([k,y])=>{const [a,b]=y.split('-').map(Number);return yr>=a&&yr<=b;}).map(x=>x[0]);
   if(d.mode!=='reinforcements')exp=exp.filter(k=>!k.startsWith('Radio'));
   const got=new Set(d.opts);const dif=exp.filter(k=>!got.has(k));
   for(const k of d.opts)if(!exp.includes(k))viol('SUP-OPT',`${d.mode} nación ${g.P[d.s].nat} tirada ${d.roll} año ${g.sc.year}: opción ${k} no está en la tabla para ese año [E59/E68/A35.4]`);
   for(const k of dif){const base=k.split('+')[0];const cat=CAT[g.P[d.s].nat+':'+base];
    if(k.startsWith('Radio')&&(d.hasRadio||g.sc.ssr.nightBP))skip('SUP-radio-excluida(ya tiene Radio / noche)');
    else if(cat&&(cat.kind==='leader'||cat.kind==='hero'))skip('SUP-lider-ya-en-juego(unicidad del líder: regla no escrita en el texto)');
    else viol('SUP-OPT',`${d.mode}: falta la opción ${k} (tirada ${d.roll}, año ${g.sc.year}) [E59/E68/A35.4]`);}
   if(d.mode==='hidden'&&d.posture!=='defend'&&!g.sc.ssr.hmAny)viol('SUP-HID','Unidad oculta jugada por quien no es el Defensor [A35]');
   hit('SUP-'+d.mode);}
  else if(t==='supportdone'){const p=st.sup;st.sup=null;if(!p)return;
   if(!p.opts.includes(d.pick))viol('SUP-PICK',`se coloca ${d.pick} que no estaba entre las opciones ${p.opts}`);
   if(d.radio){if(p.mode!=='reinforcements')viol('SUP-RADIO',`${p.mode} entrega una Radio [E68]`);if(g.P[d.s].radio&&0)viol('SUP-RADIO','dos radios');hit('SUP-radio');return;}
   const u=g.units[d.uid],h=d.hex;if(water(g,h)||g.hm[h].blaze)viol('SUP-HEX',`${u.k} colocada en hex intransitable ${h} [E59/E68]`);
   if(p.mode==='reinforcements'){const ed=g.sc.edge&&g.sc.edge[d.s];if(ed){const ok=ed==='T'?+h.slice(1)===1:ed==='B'?+h.slice(1)===10:ed==='L'?h[0]==='A':h[0]==='O';if(!ok&&!g.sc.ssr.paraLand&&!g.pS)viol('SUP-EDGE',`refuerzo en ${h}, borde ${ed} [E68]`);else hit('SUP-EDGE-OK');}else skip('SUP-borde-sin-dato');}
   else if(p.mode==='infiltration'){if(!st.rh)skip('SUP-infil-sin-hex');else if(!(h===st.rh||adj(h,st.rh)))viol('SUP-HEX',`Infiltración: ${u.k} en ${h}, no en/adyacente a ${st.rh} [E59]`);else hit('SUP-INFIL-OK');}
   else if(p.mode==='hidden'){const others=g.at(h).filter(x=>x.id!==u.id);if(others.length)viol('SUP-HEX',`Unidad oculta en ${h} que contiene otras unidades [A35.4]`);if(g.hexCover(h)<1)viol('SUP-HEX',`Unidad oculta en ${h} con cobertura <1 [A35.4]`);else hit('SUP-HID-OK');}}
  else if(t==='af'){hit('ACT-af');const pcs=d.sel.map(p=>({u:g.units[p.u],w:p.w?g.wpns[p.w]:null,p}));
   for(const x of pcs){if(!d.ids.includes(x.u.id))viol('AF-ACT','Fuego de asalto con una pieza de una unidad no activada para Mover [A26]');
    const b=(x.w?CAT[x.w.k].box:CAT[x.u.k].box)||'';if(!b.includes('F'))viol('AF-FP','Fuego de asalto con una pieza sin PF recuadrado [A26]');
    if(x.u.broken||x.u.sup)viol('AF-EST','Fuego de asalto con unidad rota/suprimida [11,13]');
    if(x.w&&x.w.broken)viol('AF-EST','Fuego de asalto con arma rota [11.4]');}
   if(!pcs.length)viol('AF-NONE','Fuego de asalto sin piezas');if(!d.valid)skip('AF-grupo-invalido(carta gastada sin ataque: la selección no formó un Grupo de Fuego válido)');
   const en=g.at(d.T,OTHER[d.s]);if(!en.length)viol('AF-TGT',`Fuego de asalto contra ${d.T} sin unidades enemigas [A26]`);}
 }catch(e){viol('ORACLE-ERR',t+': '+e.stack.split('\n').slice(0,3).join(' | '));}};
 const orig=g.audit;g.audit=(t,d)=>{if(t==='rhex')st.rh=d.hex;orig(t,d);};}
// Test directo de Fuego de asalto (A26): la IA casi nunca lo juega; se comprueba cuándo se ofrece.
function afTest(sid,g){const card=Object.entries(C.CARDS).find(([i,c])=>c.act==='assault fire');if(!card)return;
 for(const side of ['A','L']){const us=g.onMap(side).filter(u=>!u.broken&&!u.sup);if(!us.length)continue;g.P[side].hand.push(card[0]);
  const ids=new Set(us.map(u=>u.id));const offered=g.moveActionOpts(side,{ids}).some(o=>o.v==='af');
  const ps=[];for(const u of us){if((CAT[u.k].box||'').includes('F'))ps.push({u:u.id});if(u.wpn&&((CAT[g.wpns[u.wpn].k].box||'').includes('F'))&&!g.wpns[u.wpn].broken)ps.push({u:u.id,w:u.wpn});}
  const exp=ps.some(p=>C.ALLHEX.some(h=>g.canHit(p,h)));hit('AFTEST');if(g.canHit&&exp!==offered)viol('AF-OPT',`esc ${sid}: Fuego de asalto ${offered?'ofrecido sin':'no ofrecido con'} pieza con PF recuadrado y enemigo en alcance/LDV [A26]`);
  g.P[side].hand.pop();}}
if(process.env.SHARD){const [k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
let ng=0,tms=0;
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*17+3,{});install(g);C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){if(n===400||n===1500)try{afTest(sid,g);}catch(e){viol('AFTEST-ERR',e.message);}d=g.step(C.AI.decide(g,d));n++;}
  if(!g.over)viol('END-NONE','la partida no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,2).join(' | '));}
 tms+=Date.now()-t0;if(Date.now()-t0>20000)viol('SLOW',CUR+' '+(Date.now()-t0)+'ms');}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
