import subprocess,sys,re
H='CombatCommanderPacifico.html'
orig=open(H,encoding='utf8').read()
M=[("delete this.hm[h].fort;\n  this.L(`¡Incendio en ${h}!`","\n  this.L(`¡Incendio en ${h}!`","PAC-EV53","Blaze no retira fort"),
("const dest=NB[h].filter(x=>!this.impass(x));\n   if(!dest.length)","const dest=NB[h].filter(x=>x!==h&&!this.hm[x].blaze||true);\n   if(!dest.length)","PAC-EV53","huye a hex impasable"),
("case 'pow':{const c=this.onMap(s).filter(u=>u.broken&&this.onMap(o).some(e=>e.hex===u.hex||adj(e.hex,u.hex)))","case 'pow':{const c=this.onMap(s).filter(u=>this.onMap(o).some(e=>e.hex===u.hex||adj(e.hex,u.hex)))","PAC-EV68","POW sin exigir dañada"),
("case 'pow':{const c=this.onMap(s).filter(u=>u.broken&&this.onMap(o).some(e=>e.hex===u.hex||adj(e.hex,u.hex)))","case 'pow':{const c=this.onMap(s).filter(u=>u.broken)","PAC-EV68","POW sin exigir enemigo")]
for a,b,r,n in M:
    i=orig.rfind(a)
    if i<0:print(n,'NO ENCONTRADO');continue
    open(H,'w',encoding='utf8').write(orig[:i]+b+orig[i+len(a):])
    try:
        o=subprocess.run(['node','audit29/oracle29.js','C,G,D,F,A,B','0','1'],capture_output=True,text=True,timeout=600).stdout
    finally:
        open(H,'w',encoding='utf8').write(orig)
    print(n,'DETECTADA' if r in o[o.index('"viol"') if '"viol"' in o else 0:] and '"n"' in o else 'NO DETECTADA')
