# Oráculo nº39 (Pacific): terreno por hex de A–L: motor vs terrainMaps del módulo VASSAL vs color real de la imagen del mapa (3 fuentes).
import json,sys,collections,re
import numpy as np
from PIL import Image
sys.path.insert(0,'/home/claude/combat-commander/audit38')
from trails import center
h=open('/home/claude/combat-commander/CombatCommanderPacifico.html').read()
D,_=json.JSONDecoder().raw_decode(h[h.index('const DATA=')+11:])
viol=[];skips=[];hits=0
V=lambda i,m:viol.append((i,m))
cols=collections.defaultdict(list);samples=[]
for L in 'ABCDEFGHIJKL':
    eng=D['maps']['maps'][L]['hexes']
    mod={}
    for ln in open('/tmp/vmod/x/terrainMaps/Board %s.txt'%L):
        p=ln.strip().split(',')
        if len(p)<4 or p[0]!='h':continue
        c=int(p[1])-3;r=int(p[2]);n=(r-1) if (c+3)%2==1 else (r-2)
        # n en unidades: ver geometría (filas de media altura)
        mod[(c,r)]=p[3]
    # reconstruir nombre por fila: r=2*(n-1)+2+(c%2) -> con c0=col idx
    mm={}
    for (c,r),t in mod.items():
        cf=c+3;n=(r-1) if cf%2==1 else (r-2)
        if 0<=c<15 and 1<=n<=10:mm[chr(65+c)+str(n)]=t
    im=np.array(Image.open('/tmp/vmod/x/images/Map%s.png'%L).convert('RGB')).astype(float)
    for nm,v in eng.items():
        hits+=1
        if nm not in mm:V('T-%s-falta'%L,f'{nm}: el módulo no lo tiene');continue
        a,b=v['t'],mm[nm]
        if a!=b:V('T-%s-tipo'%L,f'{nm}: motor {a} vs módulo {b}')
        ci=ord(nm[0])-65;n=int(nm[1:]);x,y=center(ci,n);x=int(x);y=int(y)
        patch=im[y-40:y+40,x-40:x+40].reshape(-1,3);med=np.median(patch,0)
        samples.append((L,nm,a,med))
        if a=='Jungle':
            q=im[y-85:y+85,x-95:x+95].reshape(-1,3);lum=q.mean(1)
            jg=((q[:,1]>q[:,0]+12)&(q[:,1]>q[:,2]+25)&(lum<125)).mean()
            hits+=1
            if jg<0.02:V('T-%s-jungla'%L,f'{nm}: tipo Jungle pero la imagen tiene {jg:.1%} de píxeles de jungla')
    for nm in mm:
        if nm not in eng:V('T-%s-sobra'%L,f'{nm}: el módulo tiene {mm[nm]} y el motor no')
# color: por tipo, distancia a la mediana del tipo
mis=[];tot=0
for L in 'ABCDEFGHIJKL':
    bt=collections.defaultdict(list)
    for LL,nm,t,med in samples:
        if LL==L:bt[t].append(med)
    ref={t:np.median(np.array(v),0) for t,v in bt.items() if len(v)>=4}
    for LL,nm,t,med in samples:
        if LL!=L or t not in ref:continue
        tot+=1
        d={k:np.linalg.norm(med-r) for k,r in ref.items()}
        best=min(d,key=d.get)
        if best!=t and d[t]-d[best]>90: mis.append((L,nm,t,best,round(d[t]-d[best])))
skips=[('T-JERARQUIA','el tipo de hex lo fija el terreno que ocupa el hex y está más arriba en la Terrain Chart aunque no domine ni toque el punto central (T-regla de terreno): comparar color del punto central NO es válido; solo se verifica la condición necesaria (Jungle ⇒ hay jungla en la imagen) y la igualdad con terrainMaps del módulo. Falta el orden exacto de la Terrain Chart para verificar el resto por imagen'),
('T-CARRETERAS-SENDAS-ARROYOS','los lados con sendas/arroyos/barrancos dibujados no están en terrainMaps (ver skip T94-caminos del nº37)'),
('T-NIVELES','los niveles (lv) de colinas no se comparan: terrainMaps no los trae')]
for i,m in skips:print('SKIP',i,m)
print(json.dumps({'hits':hits,'violTipo':len(viol),'comprobadosColor':tot,'sospechososColor':len(mis)},ensure_ascii=False))
for v in viol[:30]:print('VIOL',*v)
for m in mis[:40]:print('COLOR',*m)
