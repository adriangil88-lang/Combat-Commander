import subprocess
P='/home/claude/combat-commander/CombatCommanderPacifico.html'
o=open(P).read()
M=[("umbral 2d<=tot → 2d<tot","if(2*d<=tot){this.L(`${esName(v.k)} es eliminado","if(2*d<tot){this.L(`${esName(v.k)} es eliminado"),
("equipo vale 2 PV","if(c.kind==='squad')return 2;if(c.kind==='team')return 1;","if(c.kind==='squad')return 2;if(c.kind==='team')return 2;")]
for name,a,b in M:
    open(P,'w').write(o.replace(a,b))
    try:
        out=subprocess.run(['node','audit40/oracle40.js','all','1','1'],capture_output=True,text=True,timeout=900,cwd='/home/claude/combat-commander',env=dict(__import__('os').environ,SHARD='0/2')).stdout
    finally: open(P,'w').write(o)
    v=out.split('"viol"')[-1]
    print(out[-300:].replace(chr(10),' ')[:0]+'DETECTADO' if ('FIRE-DEF' in v or 'VP-UNIDAD' in v) else 'NO DETECTADO',name,flush=True)
