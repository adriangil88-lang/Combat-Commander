// Oráculo nº13 — Pacific: Tirada de Defensa (O27.3.4), parte 1.  Uso: node audit13/oracle13.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||2,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const P=C.Game.prototype;let pend=null,STRICT=false;
function fin(){if(!pend)return;const p=pend;pend=null;const{d,tot,out}=p;
 // O27.3.4: a) DT ≤ mitad → eliminada; b) DT < AT → rota; c) DT = AT → suprimida (rota si estaba activada para Mover); d) DT > AT → sin efecto
 let exp,ok;
 if(2*d<=tot){exp='elim';ok=out.has('elim');}
 else if(d<tot){exp='break';ok=out.has('break');}
 else if(d===tot){if(STRICT){exp='suppress';ok=out.has('suppress')&&!out.has('break');}else{exp='suppress|break';ok=out.has('suppress')||out.has('break');}}
 else{exp='nada';ok=out.size===0;}
 if(p.special){skip('PAC-DEFROLL(barrera/creep, E52 o regla de escenario)');return;}
 if(!ok)viol('PAC-DEFROLL',`defensa ${d} contra ataque ${tot}: esperado ${exp}, motor ${[...out].join(',')||'nada'} [O27.3.4]`);else hit('PAC-DEFROLL-'+exp.replace('|','_'));}
const oL=P.L;P.L=function(t,c){try{const m=/^Defensa de .*: moral (-?\d+) \+ (\d+) = (-?\d+) contra (\d+)\./.exec(t);if(m){fin();pend={d:+m[3],tot:+m[4],out:new Set(),special:!!(this.sc.ssr.fixedGun&&0)};}}catch(e){}return oL.apply(this,arguments);};
for(const [nm,tag] of [['breakUnit','break'],['suppress','suppress'],['eliminate','elim']]){const o=P[nm];
 if(o.constructor.name==='GeneratorFunction')P[nm]=function*(...a){if(pend)pend.out.add(tag);return yield* o.apply(this,a);};
 else P[nm]=function(...a){if(pend)pend.out.add(tag);return o.apply(this,a);};}
const oSn=P.sniper;P.sniper=function*(...a){const sv=pend;pend=null;try{return yield* oSn.apply(this,a);}finally{pend=sv;}};
const oDef=P.defend;P.defend=function*(...a){fin();try{return yield* oDef.apply(this,a);}finally{fin();}};
function forced(sid){CUR='esc '+sid+' forzado';
 for(const [dx,delta,exp] of [[0,0,'elim'],[0,-1,'break'],[0,1,'elim'],[1,0,'break'],[0,'T','suppress'],[0,'U','nada']]){
  const g=new C.Game(sid,11,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}if(!d)return;
  const o=d.side==='A'?'L':'A';const us=g.onMap(o).filter(u=>u.loc==='map'&&!u.broken&&!u.sup&&!g.sc.ssr.fixedGun);if(!us.length)return;const u=us.find(x=>g.at(x.hex,o).length===1&&!x.wpn);if(!u){skip('PAC-DEFROLL-forzado(sin unidad sola)');return;}
  const h=u.hex;g.hm[h].fort=null;const X=7;g.roll=function*(){return {sum:X,w:3,c:4,prod:12,jammed:false};};
  const ml=g.morale(u,{});const dd=ml+X;let tot;
  if(delta==='T')tot=dd;else if(delta==='U')tot=dd-1;else tot=2*dd+delta+(dx?-(dd):0)*0;
  if(dx===1)tot=2*dd-1; // justo por debajo del doble: rota
  pend=null;STRICT=true;const only=g.at(h,o);if(only.length!==1)continue;
  const it=g.defend(o,[h],tot,{});let r=it.next(),guard=0;while(!r.done&&guard++<20)r=it.next(C.AI.decide(g,r.value));fin();STRICT=false;
 }}
let ng=0;for(const sid of ids.slice(0,12)){try{forced(sid);}catch(e){viol('ORACLE-ERR','forzado '+e.stack.split('\n').slice(0,2).join(' | '));}}if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;pend=null;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}
 console.error(CUR,n);}}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
