#!/usr/bin/env python3
"""Mutación del oráculo nº4. Uso: python3 audit4/mutate3.py [escenarios] [partidas]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else '5,12,3,16,20,8,51,31';n=sys.argv[2] if len(sys.argv)>2 else '3'
M=[
('flow.js',"const steps=r1&&hit?[]:hit||r1?[cd.w,cd.c]:Array(cd.c).fill(cd.w);","const steps=r1&&hit?[]:hit||r1?[cd.c,cd.w]:Array(cd.c).fill(cd.w);",'DEV-SEQ','impacto usa color y luego blanco'),
('flow.js',"const steps=r1&&hit?[]:hit||r1?[cd.w,cd.c]:Array(cd.c).fill(cd.w);","const steps=r1&&hit?[]:hit||r1?[cd.w,cd.c]:Array(cd.w).fill(cd.c);",'DEV-SEQ','fallo intercambia dirección y distancia'),
('core.js',"const ang=(-90+60*(k-1))*Math.PI/180;","const ang=(-90+60*(k===2?3:k===3?2:k-1))*Math.PI/180;",'DEV-DIR','brújula con 2 y 3 intercambiados'),
('game.js',"this.time++;this.L(`AVANCE DEL TIEMPO","this.time+=(this.time===3?2:1);this.L(`AVANCE DEL TIEMPO",'TIME-INC','el tiempo salta una casilla'),
('game.js',"  this.reshuffle(s);\n  if(this.sc.ssr.growL","  if(this.sc.ssr.growL",'TIME-RESHUF','no se baraja en el avance'),
('flow.js',"return seen.size===hexes.length;},","return true;},",'FG-CHAIN','grupo de fuego sin cadena'),
]
res=[]
for f,a,b,exp,desc in M:
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit4/oracle4.js',scen,n,'1'],capture_output=True,text=True,timeout=900).stdout
        d=json.loads(out);ks=list(d['viol'].keys());res.append((desc,exp,'DETECTADA' if exp in ks else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)

