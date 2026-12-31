import subprocess,sys,re
H='CombatCommanderPacifico.html'
orig=open(H,encoding='utf8').read()
M=[("if(to.sup!==undefined)tm[to.sup].sup=u.sup;","if(to.sup!==undefined){a.sup=u.sup;b.sup=u.sup;}","PAC-EV56","supresión en ambas"),
("to[mk[i]]=v==='other'?1:0;","to[mk[i]]=0;","PAC-EV56","sin reparto"),
("{broken:u.broken,act:u.act});const b=this.newUnit(t,u.side,{broken:u.broken,act:u.act});const tm","{broken:u.broken,act:u.act});const b=this.newUnit(t,u.side,{broken:false,act:u.act});const tm","PAC-EV56","dotación sana si el pelotón estaba dañado"),
("if(to.vet!==undefined)tm[to.vet].vet=u.vet;","","PAC-EV56","pierde veterano")]
for a,b,r,n in M:
    i=orig.rfind(a)
    if i<0:print(n,'NO ENCONTRADO');continue
    open(H,'w',encoding='utf8').write(orig[:i]+b+orig[i+len(a):])
    try:
        o=subprocess.run(['node','audit28/oracle28.js','C,G,D,F,A,B','0','1'],capture_output=True,text=True,timeout=600).stdout
    finally:
        open(H,'w',encoding='utf8').write(orig)
    print(n,'DETECTADA' if r in o[o.index('"viol"') if '"viol"' in o else 0:] and '"n"' in o else 'NO DETECTADA')
