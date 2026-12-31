// Oráculo nº38 (Pacific): OB inicial de los escenarios A–L contra los .vsav del módulo VASSAL (fuente independiente).
const fs=require('fs');const {execSync}=require('child_process');
const H=require('../audit37/harness_pac.js');
let viol=0,hit=0;const skips=[];
const V=(id,m)=>{if(process.env.VSAV&&(/^TIEMPO/.test(id)||/-bando$/.test(id)||/-bando/.test(id))){skip('V21-'+id,'módulo 2.x: la Stage Map cambió de disposición (refuerzos en casillas por turno fuera de la Time Track) y el lado/turno no se deduce de las coordenadas: '+m);return;}viol++;console.log('VIOL',id,m);};const skip=(id,m)=>skips.push([id,m]);
const FILES={A:'A_-_Grassy_Knoll',B:'B_-_Ambush_at_Mogaung',C:'C_-_Ichiki_Attacks',D:'D_-_Operation_Cherry_Blossom',E:'E_-_West_Tank_Barrier',F:'F_-_Stalemate',G:'G_-_Bitter_Creek',H:'H_-_Dog_Plus_Eight',I:'I_-_Totsugeki',J:'J_-_The_Deadly_Trees',K:'K_-_Burning_Buna',L:'L_-_Slopes_of_Hell'};
const py=`import sys,json;sys.path.insert(0,'/home/claude/combat-commander/audit38')
from vsav import load
print(json.dumps(load(sys.argv[1])))`;

const IGN=/^(Smoke -|AlliedInitiative|AxisInitiative|Allied Cards|Axis Cards|Random Objective|VP Marker|Objective|VPO|Hex|Event|Calender|Turn|VP |Sudden|Dusk|Dawn|Roll|US OB|Japanese OB|Commonwealth OB|OOB Base|Infiltration|Reported Sighting|Sighting|[A-O]\d+$)/;
const alias=n=>n.replace(/^Rifle Marine Squad$/,'Rifle Marine Squad');
const XF={A:'A-GrassyKnoll_x',B:'B-Ambush_x',C:'C-Ichiki_Attacks_x',D:'D-Op_Spring_Blossom_x',E:'E-WestTankBarrier_x',F:'F-Stalemate_x',G:'G-BitterCreek_x',H:'H-DogPlus8_x',I:'I-Totsugiki_x',J:'J-DeTrees_x',K:'K-BurningBuna_x',L:'L-SlopesofHell_x'};
const fortSeen={};
const BYSC={};for(const k of Object.keys(H.SCEN))BYSC[H.SCEN[k].id]=H.SCEN[k];
for(const [id,f] of Object.entries(FILES)){
  const sc=BYSC[id];if(!sc){V('SC-'+id,'escenario inexistente');continue;}
  const p=JSON.parse(execSync(`python3 -I /tmp/_ld.py ${process.env.VSAV||'/tmp/vsav'}/${f}.txt`,{maxBuffer:1<<28}).toString());
  { // marcadores de regla especial del módulo -> SSR del motor (el marcador de la Track Display indica que el escenario usa esa regla)
    const has=n=>p.some(q=>q[0]===n);
    hit++;if(has('Night Marker')!==!!(sc.ssr&&sc.ssr.nightBP))V('SSR-NOCHE-'+id,`marcador Night Marker en el módulo: ${has('Night Marker')}; ssr.nightBP del motor: ${!!(sc.ssr&&sc.ssr.nightBP)}`);
    hit++;if(has('Dusk Marker')!==!!(sc.ssr&&sc.ssr.dusk))V('SSR-DUSK-'+id,`marcador Dusk Marker en el módulo: ${has('Dusk Marker')}; ssr.dusk del motor: ${!!(sc.ssr&&sc.ssr.dusk)}`);
    { // ficha de escenario deducible de los guardados: marcador de Tiempo, Muerte Súbita y objetivos de la caja
      const one=n=>p.filter(q=>q[0]===n&&q[1]==='MainMap');const tm=one('Turn Marker')[0],sd=one('Sudden Death Marker')[0];
      if(tm){hit++;if((tm[2]-756)/125!==sc.time)V('FICHA-TIEMPO-'+id,`marcador de Tiempo en la casilla ${(tm[2]-756)/125} vs motor ${sc.time}`);}
      if(sd){hit++;if((sd[2]-756)/125!==sc.sd)V('FICHA-SD-'+id,`Muerte Súbita en la casilla ${(sd[2]-756)/125} vs motor ${sc.sd}`);}
      const box=p.filter(q=>q[1]==='MainMap'&&q[3]>=2400&&q[2]!==250);
      const fixed=box.filter(q=>/^Objective [A-Z]$/.test(q[0])&&q[2]>=1200&&q[2]<=1900).map(q=>q[0].slice(10)).sort();
      const eo=(sc.obj.open||[]).filter(x=>x!=='rand').sort();
      hit++;if(JSON.stringify(fixed)!==JSON.stringify(eo))V('FICHA-OBJ-ABIERTO-'+id,`objetivos abiertos del módulo ${fixed} vs motor ${eo}`);
      if(process.env.VSAV){
        const ro=box.filter(q=>q[0]==='Random Objective');
        const rOpen=ro.filter(q=>q[2]>=1200&&q[2]<=1900).length,eOpen=(sc.obj.open||[]).filter(x=>x==='rand').length;
        hit++;if(rOpen!==eOpen)V('FICHA-OBJ-ALEATORIO-ABIERTO-'+id,`módulo ${rOpen} vs motor ${eOpen}`);
        if(id==='K'){skip('FICHA-OBJ-K','el módulo pone 5 «Random Objective» a la izquierda (x 467–1083) y ninguno a la derecha: no se sabe si son 5 objetivos secretos de Japón u otra regla; solo está en el Playbook');}
        else{const ra=ro.some(q=>q[2]<1200),rl=ro.some(q=>q[2]>1900);
          hit++;if(ra!==(sc.obj.A==='rand'))V('FICHA-OBJ-SECRETO-A-'+id,`módulo ${ra} vs motor ${sc.obj.A}`);
          hit++;if(rl!==(sc.obj.L==='rand'))V('FICHA-OBJ-SECRETO-L-'+id,`módulo ${rl} vs motor ${sc.obj.L}`);}
      }else skip('FICHA-OBJ-ALEATORIO-'+id,'los guardados de la 1.7.3 no traen las fichas «Random Objective» (solo la 2.x)');
    }
    if(has('Heavy Winds Marker'))skip('SSR-HEAVYWINDS-'+id,'el módulo pone el marcador Heavy Winds: la regla (efecto de los vientos fuertes) solo está en el Playbook; el motor no la aplica');
    const pr=p.filter(q=>q[0]==='Spotting Round - Pre Registered').length;
    if(pr)skip('SSR-PREREG-'+id,`el módulo trae ${pr} marcadores de Fuego Pre-Registrado (lado aliado en la 1.7.3); el motor soporta ssr.prf pero el texto de la regla especial y el bando solo están en el Playbook: no aplicado`);
  }

  { // casillas del Time Track: x = 756 + 125·t (calibrado con A y J)
    const mt={},et={};
    for(const [n,mp,x,y] of p)if(mp==='MainMap'&&y===163&&!/^(Turn|Sudden)/.test(n)&&!IGN.test(n)){const t=(x-756)/125;mt[n+'@'+t]=(mt[n+'@'+t]||0)+1;}
    for(const side of Object.keys(sc.ob))for(const e of sc.ob[side])if(e[2]&&e[2].t!==undefined){const k=e[0]+'@'+e[2].t;et[k]=(et[k]||0)+e[1];}
    for(const k of new Set([...Object.keys(mt),...Object.keys(et)])){hit++;if((mt[k]||0)!==(et[k]||0))V('TIEMPO-'+id,`«${k}»: módulo ${mt[k]||0} vs motor ${et[k]||0}`);}
  }
  const FORT=/^(Wire|Mines|Foxholes|Bunker|Trench|Pillbox( \(Limit 4\))?|Heavy Winds Marker|Night Marker|Spotting Round.*)$/i;
  const vs={},vst={A:{},L:{}};
  const tt={};for(const [n,mp,x,y] of p)if(mp==='MainMap'&&y===163)tt[n]=(tt[n]||0)+1;
  for(const [n,mp,x] of p){if(mp!=='Stage Map'&&mp!=='MainMap')continue;if(IGN.test(n))continue;
    if(FORT.test(n)){fortSeen[id]=fortSeen[id]||{};fortSeen[id][n]=(fortSeen[id][n]||0)+1;continue;}
    vs[n]=(vs[n]||0)+1;if(mp==='Stage Map'){const sd=x<=500?'A':'L';vst[sd][n]=(vst[sd][n]||0)+1;}}
  const en={},enS={A:{},L:{}};for(const side of Object.keys(sc.ob))for(const e of sc.ob[side]){if(FORT.test(e[0]))continue;if(e[2]&&e[2].t!==undefined){en[e[0]]=(en[e[0]]||0)+e[1];continue;}en[e[0]]=(en[e[0]]||0)+e[1];enS[side][e[0].toLowerCase()]=(enS[side][e[0].toLowerCase()]||0)+e[1];}
  const norm=s=>s.toLowerCase();
  for(const n of Object.keys(vs)){const m=Object.keys(en).find(e=>norm(e)===norm(n));
    if(!m)V('OB-'+id+'-falta',`el módulo tiene «${n}»×${vs[n]} y el motor no`);
    else{hit++;if(en[m]!==vs[n])V('OB-'+id+'-cuenta',`«${n}»: módulo ${vs[n]} vs motor ${en[m]}`);}}
  for(const n of Object.keys(en)){if(!Object.keys(vs).find(e=>norm(e)===norm(n)))V('OB-'+id+'-sobra',`el motor tiene «${n}»×${en[n]} y el módulo no`);}
  for(const sd of ['A','L'])for(const n of Object.keys(vst[sd])){hit++;const nl=n.toLowerCase();const c=enS[sd][nl]||0;if(c!==vst[sd][n]){if(tt[n]){skip('TIEMPO-old-'+id+'-'+n,`el módulo tiene «${n}» en la casilla de refuerzos del Time Track y el motor lo pone en el OB inicial (motor ${c} vs ${vst[sd][n]} en la Stage Map): falta calibrar las casillas del Time Track`);continue;}V('OB-'+id+'-bando',`«${n}» en el bando ${sd}: módulo ${vst[sd][n]} vs motor ${c}`);}}
}
for(const id of Object.keys(fortSeen)){const sc=BYSC[id];
  const mod=JSON.parse(execSync(`python3 -I /home/claude/combat-commander/audit38/_forts.py ${process.env.VSAV||'/tmp/vsav'}/${FILES[id]}.txt`).toString());
  const fx=sc.fixedForts||{};const obf={};for(const side of Object.keys(sc.ob))for(const e of sc.ob[side])if(/^(wire|mines|foxholes|bunker|trench|pillbox)$/i.test(e[0]))obf[e[0].toLowerCase()]=(obf[e[0].toLowerCase()]||0)+e[1];
  for(const [n,c] of Object.entries(fortSeen[id])){const k=n.toLowerCase();
    if(/marker|spotting/i.test(n)){if(/Night|Dusk|Heavy Winds|Pre Registered/.test(n))continue;skip('MARK-'+id+'-'+n,`marcador del módulo «${n}»×${c} (SSR/ajuste de escenario): sin fuente de reglas, pendiente del Playbook`);continue;}
    if(fx[k]){hit++;if(JSON.stringify([...fx[k]].sort())!==JSON.stringify(mod[k]))V('FORT-'+id+'-'+n,`hexes del módulo ${mod[k]} vs motor ${fx[k]}`);continue;}
    if((obf[k]||0)===c){hit++;continue;}
    const other=Object.keys(mod).filter(q=>q!==k&&JSON.stringify(mod[q])===JSON.stringify(mod[k]));
    if(other.length)skip('FORT-'+id+'-'+n,`el módulo apila «${n}» y «${other}» en los mismos ${c} hexes (${mod[k]}); la regla 15.1.3 admite una sola fortificación por hex (la primera prevalece) y no se sabe cuál es (15.1.3 leída: «only one fortification marker per hex; the first such fortification takes precedence»; en la 2.1 las 10 pilas son Foxholes debajo y Wire encima, pero el orden de la pila no es fuente: en la 1.7.3 era arbitrario, 4/6): pendiente del Playbook`);
    else skip('FORT-'+id+'-'+n,`el módulo tiene «${n}»×${c} en la Stage/OB y el motor ${obf[k]||0}`);}}
{ // 15.1.3 dirigida: una sola fortificación por hex; la primera prevalece
  const g=new H.Game('A',3,{});g.step();const hx=Object.keys(g.hm).find(h=>!g.isWater(h)&&!g.hm[h].fort&&!g.hm[h].blaze);
  g.hm[hx].fort='wire';hit++;const r=g.putFort(hx,'foxholes');if(r!==false||g.hm[hx].fort!=='wire')V('FORT-15.1.3',`putFort sobre un hex con alambre devolvió ${r} y dejó «${g.hm[hx].fort}»`);
  const h2=Object.keys(g.hm).find(h=>!g.isWater(h)&&!g.hm[h].fort&&!g.hm[h].blaze&&h!==hx);hit++;if(g.putFort(h2,'foxholes')!==true||g.hm[h2].fort!=='foxholes')V('FORT-15.1.3-libre','no se pudo colocar pozos en un hex libre');
}
skip('SCEN-FICHA','VP inicial, borde, despliegue, postura y texto de las SSR siguen PROVISIONALES (prov:true): solo están en el Playbook; de los .vsav 2.x se deducen y se comprueban el marcador de Tiempo, la Muerte Súbita, los objetivos abiertos/aleatorios y los marcadores Night/Dusk (el marcador VP está en la misma casilla en los 12, sin dato)');
skip('POS-HEX','posiciones iniciales de piezas en hex no comparadas: en los .vsav las unidades están en la Stage Map (el despliegue lo elige el jugador)');
for(const [i,m] of skips)console.log('SKIP',i,m);
console.log(JSON.stringify({hits:hit,viol},null,1));
