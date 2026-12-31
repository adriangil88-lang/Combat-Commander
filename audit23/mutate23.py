#!/usr/bin/env python3
"""Mutación del oráculo nº18 (Pacific). Uso: python3 audit17/mutate15.py [escenarios] [partidas] [índices]. No matar a mitad (restaura en SIGTERM/SIGINT)."""
import subprocess,sys,json,signal
CUR=[None]
def _rest(*a):
    if CUR[0]:open(CUR[0][0],'w',encoding='utf8').write(CUR[0][1])
    sys.exit(1)
signal.signal(signal.SIGTERM,_rest);signal.signal(signal.SIGINT,_rest)
R='/home/claude/combat-commander/';scen=sys.argv[1] if len(sys.argv)>1 else 'C,G';n=sys.argv[2] if len(sys.argv)>2 else '1'
F='CombatCommanderPacifico.html'
M=[
("juega Minas ocultas en ${h}.`,'act');yield* this.mineAttack(g.us.filter(u=>u.hex===h),h)","juega Minas ocultas en ${h}.`,'act');yield* this.mineAttack(this.at(h,s),h)","PAC-HIDDENFORT",'Minas atacan a unidades ya presentes'),
("&&!this.sc.ssr.frozen&&!this.isWater(h)&&!this.hm[h].fort){const hm=this.hasAct(o,'hidden mines')","&&!this.sc.ssr.frozen&&!this.hm[h].fort){const hm=this.hasAct(o,'hidden mines')","PAC-HIDDENFORT",'Minas en agua'),
("if((this.P[o].posture==='defend'||this.sc.ssr.hmAny===o)&&!this.sc.ssr.frozen&&!this.isWater(h)","if((true||this.sc.ssr.hmAny===o)&&!this.sc.ssr.frozen&&!this.isWater(h)","PAC-HIDDENFORT",'Minas sin ser defensor'),
("g.stop=true;this.L(`${SIDENAME[o]} juega Alambrada oculta","this.L(`${SIDENAME[o]} juega Alambrada oculta","PAC-HIDDENFORT",'Alambre no detiene'),
("if(this.P[x].posture==='defend')this.addVP(x,1,'defensor, avance del tiempo');","if(this.P[x].posture!=='recon')this.addVP(x,1,'defensor, avance del tiempo');","PAC-DEFVP",'PV a todos'),
("const HANDSIZE={attack:6,banzai:3,defend:4,invader:7,recon:5}","const HANDSIZE={attack:6,banzai:3,defend:5,invader:7,recon:5}","PAC-POSTURE",'Mano defensor 5'),
]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
res=[]
for i,(a,b,exp,desc) in enumerate(M):
    if only is not None and i not in only:continue
    p=R+F;orig=open(p,encoding='utf8').read()
    if orig.count(a)<1:res.append((desc,exp,'NO-APLICA'));continue
    CUR[0]=(p,orig);k=orig.rfind(a);open(p,'w',encoding='utf8').write(orig[:k]+b+orig[k+len(a):])  # última aparición: la primera puede ser código muerto (orderArtillery de Europa)
    try:
        out=subprocess.run(['node',R+'audit23/oracle23.js',scen,n,'1'],capture_output=True,text=True,timeout=2400).stdout
        d=json.loads(out);ks=list(d['viol'].keys());ok=any(k.startswith(exp) for k in ks)
        res.append((desc,exp,'DETECTADA' if ok else ('detectada por otro: '+','.join(ks) if ks else 'NO DETECTADA')))
    except Exception as e:res.append((desc,exp,'ERR '+str(e)[:80]))
    finally:open(p,'w',encoding='utf8').write(orig);CUR[0]=None
for r in res:print(r)
