#!/usr/bin/env python3
"""Mutación del oráculo nº15 (Pacific). Uso: python3 audit15/mutate15.py [escenarios] [partidas] [índices]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w',encoding='utf8').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else 'C,G';n=sys.argv[2] if len(sys.argv)>2 else '1'
F='CombatCommanderPacifico.html'
M=[
("&&this.losAir(ah,h).ok);\n   if(hs.length)","&&this.los(ah,h).ok);\n   if(hs.length)",'PAC-BOMB','Bombardeo con LDV a nivel del suelo'),
("const solo=kind==='repair';","const solo=false;",'PAC-REPAIR','Reparar activa el grupo de mando'),
("'elim');this.elimWpn(w);}else this.breakWpn(w,'encasquillamiento');","'elim');}else this.breakWpn(w,'encasquillamiento');",'PAC-JAM','Encasquillar no elimina el arma averiada'),
("if(r.broken){this.L(`La radio enemiga ya estaba interrumpida","if(false){this.L(`La radio enemiga ya estaba interrumpida",'PAC-DISRUPT','Interrumpir no elimina la radio averiada'),
("case 'abort':this.air[o]=null;","case 'abort':",'PAC-ABORT','Abortar no retira el avión'),
("if(cost)this.addVP(o,cost,'coste de radio');","if(cost)this.addVP(s,cost,'coste de radio');",'PAC-COMM','Coste de radio al revés'),
("const steps=hit?[cd.w,cd.c]:Array(cd.c).fill(cd.w);","const steps=hit?[cd.w,cd.w]:Array(cd.c).fill(cd.w);",'PAC-DRIFT','Deriva menor con dados cambiados'),
("const steps=hit?[cd.w,cd.c]:Array(cd.c).fill(cd.w);","const steps=hit?[cd.w,cd.c]:Array(Math.max(1,cd.c-1)).fill(cd.w);",'PAC-DRIFT','Deriva mayor con una casilla menos'),
("const todo=area.filter(x=>this.at(x).length||this.hm[x].fort);","const todo=area.filter(x=>this.at(x).length);",'PAC-IMPACT','Impacto ignora hexes con solo fortificación'),
("if(ro.sum===vul&&this.hm[x].fort)","if(ro.sum>=vul&&this.hm[x].fort)",'PAC-IMPACT-FORT','Fortificación destruida con >= vulnerabilidad'),
("if(!P.radio&&!P.denied&&!this.isNight()&&L)","if(!P.radio&&!this.isNight()&&L)",'PAC-ASSET-OPTS','Comunicación con Artillería denegada'),
("for(let i=0;i<40;i++){h=dirNeighbor(h,+d);","for(let i=0;i<3;i++){h=dirNeighbor(h,+d);",'PAC-STRAFE','Ametrallamiento corto'),
("P.radio.broken=false;this.L('La radio vuelve a funcionar.'","this.L('La radio vuelve a funcionar.'",'PAC-RESTORE','Restaurar no repara'),
("if(this.P[o].radio)res.push({v:'disrupt'","if(true)res.push({v:'disrupt'",'PAC-ASSET-DENIED-OPTS','Interrumpir sin radio enemiga'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);k=orig.rfind(a);open(p,'w',encoding='utf8').write(orig[:k]+b+orig[k+len(a):])  # última aparición: la primera puede ser código muerto (orderArtillery de Europa)
    try:
        out=subprocess.run(['node',R+'audit15/oracle15.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
