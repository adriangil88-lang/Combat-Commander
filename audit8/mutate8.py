#!/usr/bin/env python3
"""Mutación del oráculo nº8. Uso: python3 audit8/mutate6.py [escenarios] [partidas]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else '1,2,3,4,51,12';n=sys.argv[2] if len(sys.argv)>2 else '3'
M=[
('flow.js',"if(a==='hand grenades')ok=sts.some(t=>targets.some(h=>adj(t.hex,h)));","if(a==='hand grenades')ok=true;",'ACT-GREN','Granadas sin adyacencia'),
('flow.js',"else if(a==='crossfire')ok=!!ctx.moving&&","else if(a==='crossfire')ok=true||!!ctx.moving&&",'ACT-CROSS','Fuego cruzado contra objetivo que no se mueve'),
('flow.js',"CAT[this.wpns[p.w].k].fp>=5)","CAT[this.wpns[p.w].k].fp>=3)",'ACT-BORE','Fuego preparado con arma de PF<5'),
('flow.js',"if(st.sus&&r.w===r.c){for(let i=0;i<st.sus;i++)","if(st.sus&&r.w===r.c&&false){for(let i=0;i<st.sus;i++)",'ACT-SUST','Fuego sostenido no averia con dobles'),
('flow.js',"st.mods.push(2);st.fp+=2;}","st.mods.push(2);st.fp+=3;}",'ACT-FP','Acciones de fuego suman +3'),
('game.js',"this.addVP(OTHER[u.side],1,'heridas leves');","this.addVP(u.side,1,'heridas leves');",'ACT-LW','Heridas leves da el PV al propio jugador'),
('game.js',"this.addVP(s,2,'sin cuartel');","this.addVP(s,1,'sin cuartel');",'ACT-NOQ','Sin cuartel da 1 PV'),
('game.js',"filter(h=>!this.isWater(h)&&!this.hm[h].fort&&!this.hm[h].blaze&&!(this.sc.ssr.noFortHill","filter(h=>!this.isWater(h)&&!this.hm[h].blaze&&!(this.sc.ssr.noFortHill",'ACT-DIG','Atrincherarse sobre fortificaciones'),
('flow.js',"for(const h of [u.hex,...NB[u.hex]]){if(!this.isWater(h)","for(const h of [u.hex,...NB[u.hex],...NB[NB[u.hex][0]]]){if(!this.isWater(h)",'ACT-SG','Granadas de humo a distancia 2'),
('game.js',"const os=this.at(h,OTHER[s]);if(!os.length)break;","const os=this.at(h,s);if(!os.length)break;",'ACT-AMB','Emboscada daña a las unidades propias'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(f,a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+'src/'+f;orig=open(p).read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);open(p,'w').write(orig.replace(a,b,1))
    try:
        out=subprocess.run(['node',R+'audit8/oracle8.js',scen,n,'1'],capture_output=True,text=True,timeout=1500).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w').write(orig);CUR[0]=None
for r in res:print(r)
