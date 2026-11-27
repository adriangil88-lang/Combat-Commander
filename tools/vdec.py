import re
def split1(s, d='\t'):
    out=[];start=0;i=0
    toks=[]
    for i,c in enumerate(s):
        if c==d and (i==0 or s[i-1]!='\\'):
            toks.append(s[start:i]); start=i+1
    toks.append(s[start:])
    return [t.replace('\\'+d,d) for t in toks]
def decode_piece(b):
    b=b.strip()
    parts=split1(b,'/')
    typ=parts[2]; st=parts[3] if len(parts)>3 else ''
    traits=[]
    while True:
        t=split1(typ); s=split1(st)
        traits.append((t[0], s[0] if s else ''))
        if len(t)<2: break
        typ=t[1]; st=s[1] if len(s)>1 else ''
    return traits
