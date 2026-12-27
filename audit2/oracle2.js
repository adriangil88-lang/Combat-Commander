// Oráculo independiente nº2 — Combat Commander: Europe.
// Uso: node audit2/oracle2.js <escenario|all> <partidas> [semilla0] ; ONLY=n reproduce partida n
// Expected values se recalculan aquí con tablas escritas desde el reglamento (T78-T99, O20.3, O16.4, 7.1), NO con el motor.
const C=require('/home/claude/cce/tools/harness.js');
const RT={Open:{mv:1,cv:0,hi:0},Field:{mv:1,cv:0,hi:1},Orchard:{mv:1,cv:1,hi:2},Brush:{mv:2,cv:1,hi:3},Woods:{mv:2,cv:2,hi:0},Building:{mv:2,cv:3,hi:0},Gully:{mv:2,cv:1,hi:0},Stream:{mv:3,cv:-1,hi:0},Marsh:{mv:3,cv:0,hi:1},Rubble:{mv:2,cv:2,hi:3},CTrench:{mv:1,cv:4,hi:0},Cemetery:{mv:1,cv:2,hi:0}};
const FCV={foxholes:3,trench:4,bunker:6,pillbox:5};
const viols={},cnt={};let CUR='';
function viol(id,msg){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<3)k.ex.push(CUR+' '+msg);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||3,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',').map(x=>/^\d+$/.test(x)?+x:x);
const skipc={};
// Reglas especiales de escenario (ssr) que el oráculo NO reverifica frase a frase (las toma el motor del libro de escenarios): se omiten y se contabilizan.
const EXC={'ATK-RNG':[],'DEF-ML':['coverBase','stal','beachhead','winterCamo'],'MOV':['pS','partisans','snow','beachhead','stal','bocage','wallBocage','nightBP','mv1','maze','commissar','noWpnHex','fixedGun'],'VP-ELIM':['zeroVP','evasion','stal'],'MEL-FP':['meleeBonus','irr','stal'],'RALLY':['coverBase','stal','beachhead','winterCamo']};
function plain(g,t){const s=g.sc.ssr||{};const bad=(EXC[t]||[]).filter(k=>s[k]||(k==='pS'&&g.pS));if(bad.length){const k=t+':'+bad[0];skipc[k]=(skipc[k]||0)+1;return false;}return true;}
// distancia propia por BFS sobre adyacencias (datos del mapa)
function dist(a,b){if(a===b)return 0;const seen=new Set([a]);let fr=[a],d=0;while(fr.length){d++;const nx=[];for(const h of fr)for(const n of C.NB[h]){if(seen.has(n))continue;if(n===b)return d;seen.add(n);nx.push(n);}fr=nx;}return 99;}
function ownMoraleBase(g,u){const c=C.CAT[u.k];let m=u.broken?c.bml:c.ml;if(u.vet)m++;if(u.sup)m--;return m;}
function ownCmd(g,u){let b=0;if(C.CAT[u.k].kind==='leader'||C.CAT[u.k].kind==='hero'||C.CAT[u.k].tank)return 0;for(const o of Object.values(g.units))if(o!==u&&o.loc==='map'&&o.hex===u.hex&&o.side===u.side&&(C.CAT[o.k].kind==='leader'||C.CAT[o.k].kind==='hero'))b+=o.broken?0:(C.CAT[o.k].cmd||0);return b;}
function ownCover(g,hex,f){const t=g.B.h[hex];let cv=t.bridge?2:(RT[t.t]?RT[t.t].cv:null);if(cv===null)return null;const rd=(t.road&&!(g.sc.ssr&&g.sc.ssr.noRoadCover))?1:0;if(rd)cv-=1;
 const fo=f.fort!==undefined?f.fort:g.hm[hex].fort;if(FCV[fo]!==undefined){const alt=FCV[fo]+(f.art||f.mort?1:0)-rd;cv=Math.max(cv,alt);}
 {const tk=Object.values(g.units).filter(x=>x.loc==='map'&&x.hex===hex&&C.CAT[x.k].tank).map(x=>C.CAT[x.k].cov||0);if(tk.length)cv=Math.max(cv,Math.max(...tk)+(f.art||f.mort?0:0)-rd);}
 if(f.hedge&&!f.art&&!f.mort)cv=Math.max(cv,(g.sc.ssr&&g.sc.ssr.bocage)?2:1);if(f.wall&&!f.art&&!f.mort)cv=Math.max(cv,2);return cv;}
function install(g){
 let vpSum=0,lastVpx=g.vpx;g._o={vpSum:0};
 g.audit=(type,d)=>{try{
  if(type==='defpre'){hit('DEFPRE');const u=g.units[d.unit];
   if(d.mine){g._o.mineSeen=true;}
   if((d.flame||d.mine)&&!C.CAT[d.k].tank){hit(d.flame?'FLAME':'MINE');const base=(d.b?C.CAT[d.k].bml:C.CAT[d.k].ml)+(u.vet?1:0)-(d.sp?1:0)+(g.hm[d.hex].fort==='wire'?-1:0)+ownCmd(g,u);if(!(g.sc.ssr&&g.sc.ssr.winterCamo)&&d.ml!==base)viol('DEF-FLAME',`cobertura debe ser 0 vs ${d.flame?'lanzallamas/molotov [11.6]':'minas [F103.2]'}: moral motor ${d.ml} ≠ ${base} ${d.k}`);}
   if(plain(g,'DEF-ML')&&!C.CAT[d.k].tank&&!d.flame&&!d.mine&&!d.creep){const cv=ownCover(g,d.hex,{art:d.art,mort:d.mort,hedge:d.hedge,wall:d.wall});const base=(d.b?C.CAT[d.k].bml:C.CAT[d.k].ml)+(u.vet?1:0)-(d.sp?1:0)+(g.hm[d.hex].fort==='wire'?-1:0);
    if(cv!==null){const e=base+ownCmd(g,u)+cv;if(d.ml!==e&&!(g.sc.ssr&&g.sc.ssr.winterCamo))viol('DEF-ML',`moral motor ${d.ml} ≠ esperada ${e} (base ${base} mando ${ownCmd(g,u)} cobertura ${cv}) ${d.k} ${d.hex} ${g.B.h[d.hex].t} fort ${g.hm[d.hex].fort}`);}}}
  else if(type==='attack'){hit('ATK');
   if(d.roll<2||d.roll>12)viol('DICE','tirada de ataque fuera de 2..12: '+d.roll);
   if(d.fp<=0&&!d.ctx.smoke)viol('ATK-FP0','ataque con FP final ≤0 ('+d.fp+') [O20.3.2]');
   if(d.airb!==0&&d.airb!==2)viol('ATK-TOT','airburst distinto de 0/+2: '+d.airb);
   if(d.usnv&&!(g.sc.ssr&&g.sc.ssr.usn))if(d.usnv<0||d.usnv>4)viol('ATK-TOT','bono extra inexplicado '+d.usnv);
   {const t=g.B.h[d.targets[0]];const isW=t&&t.t==='Woods';if(d.airb===2&&!isW)viol('ATK-AIR','+2 airburst fuera de Woods '+d.targets[0]+' [T99]');if(d.airb===0&&isW&&d.art&&d.targets.length===1&&!d.ctx.smoke&&d.ps.every(p=>p.w&&C.CAT[g.wpns[p.w].k].mortar))viol('ATK-AIR0','mortero contra Woods sin +2 [T99]');}
   // alcance propio
   for(const p of d.ps){if(!p.u)continue;const u=g.units[p.u];if(!u||u.loc!=='map')continue;const c=C.CAT[u.k];if(c.tank)continue;
    for(const th of d.targets){const dd=dist(u.hex,th);let rng=Math.max(c.br,c.r)*0+(c.r)+(u.vet?1:0)+ownCmd(g,u);/* sup ignorado: Eventos durante la tirada (p.ej. Acobardarse) lo cambian tras fijar el alcance */if(g.hm[u.hex].fort==='wire')rng--;
     let wr=0;if(p.w){const w=g.wpns[p.w];wr=C.CAT[w.k].r+(C.CAT[w.k].ord?0:ownCmd(g,u));}
     const lim=Math.max(rng,wr);if(plain(g,'ATK-RNG')&&!/Evento|EVENTO|Incendio/.test(g.log.slice(-6).map(l=>l.t).join(' '))&&dd>lim+(g.sc.ssr.rangeBonus||0)&&!d.art)viol('ATK-RNG',`${u.k} en ${u.hex} dispara a ${th} dist ${dd} > alcance ${lim} r=${rng} wr=${wr} arma=${p.w?g.wpns[p.w].k:'-'} wire=${g.hm[u.hex].fort} sup=${u.sup} bro=${u.broken} nps=${d.ps.length} [O20.3.1] LOG:`+g.log.slice(-6).map(l=>l.t).join(' // '));}
    }
   const A=new Set(d.ps.map(p=>p.u).filter(Boolean));
   for(const p of d.ps)if(p.w){const w=g.wpns[p.w];if(C.CAT[w.k].oneuse){hit('ONEUSE');(g._o.one=g._o.one||[]).push(p.w);}}if(d.ps.length>1&&d.ps.some(p=>p.w&&C.CAT[g.wpns[p.w].k].ord))viol('ATK-ORD','arma Ordnance en grupo de fuego [O20.3.1.1]');
   // el objetivo debe contener enemigo
   if(!d.ctx.smoke&&!d.targets.some(h=>Object.values(g.units).some(x=>x.loc==='map'&&x.hex===h&&x.side!==d.s))){const lg=g.log.slice(-6).map(l=>l.t).join(' // ');if(!/rancotirador|Evento|EVENTO|Incendio|melé/.test(lg))viol('ATK-TGT','objetivo sin unidades enemigas [O20.3] LOG:'+lg);};
  }
  else if(type==='def'){hit('DEF');if(!d.hex)return;
   if(d.roll<2||d.roll>12)viol('DICE','tirada de defensa fuera de 2..12');
   const u=g.units[d.unit];const pre=d.pre;
   const win=d.tot0===undefined?d.tot:d.tot;const dt=d.ml+d.roll;
   const exp=dt<d.tot||(dt===d.tot&&d.moving)?'break':dt===d.tot?'sup':'none';
   const rep=g.replaced&&g.replaced.includes(d.unit)&&u.loc!=='map';const br=(pre.b?(u.loc!=='map'):(u.loc==='map'&&u.broken&&!pre.b));
   if(exp==='none'&&(br||(!pre.sp&&u.sup&&!pre.sp&&false)))viol('DEF-NONE','defensa superada pero la unidad sufrió efecto '+d.k);
   if(exp==='break'&&!br&&!rep&&!(g.sc.ssr.fists&&g.wpns&&Object.values(g.wpns).some(w=>w.broken&&w.unit===d.unit))&&!(u.loc==='map'&&u.broken))viol('DEF-BRK',`defensa ${dt} < ataque ${d.tot} y no se rompe/elimina ${d.k} ${d.hex} [O20.3.4] LOG:`+g.log.slice(-5).map(l=>l.t).join(' // '));
   if(exp==='break'&&pre.b&&u.loc==='map'&&u.hex===d.hex&&u.broken&&!g.sc.ssr.fists&&!g.pS)viol('DEF-ELIM','unidad rota que vuelve a romperse no se elimina ('+d.k+') [3.2]');
   if(exp==='sup'&&u.loc==='map'&&!pre.sp&&!u.sup&&!u.broken&&!C.CAT[d.k].tank)viol('DEF-SUP','empate y no queda suprimida [O20.3.4]');
  }
  else if(type==='step'){hit('STEP');if(!d.offered.includes(d.to))viol('MOV-ILLEGAL','la IA/motor movió a '+d.to+' que no estaba entre las opciones legales '+d.offered.join(',')+' left '+d.left+' cost '+d.cost);else if(d.costOpt!==undefined&&d.costOpt!==d.cost)viol('MOV-COST2','coste ofrecido '+d.costOpt+' ≠ coste aplicado '+d.cost+' (cambio de estado entre opciones y ejecución)');if(g._o.mineSeen){g._o.mineStep=d.spent+':'+d.from;g._o.mineSeen=false;}
   if(plain(g,'MOV')){const us=d.ids.map(i=>g.units[i]);if(us.some(u=>C.CAT[u.k].tank)||g.pS)return;
    const t=g.B.h[d.to],f=g.B.h[d.from];const link=g.B.link(d.from,d.to);const fo=g.hm[d.to].fort,ff=g.hm[d.from].fort;
    let exp;const tr=(ff==='trench'&&['trench','bunker','pillbox'].includes(fo))||(fo==='trench'&&['bunker','pillbox'].includes(ff));
    if(tr)exp=1;else if(t.t==='Dyle'||t.t==='Water'||!RT[t.t])return;else{exp=link?1:RT[t.t].mv;const e=g.B.edge(d.from,d.to);if(e==='Fence'||e==='Wall'||e==='Hedge')exp+=1;if(g.B.lv(d.to)>g.B.lv(d.from))exp+=1;}
    if(exp!==d.cost&&!tr&&!link&&t.t!=='Stream')viol('MOV-COST',`${d.from}->${d.to} coste motor ${d.cost}, esperado ${exp} [O21.1/T78.2]`);
    else if(exp!==d.cost&&(link||t.t==='Stream'))viol('MOV-COST',`${d.from}->${d.to} (link/stream) motor ${d.cost}, esperado ${exp}`);
    // presupuesto
    let al=Infinity;for(const u of us){const c=C.CAT[u.k];let m=(u.broken&&g.hm[d.from].fort!=='mines')?c.bmv:c.mv;if(u.vet)m++;if(u.sup)m--;if(g.hm[u.hex].fort==='wire')m=m;m+=ownCmd(g,u);if(u.wpn)m+=C.CAT[g.wpns[u.wpn].k].mvp||0;al=Math.min(al,m);}
    if(d.road===false&&t.road)al+=1;else if(d.road)al+=1;
    if(d.spent+d.cost>al+1)viol('MOV-BUD',`gasto ${d.spent+d.cost} > presupuesto ${al} (+1 holgura) [O21.1 IMPORTANT] unidades ${us.map(u=>u.k+(u.broken?'(rota)':'')+(u.sup?'(sup)':'')+(u.wpn?'+'+g.wpns[u.wpn].k:'')).join(',')} ${d.from}->${d.to} left ${d.left} engineMV ${us.map(u=>g.st(u).mv)} rawBroken ${us.map(u=>[C.CAT[u.k].bmv,C.CAT[u.k].mv,C.CAT[u.k].mvp])} wmvp ${us.map(u=>u.wpn?C.CAT[g.wpns[u.wpn].k].mvp:0)} road ${d.road} LOG:`+g.log.slice(-4).map(l=>l.t).join(' // '));
   }}
  else if(type==='mine'){hit('MINEATK');if(![6,7,8].includes(d.fp))viol('MINE-FP','FP de minas '+d.fp+' no es 6/7/8 [F103.2]');if(d.roll<2||d.roll>12)viol('DICE','tirada minas');if(d.tot!==d.fp+d.roll)viol('MINE-TOT','total minas ≠ FP+tirada');}
  else if(type==='minedef'){hit('MINEDEF');const u=g.units[d.unit];const base=(d.pre.b?C.CAT[d.k].bml:C.CAT[d.k].ml)+(d.pre.vet?1:0)-(d.pre.sp?1:0)+(g.hm[d.hex].fort==='wire'?-1:0)+ownCmd(g,u);
   if(!(g.sc.ssr&&g.sc.ssr.winterCamo)&&d.ml!==base&&d.post.loc==='map'&&!d.pre.b&&!/Evento|EVENTO/.test(g.log.slice(-4).map(l=>l.t).join(' ')))viol('MINE-ML',`moral vs minas ${d.ml} ≠ ${base} (cobertura 0 [F103.2]) ${d.k} cmd ${ownCmd(g,u)} wire ${g.hm[d.hex].fort} vet ${u.vet}`);
   const exp=d.t<d.tot||(d.t===d.tot&&d.mv)?'break':d.t===d.tot?'sup':'none';
   const brk=d.post.loc!=='map'||(d.post.b&&!d.pre.b)||(exp==='break'&&d.rep);
   if(exp==='none'&&brk&&!/Francotirador|EVENTO/.test(g.log.slice(-5).map(l=>l.t).join(' ')))viol('MINE-NONE','defensa superada pero sufre efecto '+d.k+' pre '+JSON.stringify(d.pre)+' post '+JSON.stringify(d.post)+' ml '+d.ml+' t '+d.t+' tot '+d.tot+' LOG:'+g.log.slice(-6).map(l=>l.t).join(' // '));
   if(exp==='break'&&!brk&&!g.sc.ssr.fists&&!g.pS)viol('MINE-BRK',`defensa ${d.t} < minas ${d.tot} y no se rompe [F103.2/O20.3.4] ${d.k} pre ${JSON.stringify(d.pre)} post ${JSON.stringify(d.post)} rep ${d.rep} LOG:`+g.log.slice(-4).map(l=>l.t).join(' // '));
   if(exp==='sup'&&!d.post.sp&&!d.pre.sp&&d.post.loc==='map')viol('MINE-SUP','empate vs minas no suprime');}
  else if(type==='rally'){hit('RALLY');if(d.roll<2||d.roll>12)viol('DICE','tirada de reagrupamiento');
   const u=g.units[d.unit];if(plain(g,'RALLY')){const base=C.CAT[d.k].bml+(d.pre.vet?1:0)-(0)+(g.hm[d.hex].fort==='wire'?-1:0);const cv=ownCover(g,d.hex,{fort:d.pre.fort});
    if(cv!==null){const lo=base+cv,hi=base+cv+ownCmd(g,u);if((d.ml<lo-1||d.ml>hi+1)&&!/Atrincherarse/.test(g.log.slice(-6).map(l=>l.t).join(' ')))viol('RALLY-ML',`moral de reagrupamiento ${d.ml} fuera de [${lo},${hi}] ${d.k} ${d.hex} ${g.B.h[d.hex].t} base ${base} cv ${cv} bml ${C.CAT[d.k].bml} pre ${JSON.stringify(d.pre)} fort ${g.hm[d.hex].fort} ahora: morale ${g.morale(u)} st.ml ${g.st(u).ml} cov ${g.hexCover(d.hex,{})} sup ${u.sup} brk ${u.broken} LOG:`+g.log.slice(-5).map(l=>l.t).join(' // ')+' [O22.3]');}}
   const e=d.roll<d.ml?'rally':d.roll===d.ml?'sup':'none';
   if(e==='rally'&&!(d.post.loc==='map'&&!d.post.b)&&!g.sc.ssr.fists)viol('RALLY-1',`tirada ${d.roll} < moral ${d.ml} y no se reagrupa [O22.3]`);
   if(e==='sup'&&!/Héroe|Médico|Comisario|Francotirador|Interdicción/.test(g.log.slice(-5).map(l=>l.t).join(' '))&&!(d.post.b&&d.post.sp))viol('RALLY-2',`tirada ${d.roll} = moral ${d.ml}: debe quedar dañada y suprimida [O22.3] post ${JSON.stringify(d.post)} LOG:`+g.log.slice(-4).map(l=>l.t).join(' // '));
   if(e==='none'&&!/Héroe|Médico|Comisario|Francotirador|Interdicción/.test(g.log.slice(-5).map(l=>l.t).join(' '))&&(!d.post.b||(d.post.sp!==d.pre.sp&&!/queda suprimido \(/.test(g.log.slice(-4).map(l=>l.t).join(' ')))))viol('RALLY-3',`tirada ${d.roll} > moral ${d.ml}: sin efecto [O22.3] pre ${JSON.stringify(d.pre)} post ${JSON.stringify(d.post)} LOG:`+g.log.slice(-4).map(l=>l.t).join(' // '));}
  else if(type==='routroll'){hit('ROUTROLL');if(d.roll<2||d.roll>12)viol('DICE','tirada de retirada');g._o.rt={unit:d.unit,ml:d.ml,roll:d.roll,hex0:d.hex,steps:[],pre:d.pre};}
  else if(type==='retreat'){hit('RETREAT');const rt=g._o.rt;if(!rt||rt.unit!==d.unit){viol('ROUT-ORPHAN','retirada sin tirada de Retirada previa');return;}
   if(!C.NB[d.from].includes(d.to))viol('ROUT-ADJ',`${d.from}->${d.to} no adyacente [O23.3]`);
   const ed=(h,sd)=>{const e=g.P[sd].edge,col=h.charCodeAt(0)-65,n=+h.slice(1);return e==='T'?n-1:e==='B'?10-n:e==='L'?col:14-col;};
   if(!(g.sc.ssr&&g.sc.ssr.mosley)&&!(ed(d.to,d.side)<ed(d.from,d.side)))viol('ROUT-EDGE',`retirada ${d.from}->${d.to} no se acerca al borde propio [O23.3]`);
   if(Object.values(g.units).some(x=>x.loc==='map'&&x.hex===d.to&&x.side!==d.side))viol('ROUT-ENEMY','retirada hacia hex con enemigos');
   rt.steps.push(d.to);if(rt.steps.length>rt.roll-rt.ml)viol('ROUT-LEN',`retirada de ${rt.steps.length} hexes > diferencia ${rt.roll-rt.ml} [O23.3]`);}
  else if(type==='routend'){const rt=g._o.rt;if(!rt||rt.unit!==d.unit)return;const diff=rt.roll-rt.ml;
   if(diff<0&&(d.post.hex!==d.hex0||d.post.sp!==rt.pre.sp||d.post.loc!=='map'))viol('ROUT-NONE',`tirada ${rt.roll} < moral ${rt.ml}: sin efecto [O23.2]`);
   if(diff===0&&!(d.post.sp&&d.post.b&&d.post.hex===d.hex0))viol('ROUT-SUP','empate: suprimir y no mover [O23.2]');
   if(diff>0){const moved=rt.steps.length;if(d.post.loc==='map'&&moved!==diff)viol('ROUT-LEN2',`debía retirarse ${diff} y se movió ${moved} [O23.3]`);
    if(d.post.loc!=='map'&&moved<diff){/* eliminado por falta de retirada o borde: válido */}}
   g._o.rt=null;}
  else if(type==='melee'){hit('MELEE');
   const st=(['A','L']).map(x=>d.units[x].length);if(!st[0]||!st[1])viol('MEL-EMPTY','melé sin ambos bandos');
   const T=d.tot;const exp=T.A>T.L?['L']:T.L>T.A?['A']:((d.fort==='bunker'||d.fort==='pillbox')&&d.last?[d.last==='A'?'L':'A']:['A','L']);
   if(JSON.stringify(exp)!==JSON.stringify(d.losers))viol('MEL-RES',`totales ${T.A}/${T.L} perdedores ${d.losers} esperado ${exp} [O16.4.3]`);
   // PF de melé esperada: suma FP actual + 1 si recuadrada, tirada 2..12 -> total entre PF+2 y PF+12 (+bonos)
   for(const x of ['A','L']){let f=0;for(const id of d.units[x]){const u=g.units[id],c=C.CAT[u.k];if(c.tank){f+=u.broken?0:c.melee;continue;}let fp=u.broken?c.bfp:c.fp;if(u.vet)fp++;if(u.sup)fp--;if(g.hm[d.h].fort==='wire')fp--;fp+=ownCmd(g,u);if(!u.broken&&c.box&&c.box.includes('F'))fp++;else if(u.broken&&false)0;f+=fp;}
    if(plain(g,'MEL-FP')&&!g.irr&&(T[x]<f+2-0||T[x]>f+12+4))viol('MEL-FP',`melé ${x} total ${T[x]} fuera de PF esperada ${f}+[2..12] [O16.4.1]`);}
  }
  else if(type==='vp'){hit('VP');const w=d.why||'';
   if(d.n<0)viol('VP-NEG','PV negativos '+d.n);
   if(d.why==='eliminación'&&d.u&&plain(g,'VP-ELIM')){const u=g.units[d.u],c=C.CAT[u.k];let ex=c.kind==='squad'?2:c.kind==='team'?1:c.kind==='leader'?1+c.cmd:c.kind==='hero'?0:null;const mult=(g.chitDouble&&(g.chitDouble('X',d.s)))?2:1;
    if(ex!==null&&!g.pS&&d.n!==ex*mult)viol('VP-ELIM',`eliminar ${u.k} da ${d.n} PV, esperado ${ex*mult} [7.1]`);
    if(d.s===u.side)viol('VP-SIDE','PV al propio bando de la baja '+u.k);}
   if(w==='defensor, avance del tiempo'){hit('TIMEVP');if(d.n!==1)viol('TIME-VP','defensor gana '+d.n+' PV en avance de tiempo, debe ser 1 [6.1.2 paso 3]');if(g.P[d.s].posture!=='defend')viol('TIME-VP2','PV de tiempo a bando no defensor '+d.s);}
   if(w==='salida del mapa')hit('EXITVP');
   g._o.vpSum+=(d.s==='A'?d.n:-d.n);}
 }catch(e){viol('ORACLE-ERR',type+': '+e.message);}};
}
function postStep(g,n){ // invariantes globales
 const o=g._o;
 if(o.one&&o.one.length){for(const id of o.one){const w=g.wpns[id];if(w.loc==='unit'&&w.unit)viol('WPN-ONEUSE','arma de un solo uso ('+w.k+') no se eliminó tras su Ataque de Fuego [11.6]');}o.one=[];}const dv=g.vpx-(o.lastVpx||0);o.lastVpx=g.vpx;
 if(Math.abs(dv-(o.vpSum-(o.lastSum||0)))>0)viol('VP-LEDGER',`vpx cambió ${dv} pero eventos suman ${o.vpSum-(o.lastSum||0)}`);o.lastSum=o.vpSum;
 for(const s of ['A','L']){const P=g.P[s];if(P.cas.length>P.surr+1)viol('END-SURR','bajas>rendición '+s);
  if(P.cas.length>=P.surr&&!g.over&&g.time>0&&g.sc.ssr&&!g.sc.ssr.noSurr&&!g.hold)o.surrSeen=(o.surrSeen||0)+1;}
 if(g.time>13)viol('END-TIME','tiempo>13');
}
if(process.env.SHARD){const [k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
let tot=0,ng=0,tms=0;
for(const sid of ids){for(let s=S0;s<S0+N;s++){if(process.env.ONLY&&+process.env.ONLY!==s)continue;
 CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*13+5,{});install(g);C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();g._o.lastVpx=g.vpx;
  while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;postStep(g,n);}
  if(!g.over)viol('END-NONE','la partida no termina');else{const r=g.over.reason||'',w=g.over.winner;hit('END');
   if(/rendición/.test(r)){const ls=['A','L'].filter(x=>g.P[x].cas.length>=g.P[x].surr);if(!ls.length)viol('END-SURR2','fin por rendición sin bajas suficientes');else if(ls.length===1&&w===ls[0])viol('END-SURR3','gana quien llegó a rendición');}
   if(/ha perdido su última unidad/.test(r)){const ls=['A','L'].filter(x=>g.P[x].hadUnits&&!g.onMap(x).length);if(!ls.length)viol('END-LAST','fin por última unidad pero ambos tienen unidades');else if(ls.length===1&&w===ls[0])viol('END-LAST2','gana quien perdió su última unidad');}
   if(/PV finales/.test(r)){const m=/Eje \+(\d+)|Aliados \+(\d+)|empate/.exec(r);if(m&&m[1]&&w!=='A')viol('END-VP','Eje +PV pero gana '+w);if(m&&m[2]&&w!=='L')viol('END-VP','Aliados +PV pero gana '+w);if(m&&!m[1]&&!m[2]&&w!==g.init)viol('END-VP0','empate sin iniciativa');}}
  ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,2).join(' | '));}
 tms+=Date.now()-t0;if(Date.now()-t0>20000)viol('SLOW',CUR+' '+(Date.now()-t0)+'ms');}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
