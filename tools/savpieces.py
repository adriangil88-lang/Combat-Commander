import sys,re
sys.path.insert(0,'/home/claude/cce/tools')
from vdec import split1
from unsav import decode
import zipfile
def pieces(path):
    s=decode(zipfile.ZipFile(path).read('savedGame'))
    out=[]
    for c in s.split('\x1b'):
        if not c.startswith('+/'): continue
        parts=split1(c,'/')
        pid=parts[1]; typ=parts[2]; st=parts[3] if len(parts)>3 else ''
        traits=[]
        while True:
            t=split1(typ); ss=split1(st)
            traits.append((t[0], ss[0] if ss else ''))
            if len(t)<2: break
            typ=t[1]; st=ss[1] if len(ss)>1 else ''
        basic=traits[-1]
        name=basic[0].split(';')[-1]
        bst=basic[1].split(';')
        m,x,y=bst[0],bst[1] if len(bst)>1 else '',bst[2] if len(bst)>2 else ''
        out.append(dict(id=pid,name=name,map=m,x=x,y=y,traits=traits))
    return out
if __name__=='__main__':
    for p in pieces(sys.argv[1]):
        if p['map'] in ('MainMap',): print(p['name'],p['x'],p['y'],[t[0][:25] for t in p['traits'] if t[0].startswith('emb2')][:0])
