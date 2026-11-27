import sys,re,glob,json,zipfile
sys.path.insert(0,'/home/claude/cce/tools')
exec(open('/home/claude/cce/tools/savpieces.py').read().split("if __name__")[0])
CAT=json.load(open('/home/claude/cce/build/data.json'))['cat']
NATS={}
for k,v in CAT.items(): NATS.setdefault(v['name'],set()).add(v['nat'])
QN={110:'Elite',221:'Line',331:'Green'}
def extract(path):
    ps=pieces(path); z=zipfile.ZipFile(path)
    sv=decode(z.read('savedGame'))
    mb=re.search(r'BoardPicker\tBoard ([\w-]+)',sv) or re.search(r'BoardPicker\tMap ([\w]+)',sv)
    board=mb.group(1)
    mm=[p for p in ps if p['map']=='MainMap']; st=[p for p in ps if p['map']=='Stage Map']
    obs=[p for p in mm if p['name'].endswith(' OB')]
    # sides: left column x<500 = first OOB base
    def layer(p):
        for t,s in p['traits']:
            if t.startswith('emb2') and 'Increase' in t: return s
    bases=sorted([p for p in st if p['name']=='OOB Base'],key=lambda p:int(p['x']))
    cols=[[],[]]
    for p in st:
        if p['name'] in('OOB Base','stack'): continue
        cols[0 if int(p['x'])<500 else 1].append(p['name'])
    def nat(names):
        c={}
        for n in names:
            for t in NATS.get(n,[]): c[t]=c.get(t,0)+1
        return max(c,key=c.get) if c else '?'
    nats=[nat(cols[0]),nat(cols[1])]
    _inv={'Partisan':'P','German':'G','US':'U','Soviet':'S','British':'B','Italian':'I','French':'F'}
    _have=[_inv[p['name'].split(' ')[0]] for p in obs if p['name'].split(' ')[0] in _inv]
    for _i in (0,1):
        if nats[_i]=='?':
            _c=[x for x in _have if x!=nats[1-_i]]
            if _c: nats[_i]=_c[0]
    # side A = Axis (G/I)
    ai=0 if nats[0] in 'GI' else 1
    if nats[0] in 'GI' and nats[1] in 'GI': ai=0
    side={'A':ai,'L':1-ai}
    ob={}
    for s,i in side.items():
        cnt={};order=[]
        for n in cols[i]:
            if n not in cnt: order.append(n);cnt[n]=0
            cnt[n]+=1
        ob[s]=[[('foxholes' if n=='Foxholes' else n),cnt[n]] for n in order]
    # OB piece per nation -> orders/quality
    q={};orders={}
    # OB pieces named '<Nation> OB'; match by nation name
    NM={'P':'Partisan','G':'German','U':'US','S':'Soviet','B':'British','I':'Italian','F':'French'}
    for s in 'AL':
        n=nats[side[s]]
        cand=[p for p in obs if p['name'].startswith(NM[n]) or (n=='I' and p['name'].startswith('Ital'))]
        if cand:
            p=cand[-1]; orders[s]=(int(p['y'])-230)//110+2; q[s]=QN.get(int(p['x']),'Line')
        else: orders[s]=3;q[s]='Line'
    # reinforcements
    for p in mm:
        if int(p['y'])==163 and int(p['x'])>760 and p['name'] in NATS and p['name'] not in('Turn Marker',):
            t=(int(p['x'])-756)//125
            nn=NATS[p['name']]
            for s in 'AL':
                if nats[side[s]] in nn:
                    for e in ob[s]:
                        pass
                    ob[s].append([p['name'],1,{'t':t}]); break
    sd=(int([p for p in mm if p['name']=='Sudden Death Marker'][0]['x'])-756)//125
    sur={}
    for p in ps:
        if p['name']=='Axis Surrender Chit': sur['A']=6+(int(p['x'])-742)//135
        if p['name']=='Allied Surrender Chit': sur['L']=6+(int(p['x'])-742)//135
    # fix: Allied chit in sample (034) x=742->6 ; (033) 1012 ->8
    open_=[];excl=[]
    for p in mm:
        m=re.fullmatch(r'Objective ([A-Z])',p['name'])
        if m and not (p['x']=='250' and p['y']=='2437'):
            (open_ if int(p['y'])==2435 else excl).append((int(p['x']),m.group(1)))
    open_=[c for _,c in sorted(open_)]; excl=sorted(c for _,c in excl)
    # control
    baseL={}
    for p in st:
        if p['name']=='OOB Base': baseL[0 if int(p['x'])<500 else 1]=layer(p)
    ctl={'A':[],'L':[]}
    for p in mm:
        m=re.fullmatch(r'VPO (\d)',p['name'])
        if m:
            l=layer(p)
            for s in 'AL':
                if l==baseL[side[s]]: ctl[s].append(int(m.group(1)))
    tot=len(ctl['A'])+len(ctl['L'])
    for s in 'AL':
        if tot and len(ctl[s])==tot: ctl[s]='all'
    miss=sorted({n for s in ob for n,*_ in ob[s] if n not in NATS and n!='foxholes'})
    return dict(board=board,nats=dict(A=nats[side['A']],L=nats[side['L']]),q=q,orders=orders,sd=sd,surrender=sur,open=open_,exclude=excl,control=ctl,ob=ob,missing=miss)
if __name__=='__main__':
    for f in sys.argv[1:]:
        print(f, json.dumps(extract(f),ensure_ascii=False))
