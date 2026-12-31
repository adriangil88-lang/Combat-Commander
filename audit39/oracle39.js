// Oráculo nº39 (Pacific): catálogo de unidades y armas (CAT) contra las propiedades de las fichas del módulo VASSAL (Pac_15).
const fs=require('fs');const {execSync}=require('child_process');
const H=require('../audit37/harness_pac.js');
execSync('python3 -I /home/claude/combat-commander/audit39/slots.py >/dev/null');
const S=JSON.parse(fs.readFileSync('/tmp/slots.json','utf8'));
let viol=0,hit=0;const skips=[];const V=(i,m)=>{viol++;console.log('VIOL',i,m);};const skip=(i,m)=>skips.push([i,m]);
const nat=p=>{const b=p.find(x=>/^Base /.test(x));return !b?null:/Jap/.test(b)?'J':/US/.test(b)?'U':/Commonwealth/.test(b)?'C':null;};
const num=s=>parseInt(String(s).replace(/\\/g,''));
const byKey={};for(const o of S){const n=nat(o.protos);if(!n)continue;(byKey[n+':'+o.name]=byKey[n+':'+o.name]||[]).push(o);}
const seen=new Set();
for(const [k,list] of Object.entries(byKey)){
  const c=H.CAT[k];
  const kindOf=o=>o.protos.some(p=>/^Sqd /.test(p))?'squad':o.protos.some(p=>/^Ldr /.test(p))?'leader':o.protos.some(p=>/^HalfS/.test(p))?'team':o.protos.some(p=>/^(Wpn|Ord) /.test(p))?'weapon':'otro';
  const exp=list.map(o=>{const st=o.state.filter(x=>!/^(false|true)$/.test(x)).slice(0,5).map(num);const kd=kindOf(o);
    if(kd==='squad'||kd==='team')return {kd,mv:st[0],r:st[1],fp:st[2],ml:st[3]};
    if(kd==='leader'){const cm=o.protos.map(p=>/^Command (\d)/.exec(p)).find(Boolean);return {kd,mv:st[0],r:st[1],fp:st[2],ml:st[3],cmd:cm?+cm[1]:undefined};}
    if(kd==='weapon'){const rg=o.protos.map(p=>/^Range (\d+)-(\d+)/.exec(p)).find(Boolean);const mvp=o.protos.map(p=>/^Wpn (-?\d+)/.exec(p)).find(Boolean);
      const isOrd=o.protos.some(p=>/^Ord /.test(p));const e={kd,mvp:mvp?+mvp[1]:undefined};
      if(isOrd&&rg){e.fp=st[2];e.minr=+rg[1];e.r=+rg[2];}else if(isOrd){e.r=st[2];e.fp=st[3];}else{e.r=st[2];e.fp=st[3];}return e;}
    return {kd};});
  if(!c){ if(exp[0].kd!=='otro')skip('SIN-CAT-'+k,`el módulo tiene la ficha «${k}» (${exp[0].kd}) y el motor no tiene ese elemento en CAT`);continue;}
  seen.add(k);
  const ok=exp.some(e=>{if(e.kd==='otro')return true;
    if(e.kd!==c.kind&&!(e.kd==='squad'&&c.kind==='hero'))return false;
    for(const f of ['mv','r','fp','ml','cmd','minr','mvp'])if(e[f]!==undefined&&c[f]!==undefined&&e[f]!==c[f])return false;return true;});
  hit++;
  if(!ok)V('CAT-'+k,`motor ${JSON.stringify({kind:c.kind,mv:c.mv,r:c.r,fp:c.fp,ml:c.ml,cmd:c.cmd,minr:c.minr,mvp:c.mvp})} vs módulo ${JSON.stringify(exp)}`);
  if(exp.length>1&&new Set(exp.map(e=>JSON.stringify(e))).size>1)skip('VARIANTE-'+k,`el módulo trae ${exp.length} fichas con valores distintos (variantes por escenario/ordenanza); el motor coincide con al menos una`);
}
for(const k of Object.keys(H.CAT)){const c=H.CAT[k];if(!['squad','team','leader','weapon'].includes(c.kind))continue;if(!seen.has(k)&&!byKey[k])skip('SIN-MODULO-'+k,`el motor tiene «${k}» y el módulo no tiene una ficha de ese nombre/bando`);}
skip('CAT-ROTO','valores por el lado de «roto» (bfp,br,bmv,bml): no vienen en las propiedades de la ficha (solo en la imagen del reverso); verificar por imagen');
skip('CAT-ESPECIAL','habilidades especiales de líderes/héroes (texto de la ficha): verificadas solo por imagen/OCR en oráculos anteriores');
for(const [i,m] of skips)console.log('SKIP',i,m.slice(0,230));
console.log(JSON.stringify({hits:hit,viol}));
