#!/usr/bin/env python3
"""Mutación del oráculo nº11. Uso: python3 audit9/mutate6.py [escenarios] [partidas]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen='';n=sys.argv[2] if len(sys.argv)>2 else '40'
M=[
('rsg.js',"return RSG_FORT.filter(f=>f.c<=vp&&","return RSG_FORT.filter(f=>f.c<=vp+1&&",'GEN-FORT','Fortificación que excede el presupuesto'),
('rsg.js',"const def=m>0?'A':m<0?'L':null;d.def=def;","const def=m>=0?'A':'L';d.def=def;",'GEN-DEF','Defensor con PV iguales'),
('rsg.js',"m+=s==='A'?-it.c:it.c;","m+=s==='A'?-it.c:it.c+1;",'GEN-VP','Coste de compra distorsionado'),
('rsg.js',"if(def){let x=Math.abs(m),opts;","if(def){let x=Math.abs(m)+1,opts;",'GEN-FORT','Presupuesto de fortificación +1'),
('rsg.js',"const dep=wide?{att:2,def:8,rec:4}:{att:3,def:12,rec:6};","const dep=wide?{att:3,def:8,rec:4}:{att:3,def:12,rec:6};",'SC-DEPTH','Profundidad del atacante errónea'),
('rsg.js',"const first=def?att:hi;","const first=def?def:hi;",'SC-FIRST','Primer jugador: el defensor'),
('rsg.js',"if(def){const s=def==='A'?'L':'A';const r=d2();","if(def){const s=def;const r=d2();",'GEN-RADIO','La radio la compra el defensor'),
('rsg.js',"op=op.filter(x=>x!==it&&!(","op=op.filter(x=>!(",'GEN-BUY','Se puede recomprar la misma unidad'),
('rsg.js',"for(const id of d.forts){const f=RSG_FORT.find(x=>x.id===id);for(const [k,n] of f.ob)ob[def].push([k,n]);","for(const id of d.forts){const f=RSG_FORT.find(x=>x.id===id);for(const [k,n] of f.ob)ob[att].push([k,n]);",'SC-FORT','Fortificaciones al atacante'),
('rsg.js',"if(!d.leaders[s].includes(nm))d.leaders[s].push(nm);","d.leaders[s].push(nm);",'GEN-LEAD','Líderes repetidos'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(f,a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit11/oracle11.js',scen,n,'1'],capture_output=True,text=True,timeout=1500).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)
