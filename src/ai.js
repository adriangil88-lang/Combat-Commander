// ===== IA heurística =====
'use strict';
const AI=(function(){
 // distribución 2d6
 const P2=[];for(let i=0;i<=12;i++)P2[i]=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)P2[a+b]+=1/36;
 const DIFF={};for(let x=2;x<=12;x++)for(let y=2;y<=12;y++){const d=x-y;DIFF[d]=(DIFF[d]||0)+P2[x]*P2[y];}
 function pGT(k){let p=0;for(const d in DIFF)if(+d>k)p+=DIFF[d];return p;} // P(X-Y>k)
 function pBreak(total,ml,moving){return moving?pGT(ml-total-1):pGT(ml-total);} // atk+X > ml+Y
 function pLt(n){let p=0;for(let i=2;i<=12;i++)if(i<n)p+=P2[i];return p;}
 const VAL=(g,u)=>{const c=CAT[u.k];let v=c.kind==='squad'?2:c.kind==='team'?1:c.kind==='hero'?1:1+c.cmd*1.5;if(u.broken)v*=1.3;if(u.wpn)v+=1;return v;};
 function me(d){return d.side;}
 // parámetros aprendibles por rol (autojuego)
 const W0={att:{cov:0.6,covT:1.1,gw:6,appr:0.35,thr:0.12,fireK:2.2,moveM:0.6,moveT:0.6,pass:0.45,melee:0.45,advK:0.35,objH:0.5,fut:0.2,sacBr:1,sacLd:0,rtCov:1.5,rtThr:0.2,rtLd:1},
           def:{cov:1,covT:1.1,gw:2,appr:0,thr:0.12,fireK:2.2,moveM:0.35,moveT:0,pass:0.45,melee:0.45,advK:0.35,objH:1.2,fut:0.2,sacBr:1,sacLd:0,rtCov:1.5,rtThr:0.2,rtLd:1}};
 const clone=o=>JSON.parse(JSON.stringify(o));
 const WE=clone(W0);Object.assign(WE.att,{gw:3,fireK:1,moveM:0.3,pass:0.6,melee:0.3});Object.assign(WE.def,{fireK:1,moveM:0.2,pass:0.6});
 const WH=(()=>{const b=(typeof AIW_HARD!=='undefined'&&AIW_HARD)?clone(AIW_HARD):clone(W0);for(const r of ['att','def'])for(const k in W0[r])if(b[r][k]===undefined)b[r][k]=W0[r][k];return b;})();
 // ---- aprendizaje en las partidas del jugador (nivel Difícil) ----
 const LSK='cce_ai_learn';let LRNS={},CAND=null,EPR=null,LEVEL='mid';
 const lsk=()=>LEVEL==='hard'?LSK:LSK+'_'+LEVEL;
 const basePrior=()=>LEVEL==='hard'?WH:W0;
 function lrnLoad(){const kk=lsk();if(LRNS[kk])return LRNS[kk];const B=basePrior();let L=null;try{const j=JSON.parse(localStorage.getItem(kk));if(j&&j.att&&j.def)L=j;}catch(e){}
  if(!L)L={att:clone(B.att),def:clone(B.def),n:0,base:{att:null,def:null}};
  for(const r of ['att','def'])for(const k in B[r])if(L[r][k]===undefined)L[r][k]=B[r][k];if(!L.opt)L.opt={};LRNS[kk]=L;return L;}
 function lrnSave(){try{const L=LRNS[lsk()];const ks=Object.keys(L.opt);if(ks.length>3000){ks.sort((a,b)=>L.opt[a].n-L.opt[b].n);for(const k of ks.slice(0,ks.length-2500))delete L.opt[k];}localStorage.setItem(lsk(),JSON.stringify(L));}catch(e){}}
 function beginLearn(role){const L=lrnLoad();const c={};for(const k in L[role])c[k]=Math.max(0,L[role][k]*(1+(Math.random()-0.5)*0.3)+(L[role][k]===0?Math.random()*0.03:0));CAND=CAND||{};CAND[role]=c;EPR=EPR||{};EPR[role]=[];}
 function endLearn(role,score){const L=lrnLoad();
  if(EPR&&EPR[role]){const rn=Math.max(0,Math.min(1,(score+0.3)/1.6));const seen={};for(const k of EPR[role]){if(seen[k])continue;seen[k]=1;const e=L.opt[k]||(L.opt[k]={m:0.5,n:0});e.n++;e.m+=(rn-e.m)/Math.min(e.n,40);}delete EPR[role];}
  if(!CAND||!CAND[role]){lrnSave();return;}const c=CAND[role],b=L.base[role];
  if(b===null||b===undefined){L.base[role]=score;L[role]=c;}
  else{const f=score>b?0.35:-0.12;for(const k in c)L[role][k]=Math.max(0,L[role][k]+f*(c[k]-L[role][k]));L.base[role]=0.8*b+0.2*score;}
  delete CAND[role];L.n++;lrnSave();}
 function abortLearn(){CAND=null;EPR=null;}
 function learnInfo(){const L=lrnLoad();return {n:L.n};}
 function learnDump(){return JSON.parse(JSON.stringify(lrnLoad()));}
 function resetLearn(){LRNS={};CAND=null;EPR=null;try{localStorage.removeItem(LSK);localStorage.removeItem(LSK+'_mid');}catch(e){}}
 function hardTable(){const L=lrnLoad();const t={att:L.att,def:L.def};if(CAND){for(const r in CAND)t[r]=CAND[r];}return t;}
 const TABLES={easy:WE,get mid(){return hardTable();},get hard(){return hardTable();}},NOISE={easy:1.3,mid:0,hard:0};
 function setLevel(l){LEVEL=TABLES[l]?l:'mid';}
 function WR(g,s){const T=(typeof AIW!=='undefined'&&AIW)?AIW:TABLES[LEVEL];return g.P[s].posture!=='defend'?T.att:T.def;}
 function goals(g,s){ // hexágonos objetivo con peso
  const res=[];const known=g.chits.open.concat(g.P[s].secret);
  for(let n=1;n<=5;n++){const h=g.B.objHex[n];if(!h)continue;let w=0.6;for(const c of known){const o=OBJCHITS[c];if(o.o===n||o.o==='all')w+=o.v;if(o.sd)w+=1;}
   res.push({h,w,n,mine:g.objCtl[n]===s});}
  return res;}
 const PDC=new Map();
 function pathField(g,s,gh){const key=g.B.id+'|'+s+'|'+gh;let f=PDC.get(key);if(f)return f;
  const sample=g.onMap(s).find(u=>CAT[u.k].kind==='squad')||g.onMap(s)[0];f={[gh]:0};if(!sample){PDC.set(key,f);return f;}
  const q=[gh];while(q.length){q.sort((a,b)=>f[a]-f[b]);const h=q.shift();for(const n of NB[h]){const c=g.moveCost([sample],n,h);if(c===Infinity)continue;const nd=f[h]+Math.max(1,c);if(f[n]===undefined||nd<f[n]){f[n]=nd;q.push(n);}}}
  PDC.set(key,f);return f;}
 function pdist(g,s,h,gh){if(!(typeof AIEV!=='undefined'&&AIEV&&AIEV.path))return hexDist(h,gh);const f=pathField(g,s,gh);const v=f[h];return v===undefined?hexDist(h,gh)*2:v;}
 function exitWanted(g,s){if(g.sc.ssr.noExit==='both'||g.sc.ssr.noExit===s)return false;return g.chitDouble('W',s)&&(!g.sc.ssr.evasion||s==='A')&&g.P[s].posture!=='defend'||(g.sc.ssr.noExit===OTHER[s]);}
 function enemyThreat(g,s,h){let t=0;for(const e of g.onMap(OTHER[s])){if(e.broken)continue;const st=g.st(e);const d=hexDist(e.hex,h);let r=st.r,fp=st.fp;
   if(e.wpn&&!g.wpns[e.wpn].broken){const w=g.wst(g.wpns[e.wpn]);if(!w.ord){r=Math.max(r,w.r);fp+=w.fp;}}
   if(d<=r&&g.los(e.hex,h).ok)t+=Math.max(1,fp)*(d<=1?1.3:1);}return t;}
 function thrPre(g,s,h){return enemyThreat(g,s,h);}
 function hexValue(g,s,h,u,cache){const key=h;if(cache&&cache[key]!==undefined)return cache[key];
  const att=g.P[s].posture!=='defend';const gl=goals(g,s);let v=0;
  const cv=g.hexCover(h);const thr0=enemyThreat(g,s,h);const Wp=WR(g,s);v+=cv*(0.45+Math.min(1,thr0/6)*Wp.covT)*Wp.cov;if(g.hm[h].fort==='wire')v-=3;if(g.hm[h].fort==='mines')v-=4;
  let best=99,bw=0;for(const o of gl){const d=hexDist(h,o.h);if(o.mine){if(d===0)v+=o.w*Wp.objH;continue;}const pd=pdist(g,s,h,o.h);const sc=o.w/(1+pd);if(sc>bw){bw=sc;best=d;}if(d===0)v+=o.w*1.5+2;}
  const urg=1+Math.max(0,(g.time-(g.sc.time||0))/Math.max(1,g.sd-(g.sc.time||0)));v+=bw*(att?Wp.gw*urg:Wp.gw);
  if(u&&!g.isLeader(u)){if(g.at(h,s).some(x=>x!==u&&CAT[x.k].kind==='leader'&&!x.broken))v+=0.7;}
  if(u&&CAT[u.k].kind==='leader'){v+=Math.min(3,g.at(h,s).filter(x=>x!==u&&!g.isLeader(x)).length)*0.6;}
  if(u&&u.broken){v-=thrPre(g,s,h)*0.15;}
  {let fr=0;for(const n of NB[h])fr+=g.at(n,s).length*0.3+g.hexCover(n)*0.1;v+=fr*Wp.fut;}
  // ir hacia el enemigo si ataca
  if(att){let dmin=99;for(const e of g.onMap(OTHER[s]))dmin=Math.min(dmin,hexDist(e.hex,h));if(dmin<99)v+=Math.max(0,6-dmin)*Wp.appr;}
  if(exitWanted(g,s)){v+=(14-g.edgeDist(h,OTHER[s]))*0.9;}
  const thr=thr0;v-=thr*Wp.thr*Math.max(0.3,(5-cv)/5);
  if(NOISE[LEVEL])v+=(Math.random()-0.5)*2*NOISE[LEVEL];if(cache)cache[key]=v;return v;}
 function bestAttack(g,s,ps,moving){ // devuelve {hex,score,ps}
  let best=null;
  const tg=ALLHEX.filter(h=>g.enemyIn(h,s));
  for(const h of tg){let can=ps.filter(p=>g.canHit(p,h));if(!can.length)continue;
   const non=can.filter(p=>!g.pStat(p).ord);const ord=can.filter(p=>g.pStat(p).ord);
   const groups=[];if(non.length&&g.groupValid(non))groups.push(non);else for(const p of non)groups.push([p]);for(const p of ord)groups.push([p]);
   for(const grp of groups){const gr=g.groupFP(grp,[h]);let fp=gr.fp-(gr.night||0);if(fp<1&&!gr.ord)continue;
    let hitP=1;if(gr.ord){const t=gr.sts[0];const rng=hexDist(t.hex,h);const l=g.los(t.hex,h);let c=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(a*b-(l.hind||0)>rng)c++;hitP=c/36;}
    const art=grp.some(p=>p.w&&CAT[g.wpns[p.w].k].mortar);const flame=grp.some(p=>p.w&&CAT[g.wpns[p.w].k].flame);
    let sc=0;for(const u of g.at(h,OTHER[s])){const ml=g.morale(u,{art,flame,hedge:!art&&grp.some(p=>g.crossesSide(g.units[p.u].hex,h,'Hedge')),wall:!art&&grp.some(p=>g.crossesSide(g.units[p.u].hex,h,'Wall'))});
     sc+=pBreak(fp+(art&&g.B.h[h].t==='Woods'?2:0),ml,moving&&moving.has(u.id))*VAL(g,u);}
    if(typeof AIEV!=='undefined'&&AIEV&&AIEV.tgt){const ob=g.B.h[h].obj;if(ob&&g.objCtl[ob]!==s)sc*=1.35;}
    sc*=hitP;if(!best||sc>best.score)best={hex:h,score:sc,ps:grp};}}
  return best;}
 function fireOptions(g,s,opSet){const res=[];const pool=g.onMap(s).filter(u=>!u.act);
  for(const u of pool){let us=[u];if(CAT[u.k].kind==='leader'&&!u.broken)us=us.concat(pool.filter(o=>o!==u&&!g.isLeader(o)&&g.inRadius(u,o)));
   const ps=[];for(const x of us)ps.push(...g.pieces(x));const b=bestAttack(g,s,ps);if(b)res.push({u,score:b.score*(us.length>1?1.05:1),b});}
  res.sort((a,b)=>b.score-a.score);return res;}
 function moveGain(g,s,u){if(!g.canStep(u))return 0;const here=hexValue(g,s,u.hex,u);const reach=reachable(g,[u],u.hex,g.st(u).mv);let best=0;
  for(const h in reach){if(g.figIn(h,s)+g.fig(u)>g.STK)continue;const v=hexValue(g,s,h,u)-here;if(v>best)best=v;}return best;}
 function reachable(g,us,from,mp){const dist={[from]:0},prev={};const q=[from];
  while(q.length){q.sort((a,b)=>dist[a]-dist[b]);const h=q.shift();
   for(const n of NB[h]){const c=g.moveCost(us,h,n);if(c===Infinity)continue;const roadB=(g.B.h[n].road)?1:0;const nd=dist[h]+c;if(nd>mp+roadB)continue;if(g.hm[h].fort==='wire'&&h!==from)continue;
    if(dist[n]===undefined||nd<dist[n]){dist[n]=nd;prev[n]=h;q.push(n);}}}
  const res={};for(const h in dist)res[h]={d:dist[h],prev:prev[h]};return res;}
 function firstStep(reach,from,to){let h=to;while(reach[h]&&reach[h].prev&&reach[h].prev!==from)h=reach[h].prev;return h;}
 function meleeOdds(g,s,us,h){const mine=us.reduce((a,u)=>{const t=g.st(u);return a+t.fp+(t.box.includes('F')?1:0);},0);
  const th=g.at(h,OTHER[s]).reduce((a,u)=>{const t=g.st(u);return a+t.fp+(t.box.includes('F')?1:0);},0);return pGT(th-mine);}
 // ---------- asalto coordinado: un líder activa a varias unidades que avanzan juntas a un hexágono enemigo ----------
 function mfpOf(g,u){const t=g.st(u);return t.fp+(t.box.includes('F')?1:0);}
 function assaultPlan(g,s){const pool=g.onMap(s).filter(u=>!u.act&&!u.broken);const bonus=(g.sc.ssr.meleeBonus&&g.sc.ssr.meleeBonus[s])||0;const bonE=(g.sc.ssr.meleeBonus&&g.sc.ssr.meleeBonus[OTHER[s]])||0;let best=null;
  const gl=goals(g,s);
  for(const A of pool){const ldr=CAT[A.k].kind==='leader';
   const grp=[A];if(ldr)for(const o of pool)if(o!==A&&!g.isLeader(o)&&g.inRadius(A,o))grp.push(o);
   const targets=new Set();for(const u of grp)for(const n of g.advDest(u))if(g.enemyIn(n,s))targets.add(n);
   for(const T of targets){const adj=grp.filter(u=>g.advDest(u).includes(T));if(!adj.length)continue;
    const foes=g.at(T,OTHER[s]);if(!foes.length)continue;
    const th=foes.reduce((a,u)=>a+mfpOf(g,u),0)+bonE;const gainU=foes.reduce((a,u)=>a+VAL(g,u),0)*1.5;
    const og=g.B.h[T].obj&&g.objCtl[g.B.h[T].obj]!==s?(gl.find(o=>o.h===T)||{w:1}).w*2.5:0;
    const nl=adj.filter(u=>!g.isLeader(u));const variants=[nl];if(nl.length!==adj.length)variants.push(adj);
    for(const mem of variants){if(!mem.length)continue;if(g.figIn(T,s)+mem.reduce((a,u)=>a+g.fig(u),0)>g.STK)continue;
     const mine=mem.reduce((a,u)=>a+mfpOf(g,u),0)+bonus;const k=th-mine;const pw=pGT(k),pt=DIFF[k]||0;
     const lossU=mem.reduce((a,u)=>a+VAL(g,u),0)*1.5;
     const ev=(pw*(gainU+og)+pt*(gainU-lossU)-(1-pw-pt)*lossU)*0.85;
     if(!best||ev>best.score)best={score:ev,lead:A.id,members:mem.map(u=>u.id),target:T,pw};}}}
  return best;}
 // ---------- decisión principal ----------
 function mainDecision(g,d){const s=d.side;const P=g.P[s];const plan={};const attP=P.posture!=='defend';let best={v:P.ordersUsed?'end':'pass',score:P.ordersUsed?(attP?0.35:0.6):0.4};
  const myvp0=(s==='A'?g.vp():-g.vp());const tfr0=Math.max(0,(g.time-(g.sc.time||0))/Math.max(1,g.sd-(g.sc.time||0)));
  const URG=(attP&&typeof AIEV!=='undefined'&&AIEV&&AIEV.urg)?Math.min(1,tfr0*0.8+Math.max(0,-myvp0)/14):0;
  const cards=d.opts.filter(o=>o.card&&!o.disabled);
  const byOrd={};for(const o of cards){const ord=CARDS[o.card].ord;(byOrd[ord]=byOrd[ord]||[]).push(o);}
  const OL=LEVEL==='easy'?null:lrnLoad();const octx=OL?optCtx(g,s,{kind:'ord'}):'';
  const obias=ord=>{if(!OL)return 0;const e=OL.opt[octx+'|'+ord];if(!e)return (Math.random()-0.5)*0.12;const lam=e.n/(e.n+12);return (e.m-0.5)*1.2*lam+(Math.random()-0.5)*0.12*(1-lam);};
  const consider=(ord,score,extra)=>{if(byOrd[ord]){if(score>0.05)score+=obias(ord);if(score>best.score)best={v:byOrd[ord][0].v,score,ord,extra};}};
  if(byOrd.fire){const f=fireOptions(g,s);if(f.length)consider('fire',f[0].score*WR(g,s).fireK+0.2,{fire:f[0]});}
  if(byOrd.recover){const n=g.onMap(s).filter(u=>u.broken).reduce((a,u)=>a+VAL(g,u)*pLt(g.morale(u)),0)+g.onMap(s).filter(u=>u.sup).length*0.3;consider('recover',n*1.1);}
  if(byOrd.rout&&!g.P[OTHER[s]].rr){const n=g.onMap(OTHER[s]).filter(u=>u.broken).reduce((a,u)=>{const ml=g.morale(u);let p=0;for(let i=2;i<=12;i++)if(i>ml)p+=P2[i]*(g.edgeDist(u.hex,u.side)<i-ml?1.6:0.8);return a+p*VAL(g,u);},0);consider('rout',n*1.2);}
  if(byOrd.move){let tot=0;const us=g.onMap(s).filter(u=>!u.act);const ldr=us.filter(u=>CAT[u.k].kind==='leader'&&!u.broken);
   let bestL=null,bs=0;for(const u of us){let grp=[u];if(ldr.includes(u))grp=grp.concat(us.filter(o=>o!==u&&!g.isLeader(o)&&g.inRadius(u,o)));
    const sc=grp.reduce((a,x)=>a+moveGain(g,s,x),0);if(sc>bs){bs=sc;bestL=u;}}
   const att=P.posture!=='defend';const myvp=(s==='A'?g.vp():-g.vp());const deficit=Math.max(0,-myvp+1);
   const tfrac=Math.max(0,(g.time-(g.sc.time||0))/Math.max(1,g.sd-(g.sc.time||0)));
   const Wm=WR(g,s);const mult=att?(Wm.moveM+Math.min(1.2,deficit/8)+tfrac*Wm.moveT):Wm.moveM;
   consider('move',bs*mult+(att&&deficit>0&&bs>0.5?0.5:0),{lead:bestL&&bestL.id});}
  if(byOrd.advance){let bs=0,bu=null;for(const u of g.onMap(s).filter(u=>!u.act&&!u.broken)){for(const n of g.advDest(u)){let sc=0;
     if(g.enemyIn(n,s)){const st=g.at(u.hex,s).filter(x=>!x.broken&&!x.act);const p=meleeOdds(g,s,st,n);const ob=g.B.h[n].obj&&g.objCtl[g.B.h[n].obj]!==s?2:0;sc=p>0.55-0.28*URG?(p-0.3+0.2*URG)*(g.at(n,OTHER[s]).reduce((a,x)=>a+VAL(g,x),0)*1.5+ob*(1+2*URG)):0;}
     else{sc=(hexValue(g,s,n,u)-hexValue(g,s,u.hex,u))*0.35;}
     if(sc>bs){bs=sc;bu=u;}}}consider('advance',bs,{u:bu&&bu.id});
   if((typeof AIEV!=='undefined'&&AIEV&&AIEV.assault)){const ap=assaultPlan(g,s);if(ap&&ap.pw>0.45&&ap.score>0.25)consider('advance',ap.score*(typeof AIEV!=='undefined'&&AIEV.mel||1),{assault:ap});}}
  for(const ord of ['infil0','infil1','infil2','infil3'])if(byOrd[ord]){const cost=+ord[5];consider(ord,0.95-cost*0.25+(g.sightCount()<2?0.4:0)+(g.onMap(s).length<4?0.5:0));}
  for(const T of ['crew','section','troop','band'])if(byOrd['muster_'+T])consider('muster_'+T,0.75);
  if(byOrd['artillery denied']){const rr=g.P[OTHER[s]].radio;consider('artillery denied',rr?(rr.broken?2.2:1.6):0.8);}
  if(byOrd['artillery request']){const r=P.radio;if(!r&&g.sc.ssr.nightBP)consider('artillery request',0.9);else if(r&&r.broken)consider('artillery request',1.5);
   else if(r){let bs=0;for(const L of g.onMap(s).filter(u=>g.isLeader(u)&&!u.broken&&!u.act)){for(const e of g.onMap(OTHER[s])){if(!g.los(L.hex,e.hex).ok)continue;const area=[e.hex,...NB[e.hex]];
      if(g.onMap(s).some(x=>area.includes(x.hex)||NB[e.hex].some(n=>adj(n,x.hex))))continue;const sc=area.reduce((a,h)=>a+g.at(h,OTHER[s]).reduce((b,x)=>b+VAL(g,x)*0.35,0),0);if(sc>bs)bs=sc;}}consider('artillery request',bs);}}
  const junk=P.hand.filter(c=>{const o=CARDS[c].ord;return o==='confuse'||(o==='artillery request'&&!P.radio)||(o==='artillery denied'&&!g.P[OTHER[s]].radio);}).length;
  const cntO={};for(const c of P.hand)cntO[CARDS[c].ord]=(cntO[CARDS[c].ord]||0)+1;
  const junk2=junk+Object.entries(cntO).filter(([o])=>o!=='fire'&&o!=='move').reduce((a,[o,n])=>a+Math.max(0,n-1),0);
  const hf=d.opts.find(o=>o.v==='heroFire'),hm=d.opts.find(o=>o.v==='heroMove');
  if(hf){const h=g.onMap(s).find(u=>CAT[u.k].kind==='hero');const b=bestAttack(g,s,g.pieces(h));if(b&&b.score>0.2)return 'heroFire';}
  if(hm){const h=g.onMap(s).find(u=>CAT[u.k].kind==='hero');if(moveGain(g,s,h)>0.8){g.aiPlan={ord:'move',extra:{}};return 'heroMove';}}
  if(!P.ordersUsed&&(best.score<WR(g,s).pass*(1-0.7*URG)||(junk2>=2&&best.score<0.6+junk2*0.25))){best={v:'pass',score:0.5+junk*0.2};}
  g.aiPlan={ord:best.ord,extra:best.extra||{}};
  if(OL&&best.ord){const role=attP?'att':'def';if(EPR&&EPR[role]&&EPR[role].length<600)EPR[role].push(octx+'|'+best.ord);}
  return best.v;}
 function deployScore(g,s,h,u){const att=g.P[s].posture==='attack';let v=g.hexCover(h)*1.5;const gl=goals(g,s);
  for(const o of gl){const d=hexDist(h,o.h);if(!att&&d===0)v+=2.5+o.w;if(!att)v+=Math.max(0,3-d)*0.4*o.w/2;}
  const ed=g.edgeDist(h,s);v+=att?ed*0.6:ed*0.15;
  const here=g.at(h,s);if(here.length>=2)v-=3*(here.length-1);if(u&&CAT[u.k].kind==='leader'&&here.some(x=>!g.isLeader(x)))v+=1.5;if(u&&!g.isLeader(u)&&here.some(x=>CAT[x.k].kind==='leader'))v+=0.6;
  if(g.hm[h].fort&&g.hm[h].fort!=='wire'&&g.hm[h].fort!=='mines')v+=2;
  return v+Math.random()*0.6;}
 function pickHexBy(d,f){let b=null,bs=-1e9;for(const o of d.opts){if(!o.hex)continue;const s=f(o.hex);if(s>bs){bs=s;b=o.v;}}return b!==null?b:d.opts[0].v;}
 function decide0(g,d){const s=d.side;const o=OTHER[s];const opts=d.opts.filter(x=>!x.disabled);
  const has=v=>opts.some(x=>x.v===v);const plan=g.aiPlan||{};
  try{
  switch(d.kind){
  case 'info':return 'ok';
  case 'main':{const hd=opts.find(x=>/^hid:/.test(x.v));if(hd)return hd.v;return mainDecision(g,d);}
  case 'hidHex':{const u=g.units[d.unit];return pickHexBy(d,h=>deployScore(g,s,h,u));}
  case 'hidWpn':{let b=null,bs=-1e9;for(const x of opts){const v=VAL(g,g.units[x.v]);if(v>bs){bs=v;b=x.v;}}return b;}
  case 'activate':{const k=d.actKind;
   if(k==='fire'||k==='opfire'){if(plan.extra&&plan.extra.fire&&has(plan.extra.fire.u.id)&&k==='fire')return plan.extra.fire.u.id;
    let best=null,bs=-1;for(const x of opts){if(!x.unit)continue;const u=g.units[x.unit];let us=[u];if(CAT[u.k].kind==='leader'&&!u.broken)us=us.concat(g.onMap(s).filter(q=>q!==u&&!g.isLeader(q)&&g.inRadius(u,q)&&!q.act));
     const ps=[];for(const q of us)ps.push(...g.pieces(q,k==='opfire'));const b=bestAttack(g,s,ps,g.moveCtx&&g.moveCtx.ids);const sc=b?b.score:0;if(sc>bs){bs=sc;best=x.v;}}return best||opts[0].v;}
   if(k==='move'&&plan.extra&&plan.extra.lead&&has(plan.extra.lead))return plan.extra.lead;
   if(k==='advance'&&plan.extra&&plan.extra.assault&&has(plan.extra.assault.lead))return plan.extra.assault.lead;
   if(k==='advance'&&plan.extra&&plan.extra.u&&has(plan.extra.u))return plan.extra.u;
   if(k==='arty'){let b=null,bs=-1;for(const x of opts){if(!x.unit)continue;const L=g.units[x.unit];const sc=g.onMap(o).filter(e=>g.los(L.hex,e.hex).ok).length;if(sc>bs){bs=sc;b=x.v;}}return b||opts[0].v;}
   let best=null,bs=-1;for(const x of opts){if(!x.unit)continue;const u=g.units[x.unit];const sc=moveGain(g,s,u)+(CAT[u.k].kind==='leader'?1:0);if(sc>bs){bs=sc;best=x.v;}}return best||opts[0].v;}
  case 'activateSub':{const k=d.actKind;if(k==='fire'||k==='opfire')return opts.filter(x=>{const u=g.units[x.v];return g.pieces(u,k==='opfire').some(p=>ALLHEX.some(h=>g.enemyIn(h,s)&&g.canHit(p,h)));}).map(x=>x.v);
   if(k==='advance')return plan.extra&&plan.extra.assault?opts.filter(x=>plan.extra.assault.members.includes(x.v)).map(x=>x.v):[];return opts.map(x=>x.v);}
  case 'fireTarget':{const ps=(d.pieces||[]);const b=bestAttack(g,s,ps.length?ps:[],g.moveCtx&&g.moveCtx.ids);
   if(b&&has(b.hex)&&b.score>0.08){g.aiFire=b;return b.hex;}if(has('end'))return 'end';return opts[0].v;}
  case 'firePieces':{const b=g.aiFire;if(b&&b.hex===d.target){const vs=b.ps.map(p=>p.u+'|'+(p.w||'')).filter(v=>opts.some(x=>x.v===v));if(vs.length)return vs;}
   const ps=opts.map(x=>{const [u,w]=x.v.split('|');return {u,w:w||null};});const bb=bestAttack(g,s,ps,g.moveCtx&&g.moveCtx.ids);
   if(bb)return bb.ps.map(p=>p.u+'|'+(p.w||''));return [opts[0].v];}
  case 'fireActs':{const pl=opts.filter(x=>x.v!=='no');if(!pl.length)return 'no';
   const cnt=c=>g.P[s].hand.filter(x=>CARDS[x].ord===CARDS[c].ord).length;
   for(const x of pl){if(x.act==='spray fire')return x.v;const ord=CARDS[x.card].ord;if(ord==='confuse'||ord==='artillery denied'||cnt(x.card)>1||g.P[s].hand.length>=g.P[s].hs)return x.v;}
   return 'no';}
  case 'defActs':{const u=g.units[d.unit];const ml=g.morale(u);const att=d.attack;const danger=pBreak(att,ml,false);
   if(danger>0.35){for(const x of opts)if(x.v==='htrench'||x.v==='hpill')return x.v;if(has('conceal'))return 'conceal';}return 'no';}
  case 'moveSel':{let best=null,bs=0.4;for(const x of opts){if(!x.unit)continue;const u=g.units[x.unit];const gn=moveGain(g,s,u);if(gn>bs){bs=gn;best=x.v;}}
   if(best)return best;return has('end')?'end':opts.find(x=>x.unit)?opts.find(x=>x.unit).v:opts[opts.length-1].v;}
  case 'moveGroup':if(plan.extra&&plan.extra.assault&&g.aiPlan.extra.assault.members.length)return opts.filter(x=>plan.extra.assault.members.includes(x.v)).map(x=>x.v);return opts.map(x=>x.v);
  case 'moveStep':{const gr=d.group.map(id=>g.units[id]);const here=gr[0].hex;const reach=reachable(g,gr,here,d.left);
   const gf=gr.reduce((a,u)=>a+g.fig(u),0);const over=h=>{const f=g.at(h,s).filter(u=>!gr.includes(u)).reduce((a,u)=>a+g.fig(u),0);return f+gf>g.STK?40:0;};
   let best=here,bv=hexValue(g,s,here,gr[0])+0.6-over(here);for(const h in reach){if(h===here)continue;const v=hexValue(g,s,h,gr[0])-over(h);if(v>bv){bv=v;best=h;}}
   if(has('exit')&&exitWanted(g,s))return 'exit';
   if(best===here)return 'stop';const st=firstStep(reach,here,best);return has(st)?st:'stop';}
  case 'advSel':{if(plan.extra&&plan.extra.assault){const m=opts.find(x=>x.unit&&plan.extra.assault.members.includes(x.unit));return m?m.v:(has('end')?'end':opts[0].v);}
   let best=null,bs=0.2;for(const x of opts){if(!x.unit)continue;const u=g.units[x.unit];for(const n of g.advDest(u)){let sc;if(g.enemyIn(n,s)){sc=meleeOdds(g,s,g.at(u.hex,s).filter(q=>!q.broken),n)-WR(g,s).melee;}else sc=(hexValue(g,s,n,u)-hexValue(g,s,u.hex,u))*0.3;if(sc>bs){bs=sc;best=x.v;}}}
   return best||(has('end')?'end':opts[0].v);}
  case 'advDest':{const u=g.units[d.unit];if(plan.extra&&plan.extra.assault&&plan.extra.assault.members.includes(u.id)){return has(plan.extra.assault.target)?plan.extra.assault.target:'stay';}
   let best='stay',bs=0.15;for(const x of opts){if(!x.hex)continue;if(!g.enemyIn(x.hex,s)&&g.figIn(x.hex,s)+g.fig(u)>g.STK)continue;let sc;if(g.enemyIn(x.hex,s))sc=meleeOdds(g,s,g.at(u.hex,s).filter(q=>!q.broken),x.hex)-WR(g,s).melee;else sc=(hexValue(g,s,x.hex,u)-hexValue(g,s,u.hex,u))*0.3;if(sc>bs){bs=sc;best=x.v;}}return best;}
  case 'opfire':{const h=d.hex;const movers=g.at(h,o);if(has('fire')){const ps=[];for(const id of g.P[s].opAct){const u=g.units[id];if(u&&u.loc==='map')for(const p of g.pieces(u,true))if(g.canHit(p,h))ps.push(p);}
    const b=bestAttack(g,s,ps,g.moveCtx&&g.moveCtx.ids);if(b&&b.score>0.35){g.aiFire=b;return 'fire';}}
   if(has('card')){const f=fireOptions(g,s).filter(x=>x.b.hex===h);const cnt=g.P[s].hand.filter(c=>CARDS[c].ord==='fire').length;if(f.length&&f[0].score>(cnt>1?0.45:0.7))return 'card';}
   return 'no';}
  case 'init':{const r=d.roll;const w=r.why||'';if(/muerte|defensa|melé|retirada|minas|artillería|comisario|puntería/.test(w)&&Math.random()<0.7)return 'yes';return 'no';}
  case 'hiddenFort':return has('hm')?'hm':has('hw')?'hw':'no';
  case 'lightwounds':return 'yes';
  case 'ambush':return 'yes';
  case 'ambushVictim':{let b=null,bv=1e9;for(const x of opts){const u=g.units[x.v];const Wp=WR(g,s);const v=VAL(g,u)-(u.broken?Wp.sacBr:0)+(g.isLeader(u)?Wp.sacLd:0);if(v<bv){bv=v;b=x.v;}}return b;}
  case 'noq':return 'yes';
  case 'discard':{const P=g.P[s];const att=P.posture!=='defend';const cnt={};
   const util=c=>{const C=CARDS[c];const o=C.ord;cnt[o]=(cnt[o]||0)+1;let u={fire:3,move:att?2.6:1.6,advance:1.4,recover:g.onMap(s).some(x=>x.broken)?2.4:0.7,rout:g.onMap(OTHER[s]).some(x=>x.broken)?2:1,
     'artillery request':P.radio?1.6:0,'artillery denied':g.P[OTHER[s]].radio?1.2:0,confuse:(g.sc.ssr.fo&&g.sc.ssr.fo[s]&&P.radio)?1.3:0}[o]||1;if(cnt[o]>2)u-=1.2*(cnt[o]-2);
    if(['hand grenades','conceal','hidden mines','hidden wire','ambush','light wounds','crossfire','sustain fire','spray fire','smoke grenades','assault fire'].includes(C.act))u+=0.5;return u;};
   const sc=opts.map(x=>({v:x.v,u:util(x.card)})).sort((a,b)=>a.u-b.u);
   let pick=sc.filter(x=>x.u<1.3).map(x=>x.v);if(pick.length<2)pick=sc.slice(0,Math.min(2,sc.length)).map(x=>x.v);
   return pick.slice(0,d.multi.max);}
  case 'onPass':{const x=opts.find(x=>x.v==='hu');if(x)return 'hu';const dm=opts.find(x=>x.v.startsWith('demo:')&&g.hm[x.hex].fort!=='foxholes');return dm?dm.v:'no';}
  case 'deploy':{const u=g.units[d.unit];return pickHexBy(d,h=>deployScore(g,s,h,u));}
  case 'deployW':{let b=null,bs=-1e9;for(const x of opts){const u=g.units[x.v];const c=CAT[u.k];let sc=c.kind==='squad'?3:c.kind==='team'?2.5:0;if(c.k.includes('Weapon Team'))sc+=2;sc+=(u.hex?g.hexCover(u.hex)*0.3:0)+Math.random()*0.2;if(sc>bs){bs=sc;b=x.v;}}return b;}
  case 'deployF':{const f=d.fort;return pickHexBy(d,h=>{let v=Math.random();const own=g.at(h,s).length;if(f==='wire'||f==='mines'){v+=own?-5:0;v+=(8-g.edgeDist(h,o))*0.3;v+=goals(g,s).some(q=>hexDist(q.h,h)===1)?2:0;v-=g.hexCover(h)*0.5;}else{v+=own*3+(g.B.h[h].obj?3:0)-g.hexCover(h);}return v;});}
  case 'reinf':case 'supportHex':{const u=g.units[d.unit];return pickHexBy(d,h=>hexValue(g,s,h,u)+Math.random()*0.3);}
  case 'removeSmoke':return pickHexBy(d,h=>g.at(h,o).length*2-g.at(h,s).length*2+Math.random());
  case 'sniper':{let b='no',bs=0;for(const x of opts){if(!x.unit)continue;const u=g.units[x.unit];if(u.side===s)continue;const v=VAL(g,u)*(u.broken?1.5:1)+(g.isLeader(u)?1:0);if(v>bs){bs=v;b=x.v;}}return b;}
  case 'evUnit':{const p=d.prompt;const want=/Interdicción|Muerto en combate|Fuego de supresión|Neurosis/.test(p)?'enemy':/Prisioneros|Comisario|Fósforo|Desdoblar/.test(p)?'own':'own';
   if(/Desdoblar/.test(p))return 'no';
   let b=null,bs=-1e9;for(const x of opts){if(!x.unit){continue;}const u=g.units[x.unit];let v=VAL(g,u);if(want==='enemy')v=u.side===o?v+10:-v;else v=u.side===s?v+10:-v;if(/Prisioneros|Fósforo/.test(p))v=-VAL(g,u);if(v>bs){bs=v;b=x.v;}}
   if(b)return b;if(/Heridos/.test(p)){let bb=null;for(const x of opts){const u=g.units[x.v];if(u&&u.side===s){bb=x.v;break;}}return bb||opts[0].v;}return opts[0].v;}
  case 'evHex':{const p=d.prompt;if(/Fósforo/.test(p))return pickHexBy(d,h=>g.at(h,o).reduce((a,u)=>a+VAL(g,u),0)-g.at(h,s).length*3-0.5)||'no';
   if(/Zapadores/.test(p))return pickHexBy(d,h=>g.edgeDist(h,s)<5?-1:(8-hexDist(h,g.B.objHex[1]||h)));if(/Apoyo/.test(p))return pickHexBy(d,h=>g.at(h,o).length-g.at(h,s).length);
   return pickHexBy(d,h=>g.at(h,s).length+g.hexCover(h)*-0.3+Math.random());}
  case 'airYes':{const h=d.hex;const a=g.at(h,o).reduce((x,u)=>x+VAL(g,u),0),b=g.at(h,s).reduce((x,u)=>x+VAL(g,u),0);return a>b?'yes':'no';}
  case 'evWpn':{let b=opts[0].v;for(const x of opts){const w=g.wpns[x.v];if(w&&(/Avería/.test(d.prompt)?w.side===o:true)){b=x.v;break;}}return b;}
  case 'support':{let b=opts[0].v,bs=-1;for(const x of opts){const v=x.v.includes('+')?3:x.v.includes('Squad')?2.5:x.v.startsWith('Radio')?2:1;if(v>bs){bs=v;b=x.v;}}return b;}
  case 'prfAsk':return g.at?'yes':'no';
  case 'prfHex':return pickHexBy(d,h=>{let v=0;for(const x of [h,...NB[h]]){v+=g.at(x,o).reduce((a,u)=>a+VAL(g,u),0);v-=g.at(x,s).length*4;}const ob=g.B.h[h].obj?3:0;return v+ob;});
  case 'elan':return g.sc.posture[s]==='attack'&&Math.random()<0.5?'yes':'no';
  case 'overstack':{let b=null,bv=1e9;for(const x of opts){const u=g.units[x.v];const Wp=WR(g,s);const v=VAL(g,u)-(u.broken?Wp.sacBr:0)+(g.isLeader(u)?Wp.sacLd:0);if(v<bv){bv=v;b=x.v;}}return b;}
  case 'retreat':case 'flee':{const u=g.units[d.unit];{const Wp=WR(g,s);return pickHexBy(d,h=>(u&&g.figIn(h,s)+g.fig(u)>g.STK?-30:0)+g.hexCover(h)*Wp.rtCov-enemyThreat(g,s,h)*Wp.rtThr+g.at(h,s).filter(u=>CAT[u.k].kind==='leader').length*Wp.rtLd);}}
  case 'routWho':return has(o)?o:opts[0].v;
  case 'srHex':return pickHexBy(d,h=>{const area=[h,...NB[h]];let v=0;for(const x of area){v+=g.at(x,o).reduce((a,u)=>a+VAL(g,u),0);v-=g.at(x,s).length*4;}return v;});
  case 'artySmoke':return 'he';
  case 'smokeShot':return 'no';
  case 'reserves':return '7@1';
  case 'cellPlace':case 'cellMove':case 'romeroPlace':return opts[Math.floor(Math.random()*opts.length)].v;
  case 'starOrArt':case 'starOrSmoke':case 'denyStar':case 'starRemove':return opts[Math.floor(Math.random()*opts.length)].v;
  case 'meleeGren':case 'usnUse':case 'fists':return Math.random()<0.7?'yes':'no';
  case 'streetFight':return opts[Math.floor(Math.random()*opts.length)].v;
  case 'mustObjUnit':case 'mustObjHex':return opts[Math.floor(Math.random()*opts.length)].v;
  case 'hidSet':return opts.filter(()=>Math.random()<0.5).map(x=>x.v);
  case 'reservePick':{const sorted=opts.slice().sort((a,b)=>VAL(g,g.units[a.v])-VAL(g,g.units[b.v]));return sorted.slice(0,d.multi.max).map(x=>x.v);}
  case 'mineopt':return 'no';
  case 'lipki':return 'keep';
  case 'digin':return pickHexBy(d,h=>h==='no'?0:g.at(h,s).length*2-g.hexCover(h)+enemyThreat(g,s,h)*0.1)||'no';
  case 'interrog':{const x=opts.find(x=>x.card&&CARDS[x.card].ord==='fire');return x?x.v:(opts[1]||opts[0]).v;}
  case 'meleeOrder':return opts[0].v;
  case 'sightSrc':return opts.find(x=>x.v==='off')?'off':(g.sights.length>1?opts[1].v:'no');
  case 'sightHex':return pickHexBy(d,h=>g.hexCover(h)*0.6-enemyThreat(g,s,h)*0.15+g.at(h,s).length*0.3+Math.random()*0.3);
  case 'infilMode':return g.sightCount()===0&&opts.find(x=>x.v==='sight')?'sight':'force';
  case 'forcePick':return 't';
  case 'dagger':return 'yes';
  case 'trapAsk':return 'm';
  case 'mineAdj':{if((d.minesPlaced||0)>=5)return 'done';return pickHexBy(d,h=>h==='done'?-1:(10-g.edgeDist(h,OTHER[s]))*0.3+(goals(g,s).some(q=>hexDist(q.h,h)<=1)?2:0)-g.hexCover(h)*0.4+Math.random());}
  case 'dropPick':return opts[0].v;
  case 'dropHex':{const u=g.units[d.unit];const mine=u.side===s;return pickHexBy(d,h=>{const v=g.hexCover(h)-enemyThreat(g,u.side,h)*0.2+(g.hm[h].fort==='mines'?-20:0);return mine?v:-v;});}
  case 'reinfSlot':return opts[Math.min(1,opts.length-1)].v;
  case 'overDeploy':{const x=opts.find(x=>x.v!=='no');return x?x.v:'no';}
  case 'exitSlot':return opts[0].v;
  case 'defOrder':{const sorted=opts.slice().sort((a,b)=>{const ua=g.units[a.v],ub=g.units[b.v];return (g.isLeader(ua)?1:0)-(g.isLeader(ub)?1:0)||(ua.broken?-1:0)-(ub.broken?-1:0);});return sorted[0].v;}
  }
  }catch(e){if(typeof console!=='undefined')console.error('AI',d.kind,e);}
  // por defecto
  if(d.multi)return opts.slice(0,d.multi.min).map(x=>x.v);
  const no=opts.find(x=>x.v==='no');return no?no.v:opts[0].v;}
  // ---- aprendizaje por decisión opcional (bandido contextual persistente) ----
 const OPTK=new Set(['init','lightwounds','ambush','noq','elan','meleeGren','usnUse','fists','dagger','airYes','prfAsk','mineopt','overDeploy','onPass','hiddenFort','defActs','opfire','fireActs','interrog','trapAsk','lipki','sightSrc','infilMode','forcePick','artySmoke','smokeShot','reserves','reinfSlot','exitSlot','streetFight','starOrArt','starOrSmoke','denyStar','starRemove','cellPlace','cellMove','romeroPlace','mustObjUnit','mustObjHex','meleeOrder','routWho','dropPick','ambushVictim','overstack','sniper','evUnit','evWpn','support','defOrder','hidWpn','infilMode','lightwounds']);
 function optFeat(g,o){if(o.unit&&g.units[o.unit]){const u=g.units[o.unit];return 'u'+CAT[u.k].kind+(u.broken?'B':'')+(u.wpn?'W':'')+(u.side===undefined?'':u.side);}
  const u=g.units[o.v];if(u&&u.k){return 'u'+CAT[u.k].kind+(u.broken?'B':'')+(u.wpn?'W':'');}
  if(o.hex&&g.hm[o.hex])return 'h'+g.hexCover(o.hex)+(g.B.h[o.hex].obj?'O':'')+(g.at(o.hex,OTHER[o.side||'A']).length?'E':'');return String(o.v);}
 function optCtx(g,s,d){const P=g.P[s];const tf=Math.max(0,(g.time-(g.sc.time||0))/Math.max(1,g.sd-(g.sc.time||0)));let c=d.kind+'|'+(P.posture==='defend'?'d':'a')+(tf<0.34?0:tf<0.67?1:2);
  if(d.kind==='init'&&d.roll&&d.roll.why)c+='|'+String(d.roll.why).replace(/[^a-zñáéíóú]/gi,'').slice(0,12);if(d.actKind)c+='|'+d.actKind;
  const myvp=(s==='A'?g.vp():-g.vp());c+='|v'+(myvp<-3?0:myvp>3?2:1);return c;}
 function optWrap(g,d,h){if(LEVEL==='easy'||!OPTK.has(d.kind)||d.multi)return h;const s=d.side;const opts=d.opts.filter(x=>!x.disabled);
  if(opts.length<2||opts.length>8||!opts.some(x=>x.v===h))return h;
  const L=lrnLoad();const ctx=optCtx(g,s,d);const role=g.P[s].posture!=='defend'?'att':'def';
  const items=opts.map(o=>{const key=ctx+'|'+optFeat(g,o);const e=L.opt[key]||{m:0.5,n:0};return {v:o.v,key,e,prior:o.v===h?0.75:0.25};});
  let N=0;for(const it of items)N+=it.e.n;const lam=N/(N+30);
  for(const it of items){const ucb=0.25*Math.sqrt(Math.log(N+2)/(it.e.n+1));it.sc=it.prior*(1-lam)+it.e.m*lam+ucb*(1-0.5*lam);}
  const T=0.12;let mx=-1e9;for(const it of items)mx=Math.max(mx,it.sc);let tot=0;for(const it of items){it.p=Math.exp((it.sc-mx)/T);tot+=it.p;}
  let r=Math.random()*tot,pick=items[0];for(const it of items){r-=it.p;if(r<=0){pick=it;break;}}
  if(EPR&&EPR[role]&&EPR[role].length<600)EPR[role].push(pick.key);
  return pick.v;}
 function decide(g,d){const h=decide0(g,d);try{return optWrap(g,d,h);}catch(e){return h;}}
 return {decide,pBreak,moveGain,hexValue,reachable,W0,setLevel,beginLearn,endLearn,abortLearn,learnInfo,learnDump,assaultPlan,resetLearn};
})();
