import subprocess,sys,re
H='CombatCommanderPacifico.html'
orig=open(H,encoding='utf8').read()
M=[("u.loc='time';u.slot=slot||Math.min(12,this.time+1);u.hex=null;u.broken=false;u.sup=false;u.vet=false;","u.loc='time';u.slot=slot||Math.min(12,this.time+1);u.hex=null;u.broken=false;u.sup=false;","PAC-EXIT","conserva veterano"),
("const v=this.pac?((this.exitVal(u)||0)+(this.chitDouble('Y',s)?1:0))","const v=this.pac?((this.exitVal(u)||0))","PAC-EXIT","sin chit Y"),
("return NB[u.hex].filter(n=>!this.impass(n)&&!(this.noMeleeAdv&&this.enemyIn(n,s))&&!(this.B.edge(u.hex,n)==='Cliff'&&u.wpn)","return NB[u.hex].filter(n=>!(this.noMeleeAdv&&this.enemyIn(n,s))&&!(this.B.edge(u.hex,n)==='Cliff'&&u.wpn)","PAC-ADV","avanza a hex impasable")]
for a,b,r,n in M:
    i=orig.rfind(a)
    if i<0:print(n,'NO ENCONTRADO');continue
    open(H,'w',encoding='utf8').write(orig[:i]+b+orig[i+len(a):])
    try:
        o=subprocess.run(['node','audit34/oracle34.js','A,B,C,D,E,F,G,H','0','0'],capture_output=True,text=True,timeout=600).stdout
    finally:
        open(H,'w',encoding='utf8').write(orig)
    print(n,'DETECTADA' if r in o[o.index('"viol"') if '"viol"' in o else 0:] and '"n"' in o else 'NO DETECTADA')
