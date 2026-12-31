import re,collections
def load(fn):
    t=open(fn,encoding='latin1').read();out=[]
    for c in t.split('\x1b'):
        if not c.startswith('+/'):continue
        m=re.search(r'([A-Za-z][\w ]*);(-?\d+);(-?\d+);(\d+)\\*$',c.rstrip('\n'))
        n=re.search(r'piece;[^;]*;[^;]*;[^;]*;([^/\t]*)/',c)
        if m and n: out.append((n.group(1),m.group(1),int(m.group(2)),int(m.group(3))))
    if not out: out=load21(t)
    # las piezas apiladas cuyo registro no trae el nombre del mapa («null») heredan el de otra pieza de la misma pila
    pos={(x,y):mp for n,mp,x,y in out if mp!='null'}
    out=[(n,pos.get((x,y),mp) if mp=='null' else mp,x,y) for n,mp,x,y in out]
    return out

def load21(t):
    # formato del módulo 2.x: la pieza es «piece;;;img;Nombre/» y la posición «\tMapa;x;y;id;...»
    out=[]
    for c in t.split('\x1b'):
        if not c.startswith('+/') or 'piece;' not in c:continue
        n=re.findall(r'piece;[^;]*;[^;]*;[^;]*;([^/\t]*)/',c)
        m=re.search(r'\t([A-Za-z][\w ]*);(-?\d+);(-?\d+);(\d+)?;?[^\t]*$',c.rstrip('\n'))
        if n and m: out.append((n[-1],m.group(1),int(m.group(2)),int(m.group(3))))
    return out

def forts(fn):
    """Fortificaciones puestas en el mapa en la partida guardada -> hex (pieza de etiqueta de hex más cercana)."""
    p=load(fn)
    lab={n:(x,y) for n,m,x,y in p if m=='MainMap' and re.fullmatch(r'[A-O]\d+',n)}
    out={}
    for n,m,x,y in p:
        if m=='MainMap' and n in('Wire','Foxholes','Bunker','Mines','Trench','Pillbox'):
            h=min(lab,key=lambda k:(lab[k][0]-x)**2+(lab[k][1]-y)**2);out.setdefault(n.lower(),[]).append(h)
    return {k:sorted(v) for k,v in out.items()}
