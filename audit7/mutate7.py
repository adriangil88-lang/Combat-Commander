#!/usr/bin/env python3
"""Mutación del oráculo nº7. Uso: python3 audit7/mutate6.py [escenarios] [partidas]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else '1,2,3,4,51,12';n=sys.argv[2] if len(sys.argv)>2 else '3'
M=[
('events.js',"this.addVP(s,this.P[o].cas.length,'integridad')","this.addVP(s,this.P[s].cas.length,'integridad')",'EVT-integrity','Integridad cuenta las bajas propias'),
('events.js',"[1,2,3,4,5].filter(n=>this.objCtl[n]===s).length,'mando y control'","[1,2,3,4,5].filter(n=>this.objCtl[n]).length,'mando y control'",'EVT-c and c','Mando y Control cuenta todos los objetivos'),
('events.js',"case 'elan':this.P[s].surr++;","case 'elan':this.P[o].surr++;",'EVT-elan','Élan sube la rendición del rival'),
('events.js',"if(!this.hm[h].blaze)this.putFort(h,'mines');","if(!this.hm[h].blaze)this.putFort(h,'wire');",'EVT-booby','Trampa explosiva pone alambrada'),
('events.js',"for(const h of ALLHEX)if(this.hm[h].smoke){this.smokePool.push","for(const h of ALLHEX)if(this.hm[h].smoke&&false){this.smokePool.push",'EVT-breeze','Brisa no quita el humo'),
('events.js',"!u.sup&&!ls.some(l=>this.inRadius(l,u))","!u.sup&&ls.some(l=>this.inRadius(l,u))",'EVT-cower','Cobardía suprime a los que sí tienen líder'),
('events.js',"case 'kia':{const c=this.onMap().filter(u=>u.broken);","case 'kia':{const c=this.onMap().filter(u=>!u.broken);",'EVT-kia','KIA elimina unidades sin dañar'),
('events.js',"this.place(u,t);u.broken=true;this.L(`${esName(u.k)} vuelve al mapa","this.place(u,t);u.broken=false;this.L(`${esName(u.k)} vuelve al mapa",'EVT-walking','Heridos vuelven sin dañar'),
('events.js',"case 'fog':{for(const x of ['A','L'])","case 'fog':{for(const x of ['A'])",'EVT-fog','Niebla de guerra solo afecta a un bando'),
('events.js',"case 'interdiction':{const c=this.onMap().filter(u=>!u.sup&&this.hexCover(u.hex)<1)","case 'interdiction':{const c=this.onMap().filter(u=>!u.sup&&this.hexCover(u.hex)<2)",'EVT-interdiction','Interdicción en hex con cobertura 1'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(f,a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit7/oracle7.js',scen,n,'1'],capture_output=True,text=True,timeout=1500).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)
