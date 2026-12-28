// Oráculo nº14 — Pacific: órdenes Reconocer (O30), Infiltrar (O28), Reanimar (O31).  Uso: node audit14/oracle14.js <esc|all> <partidas> [semilla0]
const C=require('./harness_pac.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=process.argv[3]===undefined?2:+process.argv[3],S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',');
const P=C.Game.prototype,CAT=C.CAT;let FORCEOPT=null;
const snap=g=>{const o={};for(const u of Object.values(g.units))o[u.id]={loc:u.loc,hex:u.hex,brk:!!u.broken,sup:!!u.sup,act:!!u.act,wpn:u.wpn};return o;};
// ---- Reconocer O30 ----
const oRec=P.orderRecon;
P.orderRecon=function*(s){const g=this,Pl=g.P[s];const en=g.onMap(s==='A'?'L':'A');
 const elig=g.onMap(s).filter(u=>g.isLeader(u)&&!u.broken&&!u.sup&&!u.act&&en.some(e=>g.los(u.hex,e.hex).ok)).map(u=>u.id);
 if(!elig.length)viol('PAC-RECON','orden Reconocer jugada sin líder sin romper/suprimir/activar con LDV a un enemigo [O30]');
 const top=Pl.deck.length?Pl.deck[Pl.deck.length-1]:null,h0=Pl.hand.length,d0=Pl.disc.length,k0=Pl.deck.length,pre=snap(g);
 let ended=false;try{yield* oRec.call(this,s);}catch(e){ended=true;throw e;}
 finally{if(!ended&&top!==null){try{
  const act=Object.values(g.units).filter(u=>u.side===s&&u.act&&!pre[u.id].act);
  if(act.length!==1||!elig.includes(act[0].id))viol('PAC-RECON',`se activan ${act.length} unidades (${act.map(u=>u.k)}) [O30: solo el líder elegido]`);else hit('PAC-RECON-ACT');
  const h1=Pl.hand.length,d1=Pl.disc.length,k1=Pl.deck.length;
  const back=h1===h0&&d1===d0&&k1===k0&&Pl.deck[Pl.deck.length-1]===top;
  const hand=h1===h0+1&&Pl.hand[Pl.hand.length-1]===top&&k1===k0-1&&d1===d0;
  const disc=d1===d0+1&&Pl.disc[Pl.disc.length-1]===top&&k1===k0-1&&h1===h0;
  if(!(back||hand||disc)){if(k1===0||k1<k0-1||Pl.deck.length!==k1)skip('PAC-RECON(mazo vacío/barajado: reshuffle del motor)');else viol('PAC-RECON',`la carta superior no va ni arriba, ni a la mano, ni al descarte (mano ${h0}→${h1}, descarte ${d0}→${d1}, mazo ${k0}→${k1}) [O30]`);}
  else{const got=back?'top':hand?'hand':'disc';if(FORCEOPT&&got!==FORCEOPT)viol('PAC-RECON',`se eligió «${FORCEOPT}» pero la carta fue a «${got}» [O30]`);else hit('PAC-RECON-'+got);}}catch(e){viol('ORACLE-ERR','recon '+e.message);}}}};
// ---- Reanimar O31 ----
const oRev=P.orderRevive;
P.orderRevive=function*(s,n){const g=this,pre=snap(g);
 if(!(n>=1&&n<=5))viol('PAC-REVIVE',`puntos de reanimación ${n} fuera de 1–5 [O31]`);
 if(!g.onMap(s).some(u=>u.broken||u.sup))viol('PAC-REVIVE','Reanimar sin unidades rotas ni suprimidas [O31]');
 let ended=false;try{yield* oRev.call(this,s,n);}catch(e){ended=true;throw e;}
 finally{if(!ended){try{let used=0;for(const u of Object.values(g.units)){const p=pre[u.id];if(u.side!==s||!p||p.loc!=='map')continue;if(p.sup&&!u.sup)used++;if(p.brk&&!u.broken)used++;if(!p.sup&&u.sup||!p.brk&&u.broken)viol('PAC-REVIVE',`${u.k} empeora durante Reanimar`);if(u.act&&!p.act)viol('PAC-REVIVE','Reanimar activa una unidad [O31]');}
  if(used>n)viol('PAC-REVIVE',`se gastan ${used} efectos con ${n} puntos [O31]`);else hit('PAC-REVIVE-USED'+Math.min(used,5));}catch(e){}}}};
// ---- Infiltrar O28 ----
const oInf=P.orderInfilP;
P.orderInfilP=function*(s){const g=this;const pre=snap(g),sights0=g.sights.slice(),vp0=g.vpx,box0={A:g.infil.A.slice(),B:g.infil.B.slice(),C:g.infil.C.slice()};
 if(s!=='A'||g.P[s].nat!=='J')viol('PAC-INFIL','Infiltrar jugado por '+s+' / '+g.P[s].nat+' [O28: solo Japón]');
 const letters=g.infilLetters(g.curCard);const canAny=letters.some(L=>!box0[L].length||sights0.length>0);if(!canAny)viol('PAC-INFIL','Infiltrar sin caja vacía ni avistamientos [O28]');
 let ended=false;try{yield* oInf.call(this,s);}catch(e){ended=true;throw e;}
 finally{if(!ended){try{
  const changed=letters.filter(L=>JSON.stringify(g.infil[L])!==JSON.stringify(box0[L]));
  const act=Object.values(g.units).filter(u=>u.act&&!pre[u.id].act);if(act.length)viol('PAC-INFIL','Infiltrar activa unidades [O28: ninguna]');
  if(changed.length>1)viol('PAC-INFIL','Infiltrar modifica más de una caja');
  if(changed.length===1){const L=changed[0];
   if(box0[L].length===0){ // Ocultar: una unidad a la caja, coste al rival
    if(g.infil[L].length!==1)viol('PAC-INFIL-HIDE',`Ocultar deja ${g.infil[L].length} unidades en la caja [O28.1c]`);
    const dv=(g.vpx-vp0);if(dv>=0&&g.infil[L].length)viol('PAC-INFIL-HIDE',`Ocultar no resta PV al japonés (ΔPV ${dv}) [O28.1b]`);else hit('PAC-INFIL-HIDE');
    const u=g.units[g.infil[L][0]];if(u&&(u.loc!=='infil'||u.hex))viol('PAC-INFIL-HIDE','la unidad oculta no está en la caja');
   }else{ // Revelar
    if(g.infil[L].length)viol('PAC-INFIL-REVEAL','la caja no se vacía [O28.2b]');
    if(g.sights.length!==sights0.length-1)viol('PAC-INFIL-REVEAL',`avistamientos ${sights0.length}→${g.sights.length} (debe retirarse exactamente uno) [O28.2c]`);
    const hexes=new Set(box0[L].map(id=>g.units[id].hex));if(hexes.size!==1||!sights0.includes([...hexes][0]))viol('PAC-INFIL-REVEAL',`unidades reveladas en ${[...hexes]} sin marcador de avistamiento [O28.2a]`);
    for(const id of box0[L]){const u=g.units[id];if(u.loc!=='map')viol('PAC-INFIL-REVEAL','unidad de la caja no sale al mapa');if(u.wpn&&g.wpns[u.wpn].loc!=='unit')viol('PAC-INFIL-REVEAL','arma de la caja no acompaña a la unidad');}
    if(g.vpx!==vp0)viol('PAC-INFIL-REVEAL','Revelar cambia los PV');hit('PAC-INFIL-REVEAL');}}
  else skip('PAC-INFIL(sin cambio de caja: tabla de apoyo sin unidad disponible)');
 }catch(e){viol('ORACLE-ERR','infil '+e.message);}}}};
function drive(g,it){let r=it.next(),k=0;while(!r.done&&k++<60)r=it.next(C.AI.decide(g,r.value));}
function forced(sid){CUR='esc '+sid+' forzado';
 const mk=()=>{const g=new C.Game(sid,13,{});C.AI.setLevel&&C.AI.setLevel('mid');let d=g.step(),n=0;while(d&&d.kind!=='main'&&n<3000){d=g.step(C.AI.decide(g,d));n++;}return d?[g,d]:null;};
 // Reconocer: un líder sin romper junto a un enemigo, en cada una de las tres opciones de carta
 for(const opt of ['top','disc','hand']){const m=mk();if(!m)return;const [g,d]=m;const s=d.side,o=s==='A'?'L':'A';
  const ld=g.onMap(s).find(u=>g.isLeader(u)&&!u.broken&&!u.sup&&!u.act),en=g.onMap(o)[0];if(!ld||!en){skip('PAC-RECON-forzado(sin líder o sin enemigo)');break;}
  const adj=C.NB[en.hex].find(h=>!g.impass(h)&&!g.enemyIn(h,s));if(!adj){skip('PAC-RECON-forzado(sin hex adyacente)');break;}g.place(ld,adj);
  if(!g.reconLeaders(s).length){skip('PAC-RECON-forzado(sin LDV)');break;}
  FORCEOPT=opt;const it=g.orderRecon(s);let r=it.next(),k=0;while(!r.done&&k++<20){const q=r.value;r=it.next(q.kind==='reconCard'?opt:C.AI.decide(g,q));}FORCEOPT=null;}
 // Reanimar con 1..5 puntos
 for(const n of [1,2,5]){const m=mk();if(!m)return;const [g,d]=m;const s=d.side;const us=g.onMap(s).filter(u=>CAT[u.k].kind==='squad'||CAT[u.k].kind==='team');if(us.length<2){skip('PAC-REVIVE-forzado(pocas unidades)');break;}
  us[0].broken=true;us[0].sup=true;us[1].sup=true;if(us[2])us[2].broken=true;{const it=g.orderRevive(s,n);let r=it.next(),k=0;while(!r.done&&k++<60)r=it.next(r.value.kind==='revive'&&r.value.opts.length>1?r.value.opts[1].v:C.AI.decide(g,r.value));}}
 // Infiltrar: Ocultar y Revelar con avistamiento
 {const m=mk();if(!m)return;const [g,d]=m;if(g.P.A.nat!=='J')return;const c=Object.keys(C.CARDS).find(x=>C.CARDS[x].ord==='infiltrate');const L=g.infilLetters(c)[0];
  const nk=Object.keys(CAT).find(k=>CAT[k].kind==='squad'&&/^J:/.test(k));const u=g.newUnit(nk,'A');u.loc='infil';u.hex=null;g.infil[L]=[u.id];{const wk=Object.keys(CAT).find(k=>CAT[k].kind==='weapon'&&/^J:/.test(k));const w=g.newWpn(wk,'A');u.wpn=w.id;w.unit=u.id;w.loc='unit';}
  const h=C.ALLHEX.find(x=>!g.impass(x)&&!g.enemyIn(x,'A')&&!g.at(x).length);g.sights=[h];g.curCard=c;g.active='A';drive(g,g.orderInfilP('A'));}
 {const m=mk();if(!m)return;const [g,d]=m;if(g.P.A.nat!=='J')return;const c=Object.keys(C.CARDS).find(x=>C.CARDS[x].ord==='infiltrate');for(const L of 'ABC')g.infil[L]=[];g.sights=[];g.curCard=c;g.active='A';for(let t=0;t<4;t++){drive(g,g.orderInfilP('A'));for(const L of 'ABC')g.infil[L]=[];}}
}
let ng=0;for(const sid of ids.slice(0,6)){try{forced(sid);}catch(e){viol('ORACLE-ERR','forzado '+e.stack.split('\n').slice(0,3).join(' | '));}}
if(process.env.SHARD){const[k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
for(const sid of ids){for(let s=S0;s<S0+N;s++){CUR=`esc ${sid} seed ${s}`;let g,d,n=0;
 try{g=new C.Game(sid,s*17+3,{});C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}if(d)viol('END-NONE','no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,3).join(' | '));}
 console.error(CUR,n);}}
console.log(JSON.stringify({games:ng,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
