import subprocess,shutil,sys
P='/home/claude/combat-commander/CombatCommanderPacifico.html'
orig=open(P).read()
M=[('U-10 sin orden','"U-10":{"id":"U-10","nat":"U","w":2,"c":2,"tr":"s","hex":"C2","ev":"deploy","actf":"ambush","ord":"fire"}','"U-10":{"id":"U-10","nat":"U","w":2,"c":2,"tr":"s","hex":"C2","ev":"deploy","actf":"ambush"}','CARD-U10'),
   ('falta U-69','"U-69":{"id":"U-69","nat":"U","w":6,"c":5,"tr":"","hex":"O2","ev":"white","act":"hand grenades","ord":"revive4"},','','CARD-U69'),
   ('fortificación sin +1 vs mortero/aviones','FORTCV[f]+((o.art||o.mort||o.air)?1:0)-road','FORTCV[f]+(o.art?1:0)-road','FORT-COV'),
   ('vulnerabilidad 12 FP -> 8','fp===11?8:7;','fp===11?8:8;','FORT-VUL'),
   ('cueva vs aviones 4','(o.art||o.mort||o.air)?8:4','(o.art||o.mort)?8:4','CAVE-COV'),
   ('descarte EE.UU. 4','U:5}','U:4}','CHART-DISC')]
ok=0
for n,a,b,id in M:
    i=orig.rfind(a)
    if i<0: print('NO ENCUENTRA',n);continue
    open(P,'w').write(orig[:i]+b+orig[i+len(a):])
    try:
        r=subprocess.run(['node','audit37/oracle37.js'],capture_output=True,text=True,cwd='/home/claude/combat-commander').stdout
    finally: open(P,'w').write(orig)
    det=('"'+id+'"' in r.split('"viol"')[1]) if '"viol"' in r else False
    print(('DETECTADO ' if det else 'NO detectado ')+n);ok+=det
print(ok,'/',len(M))
