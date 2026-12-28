// Oráculo independiente nº10 — Ordnance (O20.2.3, 11.5): Tirada de Puntería (producto de dados > alcance, modificada por Estorbo),
// PF del arma sin Mando, nunca en Grupo de Fuego ni en Fuego de Oportunidad.  Uso: node audit10/oracle10.js <esc|all> <partidas> [semilla0]
const C=require('/home/claude/cce/tools/harness.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||3,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',').map(x=>/^\d+$/.test(x)?+x:x);
const CAT=C.CAT,dist=C.hexDist;
function install(g){const st={pre:null};
 g.audit=(t,d)=>{try{
  if(t==='ordpre'){const u=g.units[d.piece.u];const w=d.piece.w?g.wpns[d.piece.w]:null;
   const hx=u.hex;const rng=dist(hx,d.T);if(rng!==d.rng)viol('ORD-RNG',`alcance ${d.rng} ≠ distancia ${rng} [O20.2.3]`);
   const l=g.los(hx,d.T);st.pre={lvA:g.B.lv(hx),lvT:g.B.lv(d.T),hind:l.ok?(l.hind||0):null,rng,ok:l.ok,spot:!d.lok||!l.ok};
   if(!w||!CAT[w.k].ord)viol('ORD-PIECE','Tirada de Puntería con una pieza que no es Ordnance [O20.2]');
   if(w&&(w.broken||u.broken||u.sup))viol('ORD-STATE','Ordnance disparada por arma/unidad rota o suprimida [11]');
   if(w&&CAT[w.k].minr&&rng<CAT[w.k].minr)viol('ORD-MINR',`${w.k} dispara a alcance ${rng} < mínimo ${CAT[w.k].minr}`);
   if(w&&rng>CAT[w.k].r)viol('ORD-MAXR',`${w.k} dispara a alcance ${rng} > ${CAT[w.k].r}`);}
  else if(t==='target'&&d.kind==='ord'){const p=st.pre;st.pre=null;st.keep=p;st.last=null;if(!p)return;hit('ORD-TGT');
   if(d.prod!==d.w*d.c)viol('ORD-PROD',`producto ${d.prod} ≠ ${d.w}×${d.c} [O20.2.3]`);
   if(p.ok&&d.hind!==p.hind)viol('ORD-HIND',`Estorbo usado ${d.hind} ≠ estorbo de la LDV ${p.hind} [O20.2.3]`);
   else if(!p.ok)skip('ORD-LDV-del-observador(regla de escenario: explorador/observador de mortero)');
   const exp=d.prod-(p.ok?p.hind:d.hind)>d.rng;if(exp!==d.hit)viol('ORD-HIT',`${d.prod} − estorbo ${p.ok?p.hind:d.hind} vs alcance ${d.rng}: esperado ${exp?'impacto':'fallo'}, motor ${d.hit?'impacto':'fallo'} [O20.2.3]`);
   st.last=st.keep;st.exp=exp;hit(exp?'ORD-IMPACTO':'ORD-FALLO');if(p.ok&&p.hind>0)hit('ORD-con-estorbo');
   if(d.prod===36&&!d.hit)viol('ORD-36','6∙6=36 debe impactar cualquier cosa [O20.2.3]');if(d.prod===1&&d.hit)viol('ORD-1','1∙1=1 falla siempre [O20.2.3]');}
  else if(t==='ordres'){if(st.exp===undefined)return;if(d.hit!==st.exp)viol('ORD-HIT',`resultado real del motor ${d.hit?'impacto':'fallo'} ≠ esperado ${st.exp?'impacto':'fallo'} (producto/estorbo/alcance) [O20.2.3]`);else hit('ORD-RES-OK');st.exp=undefined;}
  else if(t==='attack'){if(!d.ps.some(p=>p.w&&CAT[g.wpns[p.w].k].ord))return;hit('ORD-ATK');
   if(d.ps.length!==1)viol('ORD-GRP','Ordnance en un Grupo de Fuego [11.5, O20.3.1]');
   if(d.ctx&&d.ctx.op)viol('ORD-OP','Ordnance en Fuego de Oportunidad [11.5, A33]');
   const w=g.wpns[d.ps[0].w],c=CAT[w.k];const pr=st.last||null;
   const modsum=d.mods.reduce((a,b)=>a+b,0);
   if(!pr){skip('ORD-FP-sin-estado-previo');return;}
   let hh=0;if(pr.lvA>pr.lvT)hh=1;else if(pr.lvA<pr.lvT)hh=-1;
   if(d.ghh!==hh)viol('ORD-HH',`ventaja de altura ${d.ghh} ≠ ${hh} (nivel tirador ${pr.lvA}, objetivo ${pr.lvT}) [O20.3.1.2]`);else hit('ORD-HH-OK');if(hh)hit('ORD-HH-'+(hh>0?'alto':'bajo'));
   if(d.base!==c.fp+hh)viol('ORD-FP-BASE',`PF base ${d.base} ≠ PF arma ${c.fp} + altura ${hh}, sin Mando ni Estorbo [3.3.1.3, O20.2]`);else hit('ORD-FP-OK');
   if(g.sc.ssr.nightBP||d.night)skip('ORD-FP-noche');
   else if(d.fp!==d.base+modsum)viol('ORD-FP-MODS',`PF final ${d.fp} ≠ base ${d.base} + acciones ${modsum}`);
  }
}catch(e){viol('ORACLE-ERR',t+': '+e.stack.split('\n').slice(0,3).join(' | '));}};}
if(process.env.SHARD){const [k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
let ng=0,tms=0;
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*17+3,{});install(g);C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}
  if(!g.over)viol('END-NONE','la partida no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,2).join(' | '));}
 tms+=Date.now()-t0;if(Date.now()-t0>20000)viol('SLOW',CUR+' '+(Date.now()-t0)+'ms');}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
