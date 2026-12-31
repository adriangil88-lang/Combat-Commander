import subprocess,sys,re
H='CombatCommanderPacifico.html'
orig=open(H,encoding='utf8').read()
M=[("if(u.vet){fp++;r++;mv++;ml++;} if(u.sup){fp--;r--;mv--;ml--;}","if(u.vet){fp++;r++;ml++;} if(u.sup){fp--;r--;mv--;ml--;}","PAC-STATS","veterano sin +1 mov"),
("if(u.vet){fp++;r++;mv++;ml++;} if(u.sup){fp--;r--;mv--;ml--;}","if(u.vet){fp++;r++;mv++;ml++;} if(u.sup){fp--;mv--;ml--;}","PAC-STATS","suprimido sin -1 alcance"),
("const lb=this.ldrBonus(u);fp+=lb;r+=lb;mv+=lb;ml+=lb;","const lb=this.ldrBonus(u);fp+=lb;r+=lb;mv+=lb;","PAC-STATS","mando sin moral")]
for a,b,r,n in M:
    i=orig.rfind(a)
    if i<0:print(n,'NO ENCONTRADO');continue
    open(H,'w',encoding='utf8').write(orig[:i]+b+orig[i+len(a):])
    try:
        o=subprocess.run(['node','audit33/oracle33.js','A,B,C,D,E,F,G,H','0','0'],capture_output=True,text=True,timeout=600).stdout
    finally:
        open(H,'w',encoding='utf8').write(orig)
    print(n,'DETECTADA' if r in o[o.index('"viol"') if '"viol"' in o else 0:] and '"n"' in o else 'NO DETECTADA')
