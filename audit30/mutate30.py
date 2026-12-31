import subprocess,sys,re
H='CombatCommanderPacifico.html'
orig=open(H,encoding='utf8').read()
M=[("u.cave&&(f.air||f.fromHexes&&","u.cave&&(f.fromHexes&&","PAC-STRAFE","cueva no inmune a aviones"),
("for(const side of [o,s])if(this.at(h,side).length)yield* this.defend(side,[h],tt,{air:true,hasW:true,fromHexes:[ah]});}","yield* this.artyImpact(s,h,fp,true);}","PAC-STRAFE","strafe como artillería"),
("if(!(this.at(h,'A').length||this.at(h,'L').length))continue;const l=this.losAir(ah,h);if(!l.ok)continue;","if(!(this.at(h,'A').length||this.at(h,'L').length))continue;const l=this.losAir(ah,h);","PAC-STRAFE","strafe sin LDV")]
for a,b,r,n in M:
    i=orig.rfind(a)
    if i<0:print(n,'NO ENCONTRADO');continue
    open(H,'w',encoding='utf8').write(orig[:i]+b+orig[i+len(a):])
    try:
        o=subprocess.run(['node','audit30/oracle30b.js','C,G,D,F,A,B','0','1'],capture_output=True,text=True,timeout=600).stdout
    finally:
        open(H,'w',encoding='utf8').write(orig)
    print(n,'DETECTADA' if r in o[o.index('"viol"') if '"viol"' in o else 0:] and '"n"' in o else 'NO DETECTADA')
