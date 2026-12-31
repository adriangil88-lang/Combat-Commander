import subprocess,sys,re
H='CombatCommanderPacifico.html'
orig=open(H,encoding='utf8').read()
M=[("case 'shellholes':{const h=yield* this.randomHex(s);if(this.noFortEvent())return;if(!this.hm[h].blaze)this.putFort(h,'foxholes');return;}","case 'shellholes':{const h=yield* this.randomHex(s);if(this.noFortEvent())return;this.hm[h].fort='foxholes';return;}","PAC-EV73","Shellholes pisa fort/agua"),
("const hs=[...new Set(sq.flatMap(u=>NB[u.hex]))].filter(h=>!this.isWater(h)&&!this.hm[h].blaze);if(!hs.length)return;","const hs=[...new Set(sq.flatMap(u=>NB[u.hex]))].filter(h=>!this.hm[h].blaze);if(!hs.length)return;","PAC-EV80","WP permite agua"),
("for(const x of [o,s]){const us=this.at(h,x);if(!us.length)continue;const v=us.length===1?us[0].id:yield this.ask(x,'evUnit','Fósforo","for(const x of [s]){const us=this.at(h,x);if(!us.length)continue;const v=us.length===1?us[0].id:yield this.ask(x,'evUnit','Fósforo","PAC-EV80","WP solo daña propio")]
for a,b,r,n in M:
    i=orig.rfind(a)
    if i<0:print(n,'NO ENCONTRADO');continue
    open(H,'w',encoding='utf8').write(orig[:i]+b+orig[i+len(a):])
    try:
        o=subprocess.run(['node','audit27/oracle27.js','C,G,D,F,A,B','0','1'],capture_output=True,text=True,timeout=600).stdout
    finally:
        open(H,'w',encoding='utf8').write(orig)
    print(n,'DETECTADA' if r in o[o.index('"viol"') if '"viol"' in o else 0:] and '"n"' in o else 'NO DETECTADA')
