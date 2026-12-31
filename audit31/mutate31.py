import subprocess,sys,re
H='CombatCommanderPacifico.html'
orig=open(H,encoding='utf8').read()
M=[("&&ht.t!=='Hill'&&ht.t!=='Road'&&!B.link(from,to)/* 18.2","&&!B.link(from,to)/* 18.2","PAC-NIGHTMV","colina +1 de noche"),
("&&ht.t!=='Road'&&!B.link(from,to)/* 18.2","&&ht.t!=='Road'/* 18.2","PAC-NIGHTMV","camino +1 de noche"),
("if(this.sc.ssr.nightBP&&ht.t!=='Open'&&ht.t!=='Hill'","if(this.sc.ssr.nightBP&&ht.t!=='Hill'","PAC-NIGHTMV","terreno abierto +1 de noche")]
for a,b,r,n in M:
    i=orig.rfind(a)
    if i<0:print(n,'NO ENCONTRADO');continue
    open(H,'w',encoding='utf8').write(orig[:i]+b+orig[i+len(a):])
    try:
        o=subprocess.run(['node','audit31/oracle31.js','A,B,C,D,E,F,G,H,I,J,K','0','0'],capture_output=True,text=True,timeout=600).stdout
    finally:
        open(H,'w',encoding='utf8').write(orig)
    print(n,'DETECTADA' if r in o[o.index('"viol"') if '"viol"' in o else 0:] and '"n"' in o else 'NO DETECTADA')
