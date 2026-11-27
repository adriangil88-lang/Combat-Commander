import re,json,os,sys
sys.path.insert(0,'/home/claude/cce/tools')
from ocrparse import page_of,norm
LEFT={'YEAR':'year','TROOP':'q','POSTURE':'posture','SET':'setup'}
RIGHT={'VP':'vp','VICTORY':'vp','TIME':'time','OBJECTIVES':'chits','OBJECTIVE':'chits'}
LV=re.compile(r'^(Elite|Line|Green|Conscript|Crack|Fanatic|Attack|Defend|Recon|first|last|simultaneous|[0-9]|\()',re.I)
def parse(txt):
    t=norm(txt);t=t.split('SPECIAL RULES')[0] if 'SPECIAL RULES' in t else t
    d={'q':{},'posture':{},'chits':{},'control':{},'setup':{}}
    m=re.search(r'YEAR\s*MARKER:?\s*[^\d]{0,8}(\d{4})',t);d['year']=int(m.group(1)) if m else None
    m=re.search(r'VP\s*MARKER:?\s*"?(\d+)"?\s*(?:space)?\s*(?:\(?(Axis|Allied|Allies)\s*side\)?)?',t,re.I) or re.search(r'VICTORY POINT MARKER:?\s*"?(\d+)"?\s*(?:space)?\s*(?:\(?(Axis|Allied|Allies)\s*side\)?)?',t,re.I)
    if m:
        v=int(m.group(1));s=(m.group(2) or '').lower();d['vp']=v if s=='axis' else (-v if s else 0 if v==0 else v);d['vpside']=s
    m=re.search(r'TIME\s*/\s*SUDDEN DEATH MARKERS:?\s*(\d+)\s*/\s*(\d+)',t)
    if m:d['time'],d['sd']=int(m.group(1)),int(m.group(2))
    else:
        a=re.search(r'TIME\s*-\s*"?(\d+)',t);b=re.search(r'SUDDEN DEATH\s*-\s*"?(\d+)',t)
        if a and b:d['time'],d['sd']=int(a.group(1)),int(b.group(1))
    for nm,k in (('Axis','A'),('Allies','L'),('Allied','L')):
        m=re.search(nm+r'\s*-\s*(\w+)\s*/\s*(\d+)',t,re.I)
        if m and k not in d['q']:d['q'][k]=(m.group(1),int(m.group(2)))
        m=re.search(nm+r'\s*-\s*(Attack|Defend|Recon)',t,re.I)
        if m and k not in d['posture']:d['posture'][k]=m.group(1).lower()
    m=re.search(r'INITIATIVE(?: CARD)?:?\s*-?\s*(Axis|Allies|Allied)',t,re.I);d['init']=m.group(1).lower() if m else None
    m=re.search(r'FIRST TURN:?\s*-?\s*(Axis|Allies|Allied)',t,re.I) or re.search(r'\((Axis|Allies|Allied) will take (?:the )?first',t,re.I);d['first']=m.group(1).lower() if m else None
    m=re.search(r'OPEN\s*-\s*([^\n]*)',t);d['open']=re.sub(r'\s+',' ',m.group(1)).strip() if m else None
    # secret chits / control / setup: line-wise
    lh=rh=None
    for line in t.split('\n'):
        up=line.upper()
        hs=[(m.start(),m.group(0)) for m in re.finditer(r'OBJECTIVES CHITS|OBJECTIVE CONTROL|SET UP|POSTURE:|TROOP QUALITY|YEAR MARKER|VP MARKER|VICTORY POINT|TIME TRACK|TIME / SUDDEN',up)]
        for _,h in hs:
            if h in('SET UP','POSTURE:','TROOP QUALITY','YEAR MARKER'):lh=h
            else:rh=h
        toks=[(m.start(),m.group(1),m.group(2)) for m in re.finditer(r'\b(ALLIES|AXIS)\s*-\s*(.*?)(?=\s+(?:ALLIES|AXIS|OPEN)\s*-|$)',line)]
        for i,(pos,sd,val) in enumerate(toks):
            val=re.sub(r'\s+',' ',val).strip().rstrip("'1 ").strip() if False else re.sub(r'\s+',' ',val).strip()
            k='A' if sd=='AXIS' else 'L'
            if re.search(r'/\s*\d',val) or re.match(r'(Attack|Defend|Recon)$',val,re.I):continue
            if len(toks)==2:cell=lh if i==0 else rh
            else:cell=lh if LV.match(val) else rh
            if cell in('SET UP',):d['setup'][k]=val
            elif cell=='OBJECTIVES CHITS':d['chits'][k]=val
            elif cell=='OBJECTIVE CONTROL':d['control'][k]=val
    return d
def txt_for(pgs):
    t=''
    for p in pgs:
        f=f'/tmp/np/ocr/k{p}.txt'
        t+=(open(f).read() if os.path.exists(f) else open(f'/tmp/np/ocr/p{p}.txt').read())+'\n'
    return t
def rules_for(pgs):
    out=''
    for p in pgs:
        b=open(f'/tmp/np/ocr/p{p}.txt').read();i=b.upper().find('SPECIAL RULES');out+=b[i:] if i>=0 else ''
    return out
if __name__=='__main__':
    G={g['id']:g for g in json.load(open('/tmp/np/game_sc.json'))}
    res={}
    for gid,g in G.items():
        sid='47b' if gid==147 else ('47a' if gid==47 else str(gid))
        pgs=page_of(sid)
        if not pgs:continue
        # tolerant: use psm4 panel first (p), columns (k) second
        d=parse(open(f'/tmp/np/ocr/p{pgs[0]}.txt').read())
        d2=parse(txt_for(pgs[:1]))
        for k,v in d2.items():
            if not d.get(k):d[k]=v
        d['pages']=pgs;d['rules']=rules_for(pgs);res[gid]=d
    json.dump(res,open('/tmp/np/sheet.json','w'),indent=1)
    for gid in sys.argv[1:]:
        d=res[int(gid)];print(gid,{k:v for k,v in d.items() if k!='rules'})
