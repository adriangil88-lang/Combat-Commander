import subprocess,sys,re
H='CombatCommanderPacifico.html'
orig=open(H,encoding='utf8').read()
M=[("if(cost)this.addVP(o,cost,'coste de radio');","if(cost)this.addVP(s,cost,'coste de radio');","PAC-RADIO","paga el lado equivocado"),
("if(cost)this.addVP(o,cost,'coste de radio');","","PAC-RADIO","radio gratis"),
("if(k==='Radio:Denied'){P.denied=true;","if(k==='Radio:Denied'){","PAC-RADIO","denegada sin efecto")]
for a,b,r,n in M:
    i=orig.rfind(a)
    if i<0:print(n,'NO ENCONTRADO');continue
    open(H,'w',encoding='utf8').write(orig[:i]+b+orig[i+len(a):])
    try:
        o=subprocess.run(['node','audit32/oracle32.js','A,B,C,D,E,F,G','0','0'],capture_output=True,text=True,timeout=600).stdout
    finally:
        open(H,'w',encoding='utf8').write(orig)
    print(n,'DETECTADA' if r in o[o.index('"viol"') if '"viol"' in o else 0:] and '"n"' in o else 'NO DETECTADA')
