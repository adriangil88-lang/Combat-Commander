import json,re,base64,io,os
from PIL import Image
IMG='mod/images/'
cat=json.load(open('build/catalog_raw.json'))
RADIOFP={'G':{'75':8,'81':9,'105':10,'120':11,'150':12,'Mark4':8},'S':{'76':8,'82':9,'122':11,'152':12},'U':{'75':8,'81':9,'105':10,'155':12,'203':13},'B':{'76':8,'88':9,'114':10,'140':11,'152':12,'183':13},'F':{'75':8,'81':9,'105':10,'155':12},'I':{'75':8,'81':9,'105':10,'150':12}}
images={}
def addimg(name,path,size=None,q=80):
    if name in images: return name
    im=Image.open(IMG+path).convert('RGBA')
    if size: im=im.resize(size,Image.LANCZOS)
    b=io.BytesIO(); im.save(b,'WEBP',quality=q); images[name]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
    return name
C={}
for d in cat:
    nat=d['nat']; nm=d['name']; key=f'{nat}:{nm}'; p=d['props']; b=d['brk']; pr=d['protos']
    imgs=[i for i in d['imgs'] if i]
    art=None
    for i in imgs:
        f=i.split(',')[0]
        if re.match(r'(Ger|Sov|US|Brit|Italy|French) (Ldr|Sqd|Wpn|Ord|Tm|Team|Hero|Half)|Radio-|IG ',f) : art=f;break
    if not art:
        for i in imgs:
            f=i.split(',')[0]
            if not re.match(r'(Activity|Vet|Command|MP|Wpn MP|Range|FP|Morale|Base|Box|Text|Repair|Hero|Radio)',f) and os.path.exists(IMG+f): art=f;break
    boxes=''.join(sorted(set(''.join(x.split()[1] for x in pr if x.startswith('Box ')))))
    e=dict(k=key,nat=nat,name=nm)
    if 'Break Radio' in pr:
        cal=nm.split(':')[1].replace('mm','')
        e.update(kind='radio',fp=RADIOFP[nat][cal],cal=cal)
        import numpy as _np
        rim=[i.split(',')[0] for i in imgs if i.startswith('Radio-')]
        if rim:
            _a=_np.asarray(Image.open(IMG+rim[0]).convert('RGBA')).astype(int)[:,105:,:]
            e['smoke']=int(((_a[:,:,0]>230)&(_a[:,:,1]>230)&(_a[:,:,2]>230)&(_a[:,:,3]>200)).sum())>50 # O18.2.1.1: la palabra «Smoke» a la derecha de la ficha
    elif 'FirepowerValue' in p and 'MoraleValue' not in p:
        e['kind']='weapon'; e['fp']=p['FirepowerValue']
        rng=[x for x in pr if x.startswith('Range ') and '-' in x]
        if rng: a,bb=rng[0].split()[1].split('-'); e['minr']=int(a); e['r']=int(bb)
        else: e['r']=p.get('RangeValue',1); e['minr']=0
        mv=[x for x in pr if x.startswith('Wpn -')]; e['mvp']=-int(mv[0].split('-')[1]) if mv else 0
        e['ord']=any('Ord' in x for x in pr if x.startswith('Base'))
        e['smoke']='SmokeOrd' in pr
        e['mg']=('MG' in nm); e['mortar']='Mortar' in nm
        e['flame']=nm in('Flamethrower','Molotov Cocktail'); e['oneuse']=nm in('Satchel Charge','Panzerfaust','Molotov Cocktail')
        rep=[i for i in imgs if 'Repair' in i][0].split(',')[1]
        m=re.match(r'Repair (\d+)-(\d+) X (\d+)-(\d+)',rep)
        e['fix']=[int(m.group(1)),int(m.group(2))]; e['elim']=[int(m.group(3)),int(m.group(4))]
        e['box']=boxes
    else:
        if not all(k in p for k in ('FirepowerValue','RangeValue','MoveValue','MoraleValue')): continue
        e['fp']=p['FirepowerValue'];e['r']=p['RangeValue'];e['mv']=p['MoveValue'];e['ml']=p['MoraleValue']
        e['bfp']=e['fp']+b.get('FirepowerValue',0);e['br']=e['r']+b.get('RangeValue',0);e['bmv']=e['mv']+b.get('MoveValue',0);e['bml']=e['ml']+b.get('MoraleValue',0)
        e['box']=boxes
        if any(x.startswith('Hero') for x in pr): e['kind']='hero'; e['cmd']=0
        elif any(x.startswith('Ldr ') for x in pr): e['kind']='leader'; e['cmd']=p.get('CommandValue',0)
        elif any(x.startswith('HalfS') for x in pr): e['kind']='team'
        else: e['kind']='squad'
        e['fig']={'squad':4,'team':2}.get(e['kind'],1)
        if nat=='P' and nm in ('Gang','Band','Troop','Section','Crew'): e['fig']={'Gang':6,'Band':5,'Troop':4,'Section':3,'Crew':2}[nm]
    if art: e['img']=addimg(key,art,(96,96))
    C[key]=e
# markers
for n,f in [('smoke','Smoke 3.png'),('blaze','Blaze.png'),('foxholes','Foxholes.png'),('trench','Trench.png'),('wire','Wire.png'),('mines','Minefield.png'),('bunker','Bunker.png'),('pillbox','Pillbox.png'),('sup','marker-suppressed.png'),('vetG','Vet Ger.png'),('ctlG','VPO-G.png'),('ctlS','VPO-S.png'),('ctlU','VPO-U.png'),('sr','Spot-Impact.png')]:
    if os.path.exists(IMG+f): addimg('m_'+n,f,(80,int(80*Image.open(IMG+f).height/Image.open(IMG+f).width)))
    else: print('no',f)
# cards
raw=json.load(open('cards_raw.json'))
cards={}
for nm,pro,img in raw:
    nat=nm[0]
    if nat not in 'GSABFI': continue
    natc={'A':'U'}.get(nat,nat)
    c=dict(id=nm.replace('A-','U-'),nat=natc)
    for p in pro:
        if p.startswith('DR-'):
            m=re.match(r'DR-(\d)-(\d)([jset]?)',p); c['w']=int(m.group(1));c['c']=int(m.group(2));c['tr']=m.group(3) or ''
        elif p.startswith('H-'): c['hex']=p[2:]
        elif p.startswith('E-'): c['ev']=p[2:]
        elif p.startswith(('A-','AF-')): c['act']=p.split('-',1)[1]
        elif p.startswith('O-'): c['ord']=p[2:]
    if c['ev']=='breeze': c['dir']=int(c['id'].split('-')[1])-12
    if c['act']=='confuse': c['act']='none'
    cards[c['id']]=c
# mazo de destino partisano (36 cartas)
EVP={'stealth':'discretion'};ACP={'knife':'dagger','confuse':'none'}
for nm,pro,img in json.load(open('build/cards_P.json')):
    c=dict(id=nm,nat='P')
    for p in pro:
        if p.startswith('DR-'):
            m=re.match(r'DR-(\d)-(\d)([jset]?)',p); c['w']=int(m.group(1));c['c']=int(m.group(2));c['tr']=m.group(3) or ''
        elif p.startswith('H-'): c['hex']=p[2:]
        elif p.startswith('E-'): c['ev']=EVP.get(p[2:],p[2:])
        elif p.startswith(('A-','AF-')): a=p.split('-',1)[1]; c['act']=ACP.get(a,a)
        elif p.startswith('O-'): c['ord']=p[2:]
    if c['ord']=='infiltrate': c['inf']=int(re.search(r'infiltrate(\d)',img).group(1)); c['ord']='infil'+str(c['inf'])
    if c['ord']=='muster': c['mu']=re.search(r'muster(\w+)P',img).group(1); c['ord']='muster_'+c['mu']
    if c['ev']=='breeze': c['dir']=(int(nm.split('-')[1])-15)
    cards[nm]=c
mp=json.load(open('build/maps.json'))
for b in mp['maps']:
    im=Image.open(f'build/map{b}.jpg'); im=im.resize((round(im.width*0.9),round(im.height*0.9)),Image.LANCZOS); buf=io.BytesIO(); im.save(buf,'WEBP',quality=38,method=6)
    images['map'+b]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
json.dump(dict(cat=C,cards=cards,maps=mp),open('build/data.json','w'))
with open('build/images.js','w') as f: f.write('const IMAGES='+json.dumps(images)+';\n')
print(len(C),len(cards),os.path.getsize('build/images.js'))
for k,v in C.items():
    if v['kind'] in('weapon',): print(k,{x:v[x] for x in ('fp','r','minr','mvp','ord','fix','elim','box')})
