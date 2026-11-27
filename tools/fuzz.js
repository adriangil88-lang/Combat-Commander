// Simulación IA vs IA por escenario con comprobación de invariantes de reglas.
// Uso: node aisim.js <idEscenario> <nPartidas> [nivel]
const C=require('./harness.js');
const sid0=process.argv[2],sid=/^\d+$/.test(sid0)?+sid0:sid0,N=+process.argv[3]||5,level='mid';
let RS=12345;const rnd=()=>{RS=(RS*1103515245+12345)&0x7fffffff;return RS/0x7fffffff;};
function rdec(g,d){const opts=d.opts.filter(x=>!x.disabled);if(!opts.length)return C.AI.decide(g,d);if(d.multi){const mx=Math.min(d.multi.max,opts.length),mn=d.multi.min;const k=mn+Math.floor(rnd()*(mx-mn+1));const a=opts.slice().sort(()=>rnd()-0.5).slice(0,k);return a.map(x=>x.v);}
 if(d.kind==='main'&&rnd()<0.15&&opts.some(o=>o.v==='pass'))return 'pass';return opts[Math.floor(rnd()*opts.length)].v;}
const out={scen:sid,games:[],viol:{},errs:[],kinds:{}};
function V(g,msg){const k=msg.split(':')[0];(out.viol[k]=out.viol[k]||{n:0,ex:null});out.viol[k].n++;if(!out.viol[k].ex)out.viol[k].ex=`seed ${g._seed} t${g.time} ${msg}`;}
function check(g,d){const fig=u=>g.fig(u);
 for(const u of Object.values(g.units)){
  if(u.loc==='map'){if(!u.hex||!C.ALLHEX.includes(u.hex)){V(g,'unidad-sin-hex: '+u.id);continue;}
   if(C.TER[g.B.h[u.hex].t].imp)V(g,'unidad-en-hex-impasable: '+u.id+' '+u.hex);
   if(g.hm[u.hex].blaze&&!(d&&d.kind==='flee'))V(g,'unidad-en-incendio: '+u.id+' '+u.hex);}
  else if(u.hex)V(g,'unidad-fuera-con-hex: '+u.id+' '+u.loc);
  if(u.wpn){const w=g.wpns[u.wpn];if(!w||w.unit!==u.id)V(g,'arma-incoherente: '+u.id);}
 }
 for(const w of Object.values(g.wpns)){if(w.loc==='unit'){const u=g.units[w.unit];if(!u||u.wpn!==w.id||(u.loc!=='map'&&u.loc!=='pool'&&u.loc!=='time'))V(g,'arma-en-unidad-invalida: '+w.id);}}
 for(const s of ['A','L']){const P=g.P[s];
  if(P.hand.length>P.hs+0)V(g,`mano-excesiva: ${s} ${P.hand.length}>${P.hs}`);
  if(P.cas.length>P.surr+1)V(g,`bajas-sobre-rendicion: ${s}`);
  if(P.cas.some(id=>g.units[id].loc!=='cas'))V(g,'baja-incoherente: '+s);
  if(new Set(P.hand).size!==P.hand.length)V(g,'carta-duplicada-mano: '+s);
  const all=[...P.deck,...P.disc,...P.hand];if(new Set(all).size!==all.length)V(g,'carta-duplicada-mazo: '+s);}
 if(g.time>13)V(g,'tiempo>13');
 if(d&&d.kind==='main'){ // inicio de turno: nada sin resolver
  const hs=new Set();if(!g.irr)for(const u of g.onMap()){const k=u.hex;for(const x of g.onMap())if(x.hex===k&&x.side!==u.side)V(g,'melé-sin-resolver: '+k);}
  if(d.opts.some(o=>o.v==='pass'))for(const s of ['A','L'])for(const h of new Set(g.onMap(s).map(u=>u.hex))){const lim=7;if(g.figIn(h,s)>lim)V(g,`apilamiento>7: ${s} ${h} ${g.figIn(h,s)}`);}
  for(const h of C.ALLHEX){const m=g.hm[h];if(m.smoke&&g.isWater(h))V(g,'humo-en-agua: '+h);if(m.fort&&g.isWater(h))V(g,'fortificación-en-agua: '+h);
   if(m.smoke<0||m.smoke>10)V(g,'humo-valor: '+h+' '+m.smoke);}
 }}
for(let s=1;s<=N;s++){let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*13+5,{});g._seed=s;C.AI.setLevel&&C.AI.setLevel(level);d=g.step();let last=0;
  while(d&&n<20000){out.kinds[d.kind]=(out.kinds[d.kind]||0)+1;check(g,d);d=g.step(rdec(g,d));n++;}
  check(g,null);
  const w=g.over?g.over.winner:'none';
  out.games.push({s,steps:n,w,reason:g.over?g.over.reason:'SIN FIN',vp:g.vp(),time:g.time,ms:Date.now()-t0,log:g.log.length});
  if(!g.over)out.errs.push(`seed ${s}: no termina en ${n} pasos`);
 }catch(e){out.errs.push(`seed ${s} paso ${n}: ${e.stack.split('\n').slice(0,(process.env.STK||3)*1).join(' | ')}`);}}
console.log(JSON.stringify(out));
