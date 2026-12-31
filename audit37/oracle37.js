// Oráculo nº37 — Pacific: datos del mod de Tabletop Simulator (Steam 2182739080 "CC Pacific Larger Table" y 3180875539 "CC complete by Q"):
//  · Manifiesto de órdenes y acciones por nación (72 cartas cada mazo), carta U-69, orden de U-10
//  · Tabla de vulnerabilidad de fortificaciones (Track Display), coberturas de fortificaciones y cueva, tamaño de mano, límite de descarte (Charts)
//  · Terrain Chart (movimiento/cobertura/LOS)
// Los valores esperados se escribieron a mano desde las imágenes/PDF del mod; no se reutiliza código del motor para calcularlos.
const C=require('./harness_pac.js');
const viols={},cnt={},skipc={};let CUR='';
function viol(id,m){const k=viols[id]=viols[id]||{n:0,ex:[]};k.n++;if(k.ex.length<4)k.ex.push(CUR+' '+m);}
function hit(id){cnt[id]=(cnt[id]||0)+1;}function skip(id,why){skipc[id]=(skipc[id]||[]);if(!skipc[id].includes(why))skipc[id].push(why);}
const CARDS=C.CARDS;
// ---- 1. Manifiesto (Orders and Actions Manifest, sección CC: PACIFIC) ----
const ORD={C:{advance:6,assetd:3,assetr:8,cc:11,fire:20,move:11,recon:4,revive:9},
           J:{advance:10,assetd:3,assetr:6,charge:5,fire:20,infiltrate:5,move:10,recon:5,revive:8},
           U:{advance:5,assetd:3,assetr:9,cc:12,fire:20,move:12,recon:3,revive:8}};
const ACT={ // acciones (nombre del manifiesto -> nº) ; 'cc' = Mando confuso como acción
 C:{ambush:4,bayonets:4,boresight:1,cc:3,crossfire:8,demo:3,enfilade:6,expl:2,fire:20,hg:9,hmines:1,hpillbox:1,htrench:2,hunit:1,hwire:2,lw:6,marksman:6,smoke:4,sustain:9},
 J:{ambush:6,bayonets:6,boresight:1,cc:2,crossfire:8,demo:3,enfilade:6,expl:1,fire:20,hg:9,hcave:1,hpanji:3,hpillbox:2,htrench:2,hunit:1,lw:12,noq:3,sustain:6},
 U:{ambush:3,bayonets:3,boresight:1,cc:4,crossfire:8,demo:3,enfilade:6,expl:3,fire:20,hg:9,hmines:1,hpillbox:1,htrench:2,hunit:1,hwire:2,lw:6,marksman:3,noq:1,smoke:6,sustain:9}};
const A2K=a=>{a=(a||'').toLowerCase();return /sustain/.test(a)?'sustain':/boresight|bore/.test(a)?'boresight':/crossfire/.test(a)?'crossfire':/^demo/.test(a)?'demo':/enfilade/.test(a)?'enfilade':/explosive/.test(a)?'expl':/hand gren/.test(a)?'hg':/hidden mines/.test(a)?'hmines':/hidden pillbox/.test(a)?'hpillbox':/hidden trench/.test(a)?'htrench':/hidden unit/.test(a)?'hunit':/hidden wire/.test(a)?'hwire':/hidden cave/.test(a)?'hcave':/panji/.test(a)?'hpanji':/light wounds/.test(a)?'lw':/marksman/.test(a)?'marksman':/smoke/.test(a)?'smoke':/ambush/.test(a)?'ambush':/bayonet/.test(a)?'bayonets':/^no q/.test(a)?'noq':a;};
for(const nat of ['C','J','U']){
 CUR='mazo '+nat;const cs=Object.values(CARDS).filter(c=>c.nat===nat);
 if(cs.length!==72)viol('MAN-SIZE',`el mazo ${nat} tiene ${cs.length} cartas (manifiesto: 72)`);else hit('MAN-SIZE');
 const o={};for(const c of cs){const k=!c.ord?'cc':/^revive/.test(c.ord)?'revive':c.ord;o[k]=(o[k]||0)+1;}
 for(const k of new Set([...Object.keys(o),...Object.keys(ORD[nat])])){if((o[k]||0)!==(ORD[nat][k]||0))viol('MAN-ORD',`${nat} orden ${k}: motor ${o[k]||0}, manifiesto ${ORD[nat][k]||0}`);else hit('MAN-ORD');}
 const a={};for(const c of cs){ // acción: las cartas de orden Fuego llevan la acción en actf; Mando confuso en acción lleva 'cc'
   let k;if(c.actf)k=A2K(c.actf);else if(c.act)k=A2K(c.act);else k='cc';a[k]=(a[k]||0)+1;
   if(!c.ord&&!c.act&&!c.actf)continue;}
 // Fuego (Opportunity) = nº de cartas con orden Fuego
 a.fire=o.fire||0;
 // las acciones de cartas con orden Fuego se cuentan en su acción; las demás en act. "fire" del manifiesto es la acción (Opportunity) Fire: una por carta de orden Fuego
 const act2={};for(const c of cs){const k=c.ord==='fire'?A2K(c.actf||''):A2K(c.act||c.actf||'');act2[k||'cc']=(act2[k||'cc']||0)+1;}
 act2.fire=o.fire||0;
 for(const k of new Set([...Object.keys(act2),...Object.keys(ACT[nat])])){ if(k==='')continue;if((act2[k]||0)!==(ACT[nat][k]||0))viol('MAN-ACT',`${nat} acción ${k}: motor ${act2[k]||0}, manifiesto ${ACT[nat][k]||0}`);else hit('MAN-ACT');}
}
// ---- 2. Carta U-69 (imagen del mod): Revive-4, Hand Grenades, White Phosphorus, hex O2, dados 6/5, sin disparador ----
CUR='U-69';{const c=CARDS['U-69'];if(!c)viol('CARD-U69','falta');else{
 if(c.ord!=='revive4')viol('CARD-U69',`orden ${c.ord}`);if(!/hand gren/.test(c.act||''))viol('CARD-U69','acción '+c.act);if(c.ev!=='white')viol('CARD-U69','evento '+c.ev);if(c.hex!=='O2')viol('CARD-U69','hex '+c.hex);if(c.w!==6||c.c!==5)viol('CARD-U69',`dados ${c.w}/${c.c}`);if(c.tr)viol('CARD-U69','disparador '+c.tr);hit('CARD-U69');}}
CUR='U-10';{const c=CARDS['U-10'];if(!c||c.ord!=='fire'||c.actf!=='ambush'||c.tr!=='s'||c.hex!=='C2')viol('CARD-U10',JSON.stringify(c));else hit('CARD-U10');}
// ---- 3. Tabla de vulnerabilidad de fortificaciones (Track Display): se destruye si la tirada es exactamente N ----
const g=new C.Game(C.SCEN[0].id,5,{});
CUR='vulnerabilidad';const VUL=[[1,11],[5,11],[8,11],[9,10],[10,9],[11,8],[12,7],[13,7],[16,7]];
for(const [fp,v] of VUL){const r=g.vulnOf(fp);if(r!==v)viol('FORT-VUL',`FP ${fp}: motor ${r}, tabla ${v}`);else hit('FORT-VUL');}
// ---- 4. Coberturas (Track Display) ----
CUR='coberturas';const hexFree=C.ALLHEX.find(h=>!g.hm[h].fort&&g.B.h[h].t==='Open'&&!g.B.h[h].road&&!g.B.h[h].bridge);
const base={foxholes:3,trench:4,pillbox:5,bunker:6},vsx={foxholes:4,trench:5,pillbox:6,bunker:7};
if(!hexFree)skip('FORT-COV','sin hex libre');else{
 for(const f of Object.keys(base)){g.hm[hexFree].fort=f;
  const t={'fuego directo':[{},base[f]],'artillería':[{art:true},vsx[f]],'mortero':[{mort:true},vsx[f]],'aviones':[{air:true},vsx[f]]};
  for(const [n,[o,exp]] of Object.entries(t)){const r=g.hexCover(hexFree,o);if(r!==exp)viol('FORT-COV',`${f} vs ${n}: motor ${r}, Track Display ${exp}`);else hit('FORT-COV');}}
 // cueva: 4 contra fuego cuesta abajo, 8 contra artillería, mortero cuesta abajo y aviones
 g.hm[hexFree].fort='cave';
 for(const [n,o,exp] of [['directo',{cave:true},4],['artillería',{cave:true,art:true},8],['mortero',{cave:true,mort:true},8],['aviones',{cave:true,air:true},8]]){const r=g.hexCover(hexFree,o);if(r!==exp)viol('CAVE-COV',`cueva vs ${n}: motor ${r}, Track Display ${exp}`);else hit('CAVE-COV');}
 g.hm[hexFree].fort=null;
}
// ---- 5. Charts: tamaño de mano por Postura y límite de descarte ----
CUR='charts';const HS={invader:7,attack:6,recon:5,defend:4,banzai:3};
for(const [p,v] of Object.entries(HS)){if(C.HANDSIZE[p]!==v)viol('CHART-HAND',`${p}: motor ${C.HANDSIZE[p]}, Charts ${v}`);else hit('CHART-HAND');}
const DL={U:5,C:4,J:3};for(const [n,v] of Object.entries(DL)){if(C.DISCLIM[n]!==v)viol('CHART-DISC',`${n}: motor ${C.DISCLIM[n]}, Charts ${v}`);else hit('CHART-DISC');}
// ---- 6. Terrain Chart (movimiento / cobertura) ----
CUR='terreno';const T=C.TER;
const TC={Building:[2,3],Hut:[2,2],Jungle:[3,2],Grass:[2,0],Bush:[2,2],Palm:[1,1],Gully:[2,1],'Open':[1,0],Beach:[1.5,0],Swamp:[4,2],Stream:[3,-1],Water:[null,-2]};
for(const [n,[mv,cv]] of Object.entries(TC)){const t=T[n]||T[n.toLowerCase()];if(!t){skip('TERR-'+n,'tipo de terreno no está en TER con ese nombre');continue;}
 const m=t.mv!==undefined?t.mv:t.m;if(mv!==null&&m!==undefined&&m!==mv)viol('TERR-MOV',`${n}: motor ${m}, Terrain Chart ${mv}`);else if(m!==undefined)hit('TERR-MOV');
 if(t.cv!==undefined&&t.cv!==cv)viol('TERR-COV',`${n}: motor ${t.cv}, Terrain Chart ${cv}`);else if(t.cv!==undefined)hit('TERR-COV');}
skip('MAN-J-CW-carta-a-carta','solo se verificó por recuentos del manifiesto (OCR de números J-/CW- no fiable en 10 cartas); el mazo U sí se comparó carta a carta (66 de 72 números resueltos: orden coincide)');
skip('RADIO-TABLE','Tabla de radio (O24.1, contraportada del Playbook) NO verificada: los valores del motor (const RADIO) están marcados PROVISIONAL en el código. Buscada sin éxito en: 3 mods TTS, módulo VASSAL Pac_15 (solo trae las fichas de radio), PDFs del repo, reglamento EN/ES de GMT, Playbook FR (bloqueado por robots, no se salta), Scribd/BGG/nastol/AARs. La Steam Workshop del juego dice que el Playbook no está disponible por otros medios. Único contraste débil: AAR de Grassy Knoll (1945) confirma que existe una radio de 150mm para Japón (coincide con J-3). Pendiente: foto/PDF de la contraportada');
skip('T94-caminos','Road ya existe como terreno de hex (28 hexes en terrainMaps del módulo); las SENDAS (Trail 1*, T98) solo están dibujadas en los PNG de los mapas (no hay datos de lados). Intento de extracción por color/forma (audit38/dash.py, dash.py/detect.py/trails.py): limpio en A,B,C,F,J pero con falsos positivos masivos (flores, terreno rugoso, orillas) en D,E,G,H,I,K,L; NO se mete en el motor porque no sería exacto. Costes de la Terrain Chart: Road 1*/½**, Trail 1*. Pendiente: lista de lados con sendas por mapa (a mano) o dato oficial');
console.log(JSON.stringify({coverage:cnt,skipped_unverified:skipc,viol:viols},null,1));
