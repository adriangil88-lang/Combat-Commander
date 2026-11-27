import json,math,base64,io
import numpy as np
from PIL import Image
DX=146.15829323957013;DY=168.8;X0=79;Y0=28
def center(c,r): return (X0+c*DX, Y0+r*DY+(DY/2 if c%2==1 else 0))
def label(c,r): return f'{chr(65+c-3)}{r-1 if c%2==1 else r-2}'
def cr(lbl):
    c=ord(lbl[0])-65+3; n=int(lbl[1:]); r=n+1 if c%2==1 else n+2; return c,r
OBJN={'46':{'M2':4,'K5':2,'G7':3,'C7':5,'N7':1},'47':{'D2':3,'M3':1,'H4':5,'D6':2,'H8':4},'48':{'H1':4,'L6':5,'D6':2,'H7':3,'L10':1},'49':{'G3':3,'G5':2,'K6':4,'C6':5,'G9':1},'50':{'J4':4,'F4':3,'H5':5,'N5':1,'B5':2},'51':{'I3':1,'E6':2,'I7':5,'K8':4,'F8':3},'25':{'D2':1,'H2':5,'O4':3,'O8':2,'E9':4},'26':{'H1':5,'B3':1,'O5':2,'I7':4,'H10':3},'27':{'G2':5,'I4':3,'O6':1,'F6':2,'D9':4},'28':{'O1':2,'H2':1,'E5':5,'L8':4,'D9':3},
'11fw':{'C2':4,'O5':3,'M7':2,'N7':1,'I8':5},'3w':{'H2':2,'I3':1,'N5':5,'D7':3,'J7':4},'1':{'D3':2,'N5':4,'F6':5,'H8':3,'E8':1},'2':{'N3':1,'J4':5,'F6':3,'G7':4,'J8':2},'3':{'H2':2,'I3':1,'N5':5,'D7':3,'J7':4},
'4':{'I2':2,'N3':4,'I7':5,'B7':1,'N9':3},'5':{'G4':1,'O5':4,'D5':2,'G6':5,'K8':3},'6':{'J3':5,'F4':3,'O5':1,'E8':4,'J8':2},
'7':{'O2':3,'D2':1,'M6':2,'F6':5,'A9':4},'8':{'J2':5,'D5':4,'O7':3,'J9':2,'F9':1},'9':{'I2':1,'J4':4,'I6':3,'J6':2,'A9':5},
'10':{'E4':3,'H5':5,'N6':2,'G7':1,'M8':4},'11':{'C2':4,'O5':3,'M7':2,'N7':1,'I8':5},'12':{'L3':2,'F3':5,'D6':3,'I7':4,'B7':1},
'13':{'F2':2,'E3':1,'I5':4,'I7':5,'K8':3},'14':{'G3':5,'I5':3,'K5':4,'F8':1,'F10':2},'15':{'K1':3,'F4':1,'G6':5,'G7':4,'G10':2},'16':{'E1':1,'C5':3,'E6':4,'L9':5,'N10':2},
'17':{'K2':5,'J4':4,'I7':3,'M8':2,'E9':1},'18':{'G2':1,'I3':2,'H4':5,'H5':4,'F10':3},'19':{'G1':5,'I5':3,'I6':4,'A10':1,'B10':2},'20':{'O2':5,'L2':2,'I4':3,'B8':1,'A10':4},
'21':{'E1':2,'L2':3,'E4':4,'F4':5,'G10':1},'22':{'K1':1,'K2':5,'K9':3,'O9':4,'M9':2},'23':{'A2':4,'E4':1,'H5':5,'K7':2,'O9':3},'24':{'G4':2,'G5':5,'H5':4,'I6':3,'J6':1},'12h':{'L3':2,'F3':5,'D6':3,'I7':4,'B7':1},'14w':{'G3':5,'I5':3,'K5':4,'F8':1,'F10':2},'30':{'B8':4,'E2':3,'H5':5,'L2':1,'M8':2},'31':{'C4':4,'H10':5,'I4':2,'N10':3,'O7':1},
'32':{'A8':3,'G1':1,'G6':5,'H10':2,'O5':4},'33':{'C6':4,'G7':1,'H2':5,'J7':3,'L5':2},'34':{'B9':4,'D1':3,'J1':2,'J7':5,'N1':1},'35':{'F5':4,'I10':1,'J3':3,'M6':5,'M9':2},
'38':{'B5':3,'F6':1,'H5':4,'I6':5,'O6':2},'39':{'E3':5,'G2':1,'H3':2,'I9':4,'O4':3},'40':{'B7':1,'F5':2,'H6':5,'H8':4,'M9':3},'41':{'C9':5,'D3':4,'G5':3,'K4':2,'M7':1},
'42':{'C7':5,'F2':1,'H5':3,'M8':2,'N2':4},'43n':{'B2':4,'D1':3,'F7':2,'H3':1,'M7':5},'44':{'F2':4,'G5':5,'I9':2,'L8':1,'M3':3},'45':{'H6':1,'J1':4,'J9':3,'K6':5,'M7':2},'72':{'M4':1,'C8':2,'K7':3,'D5':4,'N7':5},'73':{'C8':1,'D3':2,'I3':3,'K6':4,'F7':5},'52':{'F1': 1, 'J2': 4, 'C6': 3, 'M6': 2, 'J9': 5},'53':{'O3': 1, 'F3': 4, 'J5': 5, 'E8': 3, 'I8': 2},'54':{'N2': 3, 'D3': 1, 'M5': 4, 'C6': 5, 'C9': 2},'55':{'K2': 4, 'N2': 1, 'G4': 5, 'F5': 3, 'A7': 2},'56':{'G3': 2, 'A6': 4, 'H6': 5, 'O7': 1, 'H10': 3},'57':{'E4': 3, 'J4': 4, 'N7': 1, 'D7': 2, 'I8': 5},'58':{'M3': 2, 'F3': 5, 'C5': 1, 'L6': 4, 'F7': 3},'59':{'D3': 1, 'L3': 4, 'F6': 2, 'M8': 5, 'G9': 3},'60':{'N3': 1, 'I4': 5, 'C5': 3, 'M7': 2, 'E7': 4},'61':{'K3': 1, 'H5': 3, 'B6': 4, 'F6': 5, 'J6': 2},'62':{'E2': 2, 'L4': 3, 'H5': 5, 'C6': 1, 'G9': 4},'63':{'K2': 1, 'C3': 3, 'M5': 4, 'D6': 2, 'H8': 5},'64':{'H1': 2, 'B4': 1, 'E5': 4, 'M6': 5, 'F9': 3},'65':{'H1': 1, 'C2': 4, 'C5': 3, 'H4': 5, 'O9': 2},'66':{'L2': 1, 'C3': 3, 'F4': 5, 'I5': 4, 'B6': 2},'67':{'F1': 2, 'G5': 5, 'O5': 4, 'C6': 1, 'G10': 3},'68':{'L1': 2, 'I4': 5, 'B5': 4, 'O6': 1, 'H9': 3},'69':{'H2': 4, 'M3': 1, 'C5': 3, 'J6': 5, 'H9': 2},'70':{'H1': 1, 'B1': 3, 'I5': 5, 'M8': 4, 'E9': 2},'71':{'G3': 2, 'A4': 1, 'I5': 3, 'N5': 4, 'J7': 5},}
REFS=[[(1,(206,168,106)),(2,(160,123,87)),(3,(122,90,66))],[(1,(228,198,129)),(2,(198,156,108)),(3,(162,114,84))]]
REF=REFS[0]
raw=json.load(open('build/maps_raw.json'))
CROP=(400,260,2680,2160); SC=0.75
out={}
for b,m in raw.items():
    im=np.asarray(Image.open(__import__('automap').PATH(b)).convert('RGB')).astype(int)
    H={}
    def _fit(ref):
        n=0
        for L,h in m['hexes'].items():
            if not h['t'].startswith('Hill'): continue
            c,r=cr(L); x,y=center(c,r)
            for rad in range(0,80,10):
                for a in range(0,360,45 if rad else 360):
                    px=int(x+rad*math.cos(math.radians(a))); py=int(y+rad*math.sin(math.radians(a)))
                    p=im[py-3:py+4,px-3:px+4].reshape(-1,3)
                    if p.std(0).max()>9: continue
                    mu=p.mean(0)
                    if any(sum((mu[i]-rc[i])**2 for i in range(3))<12**2 for lv,rc in ref): n+=1
        return n
    REF=max(REFS,key=_fit) if (b.isdigit() and (13<=int(b)<=24 or int(b)>=30)) or b in('14w','43n') else REFS[0]
    for L,h in m['hexes'].items():
        t=h['t']; d={}
        lvl=0
        if t.startswith('Hill'):
            t=t[4:].strip() or 'Open'
            c,r=cr(L); x,y=center(c,r); best=None
            def patch(px,py):
                p=im[py-3:py+4,px-3:px+4].reshape(-1,3)
                if p.std(0).max()>9: return None
                mu=p.mean(0)
                for lv,rc in REF:
                    if sum((mu[i]-rc[i])**2 for i in range(3))<12**2: return lv
                return None
            heavy=t in('Woods','Building')
            votes={}
            for rad in range(0,80,5):
                for a in range(0,360,15 if rad else 360):
                    px=int(x+rad*math.cos(math.radians(a))); py=int(y+rad*math.sin(math.radians(a)))
                    lv=patch(px,py)
                    if lv: votes[lv]=votes.get(lv,0)+1
                if votes and not heavy:
                    best=(max(votes,key=votes.get),0); break
            if heavy and votes: best=(max(votes,key=votes.get),0)
            lvl=best[0] if best else 1
        if t.endswith(' trail'): t=t[:-6]; d['trail']=1
        if t=='Wood': t='Woods'
        if t=='Woods Building': t='Building'
        if t=='Road': t='Open'; d['road']=1
        if t=='Wood trail': t='Woods'; d['trail']=1
        if t=='Railway track': t='Open'; d['rail']=1
        if t=='Woods Railway track': t='Woods'; d['rail']=1
        if t=='Building Railway track': t='Building'; d['rail']=1
        if t=='Gully Bridge': t='Gully'; d['road']=1
        if t in('Beach','Hedgehog'): d['beach']=1; t='Open'
        if t=='Communication Trench': t='CTrench'
        if h.get('road'): d['road']=1
        d['t']=t
        if lvl: d['lv']=lvl
        if L in OBJN[b]: d['obj']=OBJN[b][L]
        H[L]=d
    # building groups
    def nb(L):
        c,r=cr(L); res=[]
        for dc,dr in ([(0,-1),(0,1),(-1,0),(-1,1),(1,0),(1,1)] if c%2==1 else [(0,-1),(0,1),(-1,-1),(-1,0),(1,-1),(1,0)]):
            cc,rr=c+dc,r+dr
            if 3<=cc<=17:
                LL=label(cc,rr)
                if LL in H: res.append(LL)
        return res
    grp={};g=0
    for L in H:
        if H[L]['t']!='Building' or L in grp: continue
        g+=1;st=[L]
        while st:
            q=st.pop()
            if q in grp: continue
            grp[q]=g
            for n2 in nb(q):
                if H[n2]['t']=='Building' and n2 not in grp:
                    (x1,y1),(x2,y2)=center(*cr(q)),center(*cr(n2))
                    mx,my=int((x1+x2)/2),int((y1+y2)/2)
                    p=im[my-3:my+4,mx-3:mx+4].reshape(-1,3).mean(0)
                    ground=(p[0]>200 and p[1]>190 and p[2]>120) or (abs(p[0]-206)<20 and abs(p[1]-168)<20 and abs(p[2]-106)<20)
                    if not ground: st.append(n2)
    for L,gg in grp.items(): H[L]['bg']=gg
    out[b]=dict(hexes=H,edges=m['edges'])
    crop=Image.open(__import__('automap').PATH(b)).convert('RGB').crop(CROP)
    crop=crop.resize((int(crop.width*SC),int(crop.height*SC)),Image.LANCZOS)
    crop.save(f'build/map{b}.jpg',quality=78)
    print(b, sum(1 for h in H.values() if h.get('lv')), {lv:sum(1 for h in H.values() if h.get('lv')==lv) for lv in (1,2,3)}, 'bgroups',g)
json.dump(dict(maps=out,crop=CROP,sc=SC,dx=DX,dy=DY,x0=X0,y0=Y0),open('build/maps.json','w'))
