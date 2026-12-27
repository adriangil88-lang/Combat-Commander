// Oráculo independiente nº7 — Combat Commander: Europe. Eventos E43–E77 carta a carta (reglas escritas en audit2/src_text/r24.txt),
// con instantánea del estado al empezar el Evento (hook 'event') y comparación al terminar (hook 'eventend').
// Uso: node audit7/oracle7.js <escenario|all> <partidas> [semilla0] ; ONLY=n ; SHARD=k/n
const C=require('/home/claude/cce/tools/harness.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}
function skip(id){skipc[id]=(skipc[id]||0)+1;}
const sidArg=process.argv[2]||'all',N=+process.argv[3]||3,S0=+process.argv[4]||1;
let ids=sidArg==='all'?C.SCEN.map(x=>x.id):sidArg.split(',').map(x=>/^\d+$/.test(x)?+x:x);
const CAT=C.CAT,OTHER={A:'L',L:'A'};const dist=(a,b)=>C.hexDist(a,b);
const COMP={1:[0,-1],2:[1,-1],3:[1,1],4:[0,1],5:[-1,1],6:[-1,-1]};const sgn=x=>x>0?1:x<0?-1:0;
const downwind=(h,k)=>C.NB[h].filter(n=>{const [x0,y0]=C.hexPx(h),[x1,y1]=C.hexPx(n);return sgn(x1-x0)===COMP[k][0]&&sgn(y1-y0)===COMP[k][1];});
const water=(g,h)=>!!C.TER[g.B.h[h].t].water&&!g.B.h[h].bridge;
function snap(g){const S={vp:g.vp(),surr:{A:g.P.A.surr,L:g.P.L.surr},hand:{A:g.P.A.hand.length,L:g.P.L.hand.length},disc:{A:g.P.A.disc.length,L:g.P.L.disc.length},
 cas:{A:g.P.A.cas.length,L:g.P.L.cas.length},casW:g.P.A.casW.length+g.P.L.casW.length,open:g.chits.open.length,secret:{A:g.P.A.secret.length,L:g.P.L.secret.length},
 radio:{A:!!g.P.A.radio,L:!!g.P.L.radio},units:{},wpns:{},hm:{},obj:Object.assign({},g.objCtl)};
 for(const u of Object.values(g.units))S.units[u.id]={k:u.k,side:u.side,loc:u.loc,hex:u.hex,broken:!!u.broken,sup:!!u.sup,vet:!!u.vet,wpn:u.wpn||null};
 for(const w of Object.values(g.wpns))S.wpns[w.id]={k:w.k,loc:w.loc,broken:!!w.broken,unit:w.unit||null};
 for(const h of C.ALLHEX){const m=g.hm[h]||{};S.hm[h]={fort:m.fort||null,smoke:!!m.smoke,blaze:!!m.blaze};}
 return S;}
const onMap=(S,side)=>Object.entries(S.units).filter(([id,u])=>u.loc==='map'&&(!side||u.side===side)).map(([id,u])=>({id,...u}));
const gone=(a,b)=>a.loc==='map'&&b.loc!=='map';           // eliminado o retirado
const newlyBroken=(a,b)=>a.loc==='map'&&((b.loc==='map'&&!a.broken&&b.broken)||b.loc!=='map'); // dañada, o eliminada al romper otra vez
function diffUnits(pre,post,f){const r=[];for(const id in pre.units)if(f(pre.units[id],post.units[id]))r.push(id);return r;}
function hexDiff(pre,post){const r=[];for(const h in pre.hm){const a=pre.hm[h],b=post.hm[h];if(a.fort!==b.fort||a.smoke!==b.smoke||a.blaze!==b.blaze)r.push(h);}return r;}
const closest=(h,list,hx)=>{let bd=99,res=[];for(const x of list){const d=dist(h,hx(x));if(d<bd){bd=d;res=[x];}else if(d===bd)res.push(x);}return res;};
function check(g,o,pre,post){const s=o.s;const ev=(o.ev==='air support'&&g.sc.ssr.noAxisAir&&s==='A')?'shell shock':o.ev;const e=OTHER[s],rh=o.rh;const sg=x=>s==='A'?x:-x;
 const P=ev;hit('EVT-'+ev);
 const chg=hexDiff(pre,post);
 const fortCase=(f)=>{const h=rh;if(!h){skip('EVT-sin-hex');return;}
   const exp=!water(g,h)&&!pre.hm[h].blaze&&!pre.hm[h].fort&&!(g.sc.ssr.frozen);
   const got=post.hm[h].fort===f&&pre.hm[h].fort!==f;
   if(exp&&!got)viol('EVT-'+ev,`${ev}: hex ${h} libre (no agua, sin Blaze ni fortificación) y no se coloca ${f} [E47/E69/E73]`);
   if(!exp&&(post.hm[h].fort!==pre.hm[h].fort))viol('EVT-'+ev,`${ev}: se coloca ${post.hm[h].fort} en ${h} que no cumple las condiciones (agua ${water(g,h)}, blaze ${pre.hm[h].blaze}, fort ${pre.hm[h].fort})`);
   const other=chg.filter(x=>x!==h);if(other.length)viol('EVT-'+ev,`${ev}: cambian otros hexes ${other.join(',')}`);};
 switch(ev){
 case 'integrity':{const d=sg(post.vp-pre.vp);if(d!==pre.cas[e])viol('EVT-integrity',`Integridad: PV ${d} ≠ unidades enemigas en la Pista de Bajas ${pre.cas[e]} [E45]`);break;}
 case 'c and c':{const n=Object.values(pre.obj).filter(x=>x===s).length;const d=sg(post.vp-pre.vp);if(d!==n)viol('EVT-c and c',`Mando y control: PV ${d} ≠ objetivos controlados ${n} [E49]`);break;}
 case 'elan':{if(post.surr[s]!==pre.surr[s]+1)viol('EVT-elan',`Élan: rendición ${pre.surr[s]}→${post.surr[s]} (debe subir 1) [E54]`);break;}
 case 'booby trap':fortCase('mines');break;
 case 'rubble':fortCase('wire');break;
 case 'shellholes':fortCase('foxholes');break;
 case 'dust':{const h=rh;const exp=!water(g,h)&&!pre.hm[h].blaze;if(exp&&!post.hm[h].smoke)viol('EVT-dust',`Polvo: no hay humo en ${h} (no agua, sin Blaze) [E53]`);if(!exp&&chg.length)viol('EVT-dust',`Polvo: cambia ${chg} en hex no válido ${h}`);const other=chg.filter(x=>x!==h);if(other.length)viol('EVT-dust',`Polvo: cambian otros hexes ${other}`);break;}
 case 'blaze':{const h=rh;const exp=!water(g,h)&&!pre.hm[h].blaze;
   if(exp){if(!post.hm[h].blaze)viol('EVT-blaze',`Incendio: no hay Blaze en ${h} [E46]`);if(post.hm[h].smoke||post.hm[h].fort)viol('EVT-blaze',`Incendio: ${h} conserva humo/fortificación [E46]`);
    for(const id in pre.units){const a=pre.units[id],b=post.units[id];if(a.loc==='map'&&a.hex===h&&b.loc==='map'&&b.hex===h)viol('EVT-blaze',`Incendio: unidad ${a.k} sigue en el hex en llamas ${h} [E46]`);
     if(a.loc==='map'&&a.hex===h&&b.loc==='map'&&b.hex!==h&&!C.NB[h].includes(b.hex))viol('EVT-blaze',`Incendio: ${a.k} se coloca en ${b.hex}, no adyacente a ${h} [E46]`);}}
   else if(chg.length)viol('EVT-blaze',`Incendio sin efecto esperado pero cambia ${chg}`);
   const other=chg.filter(x=>x!==h);if(other.length)viol('EVT-blaze',`Incendio: cambian otros hexes ${other}`);break;}
 case 'breeze':{let dir=o.dir;if(dir>6||dir<1){skip('EVT-breeze-dir-fuera-de-1..6(datos de cartas B/F/I: se normaliza módulo 6)');dir=((dir-1)%6+6)%6+1;}if(!dir){skip('EVT-breeze-sin-dir');break;}
   if(chg.some(h=>post.hm[h].smoke)||C.ALLHEX.some(h=>post.hm[h].smoke))viol('EVT-breeze',`Brisa: queda humo en el mapa [E48]`);
   const exp=new Set();for(const h of C.ALLHEX)if(pre.hm[h].blaze)for(const n of downwind(h,dir))if(!water(g,n))exp.add(n);
   for(const h of exp)if(!post.hm[h].blaze)viol('EVT-breeze',`Brisa dir ${dir}: no se propaga el Blaze a ${h} [E48]`);
   for(const h of C.ALLHEX)if(post.hm[h].blaze&&!pre.hm[h].blaze&&!exp.has(h))viol('EVT-breeze',`Brisa: Blaze nuevo en ${h} fuera de sotavento [E48]`);
   if(exp.size)hit('EVT-breeze-spread');break;}
 case 'harden':{const gain=diffUnits(pre,post,(a,b)=>!a.vet&&b.vet);const cand=onMap(pre,s).filter(u=>!u.vet);if(cand.length&&gain.length!==1)viol('EVT-harden',`Endurecidos: ${gain.length} unidades ganan veteranía (debe ser 1) [E44]`);if(gain.some(id=>pre.units[id].side!==s))viol('EVT-harden','veteranía a unidad enemiga');if(!cand.length&&gain.length)viol('EVT-harden','veteranía sin candidatas');break;}
 case 'cower':{if(g.pS){skip('EVT-cower-partisanos');break;}
   const ls=onMap(pre,s).filter(u=>(CAT[u.k].kind==='leader'||CAT[u.k].kind==='hero')&&!u.broken);const bl=onMap(pre,s).filter(u=>(CAT[u.k].kind==='leader'||CAT[u.k].kind==='hero')&&u.broken);
   for(const u of onMap(pre,s)){if(CAT[u.k].kind!=='squad'||CAT[u.k].tank)continue;const was=u.sup;const nowS=post.units[u.id].sup;
    const inR=ls.some(l=>dist(l.hex,u.hex)<=CAT[l.k].cmd);const nearBroken=bl.some(l=>dist(l.hex,u.hex)<=CAT[l.k].cmd);
    if(!was&&!inR&&!nearBroken&&!nowS)viol('EVT-cower',`Cobardía: ${u.k} en ${u.hex} fuera del radio de mando de líderes no rotos y no queda suprimido [E51]`);
    if(!was&&inR&&nowS)viol('EVT-cower',`Cobardía: ${u.k} en ${u.hex} dentro del radio de un líder y queda suprimido [E51]`);}
   const en=diffUnits(pre,post,(a,b)=>a.side===e&&!a.sup&&b.sup);if(en.length)viol('EVT-cower',`Cobardía suprime unidades del rival ${en}`);break;}
 case 'fog':{for(const x of ['A','L']){const ex=pre.hand[x]?pre.hand[x]-1:0;if(post.hand[x]!==ex)viol('EVT-fog',`Niebla de guerra: mano ${x} ${pre.hand[x]}→${post.hand[x]} (debe perder 1) [E57]`);}break;}
 case 'interrogation':{if(post.hand[s]!==pre.hand[s])viol('EVT-interrogation',`Interrogatorio: cambia la mano del receptor [E61]`);const d=pre.hand[e]-post.hand[e];if(d!==0&&d!==1)viol('EVT-interrogation',`Interrogatorio: la mano rival pierde ${d} cartas (0 o 1) [E61]`);if(d===1&&post.disc[e]!==pre.disc[e]+1)viol('EVT-interrogation',`Interrogatorio: la carta no acaba en el descarte rival`);break;}
 case 'kia':{const br=Object.values(pre.units).filter(u=>u.loc==='map'&&u.broken);const lost=diffUnits(pre,post,(a,b)=>gone(a,b));
   if(br.length&&lost.length!==1)viol('EVT-kia',`KIA: se eliminan ${lost.length} unidades (debe ser 1 dañada) [E62]`);else if(br.length)hit('EVT-kia-ok');
   if(lost.some(id=>!pre.units[id].broken))viol('EVT-kia','KIA elimina una unidad sin dañar');
   if(!br.length&&lost.length)viol('EVT-kia','KIA sin unidades dañadas elimina algo');break;}
 case 'medic':{const br=Object.values(pre.units).filter(u=>u.loc==='map'&&u.broken);const rl=diffUnits(pre,post,(a,b)=>a.loc==='map'&&a.broken&&b.loc==='map'&&!b.broken);
   if(br.length&&rl.length!==1)viol('EVT-medic',`Médico: se recuperan ${rl.length} unidades (debe ser 1) [E64]`);if(!br.length&&rl.length)viol('EVT-medic','Médico sin unidades dañadas');break;}
 case 'pow':{const c=onMap(pre,s).filter(u=>u.broken&&onMap(pre,e).some(x=>x.hex===u.hex||C.NB[u.hex].includes(x.hex)));const lost=diffUnits(pre,post,gone);
   if(c.length&&lost.length!==1)viol('EVT-pow',`Prisioneros: se eliminan ${lost.length} (debe ser 1 propia dañada junto a enemigo) [E66]`);
   if(lost.some(id=>!c.some(u=>u.id===id)))viol('EVT-pow','Prisioneros elimina una unidad no válida');if(!c.length&&lost.length)viol('EVT-pow','Prisioneros sin candidatas elimina algo');if(c.length)hit('EVT-pow-ok');break;}
 case 'malfunction':{const ws=Object.entries(pre.wpns).filter(([id,w])=>w.loc==='unit'&&!w.broken&&pre.units[w.unit]&&pre.units[w.unit].loc==='map');const nb=Object.entries(post.wpns).filter(([id,w])=>pre.wpns[id]&&!pre.wpns[id].broken&&w.broken&&pre.wpns[id].loc==='unit').map(x=>x[0]);
   if(!ws.length){if(nb.length)viol('EVT-malfunction','avería sin armas');break;}
   if(nb.length!==1){viol('EVT-malfunction',`Avería: se estropean ${nb.length} armas (debe ser 1) [E63]`);break;}
   const cl=closest(rh,ws,x=>pre.units[x[1].unit].hex);if(!cl.some(x=>x[0]===nb[0]))viol('EVT-malfunction',`Avería: el arma averiada no es la más cercana a ${rh} [E63]`);else hit('EVT-malfunction-ok');break;}
 case 'shell shock':{const us=onMap(pre);const bk=diffUnits(pre,post,newlyBroken);if(!us.length)break;
   if(bk.length!==1){viol('EVT-shell shock',`Neurosis: se dañan ${bk.length} unidades (debe ser 1) [E72]`);break;}
   const cl=closest(rh,us,u=>u.hex);if(!cl.some(u=>u.id===bk[0]))viol('EVT-shell shock',`Neurosis: la unidad dañada no es la más cercana a ${rh} [E72]`);else hit('EVT-shell-ok');break;}
 case 'air support':{if(g.sc.ssr.nightBP){skip('EVT-air-noche');break;}const hs=[...new Set(onMap(pre).map(u=>u.hex))];if(!hs.length)break;
   const cand=onMap(pre).some(u=>u.hex===rh)?[rh]:closest(rh,hs,x=>x);
   const aff=diffUnits(pre,post,newlyBroken);if(!aff.length){hit('EVT-air-declinado');break;}
   const hx=[...new Set(aff.map(id=>pre.units[id].hex))];if(hx.length!==1||!cand.includes(hx[0]))viol('EVT-air support',`Apoyo aéreo: afecta ${hx} y los candidatos son ${cand} [E43]`);
   const all=onMap(pre).filter(u=>u.hex===hx[0]);if(all.length!==aff.length)viol('EVT-air support',`Apoyo aéreo: afecta ${aff.length} de ${all.length} unidades del hex (todas) [E43] antes=${all.map(u=>u.k+(u.broken?'(rota)':'')+(CAT[u.k].tank?'(carro)':'')).join(',')} después=${all.map(u=>post.units[u.id].loc+':'+post.units[u.id].hex+(post.units[u.id].broken?'(rota)':'')).join(',')} esc ssr=${Object.keys(g.sc.ssr).join(',')}`);else hit('EVT-air-ok');break;}
 case 'white':{const nh=C.ALLHEX.filter(h=>!pre.hm[h].smoke&&post.hm[h].smoke||pre.hm[h].smoke&&post.hm[h].smoke&&0);
   if(!nh.length){hit('EVT-wp-declinado');break;}const h=nh[0];if(water(g,h)||pre.hm[h].blaze)viol('EVT-white',`Fósforo: humo en hex inválido ${h} [E77]`);
   if(!onMap(pre,s).some(u=>CAT[u.k].kind==='squad'&&!u.broken&&C.NB[u.hex].includes(h)))viol('EVT-white',`Fósforo: ${h} no es adyacente a un pelotón propio sin daños [E77]`);
   for(const x of [e,s]){const us=onMap(pre).filter(u=>u.hex===h&&u.side===x);if(!us.length)continue;const bk=diffUnits(pre,post,(a,b)=>a.side===x&&a.hex===h&&newlyBroken(a,b));if(bk.length!==1)viol('EVT-white',`Fósforo: ${bk.length} unidades de ${x} dañadas en ${h} (cada bando daña una) [E77]`);else hit('EVT-wp-ok');}break;}
 case 'interdiction':{const c=onMap(pre).filter(u=>!u.sup&&g.hexCover(u.hex)<1);const ns=diffUnits(pre,post,(a,b)=>a.loc==='map'&&!a.sup&&b.sup);
   if(c.length&&ns.length!==1)viol('EVT-interdiction',`Interdicción: se suprimen ${ns.length} unidades (debe ser 1 en hex con cobertura <1) [E60]`);else if(c.length)hit('EVT-interd-ok');
   if(ns.some(id=>!c.some(u=>u.id===id)))viol('EVT-interdiction','Interdicción suprime unidad en hex con cobertura ≥1');if(!c.length&&ns.length)viol('EVT-interdiction','sin candidatas suprime');break;}
 case 'suppressing fire':{const ns=diffUnits(pre,post,(a,b)=>a.loc==='map'&&!a.sup&&b.sup);if(ns.length>1)viol('EVT-suppressing fire',`Fuego de supresión: ${ns.length} suprimidas (máx. 1) [E75]`);
   for(const id of ns){if(pre.units[id].side!==e)viol('EVT-suppressing fire','suprime unidad propia');else hit('EVT-sf-ok');}break;}
 case 'sappers':{const rm=C.ALLHEX.filter(h=>pre.hm[h].fort&&!post.hm[h].fort);if(rm.length>1)viol('EVT-sappers','Zapadores retiran más de un marcador [E70]');if(rm.some(h=>pre.hm[h].fort!=='mines'&&pre.hm[h].fort!=='wire'))viol('EVT-sappers','Zapadores retiran algo que no son minas ni alambrada [E70]');if(rm.length)hit('EVT-sappers-ok');break;}
 case 'trench':{const nf=C.ALLHEX.filter(h=>!pre.hm[h].fort&&post.hm[h].fort);if(nf.length>1)viol('EVT-trench','Atrincherarse coloca más de un marcador [E55]');for(const h of nf){if(post.hm[h].fort!=='foxholes'||water(g,h)||!onMap(pre,s).some(u=>u.hex===h))viol('EVT-trench',`Atrincherarse en ${h} inválido [E55]`);else hit('EVT-trench-ok');}break;}
 case 'walking wounded':{const cs=Object.values(pre.units).filter(u=>u.loc==='cas');const back=diffUnits(pre,post,(a,b)=>a.loc==='cas'&&b.loc==='map');
   if(cs.length&&back.length>1)viol('EVT-walking wounded','vuelve más de una unidad [E76]');
   for(const id of back){const b=post.units[id];if(!b.broken)viol('EVT-walking wounded',`${b.k} vuelve sin estar dañada [E76]`);if(!(b.hex===rh||C.NB[rh].includes(b.hex)))viol('EVT-walking wounded',`${b.k} vuelve en ${b.hex}, ni ${rh} ni adyacente [E76]`);else hit('EVT-ww-ok');}break;}
 case 'scrounge':{if(g.sc.ssr.flotsam===s){skip('EVT-scrounge-flotsam');break;}const gain=Object.keys(post.wpns).filter(id=>pre.wpns[id]&&pre.wpns[id].loc==='cas'&&post.wpns[id].loc==='unit');if(gain.length>1)viol('EVT-scrounge','recupera más de un arma [E71]');
   for(const id of gain){const w=post.wpns[id];if(post.units[w.unit].side!==s||pre.units[w.unit].wpn)viol('EVT-scrounge','arma a unidad enemiga o que ya tenía arma [E71]');else hit('EVT-scrounge-ok');}break;}
 case 'recon':{if(pre.secret[e]){if(post.secret[e]!==pre.secret[e]-1||post.open!==pre.open+1)viol('EVT-recon',`Reconocimiento: secretos ${pre.secret[e]}→${post.secret[e]}, abiertos ${pre.open}→${post.open} [E67]`);else hit('EVT-recon-ok');}else if(post.open!==pre.open)viol('EVT-recon','abre un objetivo sin secretos');break;}
 case 'strategic objective':{if(post.open!==pre.open+1){if(post.open===pre.open)skip('EVT-sin-fichas');else viol('EVT-strategic objective',`abiertos ${pre.open}→${post.open} [E74]`);}else hit('EVT-strat-ok');break;}
 case 'mission objective':{const d=(post.open-pre.open)+(post.secret[s]-pre.secret[s]);if(d!==1){if(d===0)skip('EVT-sin-fichas');else viol('EVT-mission objective',`se roban ${d} fichas (1) [E65]`);}else hit('EVT-mission-ok');if(post.secret[e]!==pre.secret[e])viol('EVT-mission objective','cambia el secreto del rival');break;}
 case 'hero':{const nu=Object.keys(post.units).filter(id=>!pre.units[id]||pre.units[id].loc!=='map'&&post.units[id].loc==='map').filter(id=>/Hero/.test(post.units[id].k));
   if(nu.length>1)viol('EVT-hero','más de un héroe');for(const id of nu){const b=post.units[id];if(b.side!==s||!onMap(pre,s).some(u=>u.hex===b.hex))viol('EVT-hero',`Héroe en ${b.hex} sin unidad propia en ese hex [E58.1]`);else hit('EVT-hero-ok');}break;}
 case 'field promotion':{const nu=Object.keys(post.units).filter(id=>(!pre.units[id]||pre.units[id].loc!=='map')&&post.units[id].loc==='map'&&/Pvt/.test(post.units[id].k));
   if(nu.length>1)viol('EVT-field promotion','más de un soldado raso');for(const id of nu){const b=post.units[id];if(b.side!==s||!onMap(pre,s).some(u=>u.broken&&u.hex===b.hex))viol('EVT-field promotion',`Soldado raso en ${b.hex} sin unidad dañada propia [E56]`);else hit('EVT-fp-ok');}break;}
 case 'deploy':{const sq=diffUnits(pre,post,(a,b)=>a.loc==='map'&&b.loc!=='map');const nu=Object.keys(post.units).filter(id=>(!pre.units[id]||pre.units[id].loc!=='map')&&post.units[id].loc==='map');
   if(sq.length>1)viol('EVT-deploy','se desdoblan varias unidades [E52]');if(sq.length===1){const a=pre.units[sq[0]];if(nu.length!==2)viol('EVT-deploy',`Desdoblar: aparecen ${nu.length} dotaciones (2) [E52.1]`);else{const [x,y]=nu.map(id=>post.units[id]);if(x.hex!==a.hex||y.hex!==a.hex)viol('EVT-deploy','dotaciones fuera del hex del pelotón');if(!!x.broken!==a.broken||!!y.broken!==a.broken)viol('EVT-deploy',`dotaciones ${x.broken}/${y.broken} con pelotón dañado=${a.broken} [E52.2]`);if(x.vet&&y.vet)viol('EVT-deploy','ambas dotaciones veteranas [E52.2]');if(x.sup&&y.sup)viol('EVT-deploy','ambas suprimidas [E52.2]');if(CAT[a.k].kind!=='squad'||a.side!==s)viol('EVT-deploy','desdobla algo que no es un pelotón propio');else hit('EVT-deploy-ok');}}break;}
 case 'infiltration':case 'reinforcements':{if(g.sc.ssr.ignoreReinf===s){skip('EVT-ignoreReinf');break;}
   const nu=Object.keys(post.units).filter(id=>(!pre.units[id]||pre.units[id].loc!=='map')&&post.units[id].loc==='map'&&!/Pvt|Hero/.test(post.units[id].k)&&!(pre.units[id]&&pre.units[id].loc==='cas'));
   const ru=!pre.radio[s]&&post.radio[s];
   if(nu.length>1)viol('EVT-'+ev,'entra más de una unidad');if(nu.length&&ru)viol('EVT-'+ev,'entran unidad y radio');
   if(ev==='infiltration'&&ru)viol('EVT-infiltration','Infiltración entrega una Radio (no permitido) [E59]');
   for(const id of nu){const b=post.units[id];if(b.side!==s)viol('EVT-'+ev,'unidad del bando equivocado');
    if(ev==='infiltration'){if(!(b.hex===rh||C.NB[rh].includes(b.hex)))viol('EVT-infiltration',`Infiltración: ${b.k} en ${b.hex}, no en/adyacente a ${rh} [E59]`);else hit('EVT-infil-ok');}
    else{const sp=g.sc.ssr.paraLand||g.sc.ssr.mosley||g.pS;if(sp){skip('EVT-reinf-escenario');continue;}const ed=g.sc.edge[s];const ok=ed==='T'?+b.hex.slice(1)===1:ed==='B'?+b.hex.slice(1)===10:ed==='L'?b.hex[0]==='A':b.hex[0]==='O';
     if(!ok)viol('EVT-reinforcements',`Refuerzos: ${b.k} en ${b.hex}, fuera de su borde ${ed} [E68]`);else hit('EVT-reinf-ok');}
    if(water(g,post.units[id].hex)||pre.hm[b.hex].blaze)viol('EVT-'+ev,`unidad colocada en hex intransitable ${b.hex}`);}
   skip('EVT-tabla-de-apoyo(tiradas y contenido de la tabla de apoyo sin verificar contra datos fuente)');break;}
 case 'commissar':{const br=onMap(pre,s).filter(u=>u.broken);const ch=diffUnits(pre,post,(a,b)=>a.loc==='map'&&a.broken&&(b.loc!=='map'||!b.broken));
   if(br.length&&ch.length!==1)viol('EVT-commissar',`Comisario: ${ch.length} unidades dañadas cambian (debe ser 1) [E50]`);
   if(ch.length===1&&o.lastRoll!==undefined){const u=pre.units[ch[0]];const m=CAT[u.k].ml+(u.vet?1:0)+g.hexCover(u.hex);const elim=post.units[ch[0]].loc!=='map';
     if(elim!==(o.lastRoll>m))viol('EVT-commissar',`Comisario: tirada ${o.lastRoll} vs moral ${m}: ${elim?'eliminada':'recupera'} [E50]`);else hit('EVT-commissar-ok');}
   if(s!=='L'&&!g.sc.ssr.commissarAny)skip('EVT-commissar-no-ruso');break;}
 case 'inexperience':case 'patriotism':case 'discretion':skip('EVT-evento-nacional(pEvent polaco)');break;
 default:skip('EVT-sin-bloque-'+ev);}
}
function install(g){const st={stack:[]};
 g.audit=(t,d)=>{try{
  if(t==='event'){const o={s:d.s,ev:d.ev,pre:snap(g),rh:null,dir:C.CARDS[d.card].dir,taint:false,lastRoll:undefined};st.stack.push(o);}
  else if(t==='rhex'){const o=st.stack[st.stack.length-1];if(o)o.rh=d.hex;}
  else if(t==='rollacc'){const o=st.stack[st.stack.length-1];if(o){o.lastRoll=d.w+d.c;}}
  else if(t==='timepre'){for(const o of st.stack)o.taint=true;}
  else if(t==='eventend'){const o=st.stack.pop();if(!o)return;if(st.stack.length||o.taint){skip(o.taint?'EVT-con-avance-del-Tiempo-dentro':'EVT-anidado');return;}
   check(g,o,o.pre,snap(g));}
 }catch(e){viol("ORACLE-ERR",t+": "+e.stack.split("\n").slice(0,3).join(" | "));}};}
if(process.env.SHARD){const [k,n]=process.env.SHARD.split('/').map(Number);ids=ids.filter((_,i)=>i%n===k);}
let ng=0,tms=0;
for(const sid of ids){for(let s=S0;s<S0+N;s++){if(process.env.ONLY&&+process.env.ONLY!==s)continue;
 CUR=`esc ${sid} seed ${s}`;let g,d,n=0;const t0=Date.now();
 try{g=new C.Game(sid,s*17+3,{});install(g);C.AI.setLevel&&C.AI.setLevel('mid');d=g.step();
  while(d&&n<12000){d=g.step(C.AI.decide(g,d));n++;}
  if(!g.over)viol('END-NONE','la partida no termina');ng++;}catch(e){viol('CRASH',e.stack.split('\n').slice(0,2).join(' | '));}
 tms+=Date.now()-t0;if(Date.now()-t0>20000)viol('SLOW',CUR+' '+(Date.now()-t0)+'ms');}}
console.log(JSON.stringify({games:ng,ms:tms,coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
