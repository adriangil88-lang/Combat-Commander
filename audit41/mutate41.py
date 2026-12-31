# Mutación del oráculo nº41: rompe una regla, ejecuta la parte dirigida (+ partidas cortas), restaura.
import subprocess,os
P='/home/claude/combat-commander/CombatCommanderPacifico.html'
o=open(P).read()
M=[("Airburst +2 → +1","(t==='Jungle'||t==='Swamp'))v+=2;","(t==='Jungle'||t==='Swamp'))v+=1;"),
("Arena −2 → −1","t==='Beach')v-=2;return v;","t==='Beach')v-=1;return v;"),
("Arena no aplica al radio","(kind==='air'||kind==='radio'||kind==='ord'||kind==='mortar')&&t==='Beach'","(kind==='air'||kind==='ord'||kind==='mortar')&&t==='Beach'"),
("Airburst no aplica a radio","(kind==='mortar'||kind==='radio')&&(t==='Jungle'","(kind==='mortar')&&(t==='Jungle'"),
("empate de melé elimina solo a A","else losers=['A','L'];}","else losers=['A'];}"),
("melé: pierde el mayor total","if(tot.A>tot.L)losers=['L'];else if(tot.L>tot.A)losers=['A'];","if(tot.A>tot.L)losers=['A'];else if(tot.L>tot.A)losers=['L'];"),
("PF de melé sin +1 enmarcada","t.fp+(t.box.includes('F')?1:0));},0);","t.fp);},0);"),
("umbral eliminación 2d<ataque","if(2*d<=tot){","if(2*d<tot){"),
("empate de defensa rompe","else if(d===tot)this.suppress(v);}}","else if(d===tot)yield* this.breakUnit(v);}}"),
("defensor gana 2 PV al avanzar el tiempo","this.addVP(x,1,'defensor, avance del tiempo')","this.addVP(x,2,'defensor, avance del tiempo')")]
r=[]
for name,a,b in M:
    if o.count(a)<1: print('SIN APLICAR',name);r.append(False);continue
    open(P,'w').write(o.replace(a,b))
    try:
        out=subprocess.run(['node','audit41/oracle41.js','B','1','1'],capture_output=True,text=True,timeout=170,cwd='/home/claude/combat-commander').stdout
    except subprocess.TimeoutExpired: out=''
    finally: open(P,'w').write(o)
    v=out.split('"viol"')[-1];ok='"n"' in v;print('DETECTADO' if ok else 'NO DETECTADO',name,flush=True);r.append(ok)
print(sum(r),'/',len(r))
