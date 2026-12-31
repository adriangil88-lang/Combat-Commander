# Mutación del oráculo nº40 (directed + partidas): rompe una regla, ejecuta, restaura.
import subprocess,os
P='/home/claude/combat-commander/CombatCommanderPacifico.html'
o=open(P).read()
M=[("equipo vale 2 PV","if(c.kind==='squad')return 2;if(c.kind==='team')return 1;","if(c.kind==='squad')return 2;if(c.kind==='team')return 2;"),
("escuadra vale 3 PV","if(c.kind==='squad')return 2;if(c.kind==='team')return 1;","if(c.kind==='squad')return 3;if(c.kind==='team')return 1;"),
("líder vale X","return 1+c.cmd;}","return c.cmd;}"),
("ficha Z no suma","+((this.pac&&this.chitDouble('Z'))?1:0))","+0)"),
("ficha Z suma 2","+((this.pac&&this.chitDouble('Z'))?1:0))","+((this.pac&&this.chitDouble('Z'))?2:0))"),
("sobreapilamiento sin penalización","if(fgp>7)best-=fgp-7;}/* CC:P 15.2.2","if(fgp>7)best-=0;}/* CC:P 15.2.2"),
("empate elimina","else if(d===tot)this.suppress(v);}}","else if(d===tot)yield* this.eliminate(v);}}"),
("umbral elim 2d<ataque (límite)","if(2*d<=tot){","if(2*d<tot){")]
r=[]
for name,a,b in M:
    if o.count(a)<1: print('SIN APLICAR',name);r.append(False);continue
    open(P,'w').write(o.replace(a,b))
    try:
        out=subprocess.run(['node','audit40/oracle40.js','A,C','1','1'],capture_output=True,text=True,timeout=170,cwd='/home/claude/combat-commander').stdout
    except subprocess.TimeoutExpired: out=''
    finally: open(P,'w').write(o)
    v=out.split('"viol"')[-1];ok='"n"' in v;print('DETECTADO' if ok else 'NO DETECTADO',name,flush=True);r.append(ok)
print(sum(r),'/',len(r))
