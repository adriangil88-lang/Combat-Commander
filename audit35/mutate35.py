import subprocess,sys,re
H='CombatCommanderPacifico.html'
orig=open(H,encoding='utf8').read()
M=[("if(left>=1&&!this.pac/* Pacífico 5.3/O22.2","if(left>=1/* Pacífico 5.3/O22.2","PAC-XFER","transferir al Mover"),
("const rc=this.at(u.hex,s).filter(o=>o!==u&&o.loc==='map'&&!o.wpn&&","const rc=this.at(u.hex,s).filter(o=>o!==u&&o.loc==='map'&&","PAC-XFER","receptor con arma"),
("o.wpn=u.wpn;w.unit=o.id;u.wpn=null;this.L(`Transferencia de arma: ","w.unit=o.id;u.wpn=null;this.L(`Transferencia de arma: ","PAC-XFER","receptor sin arma")]
for a,b,r,n in M:
    i=orig.rfind(a)
    if i<0:print(n,'NO ENCONTRADO');continue
    open(H,'w',encoding='utf8').write(orig[:i]+b+orig[i+len(a):])
    try:
        o=subprocess.run(['node','audit35/oracle35.js','A,B,C,D,E,F,G','0','0'],capture_output=True,text=True,timeout=600).stdout
    finally:
        open(H,'w',encoding='utf8').write(orig)
    print(n,'DETECTADA' if r in o[o.index('"viol"') if '"viol"' in o else 0:] and '"n"' in o else 'NO DETECTADA')
